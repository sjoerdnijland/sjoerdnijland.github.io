// Full-cast read-along player (/listen/…). Page config comes from window.LISTEN.
(() => {
  const C = window.LISTEN;
  if (C.frame) document.body.dataset.frame = C.frame;
  const T = C.strings;
  const NAMES = C.names;
  const $ = (id) => document.getElementById(id);
  const audio = $('audio'), text = $('text');
  let words = [], wordEls = [], lineOf = [], lineEls = [], lines = [];
  let cur = -1, curLine = -1, follow = true, userScrollAt = 0, programmaticScroll = 0, raf = 0;
  const wiki = { byId: {}, index: {} };

  const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const WIKI_FILES = ['characters', 'ships', 'locations', 'items', 'factions', 'biology', 'lore'].map((f) => `/data/${f}.json`);

  Promise.all([
    fetch(C.data, { cache: "no-cache" }).then((r) => r.json()),
    Promise.all(WIKI_FILES.map((f) => fetch(f).then((r) => r.json()).catch(() => []))),
  ]).then(([d, sets]) => { buildWiki(sets.flat()); build(d); initScenes(); buildHero(); autoContinue(); });

  // arriving from the previous scene (?play=1): start from the top; if the browser blocks autoplay, the Start button still works
  function autoContinue() {
    const u = new URL(location.href);
    if (u.searchParams.get('play') !== '1') return;
    u.searchParams.delete('play'); history.replaceState(null, '', u);
    audio.currentTime = 0;
    const p = audio.play(); if (p && p.catch) p.catch(() => {});
  }

  // ── wiki index: names and aliases, Part I only, no ordinary words ──
  function buildWiki(entries) {
    entries.forEach((e) => {
      if (!e.id) return;
      wiki.byId[e.id] = e;
      if ((e.chapter ?? 1) > 25 || e.nolink || e.tag === 'voice') return;
      const names = [e.name || e.title, ...(e.aliases ? e.aliases.split(',') : [])].map((n) => (n || '').trim()).filter((n) => n.length >= 4);
      const bare = (e.name || '').replace(/^FNS\s+/, '');
      if (bare !== e.name && bare.length >= 4) names.push(bare);
      names.forEach((n) => { wiki.index[n.toLowerCase()] ??= e; });
    });
    Object.entries(C.wikiAliases || {}).forEach(([n, id]) => { if (wiki.byId[id]) wiki.index[n] = wiki.byId[id]; });
  }
  const norm = (s) => s.toLowerCase().replace(/^[“”"‘’'(\[]+|[“”"‘’')\].,!?;:—–-]+$/g, '').replace(/[’']s$/, '');

  function build(d) {
    lines = d.lines;
    audio.src = d.audio;
    $('ttot').textContent = fmt(d.duration);
    const frag = document.createDocumentFragment();
    const linked = new Set();   // link each wiki entry once, at its first mention
    lines.forEach((L, li) => {
      // scene break (as in the printed book): the ornament divider before a new section and before the outro
      if (L.mode === 'outro' || L.brk) frag.appendChild(Object.assign(document.createElement('span'), { className: 'tu-divider', ariaHidden: 'true' }));
      const p = document.createElement('p');
      p.className = 'line'; p.dataset.sp = L.speaker; if (L.mode) p.dataset.mode = L.mode; if (L.stanza) p.classList.add('stanza');
      if (L.scene) {
        // scene header, as in the book: location icon, then time, then the (spoken) place
        p.classList.add('scene-head');
        const ic = document.createElement('span');
        ic.className = 'tu-icon' + (L.scene.organic ? ' tu-icon--organic' : ''); ic.dataset.icon = L.scene.icon; ic.setAttribute('aria-hidden', 'true');
        p.appendChild(ic);
        if (L.scene.time) p.appendChild(Object.assign(document.createElement('span'), { className: 'tu-scene__time', textContent: L.scene.time }));
      }
      if (L.speaker !== 'narrator' && L.speaker !== 'announcer') {
        const who = document.createElement('span'); who.className = 'who';
        const img = portrait(L.speaker);
        who.innerHTML = (img ? `<img src="${esc(img)}" alt="" loading="lazy">` : '') + `<span>${esc(NAMES[L.speaker] || L.speaker)}</span>`;
        p.appendChild(who);
      }
      const t = document.createElement('span'); t.className = 'txt';
      p.dataset.id = L.id;
      if (L.speaker === 'announcer') {
        // title cards: one group per spoken phrase ("Prologue." / "Orbital Three, “The Ears.”"), styled as a film title
        let g = null;
        L.w.forEach(([s, a], j) => {
          if (!g) { g = document.createElement('span'); g.className = 'tg'; t.appendChild(g); }
          const end = /[.!?][”"]?$/.test(s) && !/^\p{Lu}\.$/u.test(s);   // "S." is an initial, not a phrase end
          const w = document.createElement('span'); w.className = 'w';
          w.textContent = end ? s.replace(/\.([”"]?)$/, '$1') : s;           // no full stops on a title card
          w.dataset.i = words.length; words.push(a); wordEls.push(w); lineOf.push(li);
          g.appendChild(w);
          if (end) g = null; else g.appendChild(document.createTextNode(' '));
          if (!g && j < L.w.length - 1) t.appendChild(document.createTextNode(' '));
        });
        p.appendChild(t); frag.appendChild(p); lineEls.push(p);
        return;
      }
      const keys = L.w.map(([s]) => norm(s));
      for (let i = 0; i < L.w.length; i++) {
        // longest wiki name starting here (up to three words)
        let hit = null, span = 1;
        const proper = /^[“"‘'(]*\p{Lu}/u.test(L.w[i][0]);
        for (let n = 3; n >= 1 && !hit && proper && L.speaker !== 'announcer'; n--) {
          if (i + n > L.w.length) continue;
          const e = wiki.index[keys.slice(i, i + n).join(' ')];
          if (e && !linked.has(e.id)) { hit = e; span = n; linked.add(e.id); }
        }
        const host = hit ? Object.assign(document.createElement('span'), { className: 'wl' }) : t;
        if (hit) { host.dataset.wiki = hit.id; host.title = 'Wiki: ' + (hit.name || hit.title); t.appendChild(host); }
        for (let j = i; j < i + span; j++) {
          const [s, a] = L.w[j];
          const w = document.createElement('span'); w.className = 'w'; w.textContent = s;
          w.dataset.i = words.length;
          words.push(a); wordEls.push(w); lineOf.push(li);
          host.appendChild(w);
          if (j < i + span - 1) host.appendChild(document.createTextNode(' '));
        }
        if (i + span < L.w.length) t.appendChild(document.createTextNode(' '));
        i += span - 1;
      }
      if (L.tn) {
        // uplink entry: the first tn words are the term ("FNS Bygul & FNS Trjegul"), set as a block above the text
        p.dataset.tn = L.tn;
        const term = document.createElement('span'); term.className = 'term';
        let n = 0;
        while (t.firstChild && n < L.tn) {
          const c = t.firstChild;
          n += c.nodeType === 1 ? (c.classList.contains('w') ? 1 : c.querySelectorAll('.w').length) : 0;
          term.appendChild(c);
        }
        while (t.firstChild && t.firstChild.nodeType === 3) t.removeChild(t.firstChild);
        t.insertBefore(term, t.firstChild);
      }
      p.appendChild(t);
      frag.appendChild(p); lineEls.push(p);
    });
    text.appendChild(frag);
    buildFigure();
    // Focus view carries over between scenes: from the URL, or from earlier in this browser session
    let keep = null; try { keep = sessionStorage.getItem('tuListenFocus'); } catch (e) {}
    if (new URLSearchParams(location.search).get('view') === 'focus' || keep === '1') setFocus(true);
  }

  // a map (or other inline SVG) set into the text before a given line; its labels light up as the lines naming them play
  let fig = null;
  function buildFigure() {
    const F = C.figure; if (!F) return;
    const before = lineEls.find((el) => el.dataset.id === F.before);
    fig = document.createElement('figure'); fig.className = 'ep-map';
    fig.innerHTML = `<a class="ep-map__art" href="${esc(F.link || F.src)}" target="_blank" rel="noopener" aria-label="${esc(F.alt || '')}"></a>`
      + (F.caption ? `<figcaption>${esc(F.caption)}${F.link ? ` <a href="${esc(F.link)}" target="_blank" rel="noopener">${esc(F.linkText || '')}</a>` : ''}</figcaption>` : '');
    text.insertBefore(fig, before || null);
    const byLabel = {};
    Object.entries(F.labels || {}).forEach(([id, ls]) => ls.forEach((l) => (byLabel[l] ||= []).push(id)));
    fetch(F.src).then((r) => r.text()).then((svg) => {
      const art = fig.querySelector('.ep-map__art');
      art.innerHTML = svg;
      const root = art.querySelector('svg'); if (!root) return;
      root.setAttribute('role', 'img'); root.setAttribute('aria-label', F.alt || '');
      const vb = (root.getAttribute('viewBox') || '0 0 1 1').split(/[\s,]+/).map(Number);
      root.querySelectorAll('text').forEach((t) => {
        const ids = byLabel[t.textContent.trim()];
        if (!ids) return;
        t.dataset.lines = ' ' + ids.join(' ') + ' ';
        // vertical position on the map (0 top … 1 bottom), so the sweep runs top to bottom with the pan
        let y = +t.getAttribute('y') || 0;
        for (let p = t.parentElement; p && p !== root; p = p.parentElement) if (p.tagName.toLowerCase() === 'svg') y += +p.getAttribute('y') || 0;
        t.style.setProperty('--fy', Math.max(0, Math.min(1, (y - vb[1]) / vb[3])).toFixed(3));
      });
      if (curLine >= 0) mapLight(lines[curLine].id);
    }).catch(() => {});
  }
  function mapLight(id) {
    if (!fig) return;
    fig.querySelectorAll('text.lit').forEach((t) => t.classList.remove('lit'));
    fig.querySelectorAll(`text[data-lines*=" ${id} "]`).forEach((t) => t.classList.add('lit'));
    fig.classList.toggle('reveal', id === C.figure.before);
  }

  function portrait(sp) {
    const e = wiki.byId[(C.cast || {})[sp]];
    return e && e.image;
  }

  // cast and ships/places rows under the chapter opener, as in the reader
  function buildHero() {
    const row = (label, ids, cls) => {
      const items = ids.map((id) => wiki.byId[id]).filter(Boolean);
      if (!items.length) return '';
      return `<div class="ch-cast ${cls}"><span class="ch-cast-label">${esc(label)}</span><div class="ch-cast-list">${items.map((e) => `
        <button type="button" class="ch-cast-item" data-wiki="${esc(e.id)}" title="${esc(e.name)}">
          ${e.image ? `<img src="${esc(e.image)}" alt="" loading="lazy">` : ''}<span>${esc((C.displayNames || {})[e.id] || (e.name || '').replace(/^FNS\s+/, ''))}</span></button>`).join('')}</div></div>`;
    };
    $('hero-extra').innerHTML = row(T.cast, C.heroCast || [], 'ch-cast--people') + row(T.places, C.heroPlaces || [], 'ch-ships');
  }

  // ── wiki popup ──
  function shortText(html, max = 320) {
    const t = String(html || '').replace(/<[^>]+>/g, '').trim();
    if (t.length <= max) return t;
    const cut = t.slice(0, max);
    const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
    return end > max * 0.5 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…';
  }
  function openWiki(id) {
    const e = wiki.byId[id]; if (!e) return;
    const pop = $('wiki-popup');
    pop.classList.toggle('wp-has-img', !!e.image);
    pop.innerHTML = `
      ${e.image ? `<div class="wp-img" style="background-image:url('${esc(e.image)}')"></div>` : ''}
      <div class="wp-head"><div>
        <div class="wp-tag">${esc(T.tags[e.tag] || e.tag || '')}</div>
        <div class="wp-title">${esc((C.displayNames || {})[e.id] || e.name || e.title)}</div>
        ${e.role ? `<div class="wp-role">${esc(e.role)}</div>` : ''}
      </div><button class="wp-close" type="button" aria-label="${esc(T.close)}">✕</button></div>
      <div class="wp-body">
        <p class="wp-desc">${esc(shortText(e.desc || e.content))}</p>
        <a class="wp-full-link" href="/wiki.html?entry=${encodeURIComponent(e.id)}" target="_blank" rel="noopener">${esc(T.fullEntry)}</a>
      </div>`;
    $('wiki-overlay').classList.add('open');
    pop.querySelector('.wp-close').focus();
  }
  const closeWiki = () => $('wiki-overlay').classList.remove('open');
  $('wiki-overlay').addEventListener('click', (e) => { if (e.target === $('wiki-overlay') || e.target.closest('.wp-close')) closeWiki(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeWiki(); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.ch-cast-item[data-wiki]'); if (b) openWiki(b.dataset.wiki);
  });

  // binary search: last word whose start <= t
  function indexAt(t) {
    let lo = 0, hi = words.length - 1, ans = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (words[m] <= t + 0.03) { ans = m; lo = m + 1; } else hi = m - 1; }
    return ans;
  }

  function setIndex(i) {
    if (i === cur) return;
    if (i > cur) { for (let k = Math.max(cur, 0); k < i; k++) wordEls[k].classList.add('said'); }
    else { for (let k = i + 1; k <= cur; k++) wordEls[k] && wordEls[k].classList.remove('said'); }
    if (cur >= 0 && wordEls[cur]) wordEls[cur].classList.remove('now');
    if (i >= 0) { wordEls[i].classList.add('said'); wordEls[i].classList.add('now'); }
    cur = i;
    const li = i >= 0 ? lineOf[i] : -1;
    if (li !== curLine) {
      text.querySelectorAll('.line.on').forEach((el) => el.classList.remove('on'));
      if (li >= 0) {
        lineEls[li].classList.add('on');
        const sp = lines[li].speaker, img = portrait(sp);
        $('nowwho').innerHTML = (img ? `<img src="${esc(img)}" alt="">` : '') + `<span>${esc(NAMES[sp] || '')}</span>`;
        mapLight(lines[li].id);
      }
      curLine = li;
    }
    if (i >= 0) maybeScroll(wordEls[i]);
  }

  function maybeScroll(el) {
    if (!follow || Date.now() - userScrollAt < 4000) { $('resume').classList.toggle('show', follow && !audio.paused && !inView(el)); return; }
    $('resume').classList.remove('show');
    const r = el.getBoundingClientRect(), vh = innerHeight;
    const focus = document.body.classList.contains('focus');
    if (focus ? (r.top < 40 || r.bottom > vh - 150) : (r.top < vh * 0.28 || r.bottom > vh * 0.62)) {
      programmaticScroll = Date.now();
      el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

  // scene images behind the text in Focus view: crossfade between two layers as the story reaches each scene
  const scenes = [];
  let sceneOn = true, sceneCur = -1, sceneLayer = 0;
  try { sceneOn = localStorage.getItem('listen-scenes') !== 'off'; } catch (e) {}
  const stage = document.createElement('div'); stage.id = 'scene'; stage.setAttribute('aria-hidden', 'true');
  stage.innerHTML = '<div class="sc"></div><div class="sc"></div>';
  document.body.prepend(stage);
  function initScenes() {
    (C.scenes || []).forEach(([id, img, wi]) => {
      // optional third value: start the image at that word of the line instead of its first word
      const L = lines.find((l) => l.id === id);
      if (L && L.w.length) { const w = L.w[Math.min(wi || 0, L.w.length - 1)]; scenes.push({ t: w[1] - (wi ? 0.2 : 0.6), img }); new Image().src = img; }
    });
    scenes.sort((a, b) => a.t - b.t);
    if (scenes.length) { $('scenes').hidden = false; $('scenes').setAttribute('aria-pressed', String(sceneOn)); }
    document.body.classList.toggle('scenes-off', !sceneOn);
  }
  function showScene(t) {
    let k = -1;
    for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].t) k = i;
    if (k === sceneCur) return;
    sceneCur = k;
    const layers = stage.children;
    if (k < 0) { layers[0].classList.remove('on'); layers[1].classList.remove('on'); return; }
    sceneLayer = 1 - sceneLayer;
    const next = layers[sceneLayer], prev = layers[1 - sceneLayer];
    next.style.backgroundImage = `url("${scenes[k].img}")`;
    next.classList.remove('kb'); void next.offsetWidth; next.classList.add('kb');
    next.classList.add('on'); prev.classList.remove('on');
  }

  function tick() {
    const t = audio.currentTime, d = audio.duration || 1;
    setIndex(indexAt(t));
    if (scenes.length) showScene(t);
    upNextCheck(t);
    const pct = Math.min(100, (t / d) * 100);
    $('fill').style.width = pct + '%'; $('knob').style.left = pct + '%';
    $('tcur').textContent = fmt(t);
    $('track').setAttribute('aria-valuenow', Math.round(t));
    if (!audio.paused) raf = requestAnimationFrame(tick);
  }

  // first-time notice about how the audio is made (shared with the reader's narration notice)
  const CONSENT_KEY = 'unfolding_narration_consent_v1';
  const consented = () => { try { return localStorage.getItem(CONSENT_KEY) === 'accepted'; } catch (_) { return true; } };
  const NL = (document.documentElement.lang || '').startsWith('nl');
  const ND = NL ? {
    title: 'Voordat je op play drukt',
    p1: 'Dit hoorspel is een <em>experimentele productie met AI</em>: de stemmen die je hoort zijn synthetisch. Het bestaat om het boek toegankelijker te maken voor lezers die liever luisteren of dat nodig hebben (dyslexie, slechtziendheid, lange reistijd, vermoeide ogen).',
    p2: 'Het boek zelf is door een mens geschreven, elk woord. De ambitie van de auteur is een echt luisterboek met een professionele, menselijke cast. Dit is dat nog niet. Stemmen pauzeren soms vreemd, leggen de klemtoon verkeerd of spreken de verzonnen woorden van Mairee verkeerd uit. Vergeef het ze; ze doen hun best.',
    ok: 'Ik begrijp het', no: 'Nu niet' } : {
    title: 'Before you press play',
    p1: 'This full-cast audio drama is an <em>experimental, AI-empowered</em> production: the voices you hear are synthesized. It exists to make <em>The Unfolding</em> more accessible for readers who prefer or need audio (dyslexia, low vision, long commutes, tired eyes).',
    p2: 'The book itself is written by a human, every word of it. The author’s ambition is to produce a proper audiobook with a professional human cast. This isn’t that, yet. Voices will sometimes pause oddly, emphasize the wrong word, or mispronounce the small invented vocabulary of Mairee. Forgive them; they’re trying.',
    ok: 'I understand', no: 'Not now' };
  let ndOpen = false;
  function showNotice() {
    if (ndOpen) return; ndOpen = true;
    const m = document.createElement('div');
    m.className = 'listen-notice'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'ln-title');
    m.innerHTML = `<div class="ln-card"><h2 id="ln-title">${ND.title}</h2><p>${ND.p1}</p><p>${ND.p2}</p><div class="ln-actions"><button type="button" class="ln-ok">${ND.ok}</button><button type="button" class="ln-no">${ND.no}</button></div></div>`;
    document.body.appendChild(m);
    const close = () => { m.remove(); ndOpen = false; };
    m.querySelector('.ln-ok').addEventListener('click', () => { try { localStorage.setItem(CONSENT_KEY, 'accepted'); } catch (_) {} close(); audio.play(); });
    m.querySelector('.ln-no').addEventListener('click', close);
    m.querySelector('.ln-ok').focus();
  }
  audio.addEventListener('play', () => { if (consented()) return; audio.pause(); showNotice(); });

  // email gate (C.gate): only Maireean Citizens can play; the text stays readable
  const gated = () => C.gate && window.FoldGate && !window.FoldGate.isSubscribed();
  let gateOpen = false;
  audio.addEventListener('play', () => {
    if (!consented() || !gated()) return;
    audio.pause();
    if (gateOpen) return; gateOpen = true;
    window.FoldGate.show({ context: 'default', heading: C.gate.heading, body: C.gate.body, readerState: 'Currently reading' })
      .then(() => { gateOpen = false; audio.play(); }).catch(() => { gateOpen = false; });
  });
  function play() { audio.play(); }
  function toggle() { audio.paused ? play() : audio.pause(); }
  audio.addEventListener('play', () => { $('ic-play').toggleAttribute('hidden', true); $('ic-pause').toggleAttribute('hidden', false); $('play').setAttribute('aria-label', T.pause); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); });
  audio.addEventListener('pause', () => { $('ic-play').toggleAttribute('hidden', false); $('ic-pause').toggleAttribute('hidden', true); $('play').setAttribute('aria-label', T.play); tick(); });
  audio.addEventListener('seeked', tick);
  audio.addEventListener('loadedmetadata', () => { $('ttot').textContent = fmt(audio.duration); $('track').setAttribute('aria-valuemax', Math.round(audio.duration)); });
  // playthrough: at the end, offer the next scene and continue on its own after a short countdown
  function nextHref() {
    const u = new URL(C.next.href, location.href); u.searchParams.set('play', '1');
    if (document.body.classList.contains('focus')) u.searchParams.set('view', 'focus');
    return u.toString();
  }
  let upTimer = null;
  // the Up next card: always at the bottom of the page; in Focus view it floats in once the outro starts
  let outroAt = Infinity;
  function upNextCheck(t) {
    if (outroAt === Infinity && lines) { const o = lines.find((L) => L.mode === 'outro'); outroAt = o ? o.w[0][1] - 0.5 : (audio.duration || 1e9) - 12; }
    $('after').classList.toggle('show', t >= outroAt);
  }
  audio.addEventListener('ended', () => {
    $('after').classList.add('show');
    if (C.next) {
      const link = $('next-link'); link.href = nextHref();
      const auto = $('up-auto'); let n = 8; auto.hidden = false; $('up-count').textContent = n;
      upTimer = setInterval(() => { n -= 1; $('up-count').textContent = n; if (n <= 0) { clearInterval(upTimer); location.href = nextHref(); } }, 1000);
      $('up-cancel').onclick = () => { clearInterval(upTimer); auto.hidden = true; };
    }
    $('after').scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
  audio.addEventListener('play', () => { if (upTimer) { clearInterval(upTimer); upTimer = null; $('up-auto') && ($('up-auto').hidden = true); } });

  $('play').addEventListener('click', toggle);
  $('start').addEventListener('click', () => { audio.currentTime = 0; userScrollAt = 0; play(); });
  $('back').addEventListener('click', () => { audio.currentTime = Math.max(0, audio.currentTime - 10); });
  const SPEEDS = [1, 1.15, 1.3, 0.9];
  $('speed').addEventListener('click', (e) => {
    const n = SPEEDS[(SPEEDS.indexOf(audio.playbackRate) + 1) % SPEEDS.length] || 1;
    audio.playbackRate = n; e.currentTarget.textContent = String(n).replace(/^0/, '') + '×';
  });
  $('follow').addEventListener('click', (e) => {
    follow = !follow; e.currentTarget.setAttribute('aria-pressed', String(follow));
    if (follow) { userScrollAt = 0; if (cur >= 0) maybeScroll(wordEls[cur]); } else $('resume').classList.remove('show');
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="/listen/"]');
    if (!a || !document.body.classList.contains('focus')) return;
    const u = new URL(a.href, location.href); u.searchParams.set('view', 'focus'); a.href = u.toString();
  }, true);
  function setFocus(on) {
    document.body.classList.toggle('focus', on);
    $('focus').setAttribute('aria-pressed', String(on));
    if (on && curLine < 0 && lineEls[0]) lineEls[0].classList.add('on');
    if (!on && curLine < 0) text.querySelectorAll('.line.on').forEach((el) => el.classList.remove('on'));
    const u = new URL(location.href); on ? u.searchParams.set('view', 'focus') : u.searchParams.delete('view');
    history.replaceState(null, '', u);
    try { sessionStorage.setItem('tuListenFocus', on ? '1' : '0'); } catch (e) {}
    userScrollAt = 0; if (cur >= 0) maybeScroll(wordEls[cur]);
  }
  $('focus').addEventListener('click', () => setFocus(!document.body.classList.contains('focus')));
  $('scenes').addEventListener('click', () => {
    sceneOn = !sceneOn; document.body.classList.toggle('scenes-off', !sceneOn);
    $('scenes').setAttribute('aria-pressed', String(sceneOn));
    try { localStorage.setItem('listen-scenes', sceneOn ? 'on' : 'off'); } catch (e) {}
  });
  $('resume').addEventListener('click', () => { userScrollAt = 0; if (cur >= 0) maybeScroll(wordEls[cur]); });

  // a wiki name opens its card; any other word jumps the audio there
  text.addEventListener('click', (e) => {
    const wl = e.target.closest('.wl');
    if (wl) { openWiki(wl.dataset.wiki); return; }
    const w = e.target.closest('.w'); if (!w) return;
    audio.currentTime = Math.max(0, words[+w.dataset.i] - 0.05);
    userScrollAt = 0; if (audio.paused) play();
  });

  // seek bar (pointer + keys)
  const track = $('track');
  const seekFrom = (x) => { const r = track.getBoundingClientRect(); const f = Math.min(1, Math.max(0, (x - r.left) / r.width)); if (audio.duration) audio.currentTime = f * audio.duration; };
  track.addEventListener('pointerdown', (e) => { track.setPointerCapture(e.pointerId); seekFrom(e.clientX); userScrollAt = 0; });
  track.addEventListener('pointermove', (e) => { if (track.hasPointerCapture(e.pointerId)) seekFrom(e.clientX); });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { audio.currentTime += 5; e.preventDefault(); }
    if (e.key === 'ArrowLeft') { audio.currentTime -= 5; e.preventDefault(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !/^(BUTTON|INPUT|TEXTAREA|A)$/.test(e.target.tagName) && !$('wiki-overlay').classList.contains('open')) { e.preventDefault(); toggle(); }
  });

  // reading ahead or back pauses auto-follow for a few seconds
  const markUser = () => { if (Date.now() - programmaticScroll > 900) userScrollAt = Date.now(); };
  addEventListener('wheel', markUser, { passive: true, capture: true });
  addEventListener('touchmove', markUser, { passive: true });

  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata(Object.assign({ artwork: [{ src: '/assets/cover.webp', sizes: '512x512', type: 'image/webp' }] }, C.media));
    navigator.mediaSession.setActionHandler('play', play);
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('seekbackward', () => { audio.currentTime -= 10; });
    navigator.mediaSession.setActionHandler('seekforward', () => { audio.currentTime += 10; });
    if (C.next) navigator.mediaSession.setActionHandler('nexttrack', () => { location.href = nextHref(); });
    if (C.prev) navigator.mediaSession.setActionHandler('previoustrack', () => { location.href = C.prev.href; });
  }
})();
