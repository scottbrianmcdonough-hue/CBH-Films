/* The Wild Atlantic Tour, the Great National edition of The Grand Tour: a retro road trip game, Kerry to Mayo,
   for Great National Hotels & Resorts. The CBH edition (../src) with GN's colours and hotels, and Irish scenery,
   landmarks, road signs and tunes.
   Everything sits in one block so nothing leaks into the page. */
{
  /* ========== Setup: the canvas, its size and the road ========== */
  const cv = document.getElementById('c'),
    g = cv.getContext('2d');
  const W = matchMedia('(max-width:600px)').matches ? 210 : 320,
    H = 180,
    STAGE_LEN = 3900, // the length of each region (it was 2600: half as long again gives each level more to play)
    /* a phone's narrow screen shows less road ahead (210 against 320), so its world runs a little slower to give the
       same time to react; driving points come by distance, so a slower run scores no more */
    PACE = W < 320 ? 0.85 : 1,
    MILE_POINTS = 1 / 24; // driving points a pixel of road: about 5 a second at desktop speed
  cv.width = W;
  document.getElementById('screen').style.aspectRatio = W + '/' + H;
  g.imageSmoothingEnabled = false;
  /* the road: three lanes, the car steers anywhere between its edges */
  const TOP = 122,
    LANES = [140, 156, 172],
    MINY = 136,
    MAXY = 174;
  const $ = id => document.getElementById(id);

  /* ========== Colours ==========
     Brand and interface colours, and the scenery's; each region's sky and hills live with its stage,
     each hotel's own stone and slate with its building. */
  const COL = {
    // brand and interface
    gold: '#afbd37', // GN lime (named gold as in the CBH edition): keys, frames, labels
    // Irish road signs: white on green for the national roads
    signGreen: '#0f6b3c',
    signPost: '#9a9a94',
    // the landmarks: the sea round the Skelligs and under the Cliffs of Moher, the cliffs' grass, a hooker's sail
    sea: '#5f8292',
    surf: '#dfe8ea',
    cliffTop: '#6f8f4a',
    hookerSail: '#8a3b22',
    hookerHull: '#1d1d1b',
    chapel: '#f1efe8',
    goldRGB: '175,189,55', // the same lime, for see-through glows
    pale: '#ffffff', // white: text, stars
    red: '#d2464b', // hearts
    heartOff: '#3c4650', // a lost heart in the HUD
    ink: '#0b1822', // text shadows
    panel: 'rgba(15,30,43,.85)', // the overnight stop panel
    panelDim: '#a9a397', // the treat line on the panel
    lifeLost: '#444', // a lost life on the panel
    shade: 'rgba(15,30,43,.65)', // behind the region banner
    warn: 'rgba(21,44,61,.9)', // the set piece warning banner
    barTrack: '#333', // behind a power up's time bar
    // the road
    road: '#1b1b1b',
    verge: '#2a2a2a',
    laneDash: '#5a554c',
    carShadow: 'rgba(0,0,0,.35)',
    exhaust: '#666',
    puddle: '#779096',
    puddleGlint: '#a9c7d4',
    snowDrift: '#dfe6ea',
    snowGlint: '#ffffff',
    // weather and slow motion
    rainWash: 'rgba(20,30,50,.18)',
    rain: 'rgba(169,199,212,.7)',
    slowWash: 'rgba(119,144,150,.14)',
    // the hotels: shared details
    lit: '#f4d35e', // lit windows
    door: '#3b2f25',
    shrub: '#3f5a35',
    lamp: '#2b2f33', // lamp posts
    bayWater: '#6f93a8', // Tralee Bay behind Ballyroe
    // the middle distance
    torStone: '#8e918a', // the Burren's limestone terraces (Clare)
    torTop: '#c4c6bf',
    torBase: '#6b6e68',
    dolmen: '#5f625c', // Poulnabrone
    cottageWall: '#f2efe6', // Kerry's whitewashed cottages
    cottageThatch: '#a58a52',
    cottageDoor: '#b8322f', // a red half door
    drystoneWall: '#8e918a',
    lakeShine: '#e9a88a', // a Connemara lough at sunset (Galway)
    bog: '#5d4a3a', // cut turf by the lough
    pine: '#2c3b2f',
    castle: '#0f1520', // Mayo's tower houses at night
    moon: '#e9e2c8',
    sunsetSun: '#f4c27a',
    // the parallax: clouds, far mountains, birds, the aurora and the near trees
    cloud: '#f2f0f0',
    cloudMoor: '#c9cfd0', // Kerry's misty sky
    cloudSunset: '#e6b2a0', // Galway at sunset
    snowcap: '#e4e6e8',
    snowcapNight: '#8d97ab',
    bird: '#2b2f33',
    auroraGreen: 'rgba(134,150,116,.38)', // 2026 palette green, see-through
    auroraPale: 'rgba(169,199,180,.16)',
    gorse: '#3e5233', // Clare's gorse
    gorseFlower: '#e0c070',
    granite: '#a3a59e', // limestone boulders
    hedge: '#40552f', // Kerry's hedgerows, with fuchsia
    fuchsia: '#c2305a',
    oak: '#4f6b3a',
    oakLight: '#6a8a4c',
    trunk: '#4a3524',
    pineNight: '#101814',
  };

  /* ========== Sprites ========== */
  /* Sprites: one character a pixel, colour by key */
  const PAL = {
    g: '#afbd37', // GN lime
    h: '#e2ea98', // bright lime: the shine on the keys
    k: '#111', // outline black
    m: '#787670', // a sheep's grey face and legs
    w: '#f4f4f1', // white
    W: '#c9c4bd', // pale in shadow
    r: '#d2464b', // red: hearts, the tractor
    R: '#8e2a2e', // deep red
    u: '#4b80ad', // the car: a bright navy blue
    U: '#2b5274', // the car in shadow
    b: '#779096', // window glass
    o: '#e07a2a', // cone orange
    s: '#555', // grey
    S: '#8d8d88', // stone
    d: '#3d3d3a', // dark stone
    y: '#e0c070', // straw
    G: '#b39550', // dark straw, foil
    n: '#7b5a3a', // brown
    N: '#4a3524', // dark brown
    v: '#869674', // sage green
    V: '#56634a', // dark sage
    c: '#8e4524', // red Hereford cattle
    p: '#9c5a2c', // pheasant brown
  };
  const SPR = {
    car: [
      '......uuuuuuuu..........',
      '.....ubbbbubbbu.........',
      '....uubbbbubbbbu........',
      'uuuuuuuuuuuuuuuuuuuuuuu.',
      'uuuUuuuuuuuuuuuuuuuuuugg',
      'guuUuuuuuuuuuuuuuuuuuuug',
      'uuuuukkkuuuuuuuuukkkuuuu',
      'UUUUkksskUUUUUUUkksskUUU',
      '....kswsk.......kswsk...',
      '....kkskk.......kkskk...',
      '.....kkk.........kkk....',
    ],
    /* a sheep: woolly fleece, a grey face and legs (black ones vanish on the dark road), a pale eye */
    sheep: [
      '..ww.www.ww.....',
      '.wwwwwwwwwww....',
      'wwWwwwwwwWwwm...',
      'wwwwwWwwwwwmmmm.',
      'wwWwwwwwwWwmmwmm',
      '.wwwwwwwwwwwmmmk',
      '..WwwWwwWwW..mm.',
      '...WWWWWWWW.....',
      '...m.m..m.m.....',
      '...m.m..m.m.....',
    ],
    cone: ['..oo..', '..ww..', '.oooo.', '.wwww.', 'oooooo', 'ssssss'],
    /* a key with a round bow, lit along the top so it shines against the road */
    key: ['.hh......', 'h..h.....', 'h..hhhhhh', 'g..g..g.g', '.gg...g..'],
    tea: ['.wwwww..', 'wwrwwww.w', 'wwwwwwww', 'wwwwwww.', '.wwwww..', 'WWWWWWW.'],
    heart: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    /* each region's own hazards */
    pony: [
      '..kk..........',
      '.knnk.........',
      'knnnnnnnnnnn.k',
      '.nnnnnnnnnnnnk',
      '..nnnnnnnnnnk.',
      '..nnnnnnnnnn..',
      '..n.n....n.n..',
      '..n.n....n.n..',
      '..k.k....k.k..',
    ],
    boulder: ['...SSSS.....', '..SSSSSSS...', '.SSssSSSSS..', 'SSssssSSsSS.', 'ssssssssssss', 'dddddddddddd'],
    /* a silage bale in white wrap (black wrap is the commoner sight, but it vanished on the road) */
    bale: [
      '..wwwwwwwwww..',
      '.wwwwWwwwwwWw.',
      'wwwwWwwwwwWwww',
      'wwwwWwwwwwWwww',
      'wwwwWwwwwwWwww',
      'wwwwWwwwwwWwww',
      '.WWWWWWWWWWWW.',
      '..dddddddddd..',
    ],
    tractor: [
      '......kkkk..........',
      '......kwwk..........',
      '......kwwk..........',
      '......kkkkk.........',
      '..rrrrrrrrrrrrrr....',
      '..rrrrrrrrrrrrrrrr..',
      '.kkkkrrrrrrrrrrrrr..',
      'kkddkkRRRRRRRRkkkk..',
      'kdddddkRRRRRRkkddkk.',
      'kddwddk.....kkdwdkk.',
      'kdddddk......kddkk..',
      '.kkkkk........kk....',
    ],
    /* a donkey, grey brown with a pale muzzle and long ears, standing in the road */
    donkey: [
      '.........k.k.',
      '.........S.S.',
      '.........SSS.',
      '........SSSSw',
      'SSSSSSSSSSS..',
      'SSSSSSSSSS...',
      'SSSSSSSSSS...',
      '.S.S....S.S..',
      '.S.S....S.S..',
      '.k.k....k.k..',
    ],
    pheasant: ['.rr........', 'rkpp.......', '.pppppp....', '..pppppppNN', '..ppppppp.N', '...n..n....', '...n..n....'],
    /* a Connemara blackface (the CBH edition's Herdwick, its face turned black) */
    herdwick: [
      '..wwwwwww...',
      '.wwwwwwwwwkk',
      'wwwwwwwwwkkk',
      'wwwwwwwwwwkk',
      'wwwwwwwwww..',
      '.WWWWWWWW...',
      '..k.k..k.k..',
      '..k.k..k.k..',
    ],
    log: ['..NNNNNNNNNNNNNN..', '.NnnnnnnnnnnnnnnN.', 'NnnNnnnnnNnnnnnnyN', '.NnnnnnnnnnnnnnnN.', '..NNNNNNNNNNNNNN..'],
    /* a red Hereford, its face white */
    cow: [
      '................',
      '............www.',
      '..ccccccccccccc.',
      '.cccccccccccccww',
      'cccccccccccccc..',
      'cccccccccccccc..',
      '.cNcccccccccNc..',
      '..k.k......k.k..',
      '..k.k......k.k..',
    ],
    stag: [
      'N.N.N........',
      '.NNN.........',
      '..N.N........',
      '..nn.........',
      '.nnn.........',
      'nnnnnnnnnn...',
      '.nnnnnnnnnnn.',
      '..nnnnnnnnnnn',
      '..nnnnnnnnnn.',
      '..n.n....n.n.',
      '..n.n....n.n.',
      '..k.k....k.k.',
    ],
    /* power ups: champagne (a key magnet) and a spa robe (slow motion); the cup of tea is the shield */
    fizz: ['.GG.', '.GG.', '.vv.', '.vv.', 'vvvv', 'vggv', 'vggv', 'vvvv'],
    robe: [
      '....G....',
      '...G.G...',
      '.wwwwwww.',
      'wwww.wwww',
      'ww.wWw.ww',
      'ww.ggg.ww',
      '...wWw...',
      '..wwWww..',
      '..wwwww..',
    ],
  };
  /* an oncoming car: the player's car turned round, in sage green */
  SPR.oncoming = SPR.car.map(r => [...r].reverse().join('').replace(/u/g, 'v').replace(/U/g, 'V'));
  /* a stampeding cow faces you */
  SPR.cowrun = SPR.cow.map(r => [...r].reverse().join(''));
  /* the HUD's hearts: the same pixel heart as the game's, drawn as an SVG */
  const HEART_SVG =
    '<svg viewBox="0 0 7 6" aria-hidden="true"><path fill="FILL" d="' +
    SPR.heart.map((r, j) => [...r].map((c, i) => (c === 'r' ? 'M' + i + ' ' + j + 'h1v1h-1z' : '')).join('')).join('') +
    '"/></svg>';
  const cache = {};
  function sprite(n) {
    if (cache[n]) return cache[n];
    const rows = SPR[n],
      c = document.createElement('canvas');
    c.width = Math.max(...rows.map(r => r.length));
    c.height = rows.length;
    const x = c.getContext('2d');
    rows.forEach((r, j) =>
      [...r].forEach((ch, i) => {
        if (PAL[ch]) {
          x.fillStyle = PAL[ch];
          x.fillRect(i, j, 1, 1);
        }
      }),
    );
    return (cache[n] = c);
  }

  /* ========== The tour: regions, miles, hazards, hotel stops, set pieces and power ups ========== */
  /* Stages: name, sky bands, far and near hill colours, what stands in the middle distance */
  const STAGES = [
    /* the mid keys are the CBH edition's, each redrawn: cottage = Kerry's whitewashed cottages under the Reeks,
       tor = the Burren's limestone, lake = a Connemara lough at sunset, castle = Mayo's tower houses at night */
    {
      name: 'KERRY',
      sky: ['#3c5163', '#5f7a8a', '#8fa6ad', '#c3cfcc'],
      far: '#4f6b5a',
      near: '#3f6b45',
      mid: 'cottage',
    },
    {
      name: 'CLARE',
      sky: ['#4f7fa0', '#7aa4bd', '#a9c7d4', '#d9e4df'],
      far: '#8a8f86',
      near: '#6b8a52',
      mid: 'tor',
    },
    {
      name: 'GALWAY',
      sky: ['#2f3446', '#5a5168', '#9a7383', '#d39a86'],
      far: '#4c4660',
      near: '#4f5e3f',
      mid: 'lake',
    },
    {
      name: 'MAYO',
      sky: ['#05070d', '#0d1424', '#18243a', '#24344f'],
      far: '#1d2638',
      near: '#263428',
      mid: 'castle',
    },
  ];
  /* real road kilometres for each leg (Ireland signs in km), rounded: a stretch of Kerry to Tralee, Tralee to Ennis
   (about 105, by the Tarbert ferry), Ennis to Gort (about 35), Gort to Ballina (about 150) */
  const LEGS = [30, 105, 35, 150];
  function milesLeft(x) {
    let m = 0;
    LEGS.forEach((l, k) => {
      m += l * (1 - Math.max(0, Math.min(1, (x - k * STAGE_LEN) / STAGE_LEN)));
    });
    return Math.max(0, Math.round(m));
  }
  /* what each region throws at you, and how hard it pushes: speed through the region, the gap between waves (seconds),
   how often two lanes are blocked, how often a moving hazard comes, how often a second wave follows close behind */
  const HAZ = [
    {
      still: ['sheep', 'donkey', 'boulder', 'puddle'],
      move: ['pony'],
      v0: 92,
      v1: 108,
      gap: 1.3,
      two: 0.3,
      mover: 0.15,
      dbl: 0,
    },
    {
      still: ['sheep', 'bale', 'cone', 'puddle'],
      move: ['pheasant', 'tractor'],
      v0: 108,
      v1: 126,
      gap: 1.1,
      two: 0.55,
      mover: 0.3,
      dbl: 0.15,
    },
    {
      still: ['herdwick', 'donkey', 'boulder', 'puddle'],
      move: ['oncoming', 'pony'],
      v0: 124,
      v1: 144,
      gap: 0.95,
      two: 0.7,
      mover: 0.4,
      dbl: 0.3,
    },
    {
      still: ['cow', 'boulder', 'puddle', 'log'],
      move: ['stag', 'oncoming'],
      v0: 140,
      v1: 166,
      gap: 0.85,
      two: 0.85,
      mover: 0.5,
      dbl: 0.45,
    },
  ];
  /* an overnight stop at the end of each region: a hotel by the road (drawn by BUILD, below), then its
     postcard (the hotel's own photo, from images/), a treat, and lives back to full */
  /* names and places as on GN's own Our Hotels page (greatnationalhotels.com, checked by Scott 15 Dec); url is each
     hotel's own page there (Ballyroe Lodge's is ballyroe-heights-hotel) */
  const STOPS = [
    { place: 'TRALEE, KERRY', name: 'BALLYROE LODGE', treat: 'A VIEW OVER TRALEE BAY', card: 'ballyroe', short: 'BALLYROE LODGE', url: 'ballyroe-heights-hotel' },
    { place: 'ENNIS, CO. CLARE', name: 'TEMPLE GATE HOTEL', treat: 'TEA IN THE COURTYARD', card: 'templeGate', short: 'TEMPLE GATE', url: 'temple-gate-hotel' },
    { place: 'GORT, GALWAY', name: 'LADY GREGORY HOTEL', treat: 'DINNER BY THE FIRE', card: 'ladyGregory', short: 'LADY GREGORY', url: 'lady-gregory-hotel' },
  ];
  /* each hotel's own page on GN's site, tagged so GA4 shows what the game sends */
  const hotelLink = h =>
    'https://www.greatnationalhotels.com/' +
    h.url +
    '/?utm_source=wild-atlantic-tour&utm_medium=game&utm_campaign=' +
    h.url;
  /* links to the hotels, on the stop cards and the end screen; off on an event stand (a stand copy, or ?stand on the
     address), where a tap would leave the game on a website for the next player */
  const LINKS = !window.GRAND_TOUR_STAND && !/[?&]stand\b/.test(location.search);
  const STOP_TIME = 5.5; // seconds at each stop; a tap or Space moves on after the first second
  /* the postcard's timing, in seconds from the stop: the photo sharpens, then the words, then the hearts */
  const CARD = { sharp: 0.9, name: 1.1, treat: 1.4, miles: 1.6, hearts: 1.8, heartEvery: 0.4, skip: 1, out: 0.4 };
  /* each region's set piece, played twice: a warning, then a run of hazards to thread */
  const EVENTS = ['SHEEP ON THE ROAD!', 'TRACTOR CONVOY!', 'HERE COMES THE RAIN!', 'CATTLE ON THE ROAD!'];
  const EVENT_AT = [0.3, 0.68]; // how far through the region each one comes
  /* power ups: the label they carry on the road, what they say when you get one, and its sound */
  const POWER = {
    tea: { tag: 'SHIELD', say: 'A CUPPA: SHIELD!', f: 660 },
    fizz: { tag: 'MAGNET', say: 'KEY MAGNET!', f: 880 },
    robe: { tag: 'SLOW MO', say: 'SLOW MO!', f: 440 },
  };
  /* the gold meter: every key fills it, a crash empties it; full, it starts a gold run */
  const GOLD_KEYS = 50,
    GOLD_TIME = 5;
  /* points for each heart left when you reach Ballina */
  const HEART_BONUS = 250,
    HEART_CASH = { at: 0.6, every: 0.55 }; // seconds after parking: the first heart cashes in, then one each

  /* ========== Sound: blips and the soundtrack ========== */
  /* Retro sound: short square-wave blips, only after a click */
  let ac = null,
    muted = false;
  /* iPhones only let sound start as a tap ends (not as it begins), so wake the sound then too */
  function wakeSound() {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (e) {}
  }
  addEventListener('touchend', wakeSound, { passive: true });
  addEventListener('click', wakeSound);
  function blip(f, d = 0.08, type = 'square', slide = 0) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(),
        v = ac.createGain(),
        t = ac.currentTime;
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
      v.gain.setValueAtTime(0.06, t);
      v.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(v).connect(ac.destination);
      o.start(t);
      o.stop(t + d);
    } catch (e) {}
  }
  /* The soundtrack: an original 8-bit song for each region, made live (no music file), scheduled a little ahead.
     Each song is sixteen bars: a hook (bars 1 to 8, the hook twice), a middle (9 to 12) and the hook's return (13 to
     16). The lead in eighth notes ('.' holds the note before, '-' is a rest), a chord a bar (the bass plays its root
     in the region's style, a quiet arpeggio runs through it), a drum groove (16 steps: x hit), and the lead's voice.
     The overnight stops drop to the bass; a gold run lifts the tune an octave. */
  const SONGS = [
    {
      // Kerry, a misty morning under the Reeks: a reel on the tin whistle over a bodhran, D mixolydian (the C natural)
      tempo: 132,
      voice: 'whistle',
      vol: 0.05,
      bass: 'gallop',
      bodhran: true,
      chords: 'D C D A D C G D G D Em A D C D D',
      lead:
        'F#5 . A5 . D6 . A5 F#5  G5 . E5 . C5 . E5 G5  F#5 A5 D6 A5 F#5 . D5 .  E5 . C#5 . A4 . . . ' +
        'F#5 . A5 . D6 . A5 F#5  G5 . E5 . C6 . G5 E5  D5 . G5 B5 D6 . B5 G5  A5 . F#5 . D5 . - - ' +
        'B5 . G5 . D5 . G5 B5  A5 . F#5 . D5 . F#5 A5  G5 . E5 . B4 . E5 G5  E5 . A5 . C#6 . . . ' +
        'D6 . A5 F#5 D5 . F#5 A5  G5 . E5 C5 E5 . G5 C6  A5 F#5 D5 F#5 A5 . F#5 .  D5 . . . - - - -',
      drums: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
    },
    {
      // Clare, sunshine on the Burren and music in Ennis: a jig on the whistle (the off beats swung late), G major
      tempo: 120,
      swing: 0.45,
      voice: 'whistle',
      vol: 0.05,
      bass: 'oompah',
      bodhran: true,
      chords: 'G G C D G Em Am D G C G D Em C D G',
      lead:
        'B5 . A5 G5 D5 . G5 B5  D6 . B5 G5 D5 . G5 .  E5 . G5 C6 E6 . C6 G5  F#5 . A5 . D6 . A5 F#5 ' +
        'B5 . A5 G5 D5 . G5 B5  E6 . B5 G5 E5 . G5 B5  C6 . A5 E5 A5 . C6 B5  A5 . F#5 . D5 . - - ' +
        'G5 . B5 D6 G6 . D6 B5  C6 . E6 . G5 . C6 E6  D6 . B5 . G5 . B5 D6  A5 . D6 . F#5 . A5 . ' +
        'B5 . G5 . E5 . G5 B5  C6 . G5 . E5 . G5 C6  A5 F#5 D5 F#5 A5 . C6 A5  G5 . . . - - - -',
      drums: { kick: 'x.......x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
    },
    {
      // Galway, rain coming in off the lough at sunset: a slow air, E minor, a soft voice with an echo
      tempo: 104,
      voice: 'triangle',
      vol: 0.075,
      echo: true,
      bass: 'walk',
      bodhran: true,
      chords: 'Em C G D Em C D Em G D Em C Am Em D Em',
      lead:
        'B4 . . . E5 . G5 .  G5 . . . E5 . C5 .  D5 . . . G5 . B5 .  A5 . . . F#5 . . . ' +
        'B5 . . . G5 . E5 .  E5 . . . G5 . C6 .  A5 . . . F#5 . D5 .  E5 . . . - - - - ' +
        'D6 . . . B5 . G5 .  A5 . . . F#5 . A5 .  G5 . . . E5 . B5 .  C6 . . . G5 . E5 . ' +
        'A5 . . . C6 . E6 .  B5 . . . G5 . E5 .  F#5 . . . A5 . D6 .  E6 . . . - - - -',
      drums: { kick: 'x.........x.....', snare: '........x.......', hat: '..x...x...x...x.' },
    },
    {
      // Mayo at night, the northern lights over the tower houses: driving, A dorian (the F sharp), pipes on a drone
      tempo: 150,
      voice: 'sawtooth',
      vol: 0.014,
      bass: 'drone',
      chords: 'Am G Am Em Am G D Am F G Am Am D G Em Am',
      lead:
        'A4 . C5 . E5 . A5 .  G5 . D5 . B4 . D5 G5  A5 . E5 . C5 . E5 A5  G5 . E5 . B4 . . . ' +
        'A4 . C5 E5 A5 . E5 C5  B4 . D5 G5 B5 . G5 D5  F#5 . A5 . D6 . A5 F#5  A5 . . . E5 . - - ' +
        'C6 . A5 . F5 . A5 C6  B5 . G5 . D5 . G5 B5  C6 . E6 . A5 . E6 C6  A5 . . . E5 . . . ' +
        'D6 . A5 . F#5 . A5 D6  B5 . D6 . G5 . B5 D6  E6 . B5 . G5 . E5 G5  A5 . . . A4 . - -',
      drums: { kick: 'x...x...x...x...', snare: '....x.......x.x.', hat: 'x.xxx.xxx.xxx.xx' },
    },
  ];
  /* note names to MIDI numbers: C4 is 60 */
  const midi = n => {
    const m = /^([A-G])([#b]?)(\d)$/.exec(n);
    return (
      12 * (+m[3] + 1) +
      { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] +
      (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
    );
  };
  /* each tune's lead as notes on the 16th note grid: { at step: [midi, length in steps] } */
  for (const song of SONGS) {
    const tokens = song.lead.trim().split(/\s+/);
    song.notes = {};
    let lastAt = -1;
    tokens.forEach((t, i) => {
      if (t === '.') {
        if (lastAt >= 0) song.notes[lastAt][1] += 2;
      } else if (t === '-') lastAt = -1;
      else {
        song.notes[i * 2] = [midi(t), 2];
        lastAt = i * 2;
      }
    });
    /* each bar's chord: the bass root (F2 to E3) and the arpeggio's notes (root, third, fifth, octave, from C4) */
    song.bars = song.chords.split(' ').map(c => {
      const m = /^([A-G][#b]?)(m?)(7?)$/.exec(c),
        pc = midi(m[1] + '4') - 60,
        third = m[2] ? 3 : 4;
      return { root: 36 + pc + (pc < 5 ? 12 : 0), arp: [0, third, 7, m[3] ? 10 : 12].map(x => 60 + pc + x) };
    });
  }
  let mStep = 0,
    mNext = 0,
    noise = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function note(f, t, d, type, vol) {
    const o = ac.createOscillator(),
      v = ac.createGain();
    /* the tin whistle: a pure, breathy tone an octave up, its vibrato coming in as the note is held */
    if (type === 'whistle') {
      o.type = 'sine';
      f *= 2;
      const lfo = ac.createOscillator(),
        depth = ac.createGain();
      lfo.frequency.value = 5.5;
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(f * 0.008, t + Math.min(d, 0.25));
      lfo.connect(depth).connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + d + 0.02);
    } else o.type = type;
    o.frequency.value = f;
    v.gain.setValueAtTime(vol, t);
    v.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(v).connect(ac.destination);
    o.start(t);
    o.stop(t + d + 0.02);
  }
  /* drums: a kick (a falling sine), a snare and a hi-hat (filtered noise); the bodhran's deep beat and its higher
     tip (a falling sine with a slap of skin) stand in for kick and snare in the Irish tunes */
  function drum(kind, t) {
    if (kind === 'bodhran' || kind === 'tip') {
      const deep = kind === 'bodhran',
        o = ac.createOscillator(),
        v = ac.createGain();
      o.frequency.setValueAtTime(deep ? 120 : 210, t);
      o.frequency.exponentialRampToValueAtTime(deep ? 58 : 130, t + 0.1);
      v.gain.setValueAtTime(deep ? 0.16 : 0.07, t);
      v.gain.exponentialRampToValueAtTime(0.001, t + (deep ? 0.22 : 0.09));
      o.connect(v).connect(ac.destination);
      o.start(t);
      o.stop(t + 0.24);
      kind = 'slap';
    }
    if (kind === 'kick') {
      const o = ac.createOscillator(),
        v = ac.createGain();
      o.frequency.setValueAtTime(130, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      v.gain.setValueAtTime(0.13, t);
      v.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      o.connect(v).connect(ac.destination);
      o.start(t);
      o.stop(t + 0.15);
      return;
    }
    if (!noise) {
      noise = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      v = ac.createGain(),
      hat = kind === 'hat',
      slap = kind === 'slap',
      len = hat ? 0.03 : slap ? 0.04 : 0.12;
    src.buffer = noise;
    f.type = hat ? 'highpass' : 'bandpass';
    f.frequency.value = hat ? 7000 : slap ? 700 : 1800;
    v.gain.setValueAtTime(hat ? 0.025 : slap ? 0.03 : 0.05, t);
    v.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(f).connect(v).connect(ac.destination);
    src.start(t);
    src.stop(t + len + 0.01);
  }
  /* one 16th note of a song: step i of its 256, at time t; steps are 'step' seconds long */
  function play(song, i, t, step, calm, gold) {
    const bar = Math.floor(i / 16) % song.bars.length,
      b = i % 16,
      ch = song.bars[bar],
      root = ch.root,
      at = t + (song.swing && b % 4 === 2 ? song.swing * step : 0); // swing: the off eighths land late
    /* the bass, in the region's style */
    if (song.bass === 'gallop' && b % 4 === 0) note(hz(root), at, step * 1.4, 'triangle', 0.1);
    if (song.bass === 'gallop' && b % 4 === 3) note(hz(root + 7), at, step * 0.8, 'triangle', 0.08);
    if (song.bass === 'oompah' && b % 2 === 0) note(hz(root + (b % 4 ? 7 : 0)), at, step * 1.4, 'triangle', 0.09);
    if (song.bass === 'walk' && b % 4 === 0) note(hz(root + [0, 7, 12, 7][b / 4]), at, step * 3.4, 'triangle', 0.1);
    if (song.bass === 'drone') {
      if (b === 0) note(hz(root - 12), at, step * 15, 'triangle', 0.06);
      if (b % 2 === 0) note(hz(root + (b % 4 ? 7 : 0)), at, step * 1.6, 'triangle', 0.07);
    }
    if (calm) return;
    /* the arpeggio through the chord, quiet, under the tune */
    note(hz(ch.arp[b % 4] + 12), at, step * 0.9, 'square', 0.007);
    /* the tune, an octave up in a gold run; in Galway an echo answers it */
    const n = song.notes[i % 256];
    if (n) {
      const f = hz(n[0] + (gold ? 12 : 0));
      note(f, at, step * (n[1] - 0.2), song.voice, song.vol);
      if (song.echo) note(f, at + step * 3, step * (n[1] - 0.2), song.voice, song.vol * 0.3);
    }
    /* the drums, the region's groove; hats on every 16th in a gold run */
    if (song.drums.kick[b] === 'x') drum(song.bodhran ? 'bodhran' : 'kick', at);
    if (song.drums.snare[b] === 'x') drum(song.bodhran ? 'tip' : 'snare', at);
    if (song.drums.hat[b] === 'x' || gold) drum('hat', at);
  }
  function tick() {
    if (!ac || muted || mode !== 'play' || !S) return;
    const song = SONGS[S.stage],
      step = 60 / (song.tempo * (S.slow > 0 ? 0.75 : 1)) / 4;
    if (mNext < ac.currentTime) mNext = ac.currentTime + 0.05;
    while (mNext < ac.currentTime + 0.12) {
      play(song, mStep, mNext, step, S.pause > 0, S.gold > 0);
      mStep++;
      mNext += step;
    }
  }

  /* ========== Tour mode: see the whole tour ==========
     Typing G N H at any time turns it on, mid run included, or on a phone holding the GN roundel on the title or pause screen
     (or five quick taps on it)
     (build.py's the-grand-tour-test.html starts with it on).
     invincible: crashes bump you but cost nothing, so a run reaches Ballina; N (or SKIP) skips to the next stop or the end.
     Scores in tour mode never count as a best. */
  const TEST = Object.assign({}, window.GRAND_TOUR_TEST),
    CODE = 'GNH';
  let typed = '';
  function showTour() {
    document.querySelectorAll('.tour-line').forEach(l => (l.hidden = !TEST.invincible));
    $('skip').hidden = !TEST.invincible; // the SKIP button does N's job on a phone
  }
  function tourCode(ch) {
    typed = (typed + ch).slice(-CODE.length);
    if (typed !== CODE) return;
    tourOn();
  }
  /* on a phone: hold the GN roundel on the title or pause screen for two seconds, or tap it five times quickly
     (its tap zone reaches round the letters); a touch on it never starts or resumes the game */
  let taps = [],
    hold = 0;
  document.querySelectorAll('.tour-tap').forEach(z => {
    z.addEventListener('pointerdown', e => {
      e.stopPropagation();
      taps = [...taps, performance.now()].filter(t => performance.now() - t < 2000);
      if (taps.length >= 5) tourOn();
      clearTimeout(hold);
      hold = setTimeout(tourOn, 2000);
    });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) z.addEventListener(ev, () => clearTimeout(hold));
    z.addEventListener('contextmenu', e => e.preventDefault());
  });
  function tourOn() {
    if (TEST.invincible) return;
    TEST.invincible = true;
    showTour();
    if (mode === 'play') pop('TOUR MODE ON', COL.gold); // the pause screen says so itself
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.12), i * 80));
  }

  /* ========== The code screen ==========
     A hosted preview opens on a code (build.py sets window.GRAND_TOUR_GATE in the site folder; the single files have
     none). Right once and this browser remembers. It keeps casual visitors out, nothing more: the code is in the page. */
  const GATE = (window.GRAND_TOUR_GATE || '').toUpperCase();
  let gateIn = !GATE;
  try {
    gateIn = gateIn || localStorage.getItem('grandTourGNIn') === GATE;
  } catch (e) {}
  $('gate').hidden = gateIn;
  $('gate').addEventListener('submit', e => {
    e.preventDefault();
    if ($('gCode').value.trim().toUpperCase().replace(/\s+/g, '') !== GATE) {
      $('gWrong').hidden = false;
      return;
    }
    gateIn = true;
    $('gate').hidden = true;
    try {
      localStorage.setItem('grandTourGNIn', GATE);
    } catch (e) {}
    runIntro(true); // the PLAY press can wake the sound, so the ident plays with it straight away
  });

  /* ========== The opening ident: GN presents ==========
     As the game opens, like a console game's logo before its title (Scott, 15 Dec), and after the code screen where
     there is one: the mark develops from big pixels to sharp, the name types in, then "presents", and it fades to the
     title, about four seconds, each moment with its own sound (made live, like the game's). Browsers keep sound asleep
     until a tap, so where it is still asleep the ident first asks for one (TAP TO ENTER); after the code screen the PLAY
     press has woken it. During the ident a tap, a click or a key skips it. The recording copy (mkrec.py) has none. */
  const INTRO = { steps: [4, 7, 12, 22], every: 0.16, sharp: 0.8, type: 1.05, each: 0.04, presents: 2.35, out: 3.6, fade: 0.5 }, // seconds
    NAME = ['GREAT NATIONAL', 'HOTELS & RESORTS'],
    KEY = 62, // the ident's key as a MIDI note: D, the Kerry reel's key
    intro = $('intro'),
    iMark = $('iMark'),
    ig = iMark.getContext('2d'),
    iBlk = document.createElement('canvas'),
    ib = iBlk.getContext('2d');
  let introOn = false,
    introWait = false,
    introTimers = [],
    introBus = null;
  /* the mark as an image: the page's own (an img in the tidy folder, an inline svg in the single files) */
  const introImg = new Image();
  let introAspect = 1; // height over width, from the mark's own size or viewBox
  {
    const m = document.querySelector('.mark');
    if (m.tagName === 'IMG') {
      introImg.src = m.src;
      introAspect = +m.getAttribute('height') / +m.getAttribute('width') || 1;
    } else {
      const c = m.cloneNode(true),
        box = (c.getAttribute('viewBox') || '0 0 1 1').split(/[\s,]+/).map(Number);
      c.removeAttribute('class');
      c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      c.setAttribute('width', 240);
      c.setAttribute('height', Math.round((240 * box[3]) / box[2]));
      introAspect = box[3] / box[2] || 1;
      introImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
    }
  }
  /* the mark n blocks across, or sharp (n = 0), at its own proportions */
  function introMark(n) {
    const r = Math.min(2, devicePixelRatio || 1),
      w = Math.round((iMark.clientWidth || 120) * r),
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
  const tone = m => 440 * Math.pow(2, (m - 69) / 12);
  function introSound() {
    return !muted && ac && ac.state === 'running';
  }
  /* one note: a wave at a pitch, starting at time t (seconds on the sound's own clock), fading over d */
  function introTone(m, t, d, type, vol, slide) {
    const o = ac.createOscillator(),
      v = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(tone(m), t);
    if (slide) o.frequency.exponentialRampToValueAtTime(tone(m) * slide, t + d);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(introBus);
    o.start(t);
    o.stop(t + d + 0.02);
  }
  /* a sparkle as the mark turns sharp: noise through a filter sweeping up, then away */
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
    introBus.gain.value = 1;
    introBus.connect(ac.destination);
    const t0 = ac.currentTime + 0.03,
      all = NAME.join('');
    /* each pixel step: a chip note climbing the chord, with a little lift */
    [0, 4, 7, 12].forEach((s, i) => introTone(KEY + s, t0 + i * INTRO.every, 0.12, 'square', 0.045, 1.015));
    /* sharp: a low thump, a bright ping, the chord ringing out on triangles, and the sparkle */
    const t = t0 + INTRO.sharp;
    introTone(KEY - 12, t, 0.5, 'triangle', 0.16, 0.5);
    introTone(KEY + 24, t, 0.22, 'square', 0.03);
    [12, 16, 19, 24].forEach((s, i) => introTone(KEY + s, t + i * 0.025, 1.8, 'triangle', 0.05));
    introSparkle(t);
    /* the typing: a soft tick a letter, none for the spaces */
    for (let k = 0; k < all.length; k++)
      if (all[k] !== ' ') introTone(KEY + (k % 2 ? 31 : 36), t0 + INTRO.type + (k + 1) * INTRO.each, 0.03, 'square', 0.012);
    /* "presents": two soft bell notes, then the root low as it all fades */
    introTone(KEY + 19, t0 + INTRO.presents, 1.1, 'triangle', 0.05);
    introTone(KEY + 24, t0 + INTRO.presents + 0.14, 1.4, 'triangle', 0.045);
    introTone(KEY, t0 + INTRO.presents + 0.14, 1.6, 'triangle', 0.06);
  }

  function introAt(sec, fn) {
    introTimers.push(setTimeout(fn, sec * 1000));
  }
  /* open the ident; woke: called from a tap or key (the code screen's PLAY), which may wake the sound itself */
  function runIntro(woke) {
    if (window.__REC) return void (intro.hidden = true);
    intro.querySelector('.intro-name').hidden = !NAME[0];
    introOn = true;
    intro.hidden = false;
    intro.className = 'ov intro';
    $('iLine1').textContent = $('iLine2').textContent = '';
    $('iPresents').classList.remove('show');
    ig.clearRect(0, 0, iMark.width, iMark.height);
    if (woke) {
      introWait = true;
      introEnter();
      return;
    }
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
    if (!muted && ac && ac.state !== 'running') {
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
    let wake = Promise.resolve();
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended' && !muted) wake = ac.resume();
    } catch (e) {}
    /* waits for the sound to wake, but never more than half a second */
    Promise.race([wake.catch(() => {}), new Promise(r => setTimeout(r, 500))]).then(introPlay);
  }
  function introPlay() {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = () => {
      if (!introOn) return;
      if (introSound()) introScore();
      if (still) {
        introMark(0);
        $('iLine1').textContent = NAME[0];
        $('iLine2').textContent = NAME[1];
        $('iPresents').classList.add('show');
        introAt(2.6, skipIntro);
        return;
      }
      INTRO.steps.forEach((n, i) => introAt(i * INTRO.every, () => introMark(n)));
      introAt(INTRO.sharp, () => {
        introMark(0);
        intro.classList.add('glow');
      });
      /* the name, a letter at a time across both lines */
      const all = NAME.join('');
      for (let k = 1; k <= all.length; k++)
        introAt(INTRO.type + k * INTRO.each, () => {
          $('iLine1').textContent = all.slice(0, Math.min(k, NAME[0].length));
          $('iLine2').textContent = all.slice(NAME[0].length, Math.max(NAME[0].length, k));
        });
      introAt(INTRO.presents, () => $('iPresents').classList.add('show'));
      introAt(INTRO.out, skipIntro);
    };
    introImg.decode ? introImg.decode().then(go, go) : (introImg.onload = go);
  }
  /* fade to the title (a tap or a key ends it early); its sound fades with it */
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
    });
  }
  /* a press never reaches the game underneath; a click (as a tap ends, when iPhones allow sound) enters */
  intro.addEventListener('pointerdown', e => {
    e.stopPropagation();
    if (!introWait) skipIntro();
  });
  intro.addEventListener('click', introEnter);
  if (gateIn) runIntro();
  else intro.hidden = true; // the code screen first; the ident follows its PLAY

  /* ========== How to play ==========
     A popup before the first run in this browser and from the HOW TO PLAY button (Lee, 15 Dec); opened mid run it pauses
     the game, and LET'S GO (or Space, Enter or Esc) carries on, or starts the run from the title. */
  const how = $('how'),
    HOW_KEY = 'grandTourGNHow';
  let howSeen = false;
  try {
    howSeen = !!localStorage.getItem(HOW_KEY);
  } catch (e) {}
  /* each line's sprite, from the game's own (drawn once, scaled up pixel sharp by the css) */
  function howIcons() {
    how.querySelectorAll('.ic').forEach(c => {
      if (c.width > 1 && c.dataset.done) return;
      const sp = sprite(c.dataset.s);
      c.width = sp.width;
      c.height = sp.height;
      c.getContext('2d').drawImage(sp, 0, 0);
      c.dataset.done = 1;
    });
  }
  function howOpen() {
    if (mode === 'play') togglePause();
    howIcons();
    how.hidden = false;
    $('howGo').focus({ preventScroll: true });
  }
  function howClose() {
    if (how.hidden) return;
    how.hidden = true;
    howSeen = true;
    try {
      localStorage.setItem(HOW_KEY, '1');
    } catch (e) {}
    if (mode === 'paused') togglePause();
    else if (mode === 'title') start();
  }
  how.addEventListener('pointerdown', e => e.stopPropagation()); // a press on the panel never reaches the game
  $('howGo').addEventListener('click', howClose);
  $('howBtn').addEventListener('click', howOpen);

  /* ========== Best score, kept in this browser ========== */
  let best = 0;
  try {
    best = +localStorage.getItem('grandTourGNBest') || 0;
  } catch (e) {}
  /* shown under the game, on the title screen once there is one, and on the result */
  function showBest() {
    $('best').textContent = best;
    $('tBestN').textContent = best;
    $('tBest').hidden = !best;
  }
  showBest();
  showTour();

  /* ========== Game state ========== */
  let S,
    mode = 'title',
    last = 0,
    seed = 7,
    target = LANES[1],
    keyDir = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function reset() {
    S = {
      x: 0,
      speed: 92,
      y: LANES[1],
      lives: 3,
      keys: 0,
      score: 0,
      inv: 0,
      shake: 0,
      items: [],
      next: 200,
      parts: [],
      stage: 0,
      banner: 2.2,
      done: false,
      park: 0, // time since reaching Ballina
      paid: 0, // hearts cashed in there, HEART_BONUS each
      tip: 0, // the hearts tip, shown after the Highlands banner
      stop: -1,
      pause: 0,
      stopsDone: 0,
      restoreFrom: 3,
      t: 0,
      streak: 0,
      mult: 1,
      top: 1,
      shield: 0,
      mag: 0,
      slow: 0,
      gold: 0,
      meter: 0, // keys towards the next gold run
      pops: [],
      evtN: 0, // set pieces played in this region
      warn: 0,
      rain: false,
      won: false,
      overT: 0, // time since the run ended
    };
    seed = 7 + Math.floor(Math.random() * 1e5);
    target = LANES[1];
    hud();
  }
  reset();
  /* the title screen's posed moment: keys weaving between a sheep and a cone */
  S.items = [
    { t: 'sheep', x: 150, y: LANES[1] },
    { t: 'key', x: 110, y: LANES[1] },
    { t: 'key', x: 124, y: LANES[0] + 4 },
    { t: 'key', x: 138, y: LANES[0] },
    { t: 'key', x: 152, y: LANES[0] },
    { t: 'cone', x: 200, y: LANES[2] },
    { t: 'tea', x: 240, y: LANES[0] },
  ];

  /* ========== Spawning: hazards, keys, power ups and set pieces ========== */
  function obstacle(t, x, y) {
    if (t === 'puddle' || t === 'drift') return S.items.push({ t, x, y, w: 18 + rnd() * 10 });
    const it = { t, x, y, vx: 0, vy: 0 };
    // ponies, stags and some Herdwicks wander across the lanes
    if (t === 'pony' || t === 'stag' || (t === 'herdwick' && S.stage === 2 && rnd() < 0.5))
      it.vy = (rnd() < 0.5 ? -1 : 1) * (12 + S.stage * 3);
    // pheasants dart from side to side
    if (t === 'pheasant') it.vy = (rnd() < 0.5 ? -1 : 1) * 42;
    // tractors trundle along ahead of you
    if (t === 'tractor') it.vx = 48;
    // oncoming cars come the other way, from further off
    if (t === 'oncoming') {
      it.vx = -70;
      it.x += 90;
    }
    S.items.push(it);
  }
  /* the warm up (Lee, 15 Dec: "start easy and get harder"): through the first 60% of the first region the road starts
     quiet and fills up, 0 at the start to 1, and nothing moving crosses it until halfway (no ponies early on) */
  function ease() {
    return S.stage ? 1 : Math.max(0, Math.min(1, S.x / (STAGE_LEN * 0.6)));
  }
  function wave(ox, free) {
    const D = HAZ[S.stage],
      e = ease(),
      pick = a => a[Math.floor(rnd() * a.length)];
    const blocked = [0, 1, 2].filter(l => l !== free && rnd() < D.two * e);
    /* at least one lane blocked, except now and then in the warm up, when a stretch is just keys */
    if (!blocked.length && rnd() < 0.4 + 0.6 * e) blocked.push([0, 1, 2].filter(l => l !== free)[Math.floor(rnd() * 2)]);
    blocked.forEach((l, i) =>
      obstacle(
        i === 0 && e >= 0.5 && rnd() < D.mover ? pick(D.move) : S.rain && rnd() < 0.4 ? 'puddle' : pick(D.still),
        ox + i * Math.round(rnd() * 18),
        LANES[l],
      ),
    );
  }
  function spawn() {
    const D = HAZ[S.stage],
      gap = ((S.speed / PACE) * D.gap + rnd() * 60) * (1 + 1.2 * (1 - ease())), // spacing by distance, not time; wider in the warm up
      ox = S.x + W + 20;
    const free = Math.floor(rnd() * 3);
    wave(ox, free);
    /* keys lead into the free lane, sometimes weaving across */
    const from = Math.floor(rnd() * 3);
    for (let i = 0; i < 5; i++) {
      const f = i / 4;
      S.items.push({ t: 'key', x: ox - 56 + i * 12, y: Math.round(LANES[from] + (LANES[free] - LANES[from]) * f) });
    }
    /* later on, a second wave close behind makes you weave */
    if (rnd() < D.dbl) {
      const f2 = free === 1 ? (rnd() < 0.5 ? 0 : 2) : 1,
        ox2 = ox + Math.round(S.speed * 0.55) + 10;
      wave(ox2, f2);
      S.items.push({ t: 'key', x: ox2 - 24, y: LANES[f2] }, { t: 'key', x: ox2 - 12, y: LANES[f2] });
    }
    /* now and then a power up: tea (a shield) most often, champagne (a key magnet) or a spa robe (slow motion) */
    if (rnd() < 0.16) {
      const r = rnd(),
        t = r < 0.5 ? 'tea' : r < 0.75 ? 'fizz' : 'robe';
      S.items.push({ t, x: ox + gap * 0.55, y: LANES[Math.floor(rnd() * 3)] });
    }
    S.next = S.x + gap;
  }

  /* each region's set piece: always one lane clear, the clear lane only ever moves one lane at a time */
  function setPiece() {
    const k = S.stage,
      ox = S.x + W + 20 + Math.round(S.speed * 1.2);
    let end = ox;
    S.evtN++;
    S.warn = 1.8;
    blip(880, 0.08);
    setTimeout(() => blip(880, 0.08), 160);
    const keyAt = (x, l) => S.items.push({ t: 'key', x, y: LANES[l] });
    let free = Math.floor(rnd() * 3);
    const step = () => {
      free = free === 1 ? (rnd() < 0.5 ? 0 : 2) : 1;
    };
    if (k === 0) {
      /* a flock filling the road: thread the gaps */
      /* the first one is shorter and roomier, as the first set piece of the game (Lee, 15 Dec: lots to avoid early) */
      const first = S.evtN === 1,
        cols = first ? 4 : 6,
        gapX = first ? 80 : 60;
      for (let c = 0; c < cols; c++) {
        const x = ox + c * gapX;
        [0, 1, 2].filter(l => l !== free).forEach((l, j) => S.items.push({ t: 'sheep', x: x + j * 4, y: LANES[l] }));
        keyAt(x + 2, free);
        step();
        end = x;
      }
    }
    if (k === 1) {
      /* two convoys of tractors, two abreast, trundling along: overtake one on the outside, then cut across for the other */
      const x0 = S.x + W + 10;
      for (let c = 0; c < 2; c++) {
        const x = x0 + c * 170,
          lanes = c ? [1, 2] : [0, 1];
        for (let i = 0; i < 3; i++)
          lanes.forEach((l, j) => S.items.push({ t: 'tractor', x: x + i * 26 + j * 6, y: LANES[l], vx: 48 }));
        end = x + 250;
      }
    }
    if (k === 2) {
      /* the rain sets in for the rest of the region: a flooded stretch first, then puddles everywhere */
      S.rain = true;
      for (let c = 0; c < 4; c++) {
        const x = ox + c * 64;
        [0, 1, 2]
          .filter(l => l !== free)
          .forEach(l => S.items.push({ t: 'puddle', x: x + Math.round(rnd() * 10), y: LANES[l], w: 26 + rnd() * 12 }));
        keyAt(x + 8, free);
        keyAt(x + 20, free);
        step();
        end = x + 40;
      }
    }
    if (k === 3 && S.evtN === EVENT_AT.length) {
      /* the last set piece before Ballina, the hardest: a spa robe (slow motion) on the top and bottom lanes as the
         warning shows, so it's hard to miss (three in a row read as a wall) */
      for (const l of [0, 2]) S.items.push({ t: 'robe', x: S.x + W + 10, y: LANES[l], quiet: l > 0 }); // one label
    }
    if (k === 3) {
      /* cattle out on the road, coming straight at you */
      for (let c = 0; c < 5; c++) {
        const x = ox + c * 95;
        [0, 1, 2]
          .filter(l => l !== free)
          .forEach((l, j) => S.items.push({ t: 'cowrun', x: x + j * 8, y: LANES[l], vx: -50 }));
        step();
        end = x + 60;
      }
    }
    S.next = end + (S.speed / PACE) * 0.8;
  }

  /* ========== Playing: start, each frame, scoring ========== */
  function start() {
    if (mode === 'play' || mode === 'paused' || !gateIn || introOn || !how.hidden) return;
    if (!howSeen && mode === 'title') return howOpen(); // the first run in this browser: how to play first
    reset();
    S.prevBest = best; // to say so when this run passes it
    mStep = 0;
    mode = 'play';
    $('pause').textContent = 'PAUSE';
    $('title').hidden = true;
    $('over').hidden = true;
    blip(523, 0.1);
    setTimeout(() => blip(784, 0.12), 90);
  }

  function update(dt) {
    if (mode === 'title') {
      S.x += 40 * dt;
      S.y = LANES[1] + Math.round(Math.sin(S.x * 0.03) * 10);
      return;
    }
    if (mode === 'over') {
      S.shake = 0; // the last crash's shake stops with the run (it kept the road juddering behind the result: Lee, 15 Dec)
      S.overT += dt; // the finish postcard sharpens behind the result, and the result tallies up
      tally();
      return;
    }
    if (mode !== 'play') return;
    S.t += dt;
    /* passing your best during a run: said there and then (Lee, 15 Dec: "what happens when you get a high score?") */
    if (!S.beat && !TEST.invincible && S.prevBest > 0 && S.score > S.prevBest) {
      S.beat = true;
      pop('NEW HIGH SCORE!', COL.gold, true);
      [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => blip(f, 0.12), i * 90));
    }
    S.warn = Math.max(0, S.warn - dt);
    if (S.pause <= 0) {
      S.mag = Math.max(0, S.mag - dt);
      S.slow = Math.max(0, S.slow - dt);
      S.gold = Math.max(0, S.gold - dt);
    }
    for (const p of S.pops) p.l -= dt;
    S.pops = S.pops.filter(p => p.l > 0);
    /* the spa robe slows the world, not your steering */
    const wdt = S.slow > 0 ? dt * 0.6 : dt;
    const total = STAGE_LEN * STAGES.length;
    const k = S.stopsDone,
      stopAt = k < STOPS.length ? (k + 1) * STAGE_LEN - 1 : Infinity;
    if (S.pause > 0) {
      S.pause -= dt;
      /* the card waits for the START LEVEL button (Bianca: the game drove on before she chose to) */
      if (!S.go) S.pause = Math.max(S.pause, CARD.out + 0.001);
      target = LANES[1];
      /* hearts come back one at a time, once the postcard is up */
      const t = STOP_TIME - S.pause,
        want = t < CARD.hearts ? 0 : Math.min(3, S.restoreFrom + 1 + Math.floor((t - CARD.hearts) / CARD.heartEvery));
      if (want > S.lives) {
        S.lives = want;
        heartBack();
      }
      if (S.pause <= 0) {
        S.lives = 3;
        S.stopsDone++;
        S.stop = -1;
        S.next = S.x + 40;
        blip(523, 0.08);
        setTimeout(() => blip(659, 0.1), 80);
      }
    } else if (!S.done) {
      const D = HAZ[S.stage],
        pr = Math.max(0, Math.min(1, (S.x - S.stage * STAGE_LEN) / STAGE_LEN));
      S.speed = (D.v0 + (D.v1 - D.v0) * pr) * PACE * (S.stage ? 1 : 0.85 + 0.15 * ease()); // a gentler pace to begin
      const d = stopAt - S.x,
        v = S.speed * Math.max(0.18, Math.min(1, d / 70));
      S.x = Math.min(stopAt, S.x + v * wdt);
      S.score += v * wdt * MILE_POINTS;
      if (S.x >= stopAt) {
        S.stop = k;
        S.pause = STOP_TIME;
        S.go = false;
        S.restoreFrom = S.lives;
        S.inv = 0;
        S.score += 100;
        [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.12), i * 110));
      }
    }
    const st = Math.min(STAGES.length - 1, Math.floor(S.x / STAGE_LEN));
    if (st !== S.stage) {
      S.stage = st;
      S.banner = 2.2;
      S.rain = false;
      S.evtN = 0;
      mStep = 0; // the new region's tune from its first bar
      if (st === STAGES.length - 1) S.tip = 2.8; // the last region: say what hearts are worth at the end
      blip(659, 0.1);
      setTimeout(() => blip(880, 0.14), 100);
    }
    S.banner = Math.max(0, S.banner - dt);
    if (S.banner <= 0) S.tip = Math.max(0, S.tip - dt);
    if (S.x >= total && !S.done) {
      S.done = true;
      S.items = S.items.filter(i => i.x < S.x + 40);
    }
    if (S.done) {
      S.park += dt;
      target = LANES[1];
      /* parked: each heart left cashes in, one at a time */
      if (S.paid < S.lives && S.park >= HEART_CASH.at + S.paid * HEART_CASH.every) {
        S.paid++;
        S.score += HEART_BONUS;
        pop('+' + HEART_BONUS, COL.gold, true);
        blip(784 + S.paid * 120, 0.12);
      }
      if (S.park > Math.max(2.2, HEART_CASH.at + S.lives * HEART_CASH.every + 0.8)) return finish(true);
    } else if (
      S.pause <= 0 &&
      S.x > S.next &&
      S.evtN < EVENT_AT.length &&
      S.x - S.stage * STAGE_LEN > STAGE_LEN * (S.stage || S.evtN ? EVENT_AT[S.evtN] : 0.45) && // the first one after the warm up
      S.x + 900 < Math.min(stopAt, total)
    )
      setPiece();
    else if (S.pause <= 0 && S.x > S.next && S.x < total - W && S.x + 320 + 150 < stopAt) spawn();
    /* steering: the car eases towards the cursor, arrow keys nudge the target */
    target = Math.max(MINY, Math.min(MAXY, target + keyDir * 110 * dt));
    /* grip: Mayo's wet night road makes the car slide, rain in Galway a little */
    S.y += (target - S.y) * Math.min(1, dt * (S.stage === 3 ? 7.5 : S.rain ? 9 : 14)); // Mayo: slippy, not sluggish
    for (const it of S.items) {
      if (it.vx) it.x += it.vx * PACE * wdt; // tractors and oncoming cars slow on a phone with the world
      if (it.vy) {
        it.y += it.vy * wdt;
        if (it.y < LANES[0]) {
          it.y = LANES[0];
          it.vy *= -1;
        }
        if (it.y > LANES[2]) {
          it.y = LANES[2];
          it.vy *= -1;
        }
      }
    }
    S.inv = Math.max(0, S.inv - dt);
    S.shake = Math.max(0, S.shake - dt);
    const cx = S.x + 40;
    /* champagne: keys ahead are drawn in to the car */
    if (S.mag > 0)
      for (const it of S.items)
        if (it.t === 'key' && !it.gone) {
          const dx = it.x - cx;
          if (dx > -8 && dx < 110) {
            it.y += (S.y - it.y) * Math.min(1, dt * 6);
            it.x -= 40 * wdt;
          }
        }
    for (const it of S.items) {
      if (it.gone) continue;
      const w = it.w || sprite(it.t).width,
        pick = it.t === 'key' || !!POWER[it.t];
      /* once past the car: a missed key breaks the combo, a close shave scores */
      if (it.x + w - 2 < cx + 2) {
        if (!it.passed && S.pause <= 0) {
          if (it.t === 'key') {
            S.streak = 0;
            setMult();
          } else if (!pick && !it.w && !it.hit && S.inv <= 0) {
            const d = Math.abs(S.y - it.y);
            if (d > 6 && d <= 13) {
              S.score += 25 * S.mult;
              pop('CLOSE! +' + 25 * S.mult, COL.pale);
              blip(1320, 0.05);
            }
          }
        }
        it.passed = true;
        continue;
      }
      if (S.pause > 0) continue;
      if (!(cx + 22 > it.x + 2 && cx + 2 < it.x + w - 2)) continue;
      if (Math.abs(S.y - it.y) > (pick ? 8 : 6)) continue;
      if (it.t === 'key') {
        it.gone = true;
        S.keys++;
        S.streak++;
        setMult();
        if (S.gold <= 0) {
          S.meter++;
          if (S.meter === GOLD_KEYS - 10) pop('10 MORE: GOLD RUN', COL.gold);
          if (S.meter >= GOLD_KEYS) goldRun();
        }
        S.score += 10 * S.mult;
        blip(988 + (S.mult - 1) * 120, 0.07, 'square', 1.2);
        burst(it.x - S.x, it.y - 4, COL.gold);
      } else if (pick) {
        it.gone = true;
        S.score += 50;
        power(it.t);
        burst(it.x - S.x, it.y - 4, COL.pale);
      } else if (S.gold > 0) {
        /* gold run: you are untouchable, and anything in the way is knocked aside for points */
        it.hit = true;
        it.gone = true;
        S.score += 25 * S.mult;
        pop('+' + 25 * S.mult, COL.gold);
        burst(it.x - S.x, it.y - 4, COL.gold);
        blip(520, 0.06, 'square', 1.6);
      } else if (S.inv <= 0) {
        it.hit = true;
        it.gone = !it.w;
        if (S.shield || TEST.invincible) {
          if (!TEST.invincible) S.shield = 0;
          S.inv = 1;
          S.shake = 0.15;
          blip(330, 0.15, 'square', 0.5);
          pop(TEST.invincible ? 'TEST: NO CRASH' : 'SHIELD SAVED YOU', COL.pale);
          continue;
        }
        S.lives--;
        S.inv = 1.6;
        S.shake = 0.35;
        S.streak = 0;
        S.meter = 0;
        setMult();
        blip(140, 0.3, 'sawtooth', 0.5);
        if (S.lives <= 0) return finish(false);
      }
    }
    S.items = S.items.filter(i => !i.gone && i.x > S.x - 30);
    for (const p of S.parts) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 200 * dt;
      p.l -= dt;
    }
    S.parts = S.parts.filter(p => p.l > 0);
    hud();
  }
  function burst(x, y, c) {
    for (let i = 0; i < 8; i++) S.parts.push({ x: x + 3, y, vx: (rnd() - 0.5) * 90, vy: -rnd() * 90, l: 0.5, c });
  }
  /* a word that floats up the middle of the screen; a boxed one (the hearts cashing in) gets a dark box and a heart */
  function pop(t, c, box) {
    S.pops.push({ t, c, box, l: 1.1 });
    if (S.pops.length > 3) S.pops.shift();
  }
  /* the combo: x2, x3, x4 at 10, 20 and 30 keys in a row */
  function setMult() {
    const m = Math.min(4, 1 + Math.floor(S.streak / 10));
    if (m > S.mult) {
      pop('COMBO x' + m, COL.gold);
      [784, 988, 1175].forEach((f, i) => setTimeout(() => blip(f, 0.07), i * 70));
    }
    S.mult = m;
    S.top = Math.max(S.top, m);
  }
  /* the gold meter is full: a gold run, five seconds untouchable */
  function goldRun() {
    S.gold = GOLD_TIME;
    S.meter = 0;
    pop('GOLD RUN!', COL.gold);
    [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => blip(f, 0.09), i * 60));
  }
  function power(t) {
    const P = POWER[t];
    if (t === 'tea') S.shield = 1;
    if (t === 'fizz') S.mag = 8;
    if (t === 'robe') S.slow = 5;
    pop(P.say, COL.gold);
    blip(P.f, 0.1, 'square', 1.5);
    setTimeout(() => blip(P.f * 1.5, 0.12), 90);
  }

  /* tour mode's N key or SKIP button: on from a stop at once, or on to just before the next stop (or the end) */
  function skipAhead() {
    if (!TEST.invincible || mode !== 'play') return;
    if (S.pause > 0) {
      S.pause = Math.min(S.pause, STOP_TIME - CARD.skip);
      return skipStop();
    }
    if (S.done) return;
    const to = S.stopsDone < STOPS.length ? (S.stopsDone + 1) * STAGE_LEN : STAGE_LEN * STAGES.length;
    S.x = Math.max(S.x, to - 300);
    S.next = S.x + 40;
    S.items = [];
  }

  /* a heart back: a soft note rising a third each heart, and a warm chord once all three are back */
  function heartBack() {
    blip([523, 659, 784][S.lives - 1] || 784, 0.22, 'triangle');
    if (S.lives === 3)
      setTimeout(() => {
        blip(784, 0.7, 'triangle');
        blip(988, 0.7, 'triangle');
        blip(1175, 0.8, 'triangle');
      }, 180);
  }

  /* the stop's START LEVEL button, or Space: lives to full and on with the drive */
  function skipStop() {
    if (mode !== 'play' || S.pause <= 0 || STOP_TIME - S.pause < CARD.skip || S.go) return;
    S.go = true;
    S.pause = Math.min(S.pause, CARD.out);
    const had = S.lives;
    S.lives = 3;
    if (had < 3) heartBack();
    else blip(988, 0.06);
  }

  /* ========== The end of a run ========== */
  function finish(win) {
    hud(); // the top bar shows the final score, not the frame before
    mode = 'over';
    S.won = win;
    S.overT = 0;
    $('pause').textContent = 'PAUSE';
    const bonus = win ? S.paid * HEART_BONUS : 0, // already in the score, cashed in at the finish
      score = Math.floor(S.score),
      isBest = !TEST.invincible && score > best,
      was = best;
    if (isBest) {
      best = score;
      try {
        localStorage.setItem('grandTourGNBest', best);
      } catch (e) {}
    }
    showBest();
    $('oTitle').textContent = win ? "YOU'VE ARRIVED" : isBest ? 'NEW HIGH SCORE!' : 'GAME OVER';
    /* the result, tallied up line by line (see tally), kept to three lines: what you collected (keys and the hearts
       cashed in) or how far you got, the score (hearts included, as in the HUD) large, then the best */
    const later = (id, html, cls) => '<span class="r later ' + (cls || '') + '" id="' + id + '">' + html + '</span>';
    $('oText').innerHTML =
      (win
        ? '<span>GREAT NATIONAL HOTEL BALLINA</span><br>KEYS <span class="n" id="rKeys">0</span>' +
          later('rHeartRow', '&nbsp;·&nbsp;<i id="rHearts"></i> <span class="n" id="rBonus">+0</span>')
        : later('rReached', 'REACHED <span>' + STAGES[S.stage].name + '</span>')) +
      '<br>' +
      later('rScoreRow', 'SCORE <span class="n" id="rScore">0</span>', 'hero') +
      '<br>' +
      later(
        'rBest',
        TEST.invincible
          ? 'TOUR MODE'
          : isBest
            ? '<span class="newbest">NEW HIGH SCORE!</span>' + (was ? ' WAS <span>' + was + '</span>' : '')
            : 'BEST <span>' + best + '</span>',
        isBest ? '' : 'small',
      );
    S.R = { win, keys: S.keys, paid: win ? S.paid : 0, score, isBest, done: {}, tick: 0, lit: -1 };
    S.R.at = win ? TALLY.win : TALLY.lose;
    /* the hotels on this run's route, each a link to its page (the finish's too on a win) */
    const route = STOPS.slice(0, S.stopsDone).concat(win ? [FINISH] : []);
    $('oFind').hidden = !LINKS;
    $('oRoute').hidden = !LINKS || !route.length;
    $('oRoute').innerHTML =
      '<span class="lbl">STAY ON YOUR ROUTE</span> ' +
      route
        .map(h => '<a href="' + hotelLink(h) + '" target="_blank" rel="noopener">' + h.short + '</a>')
        .join('<span class="dot"> · </span>');
    if (win) heartsLit(-1);
    $('over').hidden = false;
    /* anyone who has asked their device for less motion gets the result at once */
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) S.overT = S.R.at.end;
    win
      ? [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.16), i * 120))
      : blip(196, 0.5, 'square', 0.5);
  }

  /* ---------- the tally: the result counts up, a line at a time, with a tick for each step ---------- */
  /* seconds after the run ends: on a win keys count up, then each heart, the score counts up, then the best;
     on a game over how far you got, the score, the best */
  const TALLY = {
    win: { keys: [0.4, 1.4], hearts: 1.6, heartEvery: 0.4, score: [3, 4.1], best: 4.3, end: 4.5 },
    lose: { reached: 0.4, score: [0.9, 2], best: 2.2, end: 2.4 },
  };
  function heartsLit(k) {
    $('rHearts').innerHTML = [0, 1, 2].map(i => HEART_SVG.replace('FILL', i <= k ? COL.red : COL.heartOff)).join('');
  }
  function reveal(id, sound) {
    const R = S.R;
    if (R.done[id] || !$(id)) return;
    R.done[id] = true;
    $(id).classList.remove('later');
    $(id).classList.add('pop');
    if (sound) sound();
  }
  /* a count from 0 to n between two times, quick then easing, ticking as it goes */
  function count(id, n, [a, b], f) {
    const T = S.overT,
      p = Math.max(0, Math.min(1, (T - a) / (b - a))),
      v = Math.round(n * (1 - Math.pow(1 - p, 3)));
    if ($(id).textContent !== String(v)) {
      $(id).textContent = v;
      if (p < 1 && T - S.R.tick > 0.05) {
        S.R.tick = T;
        blip(f + p * 500, 0.03, 'square', 0.6);
      }
    }
  }
  function tally() {
    const R = S.R,
      T = S.overT;
    if (!R) return;
    const A = R.at;
    if (R.win) {
      count('rKeys', R.keys, A.keys, 660);
      if (T >= A.hearts) reveal('rHeartRow');
      const k = Math.min(R.paid, Math.floor((T - A.hearts) / A.heartEvery + 1)) - 1;
      if (T >= A.hearts && k > R.lit) {
        R.lit = k;
        heartsLit(k);
        $('rBonus').textContent = '+' + (k + 1) * HEART_BONUS;
        $('rBonus').classList.remove('pop');
        void $('rBonus').offsetWidth; // restart the pop
        $('rBonus').classList.add('pop');
        blip(784 + k * 120, 0.12);
      }
    } else if (T >= A.reached) reveal('rReached', () => blip(330, 0.1));
    if (T >= A.score[0]) {
      reveal('rScoreRow');
      count('rScore', R.score, A.score, 523);
    }
    if (T >= A.best)
      reveal('rBest', () =>
        R.isBest ? [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => blip(f, 0.14), i * 90)) : blip(659, 0.1),
      );
  }
  /* a tap, a click or Space during the tally jumps to its end */
  function tallying() {
    return mode === 'over' && S.R && S.overT < S.R.at.end;
  }

  /* ========== The HUD above the screen ========== */
  /* three hearts, filled up to lv, changed in place so a heart mid pop isn't redrawn; the ones from `from` up to lv have
     just come back at an overnight stop, so they pop in. from: null when none came back (a crash, a new card) */
  function setHearts(el, lv, from) {
    if (el.children.length !== 3) el.innerHTML = [0, 1, 2].map(() => '<i class="h">' + HEART_SVG + '</i>').join('');
    [...el.children].forEach((h, k) => {
      h.querySelector('path').setAttribute('fill', k < lv ? COL.red : COL.heartOff);
      if (from == null) h.classList.remove('back');
      else if (k >= from && k < lv) {
        h.classList.remove('back');
        void h.offsetWidth; // restart its pop
        h.classList.add('back');
      }
    });
    if (from == null) el.classList.remove('beat');
  }
  /* all three back: the row beats twice, like a sigh of relief (Lee and Scott, 15 Dec: more than just filling up) */
  function relief(el) {
    el.classList.remove('beat');
    void el.offsetWidth; // restart the beat if it's still running
    el.classList.add('beat');
  }
  /* miles to the next hotel, or to the finish after the last one (Lee wondered why 1,000 points was still Dartmoor) */
  function toNextStop(x) {
    const k = Math.max(0, Math.min(LEGS.length - 1, Math.floor(x / STAGE_LEN)));
    return Math.max(0, Math.round(LEGS[k] * (1 - (x - k * STAGE_LEN) / STAGE_LEN)));
  }
  function hud() {
    $('hScore').textContent = String(Math.floor(S.score)).padStart(5, '0');
    $('hKeys').textContent = String(S.keys).padStart(2, '0');
    const lv = Math.min(3, Math.max(0, S.lives));
    if (lv !== hud.lv) {
      const back = hud.lv != null && lv > hud.lv && S.pause > 0; // hearts coming back at a stop
      setHearts($('hLives'), lv, back ? hud.lv : null);
      $('hLives').setAttribute('aria-label', lv + (lv === 1 ? ' life' : ' lives'));
      if (back && lv === 3) relief($('hLives'));
      hud.lv = lv;
    }
    $('hMiles').textContent = toNextStop(S.x);
  }

  /* ========== Drawing: the hotels, the scenery, the road, the car, the weather and the panels ========== */
  /* Buildings: drawn flat, like an elevation, from the hotels' own photos; ground at the road's edge */
  function R(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function peak(cx, py, hw, by, c) {
    g.fillStyle = c;
    for (let y = py; y < by; y++) {
      const h = Math.round((hw * (y - py)) / (by - py));
      g.fillRect(cx - h, y, h * 2 + 1, 1);
    }
  }
  function gable(cx, py, hw, by, wall, edge) {
    peak(cx, py, hw + 1, by, edge);
    peak(cx, py + 2, hw - 1, by, wall);
  }
  function wins(x0, y0, cols, rows, dx, dy, w, h, c, skip) {
    for (let r = 0; r < rows; r++)
      for (let k = 0; k < cols; k++) if (!(skip && skip(k, r))) R(x0 + k * dx, y0 + r * dy, w, h, c);
  }
  const LIT = COL.lit;
  const BUILD = [
    /* Ballyroe Lodge, Tralee: a long cream hotel with a hipped slate roof and glass balconies, Tralee Bay behind */
    x => {
      const wall = '#efe6d2',
        slate = '#3f444a',
        edge = '#2b2f33',
        rail = '#d9e2e6';
      R(x - 10, 104, 160, 4, COL.bayWater);
      R(x + 4, 82, 132, 40, wall);
      R(x + 8, 76, 124, 7, slate);
      R(x + 4, 80, 132, 3, slate);
      wins(x + 10, 88, 10, 2, 12, 12, 6, 6, LIT);
      wins(x + 9, 94, 10, 2, 12, 12, 8, 1, rail);
      R(x + 58, 70, 24, 52, wall);
      peak(x + 70, 60, 14, 72, slate);
      R(x + 62, 76, 16, 30, '#9fc3d4');
      R(x + 69, 76, 2, 30, edge);
      R(x + 64, 108, 12, 14, COL.door);
      R(x + 8, 118, 6, 4, COL.shrub);
      R(x + 124, 118, 6, 4, COL.shrub);
    },
    /* Temple Gate Hotel, Ennis: grey rendered wings with dark slate roofs round a chapel gable, its stone arch and red door */
    x => {
      const wall = '#9da1a6',
        light = '#b9bcc0',
        slate = '#3d4249',
        stone = '#6d6a62',
        red = '#c0262d';
      R(x + 2, 84, 50, 38, wall);
      peak(x + 27, 70, 27, 85, slate);
      gable(x + 14, 72, 9, 86, wall, slate);
      wins(x + 6, 90, 5, 3, 9, 10, 4, 6, LIT);
      R(x + 92, 72, 44, 50, wall);
      peak(x + 114, 60, 24, 73, slate);
      wins(x + 96, 78, 4, 4, 10, 11, 5, 6, LIT);
      R(x + 52, 92, 40, 30, slate);
      R(x + 54, 88, 36, 34, light);
      gable(x + 72, 64, 18, 90, light, slate);
      R(x + 63, 98, 18, 24, stone);
      peak(x + 72, 92, 9, 99, stone);
      R(x + 67, 102, 10, 20, red);
      peak(x + 72, 98, 5, 103, red);
      R(x + 70, 76, 4, 8, LIT);
      R(x + 4, 118, 8, 4, COL.shrub);
      R(x + 128, 118, 8, 4, COL.shrub);
    },
    /* Lady Gregory Hotel, Gort: cream arched ground floors under a dark slate mansard full of dormers, a grey tower gable */
    x => {
      const cream = '#ece2cf',
        grey = '#8c8e8a',
        slate = '#3a3f47',
        edge = '#2a2e34',
        white = '#f4f2ee';
      R(x + 30, 92, 108, 30, cream);
      R(x + 30, 76, 108, 16, slate);
      R(x + 28, 90, 112, 3, white);
      for (let k = 0; k < 8; k++) {
        R(x + 36 + k * 13, 79, 7, 9, white);
        peak(x + 39 + k * 13, 75, 4, 80, slate);
        R(x + 38 + k * 13, 82, 3, 4, LIT);
      }
      for (let k = 0; k < 6; k++) {
        R(x + 38 + k * 17, 98, 8, 9, LIT);
        peak(x + 41 + k * 17, 95, 4, 99, cream);
        R(x + 38 + k * 17, 110, 8, 7, LIT);
      }
      R(x + 2, 66, 30, 56, grey);
      gable(x + 17, 50, 15, 68, grey, edge);
      R(x + 13, 74, 8, 10, LIT);
      peak(x + 17, 70, 4, 75, LIT);
      R(x + 10, 92, 14, 3, '#1e1f22');
      R(x + 12, 104, 10, 18, '#6a2c1c');
      R(x + 4, 118, 5, 4, COL.shrub);
      R(x + 26, 118, 5, 4, COL.shrub);
    },
    /* Great National Hotel Ballina: white render under a slate roof, a blue grey stone tower in the middle with a tall
       arched window, the arched entrance and the GN roundel on the stone */
    x => {
      const white = '#f1f3f4',
        slate = '#3d434b',
        stone = '#7d8792',
        stoneD = '#5f6873',
        band = '#9fb5c8';
      R(x + 4, 84, 132, 38, white);
      peak(x + 36, 70, 34, 85, slate);
      peak(x + 104, 70, 34, 85, slate);
      R(x + 4, 102, 132, 2, band);
      wins(x + 10, 90, 4, 2, 13, 18, 6, 8, LIT);
      wins(x + 90, 90, 4, 2, 13, 18, 6, 8, LIT);
      R(x + 56, 60, 28, 62, stone);
      for (let k = 0; k < 8; k++) R(x + 56 + ((k * 7) % 24), 64 + k * 7, 5, 1, stoneD);
      R(x + 64, 68, 12, 18, LIT);
      peak(x + 70, 63, 6, 69, LIT);
      R(x + 63, 106, 14, 16, COL.door);
      peak(x + 70, 100, 7, 107, COL.door);
      disc(x + 70, 92, 4, COL.gold);
      disc(x + 70, 92, 3, '#152c3d');
    },
  ];

  function disc(cx, cy, r, c) {
    g.fillStyle = c;
    for (let y = -r; y <= r; y++) {
      const w = Math.round(Math.sqrt(r * r - y * y));
      g.fillRect(cx - w, cy + y, w * 2, 1);
    }
  }
  /* a column from a fractional top down: the top pixel drawn part see through by how much of it the slope covers, so
     gentle slopes don't step in hard stairs (Scott, 15 Dec: "it's jagged"); uses the fill colour already set */
  function edge(x, top, h) {
    const iy = Math.floor(top),
      cover = iy + 1 - top;
    g.fillRect(x, iy + 1, 1, h);
    g.globalAlpha = cover;
    g.fillRect(x, iy, 1, 1);
    g.globalAlpha = 1;
  }
  function hills(off, base, amp, freq, col, seedOff) {
    g.fillStyle = col;
    /* a pixel a column, so slopes step a pixel at a time (2 pixel columns read as jagged stairs: Scott, 15 Dec) */
    for (let x = 0; x < W; x++) {
      const wx = x + off;
      const h = Math.sin(wx * freq + seedOff) * amp + Math.sin(wx * freq * 2.3 + seedOff * 2) * amp * 0.4;
      edge(x, base - h, H);
    }
  }
  /* ---------- the parallax: layers further off move slower ----------
     sky (still) > clouds or the aurora > far mountains > far hills > birds > the middle distance > near hills
     > the near trees and hedges > the road (full speed) */
  const hash = n => (Math.abs(n * 9301 + 49297) % 233) / 233; // a steady random number for each slot
  const tri = t => 1 - Math.abs((((t % 2) + 2) % 2) - 1); // a triangle wave, 0 to 1
  /* how each region's far mountains look: Kerry's high Reeks, the Burren's low grey hills, the Twelve Bens,
     Nephin at night; no snow in the west */
  const RIDGE = {
    cottage: { base: 86, amp: 36, f: 0.014, sharp: true, snow: false },
    tor: { base: 82, amp: 12, f: 0.008, sharp: false, snow: false },
    lake: { base: 86, amp: 30, f: 0.016, sharp: true, snow: false },
    castle: { base: 88, amp: 32, f: 0.012, sharp: true, snow: false },
  };
  /* blend two colours: t 0 is a, t 1 is b (for the haze on the far mountains) */
  function mix(a, b, t) {
    const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    const A = p(a),
      B = p(b);
    return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')';
  }
  function clouds(stage, off) {
    const period = 150;
    g.fillStyle = stage.mid === 'lake' ? COL.cloudSunset : stage.mid === 'cottage' ? COL.cloudMoor : COL.cloud;
    const top = mix(g.fillStyle, stage.sky[1], 0.12),
      shade = mix(g.fillStyle, stage.sky[1], 0.45);
    for (let n = Math.floor(off / period) - 1; n <= Math.floor((off + W) / period) + 1; n++) {
      const v = hash(n * 7 + 3);
      if (v < 0.3) continue;
      const w = Math.round(18 + v * 26),
        x = Math.round(n * period - off + v * 40),
        y = Math.round(14 + v * 30);
      /* a pixel cumulus: round puffs on a flat base, its underside a shade darker (Scott, 15 Dec: no flat slabs) */
      g.fillStyle = shade;
      g.fillRect(x + 2, y + 3, w - 4, 2);
      disc(x + Math.round(w * 0.28), y, 3 + Math.round(v * 2), top);
      disc(x + Math.round(w * 0.55), y - 2, 4 + Math.round(v * 3), top);
      disc(x + Math.round(w * 0.8), y + 1, 2 + Math.round(v * 2), top);
      g.fillStyle = top;
      g.fillRect(x + 2, y, w - 4, 3);
    }
  }
  function aurora() {
    for (let x = 0; x < W; x += 2) {
      const y0 = Math.round(14 + Math.sin(x * 0.03 + S.t * 0.5 + S.x * 0.001) * 7),
        h = Math.round(16 + Math.sin(x * 0.05 + S.t * 0.9) * 7);
      g.fillStyle = COL.auroraGreen;
      g.fillRect(x, y0, 2, h);
      g.fillStyle = COL.auroraPale;
      g.fillRect(x, y0 - 5, 2, 5);
    }
  }
  function ridge(stage, off) {
    const R = RIDGE[stage.mid],
      seed = S.stage * 1.7 + 0.3,
      col = mix(stage.sky[3], stage.far, 0.45),
      snow = stage.mid === 'castle' ? COL.snowcapNight : COL.snowcap;
    for (let x = 0; x < W; x++) {
      const wx = (x + off) * R.f;
      const v = R.sharp
        ? tri(wx + seed) * 0.6 + tri(wx * 2.3 + seed * 1.7) * 0.28 + tri(wx * 5.1) * 0.12
        : (Math.sin(wx * 3.14 + seed) + 1) * 0.35 + (Math.sin(wx * 7.2 + seed * 2) + 1) * 0.15;
      const exact = R.base - v * R.amp,
        top = Math.round(exact);
      g.fillStyle = col;
      edge(x, exact, R.base + 20 - Math.floor(exact));
      if (R.snow && v > 0.74) {
        g.fillStyle = snow;
        g.fillRect(x, top, 1, Math.round((v - 0.74) * R.amp * 1.4));
      }
    }
  }
  function birds(off) {
    const span = W + 260,
      fx = W + 40 - ((((off + S.t * 22) % span) + span) % span),
      flap = Math.floor(S.t * 6 + S.x * 0.05) % 2;
    g.fillStyle = COL.bird;
    [
      [0, 0],
      [7, 3],
      [14, 6],
      [-7, 3],
      [-12, 7],
    ].forEach(([dx, dy]) => {
      const bx = Math.round(fx + dx),
        by = Math.round(46 + dy + Math.sin(S.t * 2 + dx) * 2);
      g.fillRect(bx - 2, by - 1 - flap, 1, 1);
      g.fillRect(bx - 1, by, 1, 1);
      g.fillRect(bx + 1, by, 1, 1);
      g.fillRect(bx + 2, by - 1 - flap, 1, 1);
    });
  }
  /* a pine: a stepped triangle on a short trunk */
  function pine(x, base, h, c) {
    g.fillStyle = c;
    for (let i = 0; i < h; i++) {
      const w = Math.round(1 + i * 0.42) - (i % 4 === 3 ? 1 : 0);
      g.fillRect(x - w, base - h - 2 + i, w * 2 + 1, 1);
    }
    g.fillRect(x, base - 2, 1, 2);
  }
  /* the near layer, just above the road: Kerry's fuchsia hedges and ash trees, Clare's gorse and limestone
     boulders, Galway's dry stone walls, Mayo's forestry pines */
  function near(stage, off) {
    const k = stage.mid,
      base = TOP - 1,
      period = 46;
    if (k === 'cottage') {
      g.fillStyle = COL.hedge;
      for (let x = 0; x < W; x += 2) {
        const h = 4 + Math.round(Math.sin((x + off) * 0.21) + Math.sin((x + off) * 0.07) * 1.5);
        g.fillRect(x, base - h, 2, h);
      }
      /* fuchsia flowering in the hedge */
      g.fillStyle = COL.fuchsia;
      for (let x = 0; x < W; x += 3) {
        const wx = Math.floor((x + off) / 3);
        if (hash(wx) > 0.72) g.fillRect(x, base - 3 - Math.round(hash(wx + 9) * 2), 1, 1);
      }
    }
    if (k === 'lake') {
      /* a dry stone wall the length of the road, its stones set one over two */
      g.fillStyle = COL.drystoneWall;
      for (let x = -((off | 0) % 4); x < W; x += 4) {
        g.fillRect(x, base - 3, 3, 2);
        g.fillRect(x + 2, base - 5, 3, 2);
      }
    }
    for (let n = Math.floor(off / period) - 1; n <= Math.floor((off + W) / period) + 1; n++) {
      const v = hash(n * 13 + 5),
        x = Math.round(n * period - off + v * 20);
      if (k === 'tor' && v > 0.35) {
        g.fillStyle = COL.gorse;
        g.fillRect(x, base - 4, 11, 4);
        g.fillRect(x + 2, base - 6, 7, 2);
        g.fillStyle = COL.gorseFlower;
        [
          [2, 5],
          [5, 3],
          [8, 4],
          [4, 6],
        ].forEach(([dx, dy]) => g.fillRect(x + dx, base - dy, 1, 1));
        if (v > 0.8) {
          g.fillStyle = COL.granite;
          g.fillRect(x + 20, base - 7, 3, 7);
        }
      }
      if (k === 'cottage' && v > 0.55) {
        g.fillStyle = COL.trunk;
        g.fillRect(x + 6, base - 12, 2, 10);
        disc(x + 7, base - 16, 7, COL.oak);
        disc(x + 5, base - 18, 3, COL.oakLight);
      }
      if (k === 'lake' && v > 0.6) {
        /* a lone hawthorn bent by the wind off the Atlantic */
        g.fillStyle = COL.trunk;
        g.fillRect(x + 6, base - 10, 2, 8);
        g.fillRect(x + 7, base - 12, 3, 2);
        g.fillStyle = COL.pine;
        g.fillRect(x + 4, base - 15, 12, 4);
        g.fillRect(x + 8, base - 17, 9, 2);
      }
      if (k === 'castle' && v > 0.2) {
        pine(x, base, 12 + Math.round(v * 11), COL.pineNight);
        if (v > 0.5) pine(x + 8, base, 9 + Math.round(v * 7), COL.pineNight);
      }
    }
  }
  function mid(stage, off) {
    const k = stage.mid,
      period = 160;
    for (let n = Math.floor(off / period) - 1; n <= Math.floor((off + W) / period) + 1; n++) {
      const x = Math.round(n * period - off),
        v = (Math.abs(n * 9301 + 49297) % 233) / 233;
      if (k === 'tor' && v > 0.25) {
        /* the Burren's limestone: a rounded grey hill banded with terraces, like Mullaghmore (Scott, 15 Dec: the stepped
           blocks read as a pyramid), and now and then the Poulnabrone dolmen */
        const cx = x + 46,
          rx = 34 + Math.round(v * 16),
          ht = 9 + Math.round(v * 5),
          rock = mix(COL.torTop, '#ffffff', 0.15),
          shade = mix(COL.torTop, COL.torStone, 0.5);
        for (let dx = -rx; dx <= rx; dx++) {
          const f = 1 - (dx / rx) * (dx / rx),
            top = Math.round(106 - ht * Math.pow(f, 0.35)); // a broad flat topped hill
          g.fillStyle = dx > rx * 0.45 ? shade : rock;
          g.fillRect(cx + dx, top, 1, 106 - top);
          /* the limestone pavement: broken ledges, a gap now and then like the grikes between the clints */
          g.fillStyle = COL.torStone;
          for (let y = top + 2; y < 105; y += 3) if ((dx + y * 5) % 9 < 6) g.fillRect(cx + dx, y, 1, 1);
        }
        if (v > 0.7) {
          g.fillStyle = COL.dolmen;
          g.fillRect(x + 90, 98, 3, 8);
          g.fillRect(x + 104, 99, 3, 7);
          g.fillRect(x + 86, 95, 26, 3);
          g.fillRect(x + 92, 93, 16, 2);
        }
      }
      if (k === 'cottage') {
        /* a whitewashed thatched cottage with a red half door, and a stone wall along the field */
        g.fillStyle = COL.cottageWall;
        g.fillRect(x + 30, 86, 30, 20);
        g.fillStyle = COL.cottageThatch;
        for (let i = 0; i < 10; i++) g.fillRect(x + 28 + i, 86 - i, 34 - 2 * i, 1);
        g.fillStyle = COL.cottageDoor;
        g.fillRect(x + 42, 96, 6, 10);
        g.fillStyle = COL.cottageWall;
        g.fillRect(x + 42, 100, 6, 1);
        g.fillStyle = LIT;
        g.fillRect(x + 34, 92, 5, 4);
        g.fillRect(x + 51, 92, 5, 4);
        g.fillStyle = COL.drystoneWall;
        for (let i = 0; i < period; i += 4) g.fillRect(x + i, 114 - (i % 8 ? 0 : 1), 3, 3);
      }
      if (k === 'lake') {
        /* a lough catching the sunset, and stacks of cut turf on the bog beside it */
        g.fillStyle = COL.lakeShine;
        g.globalAlpha = 0.25;
        g.fillRect(x, 108, period, 3);
        g.globalAlpha = 1;
        if (v < 0.35) {
          /* a Galway hooker under its rust red sails, rocking on the lough */
          const bx = x + 30,
            rock = Math.round(Math.sin(S.t * 1.6 + n) * 0.6);
          g.fillStyle = COL.hookerHull;
          g.fillRect(bx, 106 + rock, 16, 2);
          g.fillRect(bx + 2, 108 + rock, 12, 1);
          g.fillRect(bx + 7, 92 + rock, 1, 14);
          g.fillStyle = COL.hookerSail;
          for (let i = 0; i < 12; i++) g.fillRect(bx + 8, 93 + i + rock, 2 + Math.round(i * 0.55), 1);
          for (let i = 0; i < 7; i++)
            g.fillRect(bx + 6 - Math.round(i * 0.6), 99 + i + rock, 1 + Math.round(i * 0.6), 1);
        }
        if (v > 0.45) {
          g.fillStyle = COL.bog;
          for (let i = 0; i < 3; i++) {
            g.fillRect(x + 50 + i * 14, 104, 9, 4);
            g.fillRect(x + 52 + i * 14, 101, 5, 3);
          }
        }
      }
      if (k === 'castle' && v > 0.4) {
        /* a ruined tower house: tall and narrow, stepped battlements, one lit window in the farm below */
        g.fillStyle = COL.castle;
        g.fillRect(x + 40, 62, 20, 46);
        for (let i = 0; i < 4; i++) g.fillRect(x + 40 + i * 6, 58, 3, 4);
        g.fillRect(x + 58, 56, 4, 8);
        g.fillRect(x + 70, 96, 26, 12);
        for (let i = 0; i < 7; i++) g.fillRect(x + 69 + i, 95 - i, 28 - 2 * i, 1);
        g.fillStyle = LIT;
        g.fillRect(x + 48, 74, 2, 3);
        g.fillRect(x + 76, 100, 3, 3);
        g.fillRect(x + 86, 100, 3, 3);
      }
    }
  }
  /* ---------- the landmarks ----------
     One for each region, passing slowly behind the road over the course of the level: the Skelligs off Kerry, the
     Cliffs of Moher with O'Brien's Tower in Clare, Croagh Patrick with its chapel on top in Mayo (Galway's is the
     hooker under sail on the lough, in mid()). In front of the far hills, behind the cottages and walls. */
  function landmark(stage) {
    const p = S.x - S.stage * STAGE_LEN,
      lx = Math.round(W + 75 - p * 0.13), // in from the right at the start of the level, gone by its end
      haze = mix(stage.sky[3], stage.far, 0.3),
      dark = mix(stage.sky[3], stage.far, 0.6);
    if (lx < -80 || lx > W + 80) return;
    /* a stretch of sea in front of the mountains, widening towards the shore */
    function sea(x0, x1) {
      for (let y = 84; y < 96; y++) {
        const spread = (y - 84) * 3;
        g.fillStyle = COL.sea;
        g.fillRect(x0 - spread, y, x1 - x0 + spread * 2, 1);
        /* the shore steps out 3 pixels a row: blend those 3, so the edge runs as a slope, not stairs */
        [5 / 6, 1 / 2, 1 / 6].forEach((a, i) => {
          g.globalAlpha = a;
          g.fillRect(x0 - spread - 1 - i, y, 1, 1);
          g.fillRect(x1 + spread + i, y, 1, 1);
        });
        g.globalAlpha = 1;
      }
      g.fillStyle = COL.surf;
      for (let i = 0; i < 6; i++) {
        const wx = x0 + ((i * 23 + Math.floor(S.t * 2) * 7) % (x1 - x0));
        g.fillRect(wx, 88 + (i % 3) * 2, 2, 1);
      }
    }
    if (stage.mid === 'cottage') {
      /* the Skelligs: Skellig Michael's two peaks with the monks' saddle between (Little Skellig and its gannets are out:
         behind Kerry's loughs they read as a pale arrow full of dots, Scott, 15 Dec) */
      sea(lx - 70, lx + 70);
      g.fillStyle = dark;
      for (let x = -26; x <= 26; x++) {
        const a = Math.abs(x + 9),
          b = Math.abs(x - 11);
        const top = Math.min(54 + a * 1.9, 59 + b * 2, 86);
        g.fillRect(lx + x, Math.round(top), 1, 88 - Math.round(top));
      }
    }
    if (stage.mid === 'tor') {
      /* the Cliffs of Moher: a sheer wall over the sea, layered rock, grass on top, O'Brien's Tower on the edge */
      const rock = mix(stage.far, COL.dolmen, 0.7),
        strata = mix(stage.far, COL.dolmen, 0.25);
      sea(lx - 70, lx - 10);
      for (let x = -30; x <= 65; x++) {
        const top = Math.round(64 + Math.sin(x * 0.09) * 2 + Math.max(0, x - 40) * 0.25);
        g.fillStyle = rock;
        g.fillRect(lx + x, top, 1, 96 - top);
        g.fillStyle = strata;
        for (let y = top + 4; y < 94; y += 4) g.fillRect(lx + x, y + ((x >> 3) & 1 ? 1 : 0), 1, 1);
        g.fillStyle = COL.cliffTop;
        g.fillRect(lx + x, top, 1, 2);
      }
      /* a sea stack off the end of the cliffs */
      g.fillStyle = rock;
      g.fillRect(lx - 44, 74, 5, 18);
      g.fillStyle = COL.cliffTop;
      g.fillRect(lx - 44, 74, 5, 1);
      /* O'Brien's Tower: a round stone tower with battlements */
      g.fillStyle = haze;
      g.fillRect(lx + 2, 55, 5, 9);
      g.fillRect(lx + 2, 54, 1, 1);
      g.fillRect(lx + 4, 54, 1, 1);
      g.fillRect(lx + 6, 54, 1, 1);
    }
    if (stage.mid === 'castle') {
      /* Croagh Patrick: the Reek, a near perfect cone of scree, the pilgrims' chapel on the summit, a light in it */
      for (let x = -70; x <= 70; x++) {
        const top = Math.round(44 + Math.abs(x) * 0.62);
        g.fillStyle = haze;
        g.fillRect(lx + x, top, 1, 100 - top);
      }
      g.fillStyle = dark;
      for (let i = 0; i < 12; i++) g.fillRect(lx - 30 + i * 5, 66 + ((i * 7) % 5) * 3 + Math.abs(i - 6), 3, 1);
      g.fillStyle = COL.chapel;
      g.fillRect(lx - 2, 41, 5, 3);
      g.fillRect(lx - 1, 40, 3, 1);
      g.fillStyle = LIT;
      g.fillRect(lx, 42, 1, 1);
    }
  }

  /* ---------- the road signs ----------
     Twice a level, a green sign on the verge for the next town, as on Irish roads: the Irish name first, in
     italics, the English in capitals, and the kilometres to go. Lettered in a little 3 by 5 pixel font. */
  const GLYPH = {
    A: '010101111101101',
    B: '110101110101110',
    E: '111100110100111',
    G: '011100101101011',
    H: '101101111101101',
    I: '111010010010111',
    K: '101101110101101',
    L: '100100100100111',
    M: '101111111101101',
    N: '110101101101101',
    O: '010101101101010',
    R: '110101110110101',
    S: '011100010001110',
    T: '111010010010010',
    0: '111101101101111',
    1: '010110010010111',
    2: '110001010100111',
    3: '110001010001110',
    4: '101101111001001',
    5: '111100110001110',
    6: '011100111101111',
    7: '111001010010010',
    8: '111101111101111',
    9: '111101111001110',
  };
  /* a word at (x, y) in the 3 by 5 font: a letter followed by ' takes a fada (the accent) over it; italic leans the
     top rows to the right */
  function letters(t, x, y, italic) {
    let cx = x;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (ch === "'") continue;
      if (ch === ' ') {
        cx += 3;
        continue;
      }
      const gl = GLYPH[ch];
      if (gl)
        for (let r = 0; r < 5; r++)
          for (let c = 0; c < 3; c++)
            if (gl[r * 3 + c] === '1') g.fillRect(cx + c + (italic && r < 2 ? 1 : 0), y + r, 1, 1);
      if (t[i + 1] === "'") g.fillRect(cx + 1 + (italic ? 1 : 0), y - 2, 2, 1);
      cx += 4;
    }
    return cx - x;
  }
  const SIGNS = [
    ["TRA' LI'", 'TRALEE'],
    ['INIS', 'ENNIS'],
    ['AN GORT', 'GORT'],
    ["BE'AL AN A'THA", 'BALLINA'],
  ];
  const SIGN_AT = [0.12, 0.58]; // where in each level the signs stand
  function signs() {
    const k = S.stage,
      [ga, en] = SIGNS[k];
    for (const f of SIGN_AT) {
      const wx = (k + f) * STAGE_LEN,
        x = Math.round(wx - S.x + W);
      if (x < -70 || x > W + 4) continue;
      const km = String(Math.max(1, Math.round(LEGS[k] * (1 - f)))), // to the next town, not to Ballina
        w = Math.max(ga.replace(/'/g, '').length, en.length + 1 + km.length) * 4 + 5,
        top = TOP - 30;
      g.fillStyle = COL.signPost;
      g.fillRect(x + 4, top + 18, 2, TOP - top - 17);
      g.fillRect(x + w - 6, top + 18, 2, TOP - top - 17);
      g.fillStyle = COL.pale;
      g.fillRect(x, top, w, 19);
      g.fillStyle = COL.signGreen;
      g.fillRect(x + 1, top + 1, w - 2, 17);
      g.fillStyle = COL.pale;
      letters(ga, x + 3, top + 4, true);
      letters(en, x + 3, top + 11, false);
      letters(km, x + w - 3 - km.length * 4 + 1, top + 11, false);
    }
  }

  /* ---------- the overnight stop ----------
     An HTML card over the game (#stop), so the hotel's real photo shows sharp at any size (Bianca, 10 Dec: the pixel
     postcards read as blurry): the photo develops from big blocks to sharp, then the place in gold caps, the hotel's
     name, the treat, the miles and the hearts coming back, and a button for the next level. The game waits for it. */
  const CARDS = {
    ballyroe: 'images/photo-ballyroe-lodge.jpg',
    templeGate: 'images/photo-temple-gate.jpg',
    ladyGregory: 'images/photo-lady-gregory.jpg',
    ballina: 'images/photo-ballina-lounge.jpg', // the lounge with the grand piano: the welcome at the end (GN Hotel Images, 11 Dec)
  };
  for (const k in CARDS) {
    const im = new Image();
    im.src = CARDS[k];
    CARDS[k] = im;
  }
  const FINISH = { card: 'ballina', short: 'BALLINA', url: 'great-national-hotel-ballina' };
  const COLS = [10, 20, 40, 80]; // the photo's columns of blocks at each step of its reveal, then sharp
  const stopEl = $('stop'),
    photoCv = $('sPhoto'),
    ph = photoCv.getContext('2d'),
    blk = document.createElement('canvas'),
    bg = blk.getContext('2d');
  let photoAt = '',
    cardFor = -1,
    heartsShown = -1;

  /* the photo at step t of its reveal (0 = big blocks, CARD.sharp = sharp), cropped to fill the screen */
  function photo(key, t) {
    const im = CARDS[key];
    if (!im.complete || !im.naturalWidth) return;
    const r = Math.min(2, devicePixelRatio || 1),
      w = Math.round(photoCv.clientWidth * r),
      h = Math.round(photoCv.clientHeight * r),
      step = Math.max(0, Math.min(COLS.length, Math.floor((t / CARD.sharp) * (COLS.length + 1)))),
      at = key + step + 'x' + w;
    if (!w || at === photoAt) return;
    photoAt = at;
    photoCv.width = w;
    photoCv.height = h;
    const k = Math.max(w / im.naturalWidth, h / im.naturalHeight),
      sw = w / k,
      sh = h / k,
      sx = (im.naturalWidth - sw) / 2,
      sy = (im.naturalHeight - sh) / 2;
    if (step === COLS.length) {
      ph.imageSmoothingEnabled = true;
      ph.imageSmoothingQuality = 'high';
      ph.drawImage(im, sx, sy, sw, sh, 0, 0, w, h);
      return;
    }
    const cols = COLS[step],
      rows = Math.max(1, Math.round((cols * h) / w));
    blk.width = cols;
    blk.height = rows;
    bg.imageSmoothingQuality = 'high';
    bg.drawImage(im, sx, sy, sw, sh, 0, 0, cols, rows);
    ph.imageSmoothingEnabled = false;
    ph.drawImage(blk, 0, 0, cols, rows, 0, 0, w, h);
  }

  /* the card's words, set once as the car pulls in */
  function fillCard(k) {
    const sp = STOPS[k];
    $('sPlace').textContent = sp.place;
    $('sName').textContent = sp.name;
    $('sTreat').textContent = sp.treat;
    $('sMiles').textContent = milesLeft(S.x) + ' KM TO BALLINA';
    $('sView').href = hotelLink(sp);
    $('sView').hidden = !LINKS;
    $('sGo').textContent = 'START LEVEL ' + (k + 2);
    $('sGo').setAttribute('aria-label', 'Start level ' + (k + 2) + ', ' + STAGES[k + 1].name.toLowerCase());
    cardFor = k;
    heartsShown = -1;
  }

  /* each frame: show the stop card, or the finish photo behind the results, or neither */
  function stopCard() {
    const atStop = mode === 'play' && S.pause > 0,
      atEnd = mode === 'over' && S.won;
    stopEl.hidden = !atStop && !atEnd;
    stopEl.classList.toggle('bare', atEnd);
    if (atEnd) {
      stopEl.style.opacity = 1;
      return photo(FINISH.card, S.overT);
    }
    if (!atStop) return (cardFor = -1);
    if (cardFor !== S.stop) fillCard(S.stop);
    const t = STOP_TIME - S.pause,
      leaving = S.go ? S.pause / CARD.out : 1;
    /* it fades in, and as the car pulls off it goes back to blocks and fades */
    stopEl.style.opacity = Math.min(1, t / 0.25, leaving + 0.2);
    photo(STOPS[S.stop].card, S.go ? CARD.sharp * leaving : t);
    const on = (c, v) => stopEl.classList.toggle(c, v);
    on('in', t >= CARD.sharp && !S.go);
    on('in-name', t >= CARD.name);
    on('in-treat', t >= CARD.treat);
    on('in-miles', t >= CARD.miles);
    on('in-go', t >= CARD.skip + 0.6);
    if (heartsShown !== S.lives) {
      const back = heartsShown >= 0 && S.lives > heartsShown;
      setHearts($('sHearts'), S.lives, back ? heartsShown : null);
      if (back && S.lives === 3) relief($('sHearts'));
      heartsShown = S.lives;
    }
  }

  function draw() {
    stopCard();
    $('paused').hidden = mode !== 'paused'; // the pause screen (index.html)
    const st = STAGES[S.stage],
      sh = S.shake > 0 ? Math.round((rnd() - 0.5) * 4) : 0;
    g.save();
    g.translate(sh, 0);
    /* sky in hard bands */
    st.sky.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, i * 24, W, 24);
    });
    g.fillStyle = st.sky[3];
    g.fillRect(0, 96, W, 30);
    if (st.mid === 'castle') {
      /* the Highland night: twinkling stars, the northern lights, the moon */
      g.fillStyle = COL.pale;
      for (let i = 0; i < 40; i++) {
        const sx = (i * 73 + ((i * i) % 97)) % W,
          sy = (i * 37) % 80;
        if ((i + Math.floor(S.t * 3)) % 7) g.fillRect(sx, sy, 1, 1);
      }
      disc(W - 64, 22, 7, COL.moon);
      disc(W - 60, 20, 6, st.sky[0]);
      aurora(); // after the moon, so the crescent's dark side doesn't cut into it
    } else {
      disc(W - 64, 26, 8, st.mid === 'lake' ? COL.sunsetSun : COL.pale);
      clouds(st, S.x * 0.04 + S.t * 3);
    }
    /* the layers, back to front, each slower the further off it is */
    ridge(st, S.x * 0.07);
    hills(S.x * 0.15, 92, 12, 0.02, st.far, S.stage * 3);
    landmark(st);
    if (st.mid !== 'castle') birds(S.x * 0.25);
    mid(st, S.x * 0.4);
    hills(S.x * 0.55, 116, 5, 0.045, st.near, S.stage * 5 + 1);
    near(st, S.x * 0.8);
    /* road: three lanes, verge on top, dashed lane lines */
    g.fillStyle = COL.road;
    g.fillRect(0, TOP, W, H);
    g.fillStyle = COL.verge;
    g.fillRect(0, TOP, W, 2);
    g.fillStyle = COL.gold;
    g.fillRect(0, TOP + 2, W, 1);
    g.fillStyle = COL.laneDash;
    for (const ly of [148, 164]) for (let x = -(S.x % 24); x < W; x += 24) g.fillRect(Math.round(x), ly, 12, 1);
    g.fillStyle = COL.gold;
    g.fillRect(0, H - 2, W, 1);
    signs();
    /* the overnight hotels at the end of each region, each drawn from its own photo */
    STOPS.forEach((h, i) => {
      const hx = Math.round((i + 1) * STAGE_LEN - S.x + 56);
      if (hx < -150 || hx > W + 10) return;
      BUILD[i](hx);
    });
    /* the finish: Great National Hotel Ballina */
    const fx = Math.round(STAGE_LEN * STAGES.length - S.x + 50);
    if (fx < W + 80) BUILD[3](fx);
    /* items and the car, drawn back to front by where they sit on the road */
    const list = S.items.map(it => ({ it, y: it.y }));
    const blink = S.inv > 0 && Math.floor(S.inv * 10) % 2;
    if (!blink) list.push({ car: 1, y: S.y });
    list.sort((a, b) => a.y - b.y);
    for (const o of list) {
      if (o.car) {
        const cy = Math.round(S.y) - 11;
        g.fillStyle = COL.carShadow;
        g.fillRect(41, cy + 10, 23, 2);
        g.drawImage(sprite('car'), 40, cy);
        /* gold run: the car glows gold and leaves a trail of sparks */
        if (S.gold > 0) {
          g.fillStyle = 'rgba(' + COL.goldRGB + ',' + (0.25 + 0.15 * Math.sin(S.t * 20)) + ')';
          g.fillRect(38, cy - 1, 28, 13);
          g.fillStyle = COL.gold;
          for (let i = 0; i < 6; i++) {
            const tx = 36 - ((S.t * 90 + i * 9) % 40),
              ty = cy + 3 + ((i * 5 + Math.floor(S.t * 30)) % 8);
            g.fillRect(Math.round(tx), ty, 1, 1);
          }
        }
        /* the tea shield: a dotted ring round the car */
        if (S.shield) {
          g.fillStyle = Math.floor(S.t * 8) % 2 ? COL.pale : COL.gold;
          for (let i = 0; i < 30; i += 3) {
            g.fillRect(37 + i, cy - 3, 1, 1);
            g.fillRect(37 + i, cy + 13, 1, 1);
          }
          for (let j = 0; j < 16; j += 3) {
            g.fillRect(36, cy - 3 + j, 1, 1);
            g.fillRect(67, cy - 3 + j, 1, 1);
          }
        }
        if (mode === 'play' && !S.done) {
          g.fillStyle = COL.exhaust;
          g.fillRect(36 - (Math.floor(S.x / 4) % 3), cy + 8, 2, 1);
        }
        continue;
      }
      const it = o.it,
        x = Math.round(it.x - S.x);
      if (x < -30 || x > W + 30) continue;
      if (it.w) {
        const sn = it.t === 'drift';
        g.fillStyle = sn ? COL.snowDrift : COL.puddle;
        g.fillRect(x, it.y - 3, Math.round(it.w), 4);
        if (sn) g.fillRect(x + 3, it.y - 5, Math.round(it.w) - 6, 2);
        g.fillStyle = sn ? COL.snowGlint : COL.puddleGlint;
        g.fillRect(x + 3, it.y - (sn ? 5 : 3), 5, 1);
      } else {
        const sp = sprite(it.t),
          bob = it.t === 'key' || POWER[it.t] ? Math.round(Math.sin((S.x + it.x) * 0.08)) - 3 : 0,
          top = it.y - sp.height + bob;
        /* power ups float in a pulsing gold bubble with sparkles and say what they do, so they read as good things */
        if (POWER[it.t]) {
          const bx = x + Math.floor(sp.width / 2),
            by = top + Math.floor(sp.height / 2),
            r = 8 + Math.round(Math.sin(S.t * 6 + it.x));
          g.globalAlpha = 0.28;
          disc(bx, by, r, COL.gold);
          g.globalAlpha = 1;
          g.fillStyle = COL.gold;
          for (let a = 0; a < 6.28; a += 0.4)
            g.fillRect(Math.round(bx + Math.cos(a) * r), Math.round(by + Math.sin(a) * r), 1, 1);
          g.fillStyle = COL.pale;
          for (let k = 0; k < 3; k++) {
            const a = S.t * 3 + k * 2.1;
            g.fillRect(Math.round(bx + Math.cos(a) * (r + 3)), Math.round(by + Math.sin(a) * (r + 3)), 1, 1);
          }
          /* the label, but not under the title, where it ran through the words, nor on a stacked robe */
          if (mode !== 'title' && !it.quiet) {
            const tag = POWER[it.t].tag,
              tx = Math.round(bx - (tag.length * 8) / 2),
              ty = by - r - 3;
            g.font = '8px "Press Start 2P"';
            g.fillStyle = COL.ink;
            g.fillText(tag, tx + 1, ty + 1);
            g.fillStyle = COL.gold;
            g.fillText(tag, tx, ty);
          }
        }
        /* keys glow and twinkle, so they never read as part of the road or the hazards */
        if (it.t === 'key') {
          g.globalAlpha = 0.18;
          disc(x + 4, top + 2, 6, COL.gold);
          g.globalAlpha = 1;
        }
        g.drawImage(sp, x, top);
        if (it.t === 'key' && (Math.floor(S.t * 6) + Math.floor(it.x / 7)) % 9 === 0) {
          g.fillStyle = COL.pale;
          g.fillRect(x + 1, top - 2, 1, 3);
          g.fillRect(x, top - 1, 3, 1);
        }
      }
    }
    for (const p of S.parts) {
      g.fillStyle = p.c;
      g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }
    /* weather: Galway's rain, Mayo's soft night drizzle; a cool wash while the spa robe slows time */
    if (S.rain) {
      g.fillStyle = COL.rainWash;
      g.fillRect(0, 0, W, H);
      g.fillStyle = COL.rain;
      for (let i = 0; i < 70; i++) {
        const x = (((i * 67 - S.x * 0.8 - S.t * 60) % W) + W) % W,
          y = ((i * 41 + S.t * 260) % (H + 8)) - 8;
        g.fillRect(Math.round(x), Math.round(y), 1, 4);
      }
    }
    if (S.stage === 3 && mode !== 'title') {
      g.fillStyle = COL.pale;
      g.globalAlpha = 0.35;
      for (let i = 0; i < 50; i++) {
        const x = (((i * 97 - S.x * 0.6 - S.t * 30) % W) + W) % W,
          y = (i * 29 + S.t * (90 + (i % 5) * 12)) % H;
        g.fillRect(Math.round(x), Math.round(y), 1, 2);
      }
      g.globalAlpha = 1;
    }
    if (S.slow > 0) {
      g.fillStyle = COL.slowWash;
      g.fillRect(0, 0, W, H);
    }
    /* top left: the combo and any power ups running, with what is left of them; popups in the middle */
    if (mode === 'play' || mode === 'paused') {
      g.font = '8px "Press Start 2P"';
      if (S.pause <= 0) {
        let ix = 4;
        /* the gold meter: a key and a bar that fills with keys, then drains through the gold run */
        const fill = S.gold > 0 ? S.gold / GOLD_TIME : S.meter / GOLD_KEYS;
        g.drawImage(sprite('key'), ix, 5);
        g.fillStyle = COL.barTrack;
        g.fillRect(ix + 10, 5, 30, 3);
        g.fillStyle = S.gold > 0 && Math.floor(S.t * 8) % 2 ? COL.pale : COL.gold;
        g.fillRect(ix + 10, 5, Math.ceil(30 * fill), 3);
        ix += 46;
        if (S.mult > 1) {
          g.fillStyle = COL.ink;
          g.fillText('x' + S.mult, ix + 1, 13);
          g.fillStyle = COL.gold;
          g.fillText('x' + S.mult, ix, 12);
          ix += 22;
        }
        [
          ['tea', S.shield, 1],
          ['fizz', S.mag, 8],
          ['robe', S.slow, 5],
        ].forEach(([n, v, m]) => {
          if (v <= 0) return;
          const sp = sprite(n);
          g.drawImage(sp, ix, 4);
          if (n !== 'tea') {
            g.fillStyle = COL.barTrack;
            g.fillRect(ix, 15, 10, 2);
            g.fillStyle = COL.gold;
            g.fillRect(ix, 15, Math.ceil((10 * v) / m), 2);
          }
          ix += Math.max(sp.width, 10) + 5;
        });
      }
      S.pops.forEach((p, i) => {
        const y = Math.round(84 - (S.pops.length - 1 - i) * 12 - (1.1 - p.l) * 14),
          x = Math.round((W - p.t.length * 8 + (p.box ? 10 : 0)) / 2);
        if (p.box) {
          g.fillStyle = COL.panel;
          g.fillRect(x - 15, y - 10, p.t.length * 8 + 19, 12);
          g.drawImage(sprite('heart'), x - 11, y - 7);
        }
        g.fillStyle = COL.ink;
        g.fillText(p.t, x + 1, y + 1);
        g.fillStyle = p.c;
        g.fillText(p.t, x, y);
      });
    }
    /* the overnight stop: the hotel's postcard */
    /* the finish: Ballina's photo behind the result */
    /* stage banner */
    if (mode === 'play' && S.pause <= 0 && (S.warn > 0 || S.banner > 0 || S.tip > 0)) {
      const w = S.warn > 0,
        t = w
          ? EVENTS[S.stage]
          : S.banner > 0
            ? (W < 300 ? '' : 'NOW ENTERING ') + st.name
            : W < 300
              ? 'HEARTS LEFT: +' + HEART_BONUS + ' EACH'
              : 'HEARTS LEFT AT BALLINA: +' + HEART_BONUS + ' EACH';
      g.fillStyle = w ? COL.warn : COL.shade;
      g.fillRect(0, 34, W, 26);
      if (w) {
        g.fillStyle = COL.gold;
        g.fillRect(0, 34, W, 1);
        g.fillRect(0, 59, W, 1);
      }
      g.fillStyle = w && Math.floor(S.warn * 5) % 2 ? COL.gold : w ? COL.pale : COL.gold;
      g.font = '8px "Press Start 2P"';
      g.fillText(t, Math.round((W - t.length * 8) / 2), 51);
    }
    g.restore();
  }

  /* ========== The main loop ========== */
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    update(dt);
    draw();
    padShow();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop); // start (mkrec.py swaps this line for a recording hook)

  /* ========== Controls: steering, keys, pause and sound ========== */
  /* Controls: move the cursor (or drag a finger) up and down to steer; arrow keys or W/S also steer */
  function aim(e) {
    const r = cv.getBoundingClientRect();
    if (!r.height) return;
    const y = ((e.clientY - r.top) / r.height) * H;
    target = Math.max(MINY, Math.min(MAXY, y + 4));
  }
  /* the steering pad under the screen on phones held upright: its height stands for the road's, so the thumb steers
     there and never covers the road ahead; the pointer it holds is left out of the screen's steering */
  const pad = $('pad'),
    padDot = $('padDot');
  let padPointer = null;
  function padAim(e) {
    const r = pad.getBoundingClientRect();
    if (!r.height) return;
    /* the pad's thirds are the three lanes: a thumb in the middle of a third sits the car in the middle of its lane */
    const f = (e.clientY - r.top) / r.height;
    target = Math.max(MINY, Math.min(MAXY, LANES[0] + (f - 1 / 6) * 1.5 * (LANES[2] - LANES[0])));
  }
  /* the pad's gold mark follows the car (called from draw's loop) */
  function padShow() {
    if (!pad.offsetHeight) return;
    const f = 1 / 6 + (S.y - LANES[0]) / (1.5 * (LANES[2] - LANES[0]));
    padDot.style.setProperty('--f', Math.max(0, Math.min(1, f)).toFixed(3));
  }
  addEventListener('pointermove', e => {
    if (mode === 'play' && e.pointerId !== padPointer) aim(e);
  });
  /* a press on the screen or the pad: skips the tally, resumes from pause, starts from the title */
  function press() {
    if (tallying()) S.overT = S.R.at.end;
    if (mode === 'over') return false;
    if (mode === 'paused') {
      togglePause();
      return false;
    }
    if (mode === 'title') start();
    return true;
  }
  $('screen').addEventListener('pointerdown', e => {
    if (press()) aim(e);
  });
  pad.addEventListener('pointerdown', e => {
    padPointer = e.pointerId;
    try {
      pad.setPointerCapture(e.pointerId);
    } catch (err) {}
    if (press()) padAim(e);
  });
  pad.addEventListener('pointermove', e => {
    if (mode === 'play' && e.pointerId === padPointer) padAim(e);
  });
  for (const ev of ['pointerup', 'pointercancel'])
    pad.addEventListener(ev, e => {
      if (e.pointerId === padPointer) padPointer = null;
    });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return; // typing the code
    if (!how.hidden) {
      if (['Space', 'Enter', 'Escape'].includes(e.code)) {
        e.preventDefault();
        howClose();
      }
      return;
    }
    if (introOn) {
      e.preventDefault();
      if (introWait) introEnter(); // a key wakes the sound and plays the ident,
      else skipIntro(); // or skips it, and does nothing else
      return;
    }
    if (/^Key[A-Z]$/.test(e.code)) tourCode(e.code[3]);
    if (['ArrowUp', 'KeyW'].includes(e.code)) {
      e.preventDefault();
      keyDir = -1;
    } else if (['ArrowDown', 'KeyS'].includes(e.code)) {
      e.preventDefault();
      keyDir = 1;
    } else if (e.code === 'Space' || e.code === 'Enter') {
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') return;
      e.preventDefault();
      if (mode === 'paused') togglePause();
      else if (mode === 'play' && S.pause > 0) skipStop();
      else if (tallying()) S.overT = S.R.at.end;
      else if (mode !== 'play') start();
    } else if (e.code === 'KeyN') {
      skipAhead();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      e.preventDefault();
      togglePause();
    }
  });
  addEventListener('keyup', e => {
    if (['ArrowUp', 'KeyW', 'ArrowDown', 'KeyS'].includes(e.code)) keyDir = 0;
  });
  $('again').addEventListener('click', start);
  $('mute').addEventListener('click', () => {
    muted = !muted;
    $('mute').textContent = muted ? 'UNMUTE' : 'MUTE'; // what a press does (SOUND ON read as an instruction: Lee, 15 Dec)
    $('mute').setAttribute('aria-pressed', muted);
  });
  /* pause: the button, P or Esc; the game also pauses itself if the tab is hidden */
  function togglePause() {
    if (ac && ac.state === 'suspended' && !muted) ac.resume(); // the sound wakes with the game
    if (mode === 'play') {
      mode = 'paused';
      $('pause').textContent = 'RESUME';
    } else if (mode === 'paused') {
      mode = 'play';
      $('pause').textContent = 'PAUSE';
    }
  }
  $('pause').addEventListener('click', togglePause);
  $('sGo').addEventListener('click', skipStop);
  $('sView').addEventListener('pointerdown', e => e.stopPropagation()); // opens the page; the stop waits for START LEVEL
  $('skip').addEventListener('click', skipAhead);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && mode === 'play') togglePause();
  });
  setInterval(tick, 30);
}
