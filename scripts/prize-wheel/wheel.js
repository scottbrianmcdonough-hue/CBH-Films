/* Prize wheel: draws the wheel, picks a prize by its odds, spins to it, and shows the result.
   Everything sits in one block so nothing leaks into the page. */
{
  /* ========== The prizes ==========
     name: on the result card; wheel: its two lines on the wheel; terms: the line under it;
     weight: its share of the spins (a prize with weight 6 comes up six times as often as one with weight 1);
     again: the spin isn't used up. Sample prizes for the prototype: every one is on a stay. */
  const PRIZES = [
    { name: 'A night for two', wheel: ['A NIGHT', 'FOR TWO'], terms: 'Bed and breakfast at a hotel of your choice', weight: 1 },
    { name: '10% off a stay', wheel: ['10% OFF', 'A STAY'], terms: 'On your next booking with us', weight: 6 },
    { name: 'A room upgrade', wheel: ['ROOM', 'UPGRADE'], terms: 'On your next stay, subject to availability', weight: 3 },
    { name: 'Spin again', wheel: ['SPIN', 'AGAIN'], terms: 'One more go', weight: 4, again: true },
    { name: 'Late checkout', wheel: ['LATE', 'CHECKOUT'], terms: 'Stay till 2pm on your next stay', weight: 5 },
    { name: '15% off a stay', wheel: ['15% OFF', 'A STAY'], terms: 'On your next booking with us', weight: 4 },
    { name: 'Breakfast on us', wheel: ['BREAKFAST', 'ON US'], terms: 'For two, on your next stay', weight: 3 },
    { name: '20% off a stay', wheel: ['20% OFF', 'A STAY'], terms: 'On your next booking with us', weight: 2 },
  ];

  /* ========== Setup ========== */
  const $ = id => document.getElementById(id);
  const N = PRIZES.length,
    SEG = 360 / N,
    TOTAL = PRIZES.reduce((s, p) => s + p.weight, 0),
    COL = { gold: '#c7ab77', deep: '#9c8152', lacquer: '#121211', black: '#000', cream: '#f5efe3' };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0, // the wheel's rotation, degrees clockwise
    spinning = false,
    muted = false;

  /* ========== Drawing the wheel ========== */
  const polar = (deg, r) => {
    const a = ((deg - 90) * Math.PI) / 180; // 0 degrees is the top, clockwise
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  function draw() {
    const R = 222;
    let svg =
      '<defs><linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#e3cd9c"/><stop offset=".5" stop-color="' + COL.gold + '"/>' +
      '<stop offset="1" stop-color="' + COL.deep + '"/></linearGradient></defs>' +
      '<circle r="248" fill="url(#rim)"/><circle r="226" fill="' + COL.black + '"/><g id="spinner">';
    /* the segments, black and gold in turn, each with its prize in two lines along the radius */
    PRIZES.forEach((p, i) => {
      const a0 = i * SEG,
        a1 = a0 + SEG,
        [x0, y0] = polar(a0, R),
        [x1, y1] = polar(a1, R),
        dark = i % 2 === 0,
        mid = a0 + SEG / 2 - 90,
        size = Math.max(...p.wheel.map(l => l.length)) > 8 ? 17 : 20;
      svg +=
        '<path d="M0 0 L' + x0 + ' ' + y0 + ' A' + R + ' ' + R + ' 0 0 1 ' + x1 + ' ' + y1 + ' Z" fill="' +
        (dark ? COL.lacquer : COL.gold) + '" stroke="' + COL.deep + '" stroke-width="1"/>' +
        '<g transform="rotate(' + mid + ')" fill="' + (dark ? COL.gold : COL.black) + '" font-size="' + size + '">' +
        p.wheel.map((l, k) => '<text x="206" y="' + (k ? 15 : -5) + '" text-anchor="end">' + l + '</text>').join('') +
        '</g>';
    });
    svg += '</g>';
    /* the pegs on the rim, one at each boundary (they turn with the wheel) */
    svg += '<g id="pegs">';
    for (let i = 0; i < N; i++) {
      const [x, y] = polar(i * SEG, 237);
      svg += '<circle cx="' + x + '" cy="' + y + '" r="5.5" fill="' + COL.cream + '" stroke="' + COL.deep + '"/>';
    }
    svg += '</g>';
    /* the hub: black with a gold ring and the CB */
    svg +=
      '<circle r="62" fill="' + COL.black + '" stroke="url(#rim)" stroke-width="6"/>' +
      '<image href="images/cb-monogram.svg" x="-36" y="-32" width="72" height="64"/>';
    $('wheel').innerHTML = svg;
  }
  function turn() {
    const t = 'rotate(' + angle + ')';
    $('spinner').setAttribute('transform', t);
    $('pegs').setAttribute('transform', t);
  }

  /* ========== Sound: a tick as each peg passes the pointer, a chime on the prize ========== */
  let ac = null;
  function tone(f, at, d, type, vol) {
    if (!ac || muted) return;
    const o = ac.createOscillator(),
      v = ac.createGain();
    o.type = type;
    o.frequency.value = f;
    v.gain.setValueAtTime(vol, at);
    v.gain.exponentialRampToValueAtTime(0.0005, at + d);
    o.connect(v).connect(ac.destination);
    o.start(at);
    o.stop(at + d + 0.02);
  }
  const tick = () => ac && tone(1800, ac.currentTime, 0.03, 'square', 0.05);
  const chime = () => ac && [784, 988, 1319].forEach((f, i) => tone(f, ac.currentTime + i * 0.09, 0.6, 'triangle', 0.12));
  function wake() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (e) {}
  }

  /* ========== Picking and spinning ========== */
  /* a prize by its odds */
  function pick() {
    let r = Math.random() * TOTAL;
    for (let i = 0; i < N; i++) if ((r -= PRIZES[i].weight) < 0) return i;
    return N - 1;
  }
  /* the pointer flicks back as a peg passes */
  let flick = 0;
  function spin() {
    if (spinning) return;
    wake();
    spinning = true;
    $('spin').disabled = true;
    const i = pick(),
      land = i * SEG + SEG * (0.2 + Math.random() * 0.6), // somewhere inside the segment, never on a peg
      from = angle,
      turns = reduced ? 1 : 6 + Math.floor(Math.random() * 2),
      to = from + turns * 360 + ((360 - land - (from % 360)) % 360 + 360) % 360,
      ms = reduced ? 1200 : 5600 + Math.random() * 800,
      t0 = performance.now();
    let pegAt = Math.floor(from / SEG);
    const ease = t => 1 - Math.pow(1 - t, 4); // fast off the hand, a long slow finish
    function frame(now) {
      const t = Math.min(1, (now - t0) / ms);
      angle = from + (to - from) * ease(t);
      turn();
      const peg = Math.floor(angle / SEG);
      if (peg !== pegAt) {
        pegAt = peg;
        flick = 1;
        tick();
      }
      flick *= 0.82;
      $('pointer').style.transform = 'rotate(' + -16 * flick + 'deg)';
      if (t < 1) return requestAnimationFrame(frame);
      $('pointer').style.transform = '';
      spinning = false;
      setTimeout(() => show(PRIZES[i]), 350);
    }
    requestAnimationFrame(frame);
  }

  /* ========== The result ========== */
  function show(p) {
    $('rCaps').textContent = p.again ? 'SO CLOSE' : "YOU'VE WON";
    $('rPrize').textContent = p.name;
    $('rTerms').textContent = p.terms;
    $('next').textContent = p.again ? 'SPIN AGAIN' : 'NEXT SPIN';
    $('result').hidden = false;
    chime();
    if (!p.again) confetti();
    $('next').focus();
  }
  function close() {
    $('result').hidden = true;
    $('spin').disabled = false;
  }

  /* gold and cream paper falling for a few seconds behind the card */
  function confetti() {
    if (reduced) return;
    const cv = $('confetti'),
      g = cv.getContext('2d'),
      w = (cv.width = innerWidth),
      h = (cv.height = innerHeight),
      bits = Array.from({ length: 110 }, () => ({
        x: Math.random() * w,
        y: -20 - Math.random() * h * 0.6,
        vy: 120 + Math.random() * 160,
        vx: -30 + Math.random() * 60,
        r: Math.random() * 6,
        vr: -6 + Math.random() * 12,
        s: 5 + Math.random() * 6,
        c: [COL.gold, COL.cream, '#e3cd9c'][Math.floor(Math.random() * 3)],
      })),
      t0 = performance.now();
    let last = t0;
    function frame(now) {
      const dt = (now - last) / 1000;
      last = now;
      g.clearRect(0, 0, w, h);
      for (const b of bits) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.r += b.vr * dt;
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.r);
        g.fillStyle = b.c;
        g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2 + Math.abs(Math.sin(b.r)) * b.s * 0.5);
        g.restore();
      }
      if (now - t0 < 3200 && !$('result').hidden) requestAnimationFrame(frame);
      else g.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(frame);
  }

  /* ========== The odds table ========== */
  $('oddsTable').innerHTML =
    '<thead><tr><th>Prize</th><th class="n">Weight</th><th class="n">Chance</th></tr></thead><tbody>' +
    PRIZES.map(
      p =>
        '<tr><td>' + p.name + '</td><td class="n">' + p.weight + '</td><td class="n">' +
        Math.round((p.weight / TOTAL) * 100) + '%</td></tr>',
    ).join('') +
    '</tbody>';

  /* ========== Controls: the button, a tap on the wheel, Space or Enter ========== */
  $('spin').addEventListener('click', spin);
  $('wheelBox').addEventListener('click', spin);
  $('next').addEventListener('click', () => {
    const again = $('next').textContent === 'SPIN AGAIN';
    close();
    if (again) spin();
  });
  $('sound').addEventListener('click', () => {
    muted = !muted;
    $('sound').textContent = muted ? 'SOUND OFF' : 'SOUND ON';
    $('sound').setAttribute('aria-pressed', String(!muted));
  });
  addEventListener('keydown', e => {
    if (e.code !== 'Space' && e.code !== 'Enter') return;
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'SUMMARY') return; // the focused button does its own job
    e.preventDefault();
    if (!$('result').hidden) $('next').click();
    else spin();
  });

  draw();
  turn();
}
