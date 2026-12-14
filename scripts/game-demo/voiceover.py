# Voice each line sentence by sentence and join them with set pauses, so the cadence is ours, not the model's.
# Run: python3 scripts/game-demo/voiceover.py bm_fable:0.5,bm_george:0.5 1.0 (Kokoro model files in /dev/shm/tts, from the
# kokoro-onnx GitHub release model-files-v1.0), then lower 1.5 semitones and level with ffmpeg (rubberband, loudnorm).
import re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('/dev/shm/tts/kokoro-v1.0.onnx', '/dev/shm/tts/voices-v1.0.bin')
voice = sum(float(w) * k.get_voice_style(n) for n, w in (p.split(':') for p in sys.argv[1].split(',')))
speed = float(sys.argv[2])
# pauses after each piece, in seconds; a line split on [||] takes the longer, deliberate beat there
LONG, STOP, COLON = 0.85, 0.42, 0.3
SCRIPT = {
    '05-test': 'Then test it.[||]The first version works,[|]but it\'s nowhere near finished.',
}
def trim(a, sr, th=0.008):
    idx = np.where(np.abs(a) > th)[0]
    return a[max(0, idx[0] - int(0.02 * sr)):idx[-1] + int(0.06 * sr)] if len(idx) else a
rows = [l for l in open('/home/user/CBH-Films/scripts/game-demo/VOICEOVER.md') if re.match(r'\| \d\d-', l)]
for l in rows:
    name, start, room, text = [x.strip() for x in l.strip().strip('|').split('|')]
    text = SCRIPT.get(name, text).replace('"', '')
    if '[|' not in text:
        text = re.sub(r'([.!?]) ', r'\1[.]', text)
        text = re.sub(r': ', ':[:]', text)
    parts = re.split(r'(\[\|\|\]|\[\|\]|\[\.\]|\[:\])', text)
    out, sr = [], 24000
    for i in range(0, len(parts), 2):
        a, sr = k.create(parts[i].strip(), voice=voice, speed=speed, lang='en-gb')
        out.append(trim(a, sr))
        if i + 1 < len(parts):
            gap = {'[||]': LONG, '[|]': 0.18, '[.]': STOP, '[:]': COLON}[parts[i + 1]]
            out.append(np.zeros(int(gap * sr), np.float32))
    a = np.concatenate(out)
    sf.write(f'/dev/shm/tts/lines/{name}.wav', a, sr)
    print(f'{name} room {room} -> {len(a)/sr:.1f}s')
