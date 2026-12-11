/* Prize wheel: draws the wheel, picks a prize by its odds, spins to it, celebrates, and keeps each player's haul.
   Everything sits in one block so nothing leaks into the page. */
{
  /* ========== The prizes ==========
     Dummy prizes for the prototype (Scott, 11 Dec: "more fun ... dummy prizes").
     name: on the result card; wheel: its two lines on the wheel; icon: on the wheel, the card and the shelf;
     terms: the line under it; weight: its share of the spins (weight 6 comes up six times as often as weight 1);
     tier: how big the celebration is (jackpot, big, treat, joke, miss, again); again: the spin isn't used up.
     The jackpot sits at the top of the list (segment 0) with "So close" beside it, for the near misses. */
  const PRIZES = [
    {
      name: 'A night for two',
      wheel: ['A NIGHT', 'FOR TWO'],
      icon: '🏆',
      terms: 'Dinner, bed and breakfast at a hotel of your choice',
      weight: 1,
      tier: 'jackpot',
    },
    {
      name: 'So close!',
      wheel: ['SO', 'CLOSE'],
      icon: '😅',
      terms: 'Not this time. The jackpot was right there.',
      weight: 3,
      tier: 'miss',
    },
    {
      name: 'A biscuit',
      wheel: ['A', 'BISCUIT'],
      icon: '🍪',
      terms: 'Hand picked from the tea tray. A very good biscuit.',
      weight: 5,
      tier: 'joke',
    },
    {
      name: 'A bottle of fizz',
      wheel: ['BOTTLE', 'OF FIZZ'],
      icon: '🥂',
      terms: 'On ice in your room when you arrive',
      weight: 3,
      tier: 'big',
    },
    {
      name: 'Late checkout',
      wheel: ['LATE', 'CHECKOUT'],
      icon: '🔑',
      terms: 'Stay till 2pm. Hit snooze.',
      weight: 4,
      tier: 'treat',
    },
    {
      name: 'Afternoon tea for two',
      wheel: ['AFTERNOON', 'TEA'],
      icon: '🍰',
      terms: 'Scones, cakes and a pot of tea, on your next stay',
      weight: 3,
      tier: 'big',
    },
    {
      name: 'Spin again',
      wheel: ['SPIN', 'AGAIN'],
      icon: '🔄',
      terms: "This one's on the house",
      weight: 4,
      tier: 'again',
      again: true,
    },
    {
      name: 'A spa treat',
      wheel: ['SPA', 'TREAT'],
      icon: '🛁',
      terms: 'A treatment for one on your next stay',
      weight: 2,
      tier: 'big',
    },
    {
      name: 'A room upgrade',
      wheel: ['ROOM', 'UPGRADE'],
      icon: '🛏️',
      terms: 'Moved up to a better room when you arrive, subject to availability',
      weight: 4,
      tier: 'treat',
    },
    {
      name: 'Breakfast in bed',
      wheel: ['BREAKFAST', 'IN BED'],
      icon: '🍳',
      terms: 'Delivered to your door, on your next stay',
      weight: 3,
      tier: 'treat',
    },
  ];
  const SPINS = 3; // spins a player gets ("Spin again" doesn't use one up)

  /* what the card says for each tier, and how big the party is */
  const TIERS = {
    jackpot: { caps: 'JACKPOT!', confetti: 260, emoji: ['🏆', '✨', '🥂'], song: 'fanfare' },
    big: { caps: 'WOW!', confetti: 160, emoji: ['✨'], song: 'fanfare' },
    treat: { caps: 'NICE ONE!', confetti: 90, emoji: [], song: 'chime' },
    joke: { caps: "WELL, IT'S SOMETHING", confetti: 0, emoji: ['🍪'], song: 'boing' },
    miss: { caps: 'OOOH, SO CLOSE', confetti: 0, emoji: [], song: 'wahwah' },
    again: { caps: 'ONE MORE GO!', confetti: 40, emoji: [], song: 'rise' },
  };

  /* ========== Setup ========== */
  const $ = id => document.getElementById(id);
  const N = PRIZES.length,
    SEG = 360 / N,
    TOTAL = PRIZES.reduce((s, p) => s + p.weight, 0),
    BULBS = 36,
    COL = { gold: '#c7ab77', deep: '#9c8152', lacquer: '#121211', black: '#000', cream: '#f5efe3', pale: '#e3cd9c' };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0, // the wheel's rotation, degrees clockwise
    spinning = false,
    muted = false,
    spinsLeft = SPINS,
    haul = []; // this player's prizes

  /* ========== Drawing the wheel ========== */
  const polar = (deg, r) => {
    const a = ((deg - 90) * Math.PI) / 180; // 0 degrees is the top, clockwise
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  function segPath(i, r) {
    const [x0, y0] = polar(i * SEG, r),
      [x1, y1] = polar((i + 1) * SEG, r);
    return 'M0 0 L' + x0 + ' ' + y0 + ' A' + r + ' ' + r + ' 0 0 1 ' + x1 + ' ' + y1 + ' Z';
  }
  function draw() {
    const R = 222;
    let svg =
      '<defs><linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' +
      COL.pale +
      '"/><stop offset=".5" stop-color="' +
      COL.gold +
      '"/>' +
      '<stop offset="1" stop-color="' +
      COL.deep +
      '"/></linearGradient>' +
      '<radialGradient id="jack"><stop offset=".3" stop-color="' +
      COL.cream +
      '"/>' +
      '<stop offset="1" stop-color="' +
      COL.pale +
      '"/></radialGradient></defs>' +
      '<circle r="248" fill="url(#rim)"/><circle r="226" fill="' +
      COL.black +
      '"/><g id="spinner">';
    /* the segments, black and gold in turn (the jackpot in cream), each with its icon at the rim and its prize in
       two lines along the radius */
    PRIZES.forEach((p, i) => {
      const jackpot = p.tier === 'jackpot',
        dark = !jackpot && i % 2 === 1,
        mid = i * SEG + SEG / 2 - 90,
        size = Math.max(...p.wheel.map(l => l.length)) > 7 ? 14 : 17;
      svg +=
        '<path class="seg" data-i="' +
        i +
        '" d="' +
        segPath(i, R) +
        '" fill="' +
        (jackpot ? 'url(#jack)' : dark ? COL.lacquer : COL.gold) +
        '" stroke="' +
        COL.deep +
        '" stroke-width="1"/>' +
        '<g class="label" data-i="' +
        i +
        '" transform="rotate(' +
        mid +
        ')" fill="' +
        (dark ? COL.gold : COL.black) +
        '" font-size="' +
        size +
        '">' +
        '<text class="icon" x="196" y="9" text-anchor="middle" transform="rotate(90 196 0)">' +
        p.icon +
        '</text>' +
        p.wheel.map((l, k) => '<text x="172" y="' + (k ? 14 : -4) + '" text-anchor="end">' + l + '</text>').join('') +
        '</g>';
    });
    /* the winning segment's glow, laid over it when it lands */
    svg += '<path id="winSeg" class="win-seg" d=""/></g>';
    /* the pegs, one at each boundary near the edge (they turn with the wheel) */
    svg += '<g id="pegs">';
    for (let i = 0; i < N; i++) {
      const [x, y] = polar(i * SEG, 214);
      svg += '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="' + COL.cream + '" stroke="' + COL.deep + '"/>';
    }
    svg += '</g>';
    /* the marquee bulbs round the rim (they stay still and chase) */
    svg += '<g id="bulbs">';
    for (let i = 0; i < BULBS; i++) {
      const [x, y] = polar((i * 360) / BULBS + 5, 237);
      svg += '<circle class="bulb" cx="' + x + '" cy="' + y + '" r="4.2"/>';
    }
    svg += '</g>';
    /* the hub: black with a gold ring and the CB */
    svg +=
      '<circle r="56" fill="' +
      COL.black +
      '" stroke="url(#rim)" stroke-width="6"/>' +
      '<image href="images/cb-monogram.svg" x="-32" y="-28" width="64" height="56"/>';
    $('wheel').innerHTML = svg;
  }
  function turn() {
    const t = 'rotate(' + angle + ')';
    $('spinner').setAttribute('transform', t);
    $('pegs').setAttribute('transform', t);
  }

  /* ========== The lights: a slow chase at rest, a fast one while it spins, flashing on a win ========== */
  let lightMode = 'idle',
    lightT0 = performance.now();
  function lights(mode) {
    lightMode = mode;
    lightT0 = performance.now();
  }
  function lightsFrame(now) {
    const t = (now - lightT0) / 1000;
    document.querySelectorAll('.bulb').forEach((b, i) => {
      let on;
      if (lightMode === 'idle') on = (i + Math.floor(t * 3)) % 6 < 2;
      else if (lightMode === 'spin') on = (i + Math.floor(t * 18)) % 3 === 0;
      else if (lightMode === 'win') on = Math.floor(t * 8) % 2 === i % 2;
      else if (lightMode === 'jackpot') on = Math.floor(t * 12 + i / 2) % 2 === 0;
      else on = Math.floor(t * 2) % 2 === 0 && i % 4 === 0; // a miss: a sorry little blink
      b.classList.toggle('on', on);
    });
    requestAnimationFrame(lightsFrame);
  }

  /* ========== Sound: ticks past the pegs, and a tune for each kind of win ========== */
  let ac = null;
  function tone(f, at, d, type, vol, slideTo) {
    if (!ac || muted) return;
    const o = ac.createOscillator(),
      v = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + d);
    v.gain.setValueAtTime(vol, at);
    v.gain.exponentialRampToValueAtTime(0.0005, at + d);
    o.connect(v).connect(ac.destination);
    o.start(at);
    o.stop(at + d + 0.02);
  }
  const tick = () => ac && tone(1800, ac.currentTime, 0.03, 'square', 0.05);
  const SONGS = {
    /* a little brass fanfare: up the arpeggio, a held chord, a sparkle on top */
    fanfare: t => {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.11, 0.25, 'square', 0.06));
      [784, 1047, 1319].forEach(f => tone(f, t + 0.48, 1.1, 'triangle', 0.1));
      [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, t + 0.6 + i * 0.05, 0.4, 'triangle', 0.05));
    },
    chime: t => [784, 988, 1319].forEach((f, i) => tone(f, t + i * 0.09, 0.6, 'triangle', 0.12)),
    /* a cartoon boing for the biscuit */
    boing: t => {
      tone(220, t, 0.35, 'sine', 0.25, 660);
      tone(330, t + 0.3, 0.3, 'sine', 0.15, 880);
    },
    /* the sad trombone: wah wah wah waaah */
    wahwah: t => {
      [392, 370, 349].forEach((f, i) => tone(f, t + i * 0.42, 0.38, 'sawtooth', 0.05, f * 0.97));
      tone(330, t + 1.26, 1.0, 'sawtooth', 0.05, 300);
    },
    rise: t => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.06, 0.2, 'triangle', 0.1)),
  };
  const play = name => ac && SONGS[name](ac.currentTime);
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
  /* where in its segment it stops: next to the jackpot it stops a whisker from it, for the drama */
  function landIn(i) {
    const jack = PRIZES.findIndex(p => p.tier === 'jackpot');
    if (i === (jack + 1) % N) return 0.06 + Math.random() * 0.08; // just short of the jackpot
    if (i === (jack + N - 1) % N) return 0.86 + Math.random() * 0.08; // just past it
    return 0.2 + Math.random() * 0.6; // somewhere inside the segment, never on a peg
  }
  /* the pointer flicks back as a peg passes */
  let flick = 0;
  function spin() {
    if (spinning || !$('result').hidden || spinsLeft <= 0) return;
    wake();
    spinning = true;
    $('spin').disabled = true;
    clearWin();
    lights('spin');
    const i = pick(),
      land = i * SEG + SEG * landIn(i),
      from = angle,
      turns = reduced ? 1 : 6 + Math.floor(Math.random() * 2),
      to = from + turns * 360 + ((((360 - land - (from % 360)) % 360) + 360) % 360),
      ms = reduced ? 1200 : 5800 + Math.random() * 900,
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
      landed(i);
    }
    requestAnimationFrame(frame);
  }

  /* ========== Landing: the segment lights up, the others dim, then the card ========== */
  function landed(i) {
    const p = PRIZES[i],
      tier = TIERS[p.tier];
    $('winSeg').setAttribute('d', segPath(i, 222));
    $('spinner').classList.add('landed');
    document.querySelectorAll('.seg, .label').forEach(el => el.classList.toggle('winner', +el.dataset.i === i));
    lights(p.tier === 'jackpot' ? 'jackpot' : p.tier === 'miss' || p.tier === 'joke' ? 'miss' : 'win');
    if (!p.again) {
      spinsLeft--;
      if (p.tier !== 'miss') haul.push(p);
    }
    status();
    if (p.tier === 'jackpot' && !reduced) document.body.classList.add('shake');
    setTimeout(() => show(p, tier), p.tier === 'jackpot' ? 900 : 650);
  }
  function clearWin() {
    $('spinner').classList.remove('landed');
    document.querySelectorAll('.winner').forEach(el => el.classList.remove('winner'));
    document.body.classList.remove('shake');
  }

  /* ========== The result card ========== */
  function show(p, tier) {
    const r = $('result');
    r.className = 'result tier-' + p.tier;
    $('rIcon').textContent = p.icon;
    $('rCaps').textContent = tier.caps;
    $('rPrize').textContent = p.name;
    $('rTerms').textContent = p.terms;
    $('rList').hidden = true;
    $('next').textContent = p.again ? 'SPIN AGAIN' : spinsLeft > 0 ? 'NEXT SPIN' : 'SEE YOUR HAUL';
    r.hidden = false;
    play(tier.song);
    if (tier.confetti || tier.emoji.length) confetti(tier.confetti, tier.emoji, p.tier === 'jackpot');
    $('next').focus();
  }
  /* the end of a player's go: everything they won */
  function showHaul() {
    const r = $('result');
    r.className = 'result tier-haul';
    $('rIcon').textContent = haul.some(p => p.tier === 'jackpot') ? '🏆' : '🎁';
    $('rCaps').textContent = 'YOUR HAUL';
    $('rPrize').textContent = haul.length
      ? haul.length + (haul.length === 1 ? ' prize' : ' prizes')
      : 'Better luck next time';
    $('rTerms').textContent = haul.length ? 'Show this screen at the stand to claim' : 'Thanks for playing';
    $('rList').innerHTML = haul.map(p => '<li><span>' + p.icon + '</span>' + p.name + '</li>').join('');
    $('rList').hidden = !haul.length;
    $('next').textContent = 'NEW PLAYER';
    r.hidden = false;
    play('chime');
    if (haul.length) confetti(70, [], false);
    $('next').focus();
  }
  function close() {
    $('result').hidden = true;
    document.body.classList.remove('shake');
    $('spin').disabled = spinsLeft <= 0;
    lights('idle');
  }
  function newPlayer() {
    spinsLeft = SPINS;
    haul = [];
    clearWin();
    status();
    close();
  }

  /* ========== The player's status: spins left as tokens, and the prize shelf ========== */
  function status() {
    $('tokens').innerHTML = Array.from(
      { length: SPINS },
      (_, k) => '<span class="token' + (k < spinsLeft ? ' on' : '') + '"></span>',
    ).join('');
    $('tokensLabel').textContent = spinsLeft === 1 ? '1 SPIN LEFT' : spinsLeft + ' SPINS LEFT';
    $('shelf').innerHTML = haul.length
      ? haul.map(p => '<span class="won" title="' + p.name + '">' + p.icon + '</span>').join('')
      : '<span class="empty">Your prizes land here</span>';
    $('spin').textContent = spinsLeft > 0 ? 'SPIN' : 'ALL SPUN';
  }

  /* ========== Confetti: gold and cream paper (and the prize's own emoji) bursting up and falling ========== */
  function confetti(count, emoji, big) {
    if (reduced) return;
    const cv = $('confetti'),
      g = cv.getContext('2d'),
      w = (cv.width = innerWidth),
      h = (cv.height = innerHeight),
      shower = emoji.length ? (big ? 40 : 14) : 0,
      bits = [];
    for (let k = 0; k < count + shower; k++) {
      const emo = k >= count,
        burst = !emo && k % 2 === 0; // half burst up from the middle, half rain from the top
      bits.push({
        x: burst ? w / 2 + (Math.random() - 0.5) * 80 : Math.random() * w,
        y: burst ? h * 0.55 : -20 - Math.random() * h * 0.5,
        vx: burst ? (Math.random() - 0.5) * 900 : -30 + Math.random() * 60,
        vy: burst ? -500 - Math.random() * 600 : 80 + Math.random() * 160,
        r: Math.random() * 6,
        vr: -6 + Math.random() * 12,
        s: emo ? 26 + Math.random() * 14 : 5 + Math.random() * 6,
        c: [COL.gold, COL.cream, COL.pale][Math.floor(Math.random() * 3)],
        e: emo ? emoji[Math.floor(Math.random() * emoji.length)] : null,
      });
    }
    const t0 = performance.now(),
      life = big ? 5200 : 3600;
    let last = t0;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      g.clearRect(0, 0, w, h);
      for (const b of bits) {
        b.vy += 700 * dt * (b.e ? 0.35 : 1); // gravity, gentler on the emoji
        b.vx *= 0.99;
        b.x += b.vx * dt;
        b.y += Math.min(b.vy, b.e ? 260 : 420) * dt;
        b.r += b.vr * dt;
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.e ? b.r * 0.15 : b.r);
        if (b.e) {
          g.font = b.s + 'px serif';
          g.textAlign = 'center';
          g.fillText(b.e, 0, 0);
        } else {
          g.fillStyle = b.c;
          g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2 + Math.abs(Math.sin(b.r)) * b.s * 0.5);
        }
        g.restore();
      }
      if (now - t0 < life && !$('result').hidden) requestAnimationFrame(frame);
      else g.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(frame);
  }

  /* ========== The odds table ========== */
  $('oddsTable').innerHTML =
    '<thead><tr><th>Prize</th><th class="n">Weight</th><th class="n">Chance</th></tr></thead><tbody>' +
    PRIZES.map(
      p =>
        '<tr><td>' +
        p.icon +
        ' ' +
        p.name +
        '</td><td class="n">' +
        p.weight +
        '</td><td class="n">' +
        Math.round((p.weight / TOTAL) * 100) +
        '%</td></tr>',
    ).join('') +
    '</tbody>';

  /* ========== Controls: the button, a tap on the wheel, Space or Enter ========== */
  $('spin').addEventListener('click', spin);
  $('wheelBox').addEventListener('click', spin);
  $('next').addEventListener('click', () => {
    const label = $('next').textContent;
    if (label === 'NEW PLAYER') return newPlayer();
    if (label === 'SEE YOUR HAUL') return showHaul();
    close();
    if (label === 'SPIN AGAIN') spin();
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
  status();
  requestAnimationFrame(lightsFrame);
}
