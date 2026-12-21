/* Meteor Blast (typing mode) cho app chính: thiên thạch rơi kèm nghĩa tiếng Việt và từ bị che chữ; gõ đúng từ để bắn nổ.
 * Tự chứa: tự tạo <dialog id="bm">, không phụ thuộc ví xu hay 1v1.
 * TODO: nguồn từ tạm = từ trong CHYHAB_VOCAB + bộ Global Success lớp 8 Unit 1 (trộn lớp 7). Khi phần Học từ lưu danh sách "đã học", đổi hàm pool(). */
(function () {
  const rules = { waves: 5, hearts: 5, freezeMs: 5000, maxFreeze: 3, wordsPerGame: 30 };
  const profile = { track: 'gs', grade: 8, unit: 1, lower: true };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = t => t.toLowerCase().replace(/\s+/g, ' ');
  const sprite = n => '<i aria-hidden="true" class="sprite s' + n + '"></i>';
  let dlg, stop;

  function pool() {
    const own = (window.CHYHAB_VOCAB || []).map(w => ({ id: 'v-' + w.id, word: w.word, meaning: w.meaning }));
    const due = new Set((typeof appState !== 'undefined' && appState.srsDue) || []);
    const school = gamePool(gameCatalog([]), profile, [], []);
    const all = shuffled([...own, ...school]).filter(w => /[a-z]/i.test(w.word));
    return all.sort((a, b) => (due.has(b.id.replace('v-', '')) ? 1 : 0) - (due.has(a.id.replace('v-', '')) ? 1 : 0));
  }
  function ensure() {
    if (dlg) return;
    dlg = document.createElement('dialog');
    dlg.id = 'bm';
    dlg.addEventListener('close', () => stop && stop());
    document.body.appendChild(dlg);
  }
  const view = html => { dlg.innerHTML = '<div class="stage">' + html + '</div>'; if (!dlg.open) dlg.showModal(); };
  const find = s => dlg.querySelector(s);

  function start() {
    ensure();
    const n = Math.min(rules.wordsPerGame, pool().length);
    view(`<button class="close-x" aria-label="Close">‹</button><b class="brand">ChYHab🌱</b>
      <h1>Meteor Blast</h1><span class="banner">Type the word to blast it!</span>
      <div class="pilot"><i class="face"></i></div>
      <button class="launch"><i aria-hidden="true">▶</i> Start</button>
      <p class="hint">${n} words · ${Math.min(rules.waves, n)} waves · ${rules.hearts} hearts</p>`);
    find('.close-x').onclick = () => dlg.close();
    find('.launch').onclick = play;
  }

  function result(win, missed, hits, total, score) {
    stop = null;
    view(`<b class="brand">ChYHab🌱</b><div class="result">
      <div class="champ"><i class="face ${win ? 'victor' : 'tears'}"></i></div>
      <h1>${win ? 'Victory!' : 'Game Over!'}</h1>
      <div class="board"><b class="badge">Single</b><div class="prize">${win ? '🏆' : '💔'}</div>
        <div class="points">Words<strong>${hits}/${total}</strong></div>
        <p class="stats"><span>✅ ${hits}</span><span>❌ ${missed.length}</span><span>★ ${score}</span></p>
        ${missed.length ? '<details><summary>Review words</summary>' + missed.map(w => esc(w.word) + ' · ' + esc(w.meaning)).join('<br>') + '</details>' : ''}</div>
      <div class="actions"><button class="home" aria-label="Close">⌂</button><button class="again">↻ Play again</button></div></div>`);
    find('.home').onclick = () => dlg.close();
    find('.again').onclick = play;
  }

  function keepSet(word) {
    const letters = [...word].map((c, i) => /[a-z]/i.test(c) ? i : -1).filter(i => i >= 0);
    const keep = new Set(letters.length ? [letters[0]] : []);
    if (letters.length >= 4) keep.add(letters.at(-1));
    if (letters.length >= 8) { keep.add(letters[1]); keep.add(letters.at(-2)); }
    return keep;
  }

  function play() {
    ensure();
    const words = pool().slice(0, Math.min(rules.wordsPerGame, pool().length));
    const total = words.length;
    const waveCount = Math.min(rules.waves, total), per = Math.ceil(total / waveCount);
    const chunks = Array.from({ length: waveCount }, (_, i) => words.slice(i * per, (i + 1) * per)).filter(c => c.length);
    let wave = -1, hearts = rules.hearts, combo = 0, score = 0, hits = 0, freeze = 1, frozenUntil = 0;
    let meteors = [], pending = [], nextSpawn = 0, over = false, raf = 0, lastT = 0, bannerUntil = 0, typed = '';
    const missed = [];
    view(`<div class="tg">
      <div class="tg-hud"><b class="wave"></b><span class="hearts"></span><span class="combo"></span><b class="pts"></b></div>
      <div class="field"><div class="ice"></div><div class="beam"></div><div class="banner-wave" role="status"></div><div class="ship">${sprite(0)}</div></div>
      <form class="bar" autocomplete="off">
        <button type="button" class="quit" aria-label="Exit game">✕</button>
        <input aria-label="Type the word" placeholder="Typing" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="40">
        <button type="button" class="freeze" aria-label="Freeze meteors">❄<i></i></button>
        <button type="button" class="say" aria-label="Hear the word">🔊</button>
      </form></div>`);
    const tg = find('.tg'), field = find('.field'), ship = find('.ship'), beam = find('.beam'), banner = find('.banner-wave');
    const input = find('.bar input'), freezeBtn = find('.freeze'), sayBtn = find('.say');
    if (!('speechSynthesis' in window)) sayBtn.hidden = true;
    const vv = window.visualViewport;
    const fit = () => { if (vv) { tg.style.height = vv.height + 'px'; tg.style.transform = 'translateY(' + vv.offsetTop + 'px)'; } requestAnimationFrame(() => field.style.setProperty('--fh', field.clientHeight + 'px')); };
    vv && vv.addEventListener('resize', fit); vv && vv.addEventListener('scroll', fit); fit();
    function cleanup() { over = true; cancelAnimationFrame(raf); vv && vv.removeEventListener('resize', fit); vv && vv.removeEventListener('scroll', fit); if (stop === cleanup) stop = null; }
    stop = cleanup;
    const hud = () => {
      find('.wave').textContent = 'Wave ' + Math.max(1, wave + 1) + '/' + chunks.length;
      find('.hearts').textContent = '❤️'.repeat(Math.max(0, hearts)) + '🤍'.repeat(rules.hearts - Math.max(0, hearts));
      find('.combo').textContent = combo > 1 ? '🔥 x' + combo : '';
      find('.pts').textContent = '★ ' + score;
      freezeBtn.querySelector('i').textContent = freeze; freezeBtn.disabled = !freeze;
    };
    const lowest = list => list.reduce((a, b) => !a || b.y > a.y ? b : a, null);
    function render(m, target) {
      const typedHere = target ? typed.length : 0;
      m.el.querySelector('.mask').innerHTML = [...m.entry.word.toLowerCase()].map((c, i) => {
        if (!/[a-z]/i.test(c)) return c === ' ' ? '<s> </s>' : esc(c);
        if (i < typedHere) return '<b class="t">' + esc(c) + '</b>';
        return m.keep.has(i) ? '<b class="h">' + esc(c) + '</b>' : '<b class="u">_</b>';
      }).join('');
      m.el.classList.toggle('locked', !!target);
    }
    function refresh() {
      const t = norm(typed), cands = t ? meteors.filter(m => m.word.startsWith(t)) : [], target = lowest(cands);
      input.classList.toggle('bad', !!t && !cands.length);
      meteors.forEach(m => render(m, m === target));
    }
    const lanes = [27, 50, 73];
    function spawn(entry) {
      const el = document.createElement('div'); el.className = 'm';
      const crowded = l => meteors.some(m => m.lane === l && m.y < .38);
      const free = [0, 1, 2].filter(i => !crowded(i));
      const lane = (free.length ? free : [0, 1, 2])[Math.floor(Math.random() * (free.length || 3))];
      el.style.left = lanes[lane] + '%';
      el.innerHTML = sprite(2) + '<div class="tag"><div class="mask"></div><small></small></div>';
      el.querySelector('small').textContent = entry.meaning;
      field.insertBefore(el, ship);
      const dur = Math.max(5.5, 11.5 - wave * 1.2 + entry.word.length * .24);
      const m = { entry, word: norm(entry.word), el, lane, y: -.25, dur, keep: keepSet(entry.word.toLowerCase()) };
      meteors.push(m); render(m, false);
    }
    function pop(x, y, text, cls = '') {
      const p = document.createElement('span'); p.className = 'pop ' + cls; p.textContent = text; p.style.left = x + 'px'; p.style.top = y + 'px';
      field.appendChild(p); setTimeout(() => p.remove(), 1500);
    }
    function center(m) { const f = field.getBoundingClientRect(), r = m.el.querySelector('.sprite').getBoundingClientRect(); return [r.left + r.width / 2 - f.left, r.top + r.height / 2 - f.top]; }
    function fire(m) {
      meteors = meteors.filter(x => x !== m);
      const f = field.getBoundingClientRect(), s = ship.getBoundingClientRect(), [x2, y2] = center(m);
      const x1 = s.left + s.width / 2 - f.left, y1 = s.top - f.top + s.height * .25, len = Math.hypot(x2 - x1, y2 - y1);
      beam.style.left = x1 + 'px'; beam.style.top = (y1 - len) + 'px'; beam.style.height = len + 'px'; beam.style.transform = 'rotate(' + Math.atan2(x2 - x1, y1 - y2) + 'rad)';
      beam.classList.remove('go'); void beam.offsetWidth; beam.classList.add('go');
      m.el.classList.add('boom'); setTimeout(() => m.el.remove(), 550);
      combo++; hits++;
      const gain = 10 + Math.min(combo - 1, 9) * 2; score += gain; pop(x2, y2 - 20, '+' + gain);
      typed = ''; input.value = ''; refresh(); hud();
    }
    function miss(m) {
      meteors = meteors.filter(x => x !== m);
      const [x, y] = center(m);
      m.el.classList.add('boom'); setTimeout(() => m.el.remove(), 550);
      hearts--; combo = 0; missed.push(m.entry);
      pop(Math.min(Math.max(x, 70), field.clientWidth - 70), y - 30, m.entry.word + ' · ' + m.entry.meaning, 'miss');
      field.classList.add('hit'); setTimeout(() => field.classList.remove('hit'), 450);
      refresh(); hud();
      if (hearts <= 0) finish(false);
    }
    function nextWave(t) {
      wave++;
      if (wave >= chunks.length) return finish(true);
      if (wave > 0) freeze = Math.min(rules.maxFreeze, freeze + 1);
      pending = chunks[wave].slice(); nextSpawn = t + 1500;
      banner.textContent = 'Wave ' + (wave + 1) + '/' + chunks.length;
      banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show'); bannerUntil = t + 1400; hud();
    }
    function finish(win) { if (over) return; cleanup(); setTimeout(() => result(win, missed, hits, total, score), 700); }
    function frame(t) {
      if (over) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (t - (lastT || t)) / 1000); lastT = t;
      if (t < bannerUntil) return;
      const frozen = t < frozenUntil; field.classList.toggle('frozen', frozen);
      if (!frozen) {
        if (pending.length && t >= nextSpawn) { spawn(pending.shift()); nextSpawn = t + Math.max(1300, 2700 - wave * 280); }
        meteors.forEach(m => m.y += dt / m.dur);
      }
      const travel = field.clientHeight - ship.offsetHeight * .82 - ((meteors[0] && meteors[0].el.offsetHeight) || 0);
      meteors.forEach(m => m.el.style.transform = 'translateY(' + (m.y * travel) + 'px)');
      meteors.filter(m => m.y >= 1).forEach(miss);
      if (!over && !pending.length && !meteors.length) nextWave(t);
    }
    input.addEventListener('input', () => {
      typed = input.value;
      const hit = meteors.filter(m => m.word === norm(typed).trim());
      if (hit.length) return fire(lowest(hit));
      refresh();
    });
    find('.bar').onsubmit = e => e.preventDefault();
    find('.quit').onclick = () => { cleanup(); dlg.close(); };
    freezeBtn.onclick = () => { if (!freeze || performance.now() < frozenUntil) return; freeze--; frozenUntil = performance.now() + rules.freezeMs; hud(); input.focus({ preventScroll: true }); };
    sayBtn.onclick = () => {
      const t = norm(typed), target = lowest(t ? meteors.filter(m => m.word.startsWith(t)) : []) || lowest(meteors);
      if (!target) return;
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(target.entry.word); u.lang = 'en-US'; u.rate = .85; speechSynthesis.speak(u);
      input.focus({ preventScroll: true });
    };
    field.addEventListener('pointerdown', () => input.focus({ preventScroll: true }));
    hud(); input.focus({ preventScroll: true });
    raf = requestAnimationFrame(t => { lastT = t; nextWave(t); raf = requestAnimationFrame(frame); });
  }

  window.openMeteorBlast = start;
})();
