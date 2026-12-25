// SPDX-License-Identifier: MIT
// The working surface: tasks, panel order, the mixer, the sound-building desk and Find.
// It presents controls owned by the other modules and never keeps a second copy of a setting.
(() => {
  'use strict';
  const { all, own, flash, slides } = JagoLook;
  const by = (id) => document.getElementById(id);
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };

  /* ---------- Where each module's own control sits ---------- */
  by('nextStep').append(by('completeSong'), by('generateSfx'), by('libraryCreate'));
  for (const b of by('nextStep').children) b.className = 'go';
  const addTrack = by('addTrack'),
    addSection = by('addSection');
  addTrack.textContent = '+ Add a part';
  addSection.textContent = '+';
  addSection.title = 'Add a section';
  addSection.setAttribute('aria-label', 'Add a section');

  by('writeNotes').append(by('selectGenerate'));
  by('cardShape').querySelector('.stack').append(...['shapeTransition', 'sectionMix', 'srPerformanceOpen', 'sdFitOpen', 'srCoordinate', 'scoreWorkshop'].map(by));
  by('mixTools').append(by('srMixer'), ...[by('sectionMix')].map((b) => {
    const copy = make('button', 'btn', b.textContent);
    copy.onclick = () => b.click();
    return copy;
  }));
  by('noteMenu').querySelector('.stack').prepend(by('hearSelectedNote'));
  for (const id of ['srNotesOpen', 'hearSelectedNote', 'selectGenerate']) by(id).className = 'btn';

  const side = by('soundsView').querySelector('aside');
  side.prepend(by('createCustomSound'), by('startSound'), by('srInventIngredients'));
  for (const id of ['createCustomSound', 'startSound', 'srInventIngredients', 'srLoopCheck']) by(id).className = 'btn';
  by('srInventIngredients').textContent = 'Invent sounds…';

  const folders = by('soundFolderFilter').closest('.row');
  folders.removeAttribute('style');
  folders.previousElementSibling?.matches('.hint') && folders.previousElementSibling.remove();
  by('cardFolders').append(folders);
  by('newSoundFolder').textContent = 'New folder…';
  by('renameSoundFolder').textContent = 'Rename folder…';

  /* ---------- Tasks ---------- */
  let task = 'create';
  const panes = all('#panel>[data-pane]');
  const modes = { create: 'music', part: 'music', mix: 'music', sounds: 'sounds', library: 'library' };
  function mark() {
    for (const p of panes) p.hidden = p.dataset.pane !== task;
    for (const b of all('#tasks button')) b.setAttribute('aria-current', b.dataset.task === task);
    if (task === 'mix') mixer();
    slides(by('panel'));
  }
  function open(next) {
    if (task !== next) by('panel').scrollTop = 0;
    task = next;
    if (view !== modes[next]) baseView(modes[next]);
    mark();
  }
  const baseView = showView;
  showView = function (next) {
    baseView(next);
    if (modes[task] !== next) task = next === 'music' ? 'create' : next;
    mark();
  };
  for (const b of all('#tasks button')) b.onclick = () => open(b.dataset.task);
  // Choosing something on the arrangement opens its settings.
  by('arrangement').addEventListener('click', (e) => {
    if (e.target.closest('[data-track],[data-block]')) open('part');
  });

  /* ---------- Arrangement and notes ---------- */
  const drawArrangement = renderArrangement;
  renderArrangement = function () {
    drawArrangement();
    by('arrangement').querySelector('[data-slot=track]').append(addTrack);
    by('arrangement').querySelector('[data-slot=section]').append(addSection);
  };
  const drawPart = renderPart;
  renderPart = function () {
    drawPart();
    by('patternEditor').dataset.role = current()?.role || '';
    const root = by('partControls');
    for (const label of all('label:has(input[type=checkbox])', root)) label.className = 'check';
    for (const h of all('.toggle-row', root)) if (!h.hidden) h.replaceWith(...h.childNodes);
    slides(root);
    JagoLook.dress(root);
    JagoLook.fill(root);
  };
  // The grid opens as wide as the window allows; the zoom stays yours once you move it.
  let zoomed = false;
  by('gridZoom').addEventListener('input', () => (zoomed = true));
  function fitNotes() {
    if (zoomed || view !== 'music' || !pattern()) return;
    const width = by('pianoScroll').clientWidth - 58 - 2;
    by('gridZoom').value = Math.max(10, Math.min(40, Math.floor(width / ((pattern().bars || 4) * 16))));
    drawPiano();
  }
  new ResizeObserver(fitNotes).observe(by('pianoScroll'));

  /* ---------- Mix ---------- */
  function mixer() {
    const solo = project.tracks.some((t) => t.solo && !t.muted);
    by('mixParts').replaceChildren(
      ...project.tracks.map((t) => {
        const row = make('div', 'mix-row' + (t.muted || (solo && !t.solo) ? ' quiet' : '')),
          label = make('label', '', t.name),
          level = make('input');
        row.dataset.role = t.role;
        Object.assign(level, { type: 'range', min: 0, max: 1, step: 0.01, value: t.volume });
        label.append(level);
        row.append(label);
        slider(level, (v) => {
          t.volume = v;
          A.mix(t.id, 'volume', v);
        }, { live: true });
        for (const [key, name, words] of [['muted', 'M', t.muted ? 'Unmute' : 'Mute'], ['solo', 'S', 'Hear only this part']]) {
          const b = make('button', 'mini', name);
          b.title = words;
          b.setAttribute('aria-label', words + ' · ' + t.name);
          b.setAttribute('aria-pressed', t[key]);
          b.onclick = () => change(() => (t[key] = !t[key]), { keepPlaying: A.playing, liveArrangement: A.playing });
          row.append(b);
        }
        return row;
      })
    );
    if (!project.tracks.length) by('mixParts').append(make('p', 'help', 'Add a part first.'));
    slides(by('mixParts'));
  }

  /* ---------- Making sounds ---------- */
  // A sound built from ingredients is timed and drawn on the desk; its numbers stay in the panel.
  const drawSound = renderSound;
  let picture = 0;
  renderSound = function () {
    const root = by('soundSettings'),
      desk = by('soundBuild');
    // The old pieces go first: they carry the same names, and the new ones would be wired to them.
    desk.replaceChildren();
    drawSound();
    const custom = root.querySelector('.custom-builder');
    if (custom) desk.append(...all('.ingredient-add,.ingredient-timeline,.custom-empty,.curve-pair', custom));
    clearTimeout(picture);
    if (!custom && !soundBuffer && !A.soundPlaying) {
      const recipe = C.clone(soundRecipe), same = JSON.stringify(recipe);
      picture = setTimeout(async () => {
        try {
          const b = await A.renderSound(recipe, 22050);
          if (!A.soundPlaying && !soundBuffer && JSON.stringify(soundRecipe) === same) waveform(b);
        } catch {}
      }, 220);
    }
    for (const label of all('label:has(input[type=checkbox])', root)) label.className = 'check';
    for (const text of all('p.hint', root)) text.className = 'help';
    slides(root);
    JagoLook.dress(root);
    JagoLook.fill(root);
  };

  const drawAll = render;
  render = function () {
    drawAll();
    if (task === 'mix') mixer();
    slides(by('panel'));
    JagoLook.fill(by('panel'));
    fitNotes();
  };

  /* ---------- Messages ---------- */
  let quiet = 0;
  new MutationObserver(() => {
    const box = by('status');
    box.classList.toggle('on', !!box.textContent);
    // An open dialog covers the page, so the message joins it on top.
    const modal = document.querySelector('dialog:modal');
    if (box.textContent && modal && box.parentElement !== modal) modal.append(box);
    clearTimeout(quiet);
    quiet = setTimeout(() => {
      box.classList.remove('on');
      if (box.parentElement !== document.body) document.body.append(box);
    }, 3800);
  }).observe(by('status'), { childList: true, characterData: true, subtree: true });

  /* ---------- Find anything ---------- */
  const taskNames = { create: 'Compose', part: 'Part', mix: 'Mix', sounds: 'Make sounds', library: 'My sounds' };
  function collect(add) {
    for (const [key, name] of Object.entries(taskNames)) add(name, 'Settings', () => open(key));
    for (const pane of panes) {
      const key = pane.dataset.pane;
      if (key === 'part' && !current()) continue;
      for (const e of all('label,button:not(.mini)', pane))
        if (!e.hidden && !e.closest('[hidden]:not([data-pane])'))
          add(own(e) || e.getAttribute('aria-label'), taskNames[key], () => {
            open(key);
            if (e.isConnected) flash(e);
          });
    }
    for (const b of [...by('nextStep').children, ...all('.note-tools button:not(#noteBtn),#noteMenu button,#soundsView>aside>button'), by('soundShuffle'), by('srLoopCheck'), addTrack, addSection])
      add((b.getAttribute('aria-label') || own(b)).replace(/^\+ |…$/g, ''), 'Action', () => {
        if (b.closest('#soundsView') || b.closest('.strip-sound')) open('sounds');
        b.click();
      });
    for (const t of project.tracks)
      add(t.name, 'Part', () => {
        selected = t.id;
        selectedNote = null;
        showView('music');
        open('part');
        render();
      });
    for (const [id, m] of Object.entries(C.moods)) add(m.name, 'Mood', () => (open('create'), JagoLook.choose(by('mood'), id)));
    for (const item of [...project.library, ...C.defaults()]) add(item.name, 'Sound', () => SfxWorkshop.edit(item));
    for (const b of all('#appMenu button:not(.narrow),#saveProject,#exportProject,#sendSlot button')) add(b.textContent.trim().replace(/…$/, ''), 'Sound menu', () => b.click());
    for (const o of by('theme').options) add(o.textContent + ' appearance', 'Appearance', () => JagoLook.choose(by('theme'), o.value));
  }
  by('findTool').onclick = JagoLook.finder(collect, () => !!drag || exportBusy);

  JagoLook.dress(by('cardLength'));
  JagoLook.menus();
  JagoLook.placeSend();
  playFace(A.playing);
  render();
  renderSound();
  mark();
  document.fonts.ready.then(drawPiano);
  if (window.JagoSuite?.adapter) JagoSuite.adapter.openExamples = () => by('examples').click();
  window.soundShellReady = true;
})();
