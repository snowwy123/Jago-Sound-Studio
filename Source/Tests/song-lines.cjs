// SPDX-License-Identifier: MIT
// Lines over the song and chord suggestions: the sound they make, editing, Undo and saved files.
const { chromium } = require('playwright'), assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' }), out = process.argv[2];
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 950 } }), errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto('file:///' + path.resolve(__dirname, '../../index.html').replaceAll('\\', '/'));
    await p.waitForFunction(() => window.appReady && window.soundShellReady);
    const heard = await p.evaluate(async () => {
      const base = C.generate({ seed: 'lines', tempo: 150 });
      base.tracks = [base.tracks.find((t) => t.role === 'harmony')];
      base.tracks[0].instrument = 'strings';
      base.loop = false; base.room = 0;
      const level = (b, from, to, ch = 0) => { const d = b.getChannelData(ch), a = Math.floor(from * b.length), z = Math.floor(to * b.length); let n = 0; for (let i = a; i < z; i++) n += d[i] * d[i]; return Math.sqrt(n / (z - a)); };
      const bright = (b, from, to) => { const d = b.getChannelData(0); let n = 0, m = 0; for (let i = Math.floor(from * b.length); i < Math.floor(to * b.length); i++) { n += (d[i] - d[i - 1]) ** 2; m += d[i] ** 2; } return Math.sqrt(n / m); };
      const go = async (rides, loop = false) => { const q = C.clone(base); q.loop = loop; if (rides) q.tracks[0].rides = rides; return A.render(C.validate(q), { sampleRate: 22050, tail: 0 }); };
      const one = (k, id) => ({ [k]: PartRides.shape(base, id, k) });
      const plain = await go(), rise = await go(one('volume', 'rise')), pan = await go(one('pan', 'rise')), tone = await go(one('tone', 'rise')), loop = await go(one('volume', 'rise'), true);
      const q = C.clone(base); q.tracks[0].rides = { volume: [{ s: 'gone', at: 0, v: 1 }] };
      let bad = 0; for (const r of [null, [], { volume: [{ s: base.sections[0].id, at: 2, v: 1 }] }, { pan: [{ s: base.sections[0].id, at: 0, v: 3 }] }]) try { PartRides.validate(r, base.sections); } catch { bad++; }
      return { riseStart: level(rise, 0, 0.08) / level(plain, 0, 0.08), riseEnd: level(rise, 0.9, 0.99) / level(plain, 0.9, 0.99), left: level(pan, 0.02, 0.1) / level(pan, 0.02, 0.1, 1), right: level(pan, 0.9, 0.98) / level(pan, 0.9, 0.98, 1), tone: bright(tone, 0.9, 0.99) / bright(tone, 0.03, 0.12), loopStart: level(loop, 0, 0.05), loopEnd: level(loop, 0.9, 0.99), gone: C.validate(q).tracks[0].rides, bad };
    });
    assert.ok(heard.riseStart < 0.15 && heard.riseEnd > 0.85, JSON.stringify(heard));
    assert.ok(heard.left > 2 && heard.right < 0.6 && heard.tone > 1.15, JSON.stringify(heard));
    assert.ok(heard.loopStart < heard.loopEnd * 0.4, JSON.stringify(heard));
    assert.equal(heard.gone, undefined); assert.equal(heard.bad, 4);

    const saved = () => p.evaluate(() => JSON.stringify(project)), first = await saved();
    await p.locator('[data-show=lines]').click();
    const art = await p.locator('#lineArt').boundingBox();
    await p.mouse.click(art.x + 200, art.y + 80);
    await p.mouse.move(art.x + 600, art.y + 180); await p.mouse.down(); await p.mouse.move(art.x + 640, art.y + 100, { steps: 4 }); await p.mouse.up();
    assert.equal(await p.locator('#lineArt circle').count(), 2);
    await p.keyboard.press('ArrowUp');
    await p.keyboard.press('Delete');
    assert.equal(await p.locator('#lineArt circle').count(), 1);
    for (let i = 0; i < 4; i++) await p.locator('#undo').click();
    assert.equal(await saved(), first, 'each edit is one Undo step');
    await p.locator('#lineShape').selectOption('swell');
    if (out) await p.screenshot({ path: out + '/lines.png' });
    await p.locator('#play').click(); await p.waitForTimeout(700); await p.locator('#play').click();
    await p.locator('[data-show=notes]').click();
    assert.ok(await p.locator('#piano').isVisible());

    const melody = () => p.evaluate(() => JSON.stringify(project.tracks.find((t) => t.role === 'melody').patterns)), tune = await melody(), chords = await p.evaluate(() => SongChords.of(project).join());
    await p.locator('#tasks [data-task=create]').click();
    await p.locator('#chordIdeas').click();
    assert.equal(await p.locator('.chord-idea').count(), 5);
    if (out) await p.screenshot({ path: out + '/chords.png' });
    await p.locator('[data-hear="0"]').click(); await p.waitForTimeout(600);
    assert.ok(await p.evaluate(() => A.playing));
    await p.locator('[data-use="1"]').click();
    assert.equal(await p.evaluate(() => A.playing), false);
    assert.equal(await melody(), tune);
    assert.notEqual(await p.evaluate(() => SongChords.of(project).join()), chords);
    const known = await p.evaluate(() => {
      const q = C.blank(); q.key = 0; q.scale = 'major'; q.mood = 'cosy' in C.moods ? 'cosy' : q.mood;
      const t = C.makeTrack('melody', 'felt', 'Tune'); q.tracks = [t];
      for (const s of q.sections) { t.enabled[s.id] = true; t.patterns[s.id] = { bars: 4, notes: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]].flatMap((bar, b) => bar.map((pitch, i) => ({ id: 'k' + b + i, step: b * 16 + i * 4, pitch, length: 4, velocity: 0.7 }))) }; }
      const { ideas } = SongChords.suggest(q); q.tracks.push(SongChords.chordPart(q)); C.validate(q); return ideas[0].chords.join();
    });
    assert.equal(known, '0,3,4,0', 'a tune made of C, F, G and C finds its own chords');
    assert.deepEqual(errors, []);
    console.log('Song lines and chord suggestions passed', JSON.stringify(heard));
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
