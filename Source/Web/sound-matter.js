// SPDX-License-Identifier: MIT
// Things that make noise, worked out from how they move: struck bars, plucked strings, throats,
// hinges, feet, water, sparks and engines. Each one is drawn into memory, the same for the same seed.
const SoundMatter = (() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  // setting: [label, min, max, step, start]   choice: [label, [[key, name]…], start]
  const pct = (label, start) => [label, 0, 1, 0.01, start];
  const kinds = {
    struck: { name: 'Struck object', note: 'Tap, drop or ring something solid.', pitched: true, pitch: 420, length: 1.2, group: 'Objects', set: { material: ['Made of', [['wood', 'Wood'], ['metal', 'Metal'], ['glass', 'Glass'], ['ceramic', 'Ceramic'], ['stone', 'Stone'], ['plastic', 'Plastic'], ['skin', 'Drum skin'], ['bell', 'Bell']], 'wood'], hard: pct('Soft ↔ hard strike', 0.6), ring: pct('Ring', 0.5), bounce: pct('Bounces', 0) } },
    string: { name: 'String', note: 'A plucked wire, band or cable.', pitched: true, pitch: 196, length: 2, group: 'Objects', set: { place: pct('Plucked near the end', 0.3), bright: pct('Dull ↔ bright', 0.6), ring: pct('Ring', 0.7), buzz: pct('Buzz', 0) } },
    creak: { name: 'Creak', note: 'Something stiff that sticks and slips.', pitched: true, pitch: 46, length: 1.2, group: 'Objects', set: { material: ['Made of', [['wood', 'Old wood'], ['hinge', 'Metal hinge'], ['rubber', 'Rubber'], ['leather', 'Leather']], 'wood'], rough: pct('Steady ↔ jerky', 0.5), bright: pct('Dark ↔ bright', 0.5) } },
    steps: { name: 'Footsteps', note: 'Walking on a surface, heel then toe.', length: 3, group: 'Objects', set: { material: ['Ground', [['gravel', 'Gravel'], ['snow', 'Snow'], ['leaves', 'Dry leaves'], ['wood', 'Floorboards'], ['stone', 'Stone'], ['metal', 'Metal grate'], ['puddle', 'Puddles'], ['mud', 'Mud']], 'gravel'], pace: ['Steps a minute', 40, 260, 1, 112], weight: pct('Light ↔ heavy', 0.5), uneven: pct('Uneven', 0.35) } },
    voice: { name: 'Voice', note: 'A throat: people, monsters, robots and beasts.', pitched: true, pitch: 130, length: 1.4, group: 'Living', set: { from: ['Starts as', [['ah', 'Ah'], ['eh', 'Eh'], ['ee', 'Ee'], ['oh', 'Oh'], ['oo', 'Oo'], ['mm', 'Mm']], 'ah'], to: ['Turns into', [['ah', 'Ah'], ['eh', 'Eh'], ['ee', 'Ee'], ['oh', 'Oh'], ['oo', 'Oo'], ['mm', 'Mm']], 'oh'], size: pct('Small ↔ huge throat', 0.5), breath: pct('Breath', 0.2), growl: pct('Growl', 0) } },
    chirp: { name: 'Chirps', note: 'Birds, crickets, frogs and little robots.', pitched: true, pitch: 2600, length: 2, group: 'Living', set: { style: ['Sounds like', [['bird', 'Bird'], ['cricket', 'Cricket'], ['frog', 'Frog'], ['robot', 'Little robot']], 'bird'], rate: ['Calls a second', 0.5, 20, 0.1, 5], sweep: pct('Slide', 0.5), rest: pct('Pauses', 0.3) } },
    liquid: { name: 'Water', note: 'Drips, bubbles, a stream, a pour or a splash.', length: 3, group: 'Elements', set: { style: ['Kind', [['drips', 'Drips'], ['bubbles', 'Bubbles'], ['stream', 'Stream'], ['pour', 'Pouring'], ['splash', 'Splash']], 'bubbles'], rate: pct('Sparse ↔ busy', 0.5), size: pct('Tiny ↔ big drops', 0.4), deep: pct('Open ↔ underwater', 0.1) } },
    gust: { name: 'Wind', note: 'Moving air, from a draught to a storm.', length: 5, group: 'Elements', set: { gust: pct('Steady ↔ gusty', 0.6), whistle: pct('Whistle', 0.2), bright: pct('Low ↔ high', 0.35) } },
    crackle: { name: 'Crackle', note: 'Fire, old records, ice or static.', length: 3, group: 'Elements', set: { rate: pct('Sparse ↔ busy', 0.4), size: pct('Ticks ↔ pops', 0.4), bright: pct('Dark ↔ bright', 0.6), bed: pct('Low roar', 0.15) } },
    zap: { name: 'Electricity', note: 'Arcs, hums, shorts and energy beams.', pitched: true, pitch: 100, length: 1, group: 'Machines', set: { arc: pct('Hum ↔ arcing', 0.6), jump: pct('Jumpiness', 0.5), bright: pct('Dark ↔ bright', 0.6) } },
    motor: { name: 'Engine', note: 'Draw the pitch line to rev it.', pitched: true, pitch: 32, length: 4, group: 'Machines', set: { style: ['Kind', [['petrol', 'Petrol'], ['diesel', 'Diesel'], ['electric', 'Electric'], ['propeller', 'Propeller'], ['clock', 'Clockwork']], 'petrol'], load: pct('Idle ↔ straining', 0.4), rough: pct('Smooth ↔ worn', 0.4), pipe: pct('Muffled ↔ open', 0.5) } },
    alloy: { name: 'Metal tone', note: 'Clangs, gongs, digital bells and lasers.', pitched: true, pitch: 330, length: 1.5, group: 'Machines', set: { ratio: ['Clash', 0.25, 9, 0.01, 1.41], bright: pct('Pure ↔ harsh', 0.5), fade: pct('Bright stays ↔ fades', 0.7) } },
    cloud: { name: 'Grain cloud', note: 'Hundreds of tiny pieces. Can use a recording.', pitched: true, pitch: 440, length: 4, group: 'Machines', set: { source: ['Pieces of', [['tone', 'Tone'], ['noise', 'Noise'], ['bell', 'Bell'], ['recording', 'Recording']], 'tone'], grain: ['Piece length · ms', 8, 400, 1, 70], rate: ['Pieces a second', 2, 160, 1, 30], scatter: ['Pitch scatter · semitones', 0, 24, 0.1, 7], tune: ['Scatter to', [['free', 'Anywhere'], ['five', 'Five-note scale'], ['octaves', 'Octaves and fifths']], 'five'], travel: pct('Hold ↔ travel through', 1) } }
  };
  function defaults(kind) { const out = {}; for (const [k, s] of Object.entries(kinds[kind].set)) out[k] = Array.isArray(s[1]) ? s[2] : s[4]; return out; }
  function validate(kind, m) {
    if (!m || typeof m !== 'object') throw Error('This ingredient has lost its settings.');
    for (const [k, s] of Object.entries(kinds[kind].set)) { const v = m[k]; if (Array.isArray(s[1]) ? !s[1].some(([key]) => key === v) : !(Number.isFinite(v) && v >= s[1] && v <= s[2])) throw Error('Invalid ' + kinds[kind].name.toLowerCase() + ' setting: ' + s[0] + '.'); }
    return m;
  }

  // Small filters. Each returns a function that takes one sample.
  const noise = (r) => r() * 2 - 1;
  function band(rate) { let a = 0, b = 0, g = 0, k = 1, d = 1; const f = (x) => { const v = (x - a * (k + g) - b) * d, bp = a + g * v; const lp = b + g * bp; a = bp + g * v; b = lp + g * bp; f.low = lp; f.high = v; return bp * k; }; f.set = (hz, q) => { g = Math.tan(Math.PI * clamp(hz, 10, rate * 0.45) / rate); k = 1 / q; d = 1 / (1 + g * (g + k)); return f; }; return f; }
  // A ringing mode, hit by whatever is fed to it.
  function mode(rate, hz, time) { const p = Math.exp(-6.91 / (Math.max(0.002, time) * rate)), w = TAU * clamp(hz, 15, rate * 0.46) / rate, a = 2 * p * Math.cos(w), b = p * p, s = Math.sin(w); let y1 = 0, y2 = 0; return (x) => { const y = x + a * y1 - b * y2; y2 = y1; y1 = y; return y * s; }; }
  const bodies = {
    wood: [[1, 2.57, 4.95, 7.6, 10.8], 0.34, 1.1], metal: [[1, 2.76, 5.4, 8.93, 13.34, 18.64], 2.6, 0.55], glass: [[1, 2.32, 4.25, 6.63, 9.38], 1.3, 0.6], ceramic: [[1, 2.13, 3.41, 5.12, 7.3], 0.5, 0.8],
    stone: [[1, 1.78, 2.65, 3.9, 5.2, 7.1], 0.11, 0.7], plastic: [[1, 1.92, 3.1, 4.4], 0.1, 0.9], skin: [[1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.5], 0.55, 0.8], bell: [[0.5, 1, 1.2, 1.5, 2, 2.67, 3.01, 4.07, 5.4], 5, 0.75]
  };
  function hit(out, rate, r, at, power, material, hz, hard, ring, bend = () => 1) {
    const [ratios, time, fall] = bodies[material], start = Math.floor(at * rate); if (start >= out.length) return;
    const long = time * (0.25 + ring * 1.9), touch = Math.max(2, Math.floor(rate * mix(0.006, 0.0005, hard)));
    ratios.forEach((ratio, i) => {
      const f = hz * ratio * (1 + (r() - 0.5) * 0.012); if (f > rate * 0.44) return;
      const t = long * Math.pow(ratio / ratios[0], -fall), amp = power * Math.exp(-(ratio - ratios[0]) * mix(0.75, 0.07, hard)) * (0.55 + r() * 0.45) / (1 + i * 0.12), n = Math.min(out.length - start, Math.ceil(t * rate * 1.1)), drop = Math.exp(-6.91 / (t * rate)), beat = material === 'bell' || material === 'metal' ? 0.6 + r() * 2.2 : 0;
      let ph = 0, e = amp; for (let k = 0; k < n; k++) { const sec = k / rate, sag = material === 'skin' ? 1 + 0.35 * Math.exp(-sec * 26) : 1; ph += (TAU * f * sag * bend((start + k) / out.length)) / rate; out[start + k] += Math.sin(ph) * e * Math.min(1, k / touch) * (beat ? 0.78 + 0.22 * Math.cos(TAU * beat * sec) : 1); e *= drop; }
    });
    const click = band(rate).set(clamp(hz * 5 * (0.5 + hard), 300, 9000), 0.9), n = Math.min(out.length - start, Math.floor(rate * 0.02)); for (let k = 0; k < n; k++) out[start + k] += click(noise(r)) * power * (0.12 + hard * 0.4) * Math.exp(-k / (rate * mix(0.004, 0.0012, hard)));
  }
  // One bubble closing: a sine that rises as it goes.
  function bubble(out, rate, at, size, power, r) { const start = Math.floor(at * rate), hz = mix(3600, 240, Math.pow(size, 0.7)) * (0.8 + r() * 0.5), t = mix(0.012, 0.09, size) * (0.7 + r() * 0.7), n = Math.min(out.length - start, Math.floor(t * 6 * rate)), rise = r() * 1.6 + 0.2; let ph = 0; for (let k = 0; k < n; k++) { const s = k / rate; ph += (TAU * Math.min(rate * 0.4, hz * (1 + rise * s / (t * 3)))) / rate; out[start + k] += Math.sin(ph) * power * Math.exp(-s / t) * Math.min(1, k / 24); } }
  // A handful of tiny random hits, for anything that crunches.
  function crunch(out, rate, r, at, length, count, hz, q, power, shape = 1) { const f = band(rate), start = Math.floor(at * rate), n = Math.floor(length * rate); const hits = [...Array(count)].map(() => [Math.floor(Math.pow(r(), shape) * n), r() * r(), hz * (0.45 + r() * 1.3), Math.floor(rate * (0.0006 + r() * 0.004))]).sort((a, b) => a[0] - b[0]); let e = 0, fall = 0.9, j = 0; f.set(hz, q); for (let k = 0; k < n + rate * 0.03 && start + k < out.length; k++) { while (j < hits.length && hits[j][0] <= k) { e = Math.max(e, (hits[j][1] + 0.06) * Math.exp((-2.6 * k) / n)); fall = Math.exp(-1 / hits[j][3]); f.set(hits[j][2], q); j++; } out[start + k] += f(noise(r) * e) * power; e *= fall; } }
  // Slow smooth wandering between 0 and 1.
  function drift(r, every) { let a = r(), b = r(), t = 0; return (dt) => { t += dt / every; while (t >= 1) { t -= 1; a = b; b = r(); } const s = t * t * (3 - 2 * t); return mix(a, b, s); }; }
  const vowels = { ah: [[730, 1], [1090, 0.5], [2440, 0.18], [3400, 0.1]], eh: [[530, 1], [1840, 0.4], [2480, 0.25], [3500, 0.1]], ee: [[290, 1], [2250, 0.32], [3000, 0.28], [3650, 0.14]], oh: [[500, 1], [860, 0.55], [2450, 0.08], [3300, 0.05]], oo: [[320, 1], [820, 0.3], [2300, 0.05], [3200, 0.03]], mm: [[250, 1], [1050, 0.05], [2200, 0.03], [3000, 0.01]] };

  const draw = {
    struck(out, o) { const { rate, r, m, hz, bend } = o; if (!m.bounce) { hit(out, rate, r, 0.001, 1, m.material, hz, m.hard, m.ring, bend); return; } let at = 0.001, gap = 0.1 + m.bounce * 0.42, power = 1; for (let i = 0; i < 26 && gap > 0.012 && at * rate < out.length; i++) { hit(out, rate, r, at, power, m.material, hz * (0.985 + r() * 0.03), m.hard * (0.8 + r() * 0.2), m.ring, bend); at += gap; gap *= 0.62 + m.bounce * 0.2 + (r() - 0.5) * 0.05; power *= 0.62 + m.bounce * 0.14; } },
    string(out, { rate, r, m, hz, bend }) {
      const size = Math.ceil(rate / 18) + 4, line = new Float32Array(size), n0 = rate / hz, soft = band(rate).set(mix(900, 11000, m.bright), 0.7); let w = 0;
      // The pluck: a shaped burst with the comb that comes from where it was plucked.
      const n = Math.min(size - 2, Math.ceil(n0)), burst = new Float32Array(n), gap = Math.max(1, Math.floor(n * mix(0.5, 0.04, m.place))); for (let i = 0; i < n; i++) { soft(noise(r)); burst[i] = soft.low; } for (let i = 0; i < n; i++) line[i] = burst[i] - burst[(i + gap) % n] * 0.9; w = n;
      let last = 0, dc = 0; const lose = mix(0.55, 0.06, m.bright), keep = Math.pow(0.001, 1 / Math.max(1, hz * mix(0.3, 9, m.ring * m.ring)));
      for (let i = 0; i < out.length; i++) { const len = clamp(rate / (hz * bend(i / out.length)), 2, size - 3), p = (w - len + size * 4) % size, a = Math.floor(p), f = p - a, x = line[a % size] * (1 - f) + line[(a + 1) % size] * f; last = x * (1 - lose) + last * lose; let y = last * keep; if (m.buzz) { const lim = mix(0.6, 0.05, m.buzz); if (Math.abs(y) > lim) y = Math.sign(y) * (lim + (Math.abs(y) - lim) * 0.35); } dc += (y - dc) * 0.0008; line[w] = y - dc; w = (w + 1) % size; out[i] = x; }
    },
    creak(out, { rate, r, m, hz, bend }) {
      const sets = { wood: [[310, 0.05], [620, 0.035], [1180, 0.022], [2100, 0.012], [3300, 0.007]], hinge: [[880, 0.12], [1730, 0.09], [2950, 0.06], [4400, 0.035], [6200, 0.02]], rubber: [[420, 0.018], [950, 0.012], [1600, 0.008]], leather: [[240, 0.012], [700, 0.009], [1900, 0.005]] }[m.material], tilt = mix(0.6, 1.6, m.bright), modes = sets.map(([f, t]) => mode(rate, f * tilt * (0.94 + r() * 0.12), t)); let ph = 0, next = 1, power = 1; const wander = drift(r, 0.12), lull = drift(r, 0.2), thin = band(rate).set(170 * tilt, 0.7), arc = 0.35 + r() * 0.3;
      for (let i = 0; i < out.length; i++) { const w = wander(1 / rate), q = lull(1 / rate); ph += (hz * bend(i / out.length) * mix(1, 0.35 + w * 1.7, m.rough) * (0.7 + 0.6 * Math.exp(-Math.pow((i / out.length - arc) * 3, 2)))) / rate; let x = 0; if (ph >= next) { ph -= next; next = 1 + (r() - 0.5) * m.rough * 0.9; power = (0.5 + r() * 0.5) * mix(1, clamp(q * 2.4 - 0.6, 0, 1), m.rough); x = power; } else x = noise(r) * 0.004 * power; let y = 0; modes.forEach((f, k) => { y += f(x) / (1 + k * 0.35); }); thin(y); out[i] = thin.high; }
    },
    steps(out, { rate, r, m }) {
      const gap = 60 / m.pace; let at = 0.01, side = 0; while (at * rate < out.length) {
        const w = mix(0.45, 1, m.weight) * (1 - r() * 0.35 * m.uneven), roll = Math.min(gap * 0.32, mix(0.07, 0.15, m.weight)), pitch = 1 + (side ? 0.06 : -0.04) + (r() - 0.5) * 0.1;
        const thud = (t, p, hz) => hit(out, rate, r, t, p, 'skin', hz * pitch, 0.12, 0.05);
        if (m.material === 'gravel') { thud(at, w * 0.3, 80); crunch(out, rate, r, at, 0.1, 60, 2600 * pitch, 1.1, w * 2.4, 1.5); crunch(out, rate, r, at + roll, 0.14, 80, 3300 * pitch, 1, w * 1.8, 1.3); }
        else if (m.material === 'snow') { crunch(out, rate, r, at, 0.16, 260, 1100 * pitch, 1.6, w * 2, 0.9); crunch(out, rate, r, at + roll, 0.16, 200, 1500 * pitch, 1.6, w * 1.4, 0.8); }
        else if (m.material === 'leaves') { crunch(out, rate, r, at, 0.13, 70, 4600 * pitch, 0.9, w * 2, 1.2); crunch(out, rate, r, at + roll, 0.22, 110, 5600 * pitch, 0.8, w * 1.7, 1.1); }
        else if (m.material === 'mud') { thud(at, w * 0.5, 70); crunch(out, rate, r, at, 0.12, 160, 420 * pitch, 1.4, w * 2.2, 0.9); for (let i = 0; i < 5; i++) bubble(out, rate, at + roll + r() * 0.12, 0.45 + r() * 0.4, w * 0.35, r); }
        else if (m.material === 'puddle') { thud(at, w * 0.35, 90); crunch(out, rate, r, at, 0.2, 260, 2200 * pitch, 0.7, w * 1.4, 1.8); for (let i = 0; i < 22; i++) bubble(out, rate, at + 0.02 + r() * r() * 0.4, r() * 0.6, w * 0.3 * r(), r); }
        else { const [body, hz, hard, ring] = { wood: ['wood', 118, 0.35, 0.35], stone: ['stone', 210, 0.75, 0.3], metal: ['metal', 260, 0.5, 0.08] }[m.material]; hit(out, rate, r, at, w, body, hz * pitch, hard, ring); hit(out, rate, r, at + roll, w * 0.55, body, hz * 1.5 * pitch, Math.min(1, hard + 0.15), ring); thud(at, w * 0.5, 75); crunch(out, rate, r, at, 0.05, 14, 2400, 1, w * 0.4, 1.4); }
        at += gap * (1 + (r() - 0.5) * 0.28 * m.uneven); side ^= 1;
      }
    },
    voice(out, { rate, r, m, hz, bend }) {
      const a = vowels[m.from], b = vowels[m.to], scale = mix(1.75, 0.5, m.size), forms = a.map(() => band(rate)), jit = drift(r, 0.05), grow = drift(r, 0.03), hiss = band(rate).set(3800 * scale, 0.6); let ph = 0, sub = 0, kick = 1, tilt = 0;
      for (let i = 0; i < out.length; i++) {
        const t = i / out.length; if (!(i & 31)) { const s = t * t * (3 - 2 * t); forms.forEach((f, k) => f.set(mix(a[k][0], b[k][0], s) * scale, 5 + k * 2.4)); }
        const f = hz * bend(t) * (1 + (jit(1 / rate) - 0.5) * (0.03 + m.growl * 0.16)); ph += f / rate; if (ph >= 1) { ph -= 1; sub ^= 1; kick = 1 - (sub ? m.growl * 0.75 : 0) - r() * m.growl * 0.45; }
        // The vocal folds open slowly and shut fast; the snap of shutting is what rings the throat.
        const open = 0.62, g = ph < open ? Math.pow(Math.sin((Math.PI * ph) / open / 2), 2) * (ph > open * 0.86 ? (open - ph) / (open * 0.14) : 1) : 0, snap = g - tilt; tilt = g;
        const air = noise(r) * (0.02 + m.breath * 0.14) * (0.35 + g), rough = m.growl ? (grow(1 / rate) - 0.4) * noise(r) * m.growl * 0.12 : 0, x = snap * 5 * kick * (1 - m.breath * 0.6) + air + rough; let y = 0; forms.forEach((q, k) => { y += q(x) * mix(a[k][1], b[k][1], t) * (1 + k * 0.5); }); out[i] = y + hiss(air) * m.breath * 0.7;
      }
      // Heavy throats push into themselves a little.
      if (m.growl > 0.05) { let top = 1e-6; for (const v of out) top = Math.max(top, Math.abs(v)); for (let i = 0; i < out.length; i++) out[i] = Math.tanh((out[i] / top) * (1 + m.growl * 4)); }
    },
    chirp(out, { rate, r, m, hz, bend }) {
      const total = out.length / rate; let at = 0.01, motif = [...Array(3 + Math.floor(r() * 3))].map(() => [r(), r(), r()]), n = 0;
      while (at < total) {
        const [p, q, s] = motif[n % motif.length], gap = 1 / m.rate, start = Math.floor(at * rate), here = hz * bend(clamp(at / total, 0, 1));
        const sing = (len, f0, f1, wave, power, trill = 0) => { const k1 = Math.min(out.length - start, Math.floor(len * rate)); let ph = 0; for (let k = 0; k < k1; k++) { const t = k / k1; ph += (TAU * clamp(f0 * Math.pow(f1 / f0, t) * (1 + trill * Math.sin(TAU * 42 * (k / rate))), 20, rate * 0.42)) / rate; out[start + k] += wave(ph) * power * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.6)), 1.2); } };
        if (m.style === 'bird') { const f = here * Math.pow(2, (p - 0.5) * 0.9), slide = Math.pow(2, (q - 0.5) * 2.2 * m.sweep); sing(Math.min(0.28, gap * (0.45 + s * 0.4)), f, f * slide, (x) => Math.sin(x) + 0.12 * Math.sin(2 * x), 0.5 + 0.5 * q, s > 0.6 ? 0.06 * m.sweep : 0); }
        else if (m.style === 'cricket') { const f = here * 1.65, k1 = Math.min(out.length - start, Math.floor(Math.min(0.09, gap * 0.7) * rate)); for (let k = 0; k < k1; k++) { const s2 = k / rate; out[start + k] += Math.sin(TAU * f * s2) * Math.pow(Math.abs(Math.sin(Math.PI * 34 * s2 * (0.6 + m.sweep))), 2) * Math.sin((Math.PI * k) / k1) * 0.8; } }
        else if (m.style === 'frog') { const f = here * 0.16, k1 = Math.min(out.length - start, Math.floor(Math.min(0.34, gap * 0.8) * rate)), a1 = mode(rate, here * 0.42, 0.012), b1 = mode(rate, here * 0.78, 0.008); let ph = 0; for (let k = 0; k < k1; k++) { const t = k / k1; ph += (f * (1 + m.sweep * 0.6 * t)) / rate / 6; const x = ph >= 1 ? ((ph -= 1), 1) : 0; out[start + k] += (a1(x) + b1(x) * 0.6) * Math.sin(Math.PI * Math.sqrt(t)); } }
        else { const step = Math.round(p * 12) / 12, f = here * 0.42 * Math.pow(2, step * 1.6 - 0.8); sing(gap * (0.4 + q * 0.5), f, f * Math.pow(2, (s - 0.45) * 2.4 * m.sweep), (x) => (Math.sin(x) + 0.35 * Math.sin(3 * x) + 0.18 * Math.sin(5 * x)) * 0.8, 0.8, q > 0.7 ? 0.12 : 0); }
        n++; at += gap * (1 + (r() - 0.5) * 0.25); if (n % motif.length === 0) { at += m.rest * (0.3 + r() * 1.6); if (r() < 0.4) motif = motif.map((v) => (r() < 0.4 ? [r(), r(), r()] : v)); }
      }
    },
    liquid(out, { rate, r, m }) {
      const total = out.length / rate, style = m.style, drops = (n, pick, power) => { for (let i = 0; i < n; i++) bubble(out, rate, pick(), clamp(m.size * (0.4 + r() * 1.1), 0.01, 1), power * (0.25 + r() * r()), r); };
      if (style === 'drips') { let at = 0.03 + r() * 0.1; while (at < total) { const s = clamp(m.size * (0.6 + r() * 0.6), 0.02, 1); bubble(out, rate, at, s, 0.9, r); bubble(out, rate, at + 0.018 + r() * 0.03, s * 0.7, 0.35, r); at += mix(1.6, 0.09, Math.sqrt(m.rate)) * (0.5 + r()); } }
      if (style === 'bubbles') drops(Math.floor(total * mix(5, 130, m.rate * m.rate)), () => r() * total, 0.6);
      if (style === 'stream' || style === 'pour') { drops(Math.floor(total * mix(80, 520, m.rate)), () => r() * total, 0.3); const a = band(rate).set(mix(1900, 700, m.size), 0.7), b = band(rate).set(4200, 0.6), w = drift(r, style === 'pour' ? 0.09 : 0.35); for (let i = 0; i < out.length; i++) { const x = noise(r), g = 0.35 + w(1 / rate) * 0.65; out[i] += (a(x) * 0.16 + b(x) * 0.05) * g * mix(0.5, 1.2, m.rate); } if (style === 'pour') { const fill = band(rate); for (let i = 0; i < out.length; i++) { if (!(i & 63)) fill.set(mix(330, 1250, Math.pow(i / out.length, 1.6)) * mix(1.4, 0.6, m.size), 6); out[i] = out[i] * 0.55 + fill(out[i]) * 1.6; } } }
      if (style === 'splash') { const f = band(rate); for (let i = 0; i < out.length; i++) { const t = i / rate; if (!(i & 63)) f.set(mix(500, 4200, Math.exp(-t * 5)) * mix(1.3, 0.55, m.size), 0.6); out[i] += f(noise(r)) * Math.min(1, t / 0.006) * Math.exp(-t * mix(9, 2.8, m.size)) * 1.5; } hit(out, rate, r, 0, 0.8, 'skin', mix(160, 60, m.size), 0.2, 0.2); drops(Math.floor(mix(30, 190, m.rate)), () => 0.05 + r() * r() * Math.min(total, 1.8), 0.5); }
      if (m.deep > 0.02) { const f = band(rate).set(mix(9000, 320, Math.sqrt(m.deep)), 0.8); for (let i = 0; i < out.length; i++) { f(out[i]); out[i] = f.low; } }
    },
    gust(out, { rate, r, m }) {
      const w = drift(r, 1.1), v = drift(r, 0.35), u = drift(r, 0.8), low = band(rate), high = band(rate), pipe = band(rate), pipe2 = band(rate);
      for (let i = 0; i < out.length; i++) { const a = w(1 / rate), b = v(1 / rate), c = u(1 / rate), force = clamp(mix(0.6, a * 0.8 + b * 0.35, m.gust), 0, 1.2); if (!(i & 63)) { const f = mix(170, 1100, m.bright) * (0.55 + force * 0.95); low.set(f, 0.9); high.set(f * 3.2, 0.7); pipe.set(f * 2.1 * (0.8 + c * 0.5), 26); pipe2.set(f * 3.3 * (0.85 + b * 0.35), 34); } const x = noise(r); out[i] = (low(x) * 0.9 + high(x) * 0.25 * force) * (0.12 + force * force) + (pipe(x) * 1.5 + pipe2(x) * 0.8) * m.whistle * force * force * 1.3; }
    },
    crackle(out, { rate, r, m }) {
      const total = out.length / rate, n = Math.floor(total * mix(3, 90, m.rate * m.rate)); let cluster = r() * total;
      for (let i = 0; i < n; i++) { if (r() < 0.3) cluster = r() * total; const at = r() < 0.45 ? cluster + r() * 0.09 : r() * total, big = r() < 0.12 + m.size * 0.2, hz = mix(700, 6200, m.bright) * (0.4 + r() * 1.3) * (big ? 0.35 : 1), start = Math.floor(at * rate), f = mode(rate, hz, big ? 0.012 + m.size * 0.03 : 0.002 + m.size * 0.004), power = (big ? 1 : 0.35) * (0.2 + r() * r()), len = Math.floor(rate * (big ? 0.07 : 0.02)), width = 2 + Math.floor(r() * rate * 0.0009 * (1 + m.size * 5)); for (let k = 0; k < len && start + k < out.length; k++) out[start + k] += f(k < width ? noise(r) : 0) * power; }
      if (m.bed) { const low = band(rate).set(130, 0.6), air = band(rate).set(900, 0.5), w = drift(r, 0.18); for (let i = 0; i < out.length; i++) { const x = noise(r), g = 0.4 + w(1 / rate); low(x); out[i] += (low.low * 0.5 + air(x) * 0.05) * m.bed * g; } }
    },
    zap(out, { rate, r, m, hz, bend }) {
      const f = band(rate), g = band(rate).set(mix(1800, 7000, m.bright), 0.8), w = drift(r, mix(0.3, 0.035, m.jump)), v = drift(r, 0.02); let ph = 0, on = 0;
      for (let i = 0; i < out.length; i++) { const t = i / out.length, q = w(1 / rate), k = v(1 / rate); ph += (hz * bend(t)) / rate; ph -= Math.floor(ph); if (!(i & 31)) { on = clamp((q - 0.5 * m.jump) * 4 + (1 - m.jump), 0, 1); f.set(mix(600, 5200, m.bright) * (0.5 + k * 1.2), 3); } const hum = Math.tanh(Math.sin(TAU * ph) * 2 + Math.sin(TAU * ph * 2) * 1.2) * 0.3 + Math.sin(TAU * ph * 3) * 0.1, gate = Math.pow(Math.abs(Math.sin(TAU * ph)), 9), arc = (f(noise(r)) * 1.4 + g(noise(r)) * 0.7) * (0.12 + gate * 1.5) * on, snap = r() < 0.0012 * m.jump ? noise(r) * 1.6 : 0; out[i] = hum * (1 - m.arc * 0.75) + (arc + snap) * m.arc; }
    },
    motor(out, { rate, r, m, hz, bend }) {
      const st = m.style, w = drift(r, 0.09), pipe = [mode(rate, mix(75, 130, m.pipe), 0.05), mode(rate, mix(170, 340, m.pipe), 0.03), mode(rate, mix(420, 980, m.pipe), 0.014), mode(rate, mix(900, 2400, m.pipe), 0.006)], low = band(rate).set(mix(900, 7000, m.pipe), 0.7), air = band(rate).set(1600, 0.8), thin = band(rate).set(48, 0.7), cylinders = [...Array(st === 'diesel' ? 4 : 6)].map(() => 1 + (r() - 0.5) * m.rough * 0.9); let ph = 0, n = 0, burst = 0, tick = 0;
      for (let i = 0; i < out.length; i++) {
        const t = i / out.length, f = hz * bend(t) * (1 + (w(1 / rate) - 0.5) * 0.06 * (0.3 + m.rough)); let y = 0;
        if (st === 'electric') { ph += f / rate; const a = TAU * ph; y = Math.sin(a * 8) * 0.3 + Math.sin(a * 16 + Math.sin(a) * 0.5) * 0.16 * (0.4 + m.load) + Math.sin(a * 24) * 0.1 * m.load + Math.sin(a) * 0.3 + noise(r) * 0.05 * m.rough * (0.5 + 0.5 * Math.sin(a)); }
        else if (st === 'propeller') { ph += (f * 0.6) / rate; const a = ph - Math.floor(ph), chop = Math.pow(1 - a, 5) * Math.min(1, a * 40); y = air(noise(r)) * (0.12 + chop * 2.2) * 0.9 + chop * 0.8 * Math.sin(TAU * 62 * a * (rate / rate) / Math.max(0.2, f / 30)) + low(noise(r)) * 0.05 * m.rough; }
        else if (st === 'clock') { ph += (f * 0.12) / rate; if (ph >= 1) { ph -= 1; tick ^= 1; burst = 1; } const x = burst > 0.5 ? 1 : 0; burst *= 0.4; y = pipe[3](x * (tick ? 1 : 0.8)) * 1.5 + pipe[2](x) * (tick ? 0.6 : 0.9) + noise(r) * 0.002 * m.rough; }
        else { ph += f / rate; if (ph >= 1) { ph -= 1; n = (n + 1) % cylinders.length; burst = cylinders[n] * (1 - r() * m.rough * 0.5); } const x = burst * (0.35 + noise(r) * mix(0.2, 0.75, m.load)); burst *= Math.exp(-1 / (rate * mix(0.0022, 0.0075, m.load) * (st === 'diesel' ? 0.7 : 1))); pipe.forEach((q, k) => { y += q(x) * [0.5, 0.9, 0.95, st === 'diesel' ? 0.9 : 0.55][k]; }); y = y * 0.16 + air(noise(r)) * 0.04 * m.rough; low(Math.tanh(y * (1 + m.load * 3))); thin(low.low); y = thin.high; }
        out[i] = y;
      }
    },
    alloy(out, { rate, m, hz, bend }) { let a = 0, b = 0, c = 0; for (let i = 0; i < out.length; i++) { const t = i / out.length, f = (hz * bend(t)) / rate, depth = m.bright * 11 * Math.exp(-t * m.fade * 7); a += TAU * f; b += TAU * f * m.ratio; c += TAU * f * m.ratio * 1.007; out[i] = Math.sin(a + depth * Math.min(1, (0.35 * rate) / (hz * m.ratio * 8)) * (0.7 * Math.sin(b) + 0.3 * Math.sin(c))); } },
    cloud(out, { rate, r, m, hz, bend, recording }) {
      const total = out.length / rate, count = Math.min(4000, Math.floor(total * m.rate)), five = [0, 2, 4, 7, 9], wide = [0, 7, 12, 19, 24]; if (m.source === 'recording' && !recording) return;
      for (let i = 0; i < count; i++) {
        const at = ((i + r()) / count) * total, t = at / total; let shift = (r() * 2 - 1) * m.scatter; if (m.tune !== 'free') { const set = m.tune === 'five' ? five : wide, oct = Math.floor(shift / 12), inside = ((shift % 12) + 12) % 12; shift = m.tune === 'five' ? oct * 12 + set.reduce((x, y) => (Math.abs(y - inside) < Math.abs(x - inside) ? y : x)) : Math.sign(shift || 1) * set.reduce((x, y) => (Math.abs(y - Math.abs(shift)) < Math.abs(x - Math.abs(shift)) ? y : x)); }
        const speed = Math.pow(2, shift / 12) * bend(t), len = Math.max(32, Math.floor((m.grain / 1000) * rate * (0.7 + r() * 0.6))), start = Math.floor(at * rate), power = 0.35 + r() * 0.65; let ph = r() * TAU;
        if (m.source === 'recording') { const { data, rate: from } = recording, step = (speed * from) / rate, need = len * step, spot = Math.max(0, Math.min(data.length - need - 2, mix(r() * 0.12, t, m.travel) * Math.max(0, data.length - need) + (r() - 0.5) * from * 0.05)); for (let k = 0; k < len && start + k < out.length; k++) { const p = spot + k * step, a = p | 0; if (a + 1 >= data.length) break; out[start + k] += (data[a] + (data[a + 1] - data[a]) * (p - a)) * Math.sin((Math.PI * k) / len) * power; } }
        else if (m.source === 'noise') { const f = band(rate).set(hz * speed, 9); for (let k = 0; k < len && start + k < out.length; k++) out[start + k] += f(noise(r)) * Math.sin((Math.PI * k) / len) * power * 2; }
        else { const w = (TAU * Math.min(rate * 0.42, hz * speed)) / rate, bell = m.source === 'bell'; for (let k = 0; k < len && start + k < out.length; k++) { ph += w; const e = bell ? Math.exp((-5 * k) / len) * Math.min(1, k / 40) * (1 - k / len) : Math.sin((Math.PI * k) / len); out[start + k] += (Math.sin(ph) + (bell ? 0.4 * Math.sin(ph * 2.76) : 0)) * e * power; } }
      }
    }
  };
  function make(kind, settings, { rate = 44100, length = 1, seed = 'jago', hz = kinds[kind].pitch || 200, bend = () => 1, recording = null } = {}) {
    const out = new Float32Array(Math.max(8, Math.ceil(length * rate))); draw[kind](out, { rate, r: C.random(seed), m: settings, hz, bend, recording });
    let top = 0, sum = 0; for (const v of out) { const a = Math.abs(v); if (a > top) top = a; sum += v * v; } if (!Number.isFinite(sum)) throw Error('That combination could not be drawn. Move a setting a little.');
    // Even levels between kinds: loud hits stop at full scale, steady ones settle lower.
    const gain = top > 1e-9 ? Math.min(0.92 / top, 0.24 / Math.sqrt(sum / out.length)) : 0; for (let i = 0; i < out.length; i++) out[i] *= gain; return out;
  }
  const C = typeof Composer !== 'undefined' ? Composer : { random: (seed) => { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; } };
  return { kinds, defaults, validate, make };
})();
if (typeof module !== 'undefined') module.exports = SoundMatter;
