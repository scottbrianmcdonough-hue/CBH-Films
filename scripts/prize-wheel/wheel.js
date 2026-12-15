/* Prize wheel: draws the wheel, picks a prize by its odds, spins to it, celebrates, and keeps each player's haul.
   Everything sits in one block so nothing leaks into the page. */
{
  /* ========== The prizes ==========
     Made up prizes until the real ones are agreed (Scott, 11 Dec: "just make them up for now").
     name: on the result card; wheel: its two lines on the wheel; icon: its line drawing (ICONS, below), on the wheel,
     the card and the shelf;
     terms: the line under it; weight: its share of the spins (weight 6 comes up six times as often as weight 1);
     tier: how big the celebration is (jackpot, big, treat, joke, miss, again); again: the spin isn't used up.
     id: its name in the shared stock (never change it once the wheel is live); limit: how many can be won in all, on
     every screen together, until stock is reset (leave it out for no limit). Staff can change limits and weights on
     the page itself (Staff settings, under Prizes and odds), which overrides the numbers here.
     The jackpot sits at the top of the list (segment 0) with "So close" beside it, for the near misses. */
  const PRIZES = [
    {
      id: 'night',
      name: 'A night for two',
      limit: 2,
      wheel: ['A NIGHT', 'FOR TWO'],
      icon: 'trophy',
      terms: 'Dinner, bed and breakfast at a hotel of your choice',
      weight: 1,
      tier: 'jackpot',
    },
    {
      id: 'close',
      name: 'So close!',
      wheel: ['SO', 'CLOSE'],
      icon: 'target',
      terms: 'Not this time. The jackpot was right there.',
      weight: 3,
      tier: 'miss',
    },
    {
      id: 'biscuit',
      name: 'A biscuit',
      wheel: ['A', 'BISCUIT'],
      icon: 'biscuit',
      terms: 'Hand picked from the tea tray. A very good biscuit.',
      weight: 5,
      tier: 'joke',
    },
    {
      id: 'fizz',
      name: 'A bottle of fizz',
      limit: 10,
      wheel: ['BOTTLE', 'OF FIZZ'],
      icon: 'fizz',
      terms: 'On ice in your room when you arrive',
      weight: 3,
      tier: 'big',
    },
    {
      id: 'checkout',
      name: 'Late checkout',
      wheel: ['LATE', 'CHECKOUT'],
      icon: 'key',
      terms: 'Stay till 2pm. Hit snooze.',
      weight: 4,
      tier: 'treat',
    },
    {
      id: 'tea',
      name: 'Afternoon tea for two',
      limit: 10,
      wheel: ['AFTERNOON', 'TEA'],
      icon: 'tea',
      terms: 'Scones, cakes and a pot of tea, on your next stay',
      weight: 3,
      tier: 'big',
    },
    {
      id: 'again',
      name: 'Spin again',
      wheel: ['SPIN', 'AGAIN'],
      icon: 'again',
      terms: "This one's on the house",
      weight: 4,
      tier: 'again',
      again: true,
    },
    {
      id: 'spa',
      name: 'A spa treat',
      limit: 5,
      wheel: ['SPA', 'TREAT'],
      icon: 'lotus',
      terms: 'A treatment for one on your next stay',
      weight: 2,
      tier: 'big',
    },
    {
      id: 'upgrade',
      name: 'A room upgrade',
      wheel: ['ROOM', 'UPGRADE'],
      icon: 'upgrade',
      terms: 'Moved up to a better room on your next stay',
      weight: 4,
      tier: 'treat',
    },
    {
      id: 'nexttime',
      name: 'Better luck next time',
      wheel: ['BETTER LUCK', 'NEXT TIME'],
      icon: 'clover',
      caps: 'NOT THIS TIME', // its own line on the card in place of the tier's
      terms: 'Not a winner this time. Thanks for playing.',
      weight: 4,
      tier: 'miss',
    },
    {
      id: 'breakfast',
      name: 'Breakfast in bed',
      wheel: ['BREAKFAST', 'IN BED'],
      icon: 'egg',
      terms: 'Delivered to your door, on your next stay',
      weight: 3,
      tier: 'treat',
    },
  ];
  const SPINS = 3; // spins a player gets ("Spin again" doesn't use one up)

  /* ========== The icons ==========
     Gold line drawings on a 24 unit grid, paths only (so the confetti can draw them too). They replace emoji, which
     every system draws in its own colours (Scott, 11 Dec: Windows' purple bed and blue arrows clashed). */
  const circ = (x, y, r) =>
    'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0';
  const ICONS = {
    trophy: 'M7 4h10v5a5 5 0 0 1-10 0z M7 6H4.5a3 3 0 0 0 3 4.5 M17 6h2.5a3 3 0 0 1-3 4.5 M12 14v4 M8 20.5h8 M9.5 18h5',
    target: circ(12, 12, 9) + circ(12, 12, 5.2) + circ(14.6, 9.6, 1.1), // a dart just off the bullseye
    biscuit:
      circ(12, 12, 8.5) +
      circ(9, 9, 0.7) +
      circ(14.6, 8.6, 0.7) +
      circ(15.2, 14, 0.7) +
      circ(9.8, 15, 0.7) +
      circ(12.2, 11.8, 0.7),
    fizz:
      'M9 2.5h6l-.4 6a2.6 2.6 0 0 1-5.2 0z M12 11.2v8 M8.8 20.5h6.4 M18.5 3.5v3.5 M16.75 5.25h3.5' +
      circ(11.4, 5, 0.5) +
      circ(12.8, 7.2, 0.5),
    key: circ(7, 12, 4) + circ(7, 12, 1.2) + 'M11 12h10.5 M17.5 12v3.2 M20.5 12v3.2',
    tea: 'M4 10h12v3a6 6 0 0 1-12 0z M16 11.2h1.3a2.4 2.4 0 0 1 0 4.8h-1.8 M3 21h16 M8 2.8c-1 1.2 1 2.3 0 3.6 M12 2.8c-1 1.2 1 2.3 0 3.6',
    again: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3 M19.6 2.8v4.4h-4.4',
    lotus:
      'M12 4.5c3 3 3 9.5 0 13.5c-3-4-3-10.5 0-13.5z M12 18c-4.5 0-8.5-3-9.5-8.5c4.5 0 7.5 2.5 9.5 8.5z M12 18c4.5 0 8.5-3 9.5-8.5c-4.5 0-7.5 2.5-9.5 8.5z M6 21h12',
    upgrade: 'M2.5 20V9 M2.5 16h19v4 M21.5 16v-3a2 2 0 0 0-2-2H10v5 M4.5 13.5h3.5 M15.5 8V2.5 M13 5l2.5-2.5L18 5',
    egg: 'M12 4c4 0 4.5 3 7 4.5s1.5 7-2 8.5-4.5 4-8.5 2.5-5.5-4.5-4.5-8 3.5-7.5 8-7.5z' + circ(11.5, 12, 3),
    gift: 'M4 9.5h16v4H4z M5.5 13.5h13V21h-13z M12 9.5V21 M12 9.5c-2-4-6.5-4-6.5-1.5S9.5 9.5 12 9.5z M12 9.5c2-4 6.5-4 6.5-1.5S14.5 9.5 12 9.5z',
    clover: // four leaves and a stem, for luck
      circ(12, 6.2, 3.4) + circ(16.6, 10.6, 3.4) + circ(12, 15, 3.4) + circ(7.4, 10.6, 3.4) + 'M12 18.4c0 1.8.8 3.2 2.6 4.2',
    sparkle: 'M12 2c.8 5.2 4.8 9.2 10 10c-5.2.8-9.2 4.8-10 10c-.8-5.2-4.8-9.2-10-10c5.2-.8 9.2-4.8 10-10z',
  };
  /* an icon as a small inline svg, coloured by the text around it */
  const svgIcon = name =>
    '<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONS[name] + '"/></svg>';

  /* what the card says for each tier, and how big the party is */
  const TIERS = {
    jackpot: { caps: 'JACKPOT!', confetti: 260, emoji: ['trophy', 'sparkle', 'fizz'], song: 'fanfare' },
    big: { caps: 'WOW!', confetti: 160, emoji: ['sparkle'], song: 'fanfare' },
    treat: { caps: 'NICE ONE!', confetti: 90, emoji: [], song: 'chime' },
    joke: { caps: "WELL, IT'S SOMETHING", confetti: 0, emoji: ['biscuit'], song: 'boing' },
    miss: { caps: 'OOOH, SO CLOSE', confetti: 0, emoji: [], song: 'wahwah' },
    again: { caps: 'ONE MORE GO!', confetti: 40, emoji: [], song: 'rise' },
  };

  /* ========== Setup ========== */
  const $ = id => document.getElementById(id);
  const N = PRIZES.length,
    SEG = 360 / N,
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
    return `M0 0 L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z`;
  }
  function draw() {
    const R = 222;
    /* the rim's gold gradient, the jackpot's cream one, the rim and the black face */
    let svg = `
      <defs>
        <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${COL.pale}"/>
          <stop offset=".5" stop-color="${COL.gold}"/>
          <stop offset="1" stop-color="${COL.deep}"/>
        </linearGradient>
        <radialGradient id="jack">
          <stop offset=".3" stop-color="${COL.cream}"/>
          <stop offset="1" stop-color="${COL.pale}"/>
        </radialGradient>
      </defs>
      <circle r="248" fill="url(#rim)"/>
      <circle r="226" fill="${COL.black}"/>
      <g id="spinner">`;
    /* the segments, black and gold in turn (the jackpot in cream), each with its prize in two lines along the radius
       (a group wheel.js turns over so it always reads the right way up) and its icon near the rim (kept upright) */
    let icons = '';
    PRIZES.forEach((p, i) => {
      const jackpot = p.tier === 'jackpot',
        dark = !jackpot && i % 2 === 1,
        mid = i * SEG + SEG / 2 - 90,
        size = Math.max(...p.wheel.map(l => l.length)) > 7 ? 14 : 17,
        ink = dark ? COL.gold : COL.black,
        lines = p.wheel.map((l, k) => `<text x="127" y="${k ? 14 : -4}" text-anchor="middle">${l}</text>`).join(''),
        [ix, iy] = polar(mid + 90, 199);
      svg += `
        <path class="seg" data-i="${i}" d="${segPath(i, R)}" stroke="${COL.deep}" stroke-width="1"
          fill="${jackpot ? 'url(#jack)' : dark ? COL.lacquer : COL.gold}"/>
        <g class="label" data-i="${i}" transform="rotate(${mid})" fill="${ink}" font-size="${size}">
          <g class="words">
            ${lines}
            <text class="gone-tag" x="127" y="33" text-anchor="middle" fill="${COL.cream}">ALL GONE</text>
          </g>
        </g>`;
      icons += `
        <g class="glyph label" data-i="${i}" data-x="${ix}" data-y="${iy}" stroke="${ink}">
          <path d="${ICONS[p.icon]}"/>
        </g>`;
    });
    svg += icons;
    /* the winning segment's glow, laid over it when it lands */
    svg += '<path id="winSeg" class="win-seg" d=""/></g>';
    /* the pegs, one at each boundary near the edge (they turn with the wheel) */
    svg += '<g id="pegs">';
    for (let i = 0; i < N; i++) {
      const [x, y] = polar(i * SEG, 214);
      svg += `<circle cx="${x}" cy="${y}" r="4.5" fill="${COL.cream}" stroke="${COL.deep}"/>`;
    }
    svg += '</g>';
    /* the marquee bulbs round the rim (they stay still and chase) */
    svg += '<g id="bulbs">';
    for (let i = 0; i < BULBS; i++) {
      const [x, y] = polar((i * 360) / BULBS + 5, 237);
      svg += `<circle class="bulb" cx="${x}" cy="${y}" r="4.2"/>`;
    }
    svg += '</g>';
    /* the hub: black with a gold ring and the CB */
    svg += `
      <circle r="56" fill="${COL.black}" stroke="url(#rim)" stroke-width="6"/>
      <image href="images/cb-monogram.svg" x="-32" y="-28" width="64" height="56"/>`;
    $('wheel').innerHTML = svg;
  }
  function turn() {
    const t = 'rotate(' + angle + ')';
    $('spinner').setAttribute('transform', t);
    $('pegs').setAttribute('transform', t);
    upright();
  }
  /* keep it all readable wherever the wheel stops: each icon turns against the wheel so it stays upright, and a
     label on the left half turns over to read from the rim in. A label only turns over once it is well past the top
     or bottom, so the one under the pointer never flips as the wheel settles. */
  function upright() {
    document
      .querySelectorAll('#spinner .glyph')
      .forEach(g =>
        g.setAttribute(
          'transform',
          'translate(' + g.dataset.x + ' ' + g.dataset.y + ') rotate(' + -angle + ') scale(1.35) translate(-12 -12)',
        ),
      );
    document.querySelectorAll('#spinner .words').forEach((w, i) => {
      const a = ((((i + 0.5) * SEG + angle) % 360) + 360) % 360; // where its middle is now, clockwise from the top
      if (a > 20 && a < 160) w.classList.remove('over');
      else if (a > 200 && a < 340) w.classList.add('over');
    });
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

  /* ========== Prize stock, shared by every screen ==========
     On claude.ai the page keeps its stock in the artifact's database, so every device playing the wheel draws from
     the same prizes: config/wheel holds the round and any limits and weights staff have set; wins holds one document a
     limited prize won, named after its slot (night--r1--1, night--r1--2, ...). A screen claims a slot by taking a
     short lease on it, checking it is still empty and filling it, so two screens can never win the same one. Resetting
     the stock starts a new round. The downloaded file has no database: limits are off there. */
  const TAB = Math.random().toString(36).slice(2); // this screen, for leases
  const stock = {
    mode: typeof window.claude?.use === 'function' ? 'loading' : 'off', // off, loading, live, unreachable, nodb
    db: null,
    canWrite: null, // true, false, or null (not told: let a refused write decide)
    config: null, // config/wheel as last read
    wins: [], // every document in wins
    seen: { config: false, wins: false }, // each has answered from the store
  };
  const round = () => (stock.config && +stock.config.round) || 1;
  const weightOf = p => {
    const w = stock.config && stock.config.weights && stock.config.weights[p.id];
    return w != null && isFinite(w) && w >= 0 ? +w : p.weight;
  };
  const limitOf = p => {
    if (stock.mode === 'off') return null;
    const l = stock.config && stock.config.limits;
    const v = l && p.id in l ? l[p.id] : p.limit;
    return v == null || v === '' || !isFinite(v) ? null : Math.max(0, Math.floor(+v));
  };
  const wonOf = p => stock.wins.filter(w => w.prize === p.id && w.round === round()).length;
  const leftOf = p => (limitOf(p) == null ? Infinity : Math.max(0, limitOf(p) - wonOf(p)));
  /* sold out: shown on the wheel only once the stock has answered */
  const soldOut = p => stock.mode === 'live' && leftOf(p) <= 0;
  /* can this screen land on it? a limited prize needs the live stock and a screen allowed to write to it */
  const available = p => limitOf(p) == null || (stock.mode === 'live' && stock.canWrite !== false && leftOf(p) > 0);
  const slotId = (p, k) => p.id + '--r' + round() + '--' + k;

  async function connect() {
    if (stock.mode === 'off') return refresh();
    const timer = setTimeout(() => {
      if (stock.mode === 'loading') ((stock.mode = 'unreachable'), refresh());
    }, 10000);
    let db = null,
      user = null;
    try {
      [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    } catch (e) {}
    if (!db) {
      clearTimeout(timer);
      stock.mode = 'nodb';
      return refresh();
    }
    stock.db = db;
    if (user) {
      user.can('data.write').then(v => ((stock.canWrite = v), refresh()));
      user.canEdit().then(v => ($('staffOpen').hidden = !v));
    }
    const answered = () => {
      if (stock.seen.config && stock.seen.wins) (clearTimeout(timer), (stock.mode = 'live'));
      refresh();
    };
    const lost = () => {
      clearTimeout(timer);
      if (stock.mode !== 'live') stock.mode = 'unreachable';
      refresh();
    };
    db.doc('config/wheel').onSnapshot(snap => {
      stock.config = snap.exists ? snap.data() : null;
      if (!snap.metadata.fromCache) stock.seen.config = true;
      answered();
    }, lost);
    db.collection('wins').onSnapshot(snap => {
      stock.wins = snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
      if (!snap.metadata.fromCache) stock.seen.wins = true;
      answered();
    }, lost);
  }

  /* claim one slot of a limited prize; true if this screen got it */
  async function claim(p, late) {
    const taken = new Set(stock.wins.map(w => w.id));
    for (let k = 1; k <= limitOf(p); k++) {
      const id = slotId(p, k);
      if (taken.has(id)) continue;
      const ref = stock.db.doc('wins/' + id);
      const lease = await ref.acquire({ holder: TAB, ttlMs: 5000 });
      if (!lease.acquired) continue; // another screen is claiming this one: try the next
      if ((await ref.get()).exists) continue;
      if (late.yes) return false; // the spin gave up waiting: leave the slot for someone else
      await ref.set({ prize: p.id, round: round(), slot: k, at: new Date().toISOString() });
      return true;
    }
    return false;
  }
  /* a claim that gives up after six seconds, or on any error (a refused write means this screen can't claim) */
  function claimSoon(p) {
    const late = { yes: false };
    return Promise.race([
      claim(p, late).catch(e => {
        if (e && e.code === 'invalid_argument') ((stock.canWrite = false), refresh());
        return false;
      }),
      new Promise(r => setTimeout(() => ((late.yes = true), r(false)), 6000)),
    ]);
  }

  /* ========== Picking and spinning ========== */
  /* a prize by its odds, from the ones still to be won */
  function pick(pool) {
    const total = pool.reduce((s, i) => s + weightOf(PRIZES[i]), 0);
    if (!total) return pool[Math.floor(Math.random() * pool.length)];
    let r = Math.random() * total;
    for (const i of pool) if ((r -= weightOf(PRIZES[i])) < 0) return i;
    return pool[pool.length - 1];
  }
  /* the prize this spin lands on: a limited one only once its slot is claimed, otherwise pick again without it */
  async function decide() {
    const tried = new Set();
    for (;;) {
      const pool = PRIZES.map((p, i) => i).filter(i => !tried.has(i) && available(PRIZES[i]));
      if (!pool.length)
        return Math.max(
          0,
          PRIZES.findIndex(p => p.tier === 'miss'),
        );
      const i = pick(pool);
      if (limitOf(PRIZES[i]) == null || (await claimSoon(PRIZES[i]))) return i;
      tried.add(i);
    }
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
    /* the wheel leaves the hand at once and turns at full speed while the prize is decided (a limited prize is
       claimed from the shared stock first), then eases out onto it: a long slow finish matched to that speed */
    const v0 = reduced ? 0.45 : 1.6 + Math.random() * 0.2, // degrees a millisecond
      ease = t => 1 - Math.pow(1 - t, 4);
    let i = null,
      settle = null,
      last = performance.now(),
      pegAt = Math.floor(angle / SEG);
    decide().then(k => (i = k));
    function frame(now) {
      if (!settle && i !== null) {
        const land = i * SEG + SEG * landIn(i);
        let D = (((360 - land - (angle % 360)) % 360) + 360) % 360;
        while ((4 * D) / v0 < (reduced ? 900 : 4500)) D += 360; // quartic ease out starts at 4D/T: match v0
        if (!reduced && Math.random() < 0.5) D += 360;
        settle = { from: angle, D, ms: (4 * D) / v0, t0: now };
      }
      let t = 0;
      if (settle) {
        t = Math.min(1, (now - settle.t0) / settle.ms);
        angle = settle.from + settle.D * ease(t);
      } else angle += v0 * (now - last);
      last = now;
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
    $('rIcon').innerHTML = svgIcon(p.icon);
    $('rCaps').textContent = p.caps || tier.caps;
    $('rPrize').textContent = p.name;
    $('rTerms').textContent = p.terms;
    $('rList').hidden = true;
    $('rClaim').hidden = true;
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
    $('rIcon').innerHTML = svgIcon(haul.some(p => p.tier === 'jackpot') ? 'trophy' : 'gift');
    $('rCaps').textContent = 'YOUR HAUL';
    $('rPrize').textContent = haul.length
      ? haul.length + (haul.length === 1 ? ' prize' : ' prizes')
      : 'Better luck next time';
    $('rTerms').textContent = haul.length ? 'Show this screen to our team to claim your prizes' : 'Thanks for playing';
    $('rList').innerHTML = haul.map(p => '<li><span>' + svgIcon(p.icon) + '</span>' + p.name + '</li>').join('');
    $('rList').hidden = !haul.length;
    showClaim();
    $('next').textContent = 'NEW PLAYER';
    r.hidden = false;
    play('chime');
    if (haul.length) confetti(70, [], false);
    $('next').focus();
  }
  /* ========== The claim: a code for this go, and a QR holding the code, the time and the prizes ========== */
  const CODE_CHARS = 'ACDEFGHJKMNPQRTUVWXY34679'; // no 0/O, 1/I/L, 2/Z, 5/S, 8/B: easy to read out
  function claimCode() {
    const n = new Uint32Array(6);
    crypto.getRandomValues(n);
    const c = Array.from(n, v => CODE_CHARS[v % CODE_CHARS.length]).join('');
    return c.slice(0, 3) + ' ' + c.slice(3);
  }
  function showClaim() {
    const box = $('rClaim');
    box.hidden = !haul.length;
    if (!haul.length) return;
    const code = claimCode();
    const now = new Date();
    const when =
      now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) +
      ', ' +
      now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    $('rCode').textContent = code;
    $('rWhen').textContent = 'Won ' + when;
    $('rQr').innerHTML = '';
    if (typeof qrcode !== 'function') return void ($('rQr').hidden = true); // the library didn't load: the code alone
    const text = ['Classic British Hotels prize claim', 'Code ' + code, 'Won ' + when]
      .concat(haul.map(p => p.name))
      .join('\n');
    const qr = qrcode(0, 'M');
    qr.addData(unescape(encodeURIComponent(text))); // UTF-8 bytes
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += 'M' + x + ' ' + y + 'h1v1h-1z';
    $('rQr').innerHTML =
      '<svg viewBox="-3 -3 ' + (n + 6) + ' ' + (n + 6) + '" shape-rendering="crispEdges"><path d="' + d + '"/></svg>';
    $('rQr').hidden = false;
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
      ? haul.map(p => '<span class="won" title="' + p.name + '">' + svgIcon(p.icon) + '</span>').join('')
      : '<span class="empty">Your prizes land here</span>';
    $('spin').textContent = spinsLeft > 0 ? 'SPIN' : 'ALL SPUN';
  }

  /* ========== Confetti: gold and cream paper (and the prize's own icon) bursting up and falling ========== */
  const PATHS = Object.fromEntries(Object.entries(ICONS).map(([k, d]) => [k, new Path2D(d)]));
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
        b.vy += 700 * dt * (b.e ? 0.35 : 1); // gravity, gentler on the icons
        b.vx *= 0.99;
        b.x += b.vx * dt;
        b.y += Math.min(b.vy, b.e ? 260 : 420) * dt;
        b.r += b.vr * dt;
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.e ? b.r * 0.15 : b.r);
        if (b.e) {
          g.scale(b.s / 24, b.s / 24);
          g.translate(-12, -12);
          g.strokeStyle = COL.gold;
          g.lineWidth = 1.6;
          g.lineJoin = g.lineCap = 'round';
          g.stroke(PATHS[b.e]);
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

  /* ========== The odds table and the stock ==========
     Chance is among the prizes still to be won; Left counts down on every screen at once. */
  const NOTES = {
    off: 'Prize limits are off in this copy. Play the online link to share prize stock across screens.',
    loading: 'Checking prize stock…',
    live: 'Prize stock is live: every screen draws from the same prizes.',
    readonly: 'Limited prizes need this screen signed in to claude.ai with Contributor access or above.',
    unreachable: "Can't reach the prize stock yet, so limited prizes are paused on this screen.",
    nodb: 'Limited prizes need this screen signed in to claude.ai with Contributor access or above.',
  };
  function refresh() {
    /* the wheel: sold out segments dim and say so */
    PRIZES.forEach((p, i) => {
      const gone = soldOut(p);
      document.querySelectorAll('#spinner [data-i="' + i + '"]').forEach(el => el.classList.toggle('gone', gone));
    });
    /* the table */
    const pool = PRIZES.filter(available),
      total = pool.reduce((s, p) => s + weightOf(p), 0);
    const rows = PRIZES.map(p => {
      const l = limitOf(p),
        chance = available(p) && total ? Math.round((weightOf(p) / total) * 100) + '%' : '0%',
        left = l == null ? 'No limit' : stock.mode === 'live' ? `${leftOf(p)} of ${l}` : l;
      return `
        <tr${soldOut(p) ? ' class="gone"' : ''}>
          <td>${svgIcon(p.icon)} ${p.name}</td>
          <td class="n">${weightOf(p)}</td>
          <td class="n">${chance}</td>
          <td class="n">${left}</td>
        </tr>`;
    }).join('');
    $('oddsTable').innerHTML = `
      <thead>
        <tr><th>Prize</th><th class="n">Weight</th><th class="n">Chance</th><th class="n">Left</th></tr>
      </thead>
      <tbody>${rows}</tbody>`;
    $('stockNote').textContent = NOTES[stock.mode === 'live' && stock.canWrite === false ? 'readonly' : stock.mode];
    if (!$('staff').hidden) staffRows();
  }

  /* ========== Staff settings: limits, weights and a reset, for Editors of the page ========== */
  function staffRows() {
    const box = $('staffRows');
    if (box.contains(document.activeElement)) return; // never redraw under someone typing
    const number = 'type="number" min="0" step="1" inputmode="numeric"';
    box.innerHTML = PRIZES.map(p => {
      const limit = limitOf(p) == null ? '' : limitOf(p);
      return `
        <tr>
          <td>${svgIcon(p.icon)} ${p.name}</td>
          <td><input ${number} data-w="${p.id}" value="${weightOf(p)}" aria-label="Weight for ${p.name}"></td>
          <td><input ${number} data-l="${p.id}" value="${limit}" placeholder="None" aria-label="Limit for ${p.name}"></td>
          <td class="n">${wonOf(p)}</td>
        </tr>`;
    }).join('');
  }
  function staffSay(text) {
    $('staffMsg').textContent = text;
  }
  $('staffOpen').addEventListener('click', () => {
    staffRows();
    staffSay('Round ' + round() + '. Leave a limit empty for no limit.');
    $('staff').hidden = false;
  });
  $('staffClose').addEventListener('click', () => ($('staff').hidden = true));
  $('staffSave').addEventListener('click', async () => {
    const weights = {},
      limits = {};
    $('staffRows')
      .querySelectorAll('input')
      .forEach(el => {
        const v = el.value.trim();
        if (el.dataset.w) weights[el.dataset.w] = v === '' ? 0 : Math.max(0, +v);
        else limits[el.dataset.l] = v === '' ? null : Math.max(0, Math.floor(+v));
      });
    try {
      await stock.db.doc('config/wheel').set({ round: round(), weights, limits });
      staffSay('Saved. Every screen has the new odds and limits.');
    } catch (e) {
      staffSay("Couldn't save: " + (e && e.message ? e.message : 'try again'));
    }
  });
  $('staffReset').addEventListener('click', async () => {
    if (!confirm('Put every limited prize back in stock? Prizes already won stay won.')) return;
    const old = round(),
      cfg = Object.assign({}, stock.config || {});
    try {
      await stock.db.doc('config/wheel').set(Object.assign(cfg, { round: old + 1 }));
      staffSay('Stock reset. Round ' + (old + 1) + ' has every limited prize.');
      /* tidy away the last round's slots (the new round no longer counts them either way) */
      for (const w of stock.wins.filter(w => w.round <= old)) await stock.db.doc('wins/' + w.id).delete();
    } catch (e) {
      staffSay("Couldn't reset: " + (e && e.message ? e.message : 'try again'));
    }
  });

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
    $('sound').textContent = muted ? 'UNMUTE' : 'MUTE'; // says what a press does (Lee, 15 Dec)
    $('sound').setAttribute('aria-pressed', String(muted));
  });
  /* ========== The opening ident: CBH presents ==========
     As the page opens, the same as the road trip games' (Scott, 15 Dec): the full logo develops from big pixels to sharp,
     then "presents", and it fades to the wheel, about four seconds, each moment with its own sound. Browsers keep sound
     asleep until a tap, so where it is still asleep the ident first asks for one (CLICK or TAP TO ENTER). During the
     ident a tap, a click or a key skips it. */
  const INTRO = { steps: [4, 7, 12, 22], every: 0.16, sharp: 0.8, presents: 2.0, out: 3.4, fade: 0.5 }, // seconds
    KEY = 60, // the ident's key as a MIDI note: C, the fanfare's key
    intro = $('intro'),
    iMark = $('iMark'),
    ig = iMark.getContext('2d'),
    iBlk = document.createElement('canvas'),
    ib = iBlk.getContext('2d'),
    logo = document.querySelector('.head .logo'),
    introImg = new Image(),
    introAspect = +logo.getAttribute('height') / +logo.getAttribute('width') || 1;
  introImg.src = logo.src;
  let introOn = false,
    introWait = false,
    introTimers = [],
    introBus = null;
  /* the logo n blocks across, or sharp (n = 0), at its own proportions */
  function introMark(n) {
    const r = Math.min(2, devicePixelRatio || 1),
      w = Math.round((iMark.clientWidth || 160) * r),
      h = Math.round(w * introAspect);
    iMark.width = w;
    iMark.height = h;
    if (!n) {
      ig.imageSmoothingEnabled = true;
      ig.imageSmoothingQuality = 'high';
      ig.drawImage(introImg, 0, 0, w, h);
      return;
    }
    const rows = Math.max(1, Math.round((n * h) / w));
    iBlk.width = n;
    iBlk.height = rows;
    ib.clearRect(0, 0, n, rows);
    ib.imageSmoothingQuality = 'high';
    ib.drawImage(introImg, 0, 0, n, rows);
    ig.imageSmoothingEnabled = false;
    ig.drawImage(iBlk, 0, 0, n, rows, 0, 0, w, h);
  }
  /* ---------- the ident's sound: all through one bus, so a skip can fade it out ---------- */
  const midi = m => 440 * Math.pow(2, (m - 69) / 12);
  function introTone(m, t, d, type, vol, slide) {
    const o = ac.createOscillator(),
      v = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(midi(m), t);
    if (slide) o.frequency.exponentialRampToValueAtTime(midi(m) * slide, t + d);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(introBus);
    o.start(t);
    o.stop(t + d + 0.02);
  }
  /* a sparkle as the logo turns sharp: noise through a filter sweeping up, then away */
  function introSparkle(t) {
    const len = 0.9,
      buf = ac.createBuffer(1, Math.round(ac.sampleRate * len), ac.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      v = ac.createGain();
    src.buffer = buf;
    f.type = 'bandpass';
    f.Q.value = 6;
    f.frequency.setValueAtTime(2500, t);
    f.frequency.exponentialRampToValueAtTime(9000, t + len);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(0.05, t + 0.05);
    v.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(v).connect(introBus);
    src.start(t);
    src.stop(t + len);
  }
  /* the whole score of the ident, laid on the sound's clock from now */
  function introScore() {
    introBus = ac.createGain();
    introBus.connect(ac.destination);
    const t0 = ac.currentTime + 0.03,
      t = t0 + INTRO.sharp;
    /* each pixel step: a chip note climbing the chord, with a little lift */
    [0, 4, 7, 12].forEach((s, i) => introTone(KEY + s, t0 + i * INTRO.every, 0.12, 'square', 0.045, 1.015));
    /* sharp: a low thump, a bright ping, the chord ringing out, and the sparkle */
    introTone(KEY - 12, t, 0.5, 'triangle', 0.16, 0.5);
    introTone(KEY + 24, t, 0.22, 'square', 0.03);
    [12, 16, 19, 24].forEach((s, i) => introTone(KEY + s, t + i * 0.025, 1.8, 'triangle', 0.05));
    introSparkle(t);
    /* "presents": two soft bell notes, then the root low as it all fades */
    introTone(KEY + 19, t0 + INTRO.presents, 1.1, 'triangle', 0.05);
    introTone(KEY + 24, t0 + INTRO.presents + 0.14, 1.4, 'triangle', 0.045);
    introTone(KEY, t0 + INTRO.presents + 0.14, 1.6, 'triangle', 0.06);
  }
  const introAt = (sec, fn) => introTimers.push(setTimeout(fn, sec * 1000));
  function runIntro() {
    introOn = true;
    intro.hidden = false;
    $('iEnter').textContent = (matchMedia('(pointer: coarse)').matches ? 'TAP' : 'CLICK') + ' TO ENTER';
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
    if (ac && ac.state !== 'running') {
      introWait = true;
      intro.classList.add('enter'); // the sound is asleep: ask for a tap first
      return;
    }
    introPlay();
  }
  /* the tap or key that wakes the sound (it has to be inside the gesture), then the ident */
  function introEnter() {
    if (!introWait) return;
    introWait = false;
    intro.classList.remove('enter');
    let woke = Promise.resolve();
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') woke = ac.resume();
    } catch (e) {}
    /* waits for the sound to wake, but never more than half a second */
    Promise.race([woke.catch(() => {}), new Promise(r => setTimeout(r, 500))]).then(introPlay);
  }
  function introPlay() {
    const go = () => {
      if (!introOn) return;
      if (!muted && ac && ac.state === 'running') introScore();
      if (reduced) {
        introMark(0);
        $('iPresents').classList.add('show');
        introAt(2.6, skipIntro);
        return;
      }
      INTRO.steps.forEach((n, i) => introAt(i * INTRO.every, () => introMark(n)));
      introAt(INTRO.sharp, () => {
        introMark(0);
        intro.classList.add('glow');
      });
      introAt(INTRO.presents, () => $('iPresents').classList.add('show'));
      introAt(INTRO.out, skipIntro);
    };
    introImg.decode ? introImg.decode().then(go, go) : (introImg.onload = go);
  }
  /* fade to the wheel (a tap or a key ends it early); its sound fades with it */
  function skipIntro() {
    if (!introOn || introWait || intro.classList.contains('out')) return;
    introTimers.forEach(clearTimeout);
    introTimers = [];
    intro.classList.add('out');
    if (introBus && ac) {
      const t = ac.currentTime;
      introBus.gain.cancelScheduledValues(t);
      introBus.gain.setValueAtTime(introBus.gain.value, t);
      introBus.gain.linearRampToValueAtTime(0, t + INTRO.fade);
    }
    introAt(INTRO.fade, () => {
      intro.hidden = true;
      introOn = false;
      $('spin').focus();
    });
  }
  /* a press never reaches the wheel underneath; a click (as a tap ends, when iPhones allow sound) enters */
  intro.addEventListener('pointerdown', e => {
    e.stopPropagation();
    if (!introWait) skipIntro();
  });
  intro.addEventListener('click', introEnter);
  /* a key wakes the sound and plays the ident, or skips it, and never spins the wheel behind it */
  addEventListener(
    'keydown',
    e => {
      if (!introOn) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (introWait) introEnter();
      else skipIntro();
    },
    true,
  );

  addEventListener('keydown', e => {
    if (e.code !== 'Space' && e.code !== 'Enter') return;
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'SUMMARY') return; // the focused button does its own job
    if (!$('staff').hidden || e.target.tagName === 'INPUT') return; // staff are typing
    e.preventDefault();
    if (!$('result').hidden) $('next').click();
    else spin();
  });

  draw();
  turn();
  status();
  refresh();
  connect();
  requestAnimationFrame(lightsFrame);
  runIntro();
}
