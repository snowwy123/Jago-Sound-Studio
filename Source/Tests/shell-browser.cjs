// SPDX-License-Identifier: MIT
// The page around the music: tasks, lanes, sliders, Undo, Find and window sizes.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' }),
    checks = [];
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }),
      errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto('file:///' + path.resolve(__dirname, '../../index.html').replaceAll('\\', '/'));
    await p.waitForFunction(() => window.appReady && window.soundShellReady);
    await p.waitForTimeout(1200);

    const tab = (name) => p.locator(`#tasks [data-task=${name}]`).click();
    const saved = () => p.evaluate(() => JSON.stringify(project));
    for (const name of ['create', 'part', 'mix', 'sounds', 'library']) {
      await tab(name);
      const tiny = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.checkVisibility() && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map((e) => e.outerHTML.slice(0, 80)));
      assert.deepEqual(tiny, [], name);
      assert.equal(await p.locator('#nextStep>:visible').count(), 1, 'one next step in ' + name);
    }
    checks.push('Every task has readable text and one next step');

    const drag = async (row) => {
      const start = await saved(),
        box = await row.boundingBox();
      await p.mouse.move(box.x + 30, box.y + box.height / 2);
      await p.mouse.down();
      await p.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2, { steps: 6 });
      await p.mouse.up();
      assert.notEqual(await saved(), start);
      await p.locator('#undo').click();
      assert.equal(await saved(), start);
    };
    await tab('create');
    await drag(p.locator('[data-pane=create] .slide').nth(1));
    await tab('mix');
    await drag(p.locator('#mixParts .slide').nth(1));
    await p.locator('#mixParts .mini').first().click();
    assert.equal(await p.evaluate(() => project.tracks[0].muted), true);
    await p.locator('#undo').click();
    checks.push('One slider drag is one Undo step, in Compose and in Mix');

    await p.locator('#arrangement [data-block]').nth(6).click();
    assert.equal(await p.locator('#tasks [aria-current=true]').textContent(), 'Part');
    assert.equal(await p.locator('#partName').inputValue(), await p.evaluate(() => current().name));
    await drag(p.locator('#partControls .slide').first());
    const parts = await p.evaluate(() => project.tracks.length);
    await p.locator('#addTrack').click();
    await p.locator('#dialog[open] .primary').click();
    assert.equal(await p.locator('#arrangement .track-label').count(), parts + 1);
    await p.locator('#undo').click();
    checks.push('A block opens its part; adding a part adds a lane');

    const aligned = await p.evaluate(() => {
      const heads = [...document.querySelectorAll('.section-heading')], bar = 240 / project.tempo;
      let at = 0;
      return project.sections.every((s, i) => {
        const ok = Math.abs(playheadAt(at + 0.0001) - heads[i].offsetLeft) < 1;
        at += s.bars * bar;
        return ok;
      });
    });
    assert.ok(aligned);
    checks.push('The playhead meets the start of every section');

    await tab('sounds');
    await p.locator('#createCustomSound').click();
    await p.locator('#soundBuild button', { hasText: 'Tone' }).first().click();
    assert.equal(await p.locator('#soundBuild .ingredient-timeline>button').count(), 1);
    assert.equal(await p.locator('#soundBuild .curve-editor').count(), 2);
    await p.locator('#undo').click();
    await p.locator('#undo').click();
    checks.push('A sound is built on the desk');

    await tab('create');
    await p.keyboard.press('Control+k');
    await p.locator('#finderQuery').fill('gravel footsteps');
    assert.ok((await p.locator('#finder button').count()) > 0);
    await p.keyboard.press('Escape');
    for (const theme of ['dark', 'paper', 'plum', 'candy', 'forest', 'blueprint', 'sketchbook']) {
      await p.evaluate((t) => JagoLook.choose(document.getElementById('theme'), t), theme);
      assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), theme);
    }
    checks.push('Find and seven appearances work');

    for (const [width, height] of [[1440, 900], [1180, 760], [1024, 700], [800, 600], [390, 844]]) {
      await p.setViewportSize({ width, height });
      for (const name of ['create', 'part', 'mix', 'sounds', 'library']) {
        await tab(name);
        const wide = await p.evaluate(() => [...document.querySelectorAll('#panel *,#bar *,#timeStrip *,.editor-head *')].filter((e) => { if (!e.checkVisibility()) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map((e) => e.id || e.className).slice(0, 5));
        assert.deepEqual(wide, [], width + ' ' + name);
      }
    }
    checks.push('Every task fits from 1440 to 390 pixels wide');
    assert.deepEqual(errors, []);
    for (const c of checks) console.log('ok  ' + c);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
