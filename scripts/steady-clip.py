#!/usr/bin/env python3
"""Steady a clip: track its camera move frame to frame, smooth the path, and shift each frame onto it.

Takes out the small uneven steps of handheld pans and slowed (minterpolated) footage; the move itself stays.
Usage: steady-clip.py <in.mp4> <out.mp4> <start seconds> <frames> [sigma frames, default 14] [zoom, default 1.02]
Prints the frame to frame step (mean, and how much it jitters) before and after.
"""
import subprocess
import sys

import cv2
import numpy as np

src, out, ss, n = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
sig = float(sys.argv[5]) if len(sys.argv) > 5 else 14
zoom = float(sys.argv[6]) if len(sys.argv) > 6 else 1.02
W, H = 1080, 1920


def read(path, start, count):
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-i", path, "-frames:v", str(count), "-vf",
                        f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.uint8).reshape(-1, H, W, 3)


def track(fr):
    """Cumulative (x, y, angle, log scale) of the picture about the frame's centre."""
    path, prev = [np.zeros(4)], cv2.cvtColor(fr[0], cv2.COLOR_BGR2GRAY)
    c = np.float32([W / 2, H / 2])
    for f in fr[1:]:
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        p0 = cv2.goodFeaturesToTrack(prev, 900, 0.005, 14)
        p1, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None, winSize=(31, 31), maxLevel=4)
        ok = st[:, 0] == 1
        m, _ = cv2.estimateAffinePartial2D(p0[ok] - c, p1[ok] - c, ransacReprojThreshold=1.0, maxIters=4000)
        path.append(path[-1] + [m[0, 2], m[1, 2], np.arctan2(m[1, 0], m[0, 0]), np.log(np.hypot(m[0, 0], m[1, 0]))])
        prev = g
    return np.array(path)


def smooth(p):
    """Gaussian over the path, its ends carried on in a straight line so the first and last frames keep moving."""
    r = int(sig * 3)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sig) ** 2)
    k /= k.sum()
    m = min(15, len(p) - 1)
    a = p[0] - (p[m] - p[0]) / m * np.arange(r, 0, -1)[:, None]
    b = p[-1] + (p[-1] - p[-1 - m]) / m * np.arange(1, r + 1)[:, None]
    q = np.vstack([a, p, b])
    return np.stack([np.convolve(q[:, i], k, "valid") for i in range(4)], 1)


def jitter(p):
    v = np.diff(p[:, :2], axis=0)
    return f"step {np.hypot(*v.mean(0)):.2f}px, jitter {np.abs(np.diff(v, axis=0)).mean():.2f}px, worst {np.abs(np.diff(v, axis=0)).max():.2f}px"


def tags(path):
    """The source's colour tags as an h264_metadata filter (an iPhone HDR clip loses its reds without them)."""
    q = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries",
                        "stream=color_primaries,color_transfer,color_space", "-of", "default=nw=1", path],
                       capture_output=True, text=True, check=True).stdout
    t = dict(x.split("=") for x in q.split())
    num = {"bt709": 1, "bt2020": 9, "bt2020nc": 9, "arib-std-b67": 18, "smpte2084": 16, "smpte170m": 6, "bt470bg": 5}
    g = [num.get(t.get(k), 2) for k in ("color_primaries", "color_transfer", "color_space")]
    return f"h264_metadata=colour_primaries={g[0]}:transfer_characteristics={g[1]}:matrix_coefficients={g[2]}:video_full_range_flag=0"


fr = read(src, ss, n)
p = track(fr)
d = smooth(p) - p
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30",
                        "-i", "-", "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-pix_fmt", "yuv420p", "-bsf:v", tags(src),
                        "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for f, (x, y, a, s) in zip(fr, d):
    k = zoom * np.exp(s)
    ca, sa = k * np.cos(a), k * np.sin(a)
    m = np.float64([[ca, -sa, W / 2 - ca * W / 2 + sa * H / 2 + x], [sa, ca, H / 2 - sa * W / 2 - ca * H / 2 + y]])
    enc.stdin.write(cv2.warpAffine(f, m, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT).tobytes())
enc.stdin.close()
enc.wait()
print(out.split("/")[-1], len(fr), "frames | before:", jitter(p), "| after:", jitter(track(read(out, 0, n))),
      f"| moved up to {np.abs(d[:, :2]).max():.1f}px, zoom hides {min(W, H) * (zoom - 1) / 2:.0f}px")
