// ── Nav scroll ───────────────────────────────────────────
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// ── Config ────────────────────────────────────────────────
const SECTIONS = [
  { tab: 'characters', el: 'char-grid',     file: 'data/characters.json', type: 'cards'    },
  { tab: 'ships',      el: 'ship-grid',     file: 'data/ships.json',      type: 'cards'    },
  { tab: 'locations',  el: 'loc-grid',      file: 'data/locations.json',  type: 'cards'    },
  { tab: 'items',      el: 'item-grid',     file: 'data/items.json',      type: 'cards'    },
  { tab: 'factions',   el: 'fac-grid',      file: 'data/factions.json',   type: 'cards'    },
  { tab: 'biology',    el: 'bio-grid',      file: 'data/biology.json',    type: 'cards'    },
  { tab: 'lore',       el: 'lore-list',     file: 'data/lore.json',       type: 'lore'     },
  { tab: 'timeline',   el: 'timeline-list', file: 'data/timeline.json',   type: 'timeline' },
];

const TAG_LABELS = {
  char: 'Character',
  ship: 'Ship',
  loc:  'Location',
  item: 'Item / Tech',
  ai:   'AI',
  org:  'Faction / Org',
  biology: 'Biology',
};

// Part I: 1–25 · Part II: 26–54 · 55 = Part II epilogue.
// Until release, Part II is only open with the access code (js/part2-access.js);
// without it the wiki stops at the end of Part I.
const PART2_FIRST = 26;
const PART2_OPEN = !!(window.Part2Access && window.Part2Access.isUnlocked());
const MAX_CHAPTER = PART2_OPEN ? 55 : PART2_FIRST - 1;
const DEFAULT_CHAPTER = 3; // shown before user sets a chapter

// Scramble chars — deliberately alien-looking
const SCRAMBLE_CHARS = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ▓▒░╳╱╲⌇⌁⌀◈◉◎⬡⬢';

// ── State ─────────────────────────────────────────────────
let activeTab     = 'characters';
let searchQuery   = '';
let readerChapter = DEFAULT_CHAPTER;
let imagesOn      = true; // on by default

// Persist preferences
function loadChapterPref() {
  const stored = sessionStorage.getItem('unfolding_chapter');
  readerChapter = stored !== null ? parseInt(stored, 10) : DEFAULT_CHAPTER;
  if (!(readerChapter >= 0)) readerChapter = DEFAULT_CHAPTER;
  readerChapter = Math.min(readerChapter, MAX_CHAPTER);
  const storedImg = sessionStorage.getItem('unfolding_images');
  imagesOn = storedImg === null ? true : storedImg === 'true';
}
function saveChapterPref(ch) {
  sessionStorage.setItem('unfolding_chapter', ch);
}
function saveImagesPref(val) {
  sessionStorage.setItem('unfolding_images', val);
}

// ── Scramble ──────────────────────────────────────────────
function scramble(text, seed) {
  // Deterministic scramble based on position — same text always gives same scramble
  return text.split('').map((char, i) => {
    if (char === ' ') return ' ';
    if (char === '\n') return '\n';
    const idx = (seed + i * 7 + char.charCodeAt(0) * 3) % SCRAMBLE_CHARS.length;
    return SCRAMBLE_CHARS[Math.abs(idx)];
  }).join('');
}

function isSpoiler(item) {
  const itemChapter = item.chapter ?? 1;
  return itemChapter > readerChapter;
}

// Entries that first appear past chapter 2 are gated behind a citizen
// designation. The spoiler bar still gates by reading progress; this is
// an independent lock on top of that for non-subscribers.
const WIKI_EMAIL_GATE_LIMIT = 2;
function isLockedForEmail(item) {
  if (!window.FoldGate || window.FoldGate.isSubscribed()) return false;
  const itemChapter = item.chapter ?? 1;
  return itemChapter > WIKI_EMAIL_GATE_LIMIT;
}

// ── Boot ──────────────────────────────────────────────────
async function init() {
  loadChapterPref();
  buildSpoilerBar();
  await Promise.all(SECTIONS.map(s => loadSection(s)));
  updateTabCounts();
  renderAllTabs();

  // Deep-link: wiki.html?entry=oliver-savannen opens that entry's modal
  const entryId = new URLSearchParams(window.location.search).get('entry');
  if (entryId) {
    const slug = entryId.toLowerCase().trim();
    let found = null, foundSection = null;
    for (const section of SECTIONS) {
      const item = section.data?.find(d =>
        // 1. exact id match (preferred)
        d.id === slug ||
        // 2. normalised name match (fallback for legacy links)
        (d.name ?? d.title ?? '').toLowerCase().replace(/[^a-z0-9]/g, '') === slug.replace(/[^a-z0-9]/g, '')
      );
      if (item) { found = item; foundSection = section; break; }
    }
    if (found) {
      // ?entry= links duplicate the static /world/ page of an open entry: point search engines there
      if ((parseInt(found.chapter, 10) || 1) <= WIKI_EMAIL_GATE_LIMIT) {
        const ws = String(found.id).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const c = document.querySelector('link[rel="canonical"]');
        if (c) c.href = `https://the-unfolding.net/world/${ws}.html`;
      }
      switchTab(foundSection.tab);
      setTimeout(() => openModal(found, { direct: true }), 100);
    }
  }
}

// ── Spoiler bar ───────────────────────────────────────────
function chapterLabel(ch) {
  if (ch <= 0) return 'Not started';
  if (ch >= MAX_CHAPTER) return PART2_OPEN ? 'Finished' : 'End of Part I';
  return `${ch < PART2_FIRST ? 'Part I' : 'Part II'} · <strong>Chapter ${ch}</strong>`;
}

function buildSpoilerBar() {
  const box = document.getElementById('chapter-pills');
  const pct = v => (v / MAX_CHAPTER * 100).toFixed(2) + '%';
  box.innerHTML = `
    <div class="ch-slider">
      <button type="button" class="ch-step" aria-label="Previous chapter" onclick="stepChapter(-1)">‹</button>
      <div class="ch-track">
        <input type="range" id="ch-range" min="0" max="${MAX_CHAPTER}" step="1" value="${readerChapter}"
               aria-label="Chapter you are on" style="--pct:${pct(readerChapter)}">
        <div class="ch-scale">
          <span class="ch-end" style="left:0">Start</span>
          ${PART2_OPEN ? `
          <span style="left:${pct((PART2_FIRST - 1) / 2 + 0.5)}">Part I</span>
          <span class="ch-tick" style="left:${pct(PART2_FIRST - 0.5)}"></span>
          <span style="left:${pct((PART2_FIRST + MAX_CHAPTER) / 2)}">Part II</span>` : `
          <span style="left:50%">Part I</span>`}
          <span class="ch-end ch-end--r" style="left:100%">End</span>
        </div>
      </div>
      <button type="button" class="ch-step" aria-label="Next chapter" onclick="stepChapter(1)">›</button>
    </div>
    ${PART2_OPEN ? '' : `
    <div class="p2-wiki-lock">
      <span class="p2-wiki-lock-text"><strong>Part II</strong> · Its entries arrive with the book in spring 2027. Stay tuned.</span>
    </div>`}`;
  if (!PART2_OPEN && window.Part2Access) {
    box.querySelector('.p2-wiki-lock').appendChild(window.Part2Access.form(() => location.reload()));
  }

  const range = document.getElementById('ch-range');
  let raf = 0;
  range.addEventListener('input', () => {
    const ch = parseInt(range.value, 10);
    updateChapterUi(ch);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => setChapter(ch));
  });

  updateChapterUi(readerChapter);
  updateImageToggle();
  updateSpoilerHint();
}

function updateChapterUi(ch) {
  const range = document.getElementById('ch-range');
  if (range) {
    range.value = ch;
    range.style.setProperty('--pct', (ch / MAX_CHAPTER * 100).toFixed(2) + '%');
  }
  const out = document.getElementById('ch-readout');
  if (out) out.innerHTML = chapterLabel(ch);
  const steps = document.querySelectorAll('.ch-step');
  if (steps.length === 2) { steps[0].disabled = ch <= 0; steps[1].disabled = ch >= MAX_CHAPTER; }
}

function stepChapter(d) {
  setChapter(Math.max(0, Math.min(MAX_CHAPTER, readerChapter + d)));
}

function toggleImages() {
  imagesOn = !imagesOn;
  saveImagesPref(imagesOn);
  updateImageToggle();
  renderActiveTab();
}

function updateImageToggle() {
  const btn = document.getElementById('image-toggle-btn');
  if (!btn) return;
  if (imagesOn) {
    btn.classList.add('on');
    btn.innerHTML = `<span class="img-toggle-icon">◈</span> Images on`;
  } else {
    btn.classList.remove('on');
    btn.innerHTML = `<span class="img-toggle-icon">◈</span> Images off`;
  }
}

function setChapter(ch) {
  readerChapter = ch;
  saveChapterPref(ch);

  updateChapterUi(ch);

  updateSpoilerHint();
  renderActiveTab();
}

function updateSpoilerHint() {
  const hint = document.getElementById('spoiler-hint');
  if (readerChapter === 0) {
    hint.innerHTML = 'Slide to the chapter you’ve reached. Only spoiler-free entries for now.';
  } else if (readerChapter >= MAX_CHAPTER) {
    hint.innerHTML = PART2_OPEN ? 'You’ve finished the book. Every entry is revealed.' : 'You’ve finished Part I. Every Part I entry is revealed.';
  } else {
    hint.innerHTML = `Nothing after chapter ${readerChapter} is shown.`;
  }
}

// ── Load JSON ─────────────────────────────────────────────
async function loadSection(section) {
  try {
    const res    = await fetch(section.file);
    section.data = await res.json();
    if (Array.isArray(section.data)) section.data.forEach(d => { if (d && typeof d === 'object') d._sec = section.tab; });
    // Without the code, Part II entries are left out entirely (not just scrambled)
    if (!PART2_OPEN && Array.isArray(section.data)) {
      section.data = section.data.filter(d => (parseInt(d.chapter, 10) || 1) < PART2_FIRST);
    }
  } catch (e) {
    console.error(`Failed to load ${section.file}`, e);
    section.data = [];
  }
}

// ── Tabs ──────────────────────────────────────────────────
function switchTab(tabId) {
  activeTab   = tabId;
  searchQuery = '';
  document.getElementById('wiki-search-input').value = '';

  document.querySelectorAll('.wiki-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === tabId);
  });
  document.querySelectorAll('.wiki-section').forEach(s => {
    s.classList.toggle('active', s.id === tabId);
  });

  // Hide search bar on smashout tab (not applicable)
  const searchBar = document.querySelector('.wiki-search-bar');
  if (searchBar) searchBar.style.display = '';

  renderActiveTab();
}

// ── Search ────────────────────────────────────────────────
function handleSearch() {
  searchQuery = document.getElementById('wiki-search-input').value;
  renderActiveTab();
}

// ── Render ────────────────────────────────────────────────
function renderAllTabs() {
  SECTIONS.forEach(s => renderSection(s));
  document.querySelectorAll('.wiki-tab')[0]?.classList.add('active');
  document.querySelectorAll('.wiki-section')[0]?.classList.add('active');
}

function renderActiveTab() {
  const section = SECTIONS.find(s => s.tab === activeTab);
  if (section) renderSection(section);
}

function renderSection(section) {
  const container = document.getElementById(section.el);
  if (!container || !section.data) return;

  const q = searchQuery.trim().toLowerCase();

  // When searching, include spoiler entries but only if their name/title matches
  const filtered = section.data.filter(item => {
    if (!q) return true;
    const nameKey = item.name ?? item.title ?? '';
    if (isSpoiler(item)) {
      // Only match on name/title — don't leak spoiler content via search
      return nameKey.toLowerCase().includes(q);
    }
    return JSON.stringify(item, (k, v) => k === 'updates' ? (v || []).filter(u => (u.chapter ?? 1) <= readerChapter) : v).toLowerCase().includes(q);
  });

  if (section.type === 'cards')    renderCards(container, filtered);
  if (section.type === 'lore')     renderLore(container, filtered);
  if (section.type === 'timeline') renderTimeline(container, filtered);
}

function updateTabCounts() {
  const total = SECTIONS.reduce((n, s) => n + (s.data?.length || 0), 0);
  document.getElementById('entry-count').textContent = total + ' entries';
}

// ── Card render ───────────────────────────────────────────
// Location/ship icon (Sjoerd's line art, assets/ui/icons). Organic places glow rose, tech in ice.
const ORGANIC_ICONS = ['undergrowth', 'delta', 'leaf', 'caldera', 'holm'];
function iconHtml(item, cls) {
  if (!item.icon) return '';
  const org = ORGANIC_ICONS.includes(item.icon) ? ' is-organic' : '';
  return `<span class="wiki-icon ${cls}${org}" style="--icon:url('/assets/ui/icons/${item.icon}.svg')" aria-hidden="true"></span>`;
}

function renderCards(container, items) {
  if (items.length === 0) {
    container.innerHTML = emptyState();
    return;
  }
  container.innerHTML = items.map((item, i) => {
    const spoiler  = isSpoiler(item);
    const tag      = TAG_LABELS[item.tag] || item.tag;
    const ch       = item.chapter ?? 1;
    const imgUrl   = item.image && !/^(\/|https?:)/.test(item.image) ? '/' + item.image : item.image; // CSS var url() resolves against the stylesheet, so keep it absolute
    const bgStyle  = (item.image && imagesOn) ? `style="--card-bg: url('${imgUrl}')"` : '';
    const bgClass  = (item.image && imagesOn) ? ' has-image' : '';

    if (spoiler) {
      const scrambledPreview = scramble((item.desc || item.appearance || item.name || '').substring(0, 100), i * 13);
      const scrambledMeta    = scramble(item.role || '', i * 7);
      return `
        <div class="wiki-card is-spoiler${bgClass}" ${bgStyle}>
          <div class="card-inner">
            <span class="spoiler-chapter-badge">Ch ${ch}</span>
            <span class="card-tag tag-${item.tag}">${tag}</span>
            <h3>${displayName(item)}</h3>
            <p class="card-preview scrambled-text">${scrambledPreview}…</p>
            <div class="card-meta scrambled-text">${scrambledMeta}</div>
            <div class="spoiler-lock">
              <span class="spoiler-lock-icon">◉</span>
              Unlocks at chapter ${ch}
            </div>
          </div>
        </div>`;
    }

    const safeItem = JSON.stringify(item).replace(/"/g, '&quot;');
    const preview  = (item.appearance || item.desc || item.name || '').substring(0, 100);
    return `
      <div class="wiki-card${bgClass}" ${bgStyle} onclick="openModal(${safeItem})">
        <div class="card-inner">
          ${iconHtml(item, 'card-icon')}
          <span class="card-tag tag-${item.tag}">${tag}</span>
          <h3>${displayName(item)}</h3>
          <p class="card-preview">${preview}…</p>
          <div class="card-meta">${item.role}</div>
        </div>
      </div>`;
  }).join('');
}

// ── Lore render ───────────────────────────────────────────
function renderLore(container, items) {
  if (items.length === 0) {
    container.innerHTML = emptyState();
    return;
  }
  container.innerHTML = items.map((item, i) => {
    const spoiler = isSpoiler(item);
    const ch      = item.chapter ?? 1;

    if (spoiler) {
      const scrambledContent = scramble((item.content || '').substring(0, 180), i * 11);
      return `
        <div class="lore-block is-spoiler">
          <span class="spoiler-chapter-badge">Ch ${ch}</span>
          <h3>${item.title}</h3>
          <p class="scrambled-text">${scrambledContent}…</p>
          <div class="spoiler-lock" style="margin-top:10px">
            <span class="spoiler-lock-icon">◉</span>
            Unlocks at chapter ${ch}
          </div>
        </div>`;
    }

    // ── Time System — bespoke visual layout ──
    if (item.id === 'time-system' && item.units) {
      const rows = item.units.map((u, idx) => {
        const barW = Math.round(4 + (idx / (item.units.length - 1)) * 96);
        const soundAttr = u.sound
          ? ` class="ts-row ts-sound" onclick="playTimeSfx('${u.sound}', this)" title="Hear ${u.name}"`
          : ' class="ts-row"';
        return `
          <div${soundAttr}>
            <div class="ts-symbol">${u.symbol}</div>
            <div class="ts-bar-wrap">
              <div class="ts-bar" style="width:${barW}%"></div>
            </div>
            <div class="ts-name">${u.name}</div>
            <div class="ts-duration">${u.duration}</div>
            <div class="ts-ratio">${u.ratio}</div>
            <div class="ts-note">${u.note}</div>
          </div>`;
      }).join('');

      return `
        <div class="lore-block lore-time-system">
          <h3>${item.title}</h3>
          <p class="ts-intro">${item.content}</p>
          <div class="ts-grid">
            <div class="ts-header">
              <div class="ts-symbol">—</div>
              <div class="ts-bar-wrap"></div>
              <div class="ts-name">Unit</div>
              <div class="ts-duration">Duration</div>
              <div class="ts-ratio">Equals</div>
              <div class="ts-note">Sensation</div>
            </div>
            ${rows}
          </div>
        </div>`;
    }

    const safeItem = JSON.stringify(item).replace(/"/g, '&quot;');
    const playBtn = item.narration
      ? `<button class="lore-play" onclick="event.stopPropagation(); openModal(${safeItem})" aria-label="Play narration">${PLAY_SVG}</button>`
      : '';
    return `
      <div class="lore-block${item.narration ? ' lore-clickable' : ''}"${item.narration ? ` onclick="openModal(${safeItem})"` : ''}>
        <h3>${item.title}${playBtn}</h3>
        <p>${item.content}</p>
        ${updatesHtml(item)}
        ${item.link ? `<a href="${item.link}" class="lore-link-btn" target="_blank" rel="noopener" onclick="event.stopPropagation()">${item.linkLabel || 'Open →'}</a>` : ''}
      </div>`;
  }).join('');
}

// ── Timeline render ───────────────────────────────────────
function renderTimeline(container, items) {
  if (items.length === 0) {
    container.innerHTML = emptyState();
    return;
  }
  container.innerHTML = items.map((item, i) => {
    const spoiler = isSpoiler(item);
    const ch      = item.chapter ?? 1;

    if (spoiler) {
      const scrambledTitle = scramble(item.title, i * 5);
      const scrambledTime  = scramble(item.time,  i * 3);
      const scrambledDesc  = scramble(item.desc,  i * 9);
      return `
        <div class="t-event is-spoiler">
          <div class="t-time scrambled-text">${scrambledTime}</div>
          <h4 class="scrambled-text">${scrambledTitle}</h4>
          <p class="scrambled-text">${scrambledDesc}</p>
          <div class="spoiler-lock" style="margin-top:6px">
            <span class="spoiler-lock-icon">◉</span>
            Unlocks at chapter ${ch}
          </div>
        </div>`;
    }

    return `
      <div class="t-event">
        <div class="t-time">${item.time}</div>
        <h4>${item.title}</h4>
        <p>${item.desc}</p>
      </div>`;
  }).join('');
}

function emptyState() {
  return `<div class="wiki-empty">
    <p>No entries match <em>"${searchQuery}"</em>.</p>
    <p class="dim">Try a different word. Some things in this story read back.</p>
  </div>`;
}

// ── Modal ─────────────────────────────────────────────────
function renderEmailGateModal(item, opts = {}) {
  const content = document.getElementById('modal-content');
  if (!content) return;
  const label = displayName(item) || 'this entry';
  if (window._track) window._track('email_gate_shown', { source: 'wiki_modal', entry: item.id || label });
  content.innerHTML = `
    <div class="modal-body">
      <div class="fg-lock" style="margin:0;max-width:none;background:rgba(13,11,28,0.35);">
        <div class="fg-lock-eyebrow">◈ Citizen credentials required</div>
        <h2 class="fg-lock-heading">The archive is selective.</h2>
        <p class="fg-lock-body">
          "${String(label).replace(/[<>]/g, '')}" sits past the open dispatch.
          Entries from later in the cycle are released to citizens only.
          Sign in your designation and the colony opens up.
        </p>
        <button type="button" class="fg-lock-cta" id="fg-wiki-cta">
          Sign in my designation <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>`;
  document.getElementById('detail-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  const btn = document.getElementById('fg-wiki-cta');
  if (btn) {
    btn.addEventListener('click', () => {
      if (!window.FoldGate) return;
      if (window._track) window._track('email_gate_open', { source: 'wiki_modal', entry: item.id || label });
      window.FoldGate.show({
        context: 'wiki',
        readerState: 'Currently reading',
        onSuccess: () => openModal(item, opts),
      }).catch(() => {});
    });
  }
}

function openModal(item, opts = {}) {
  // A direct link (wiki.html?entry=…) names the entry on purpose, so it opens past the spoiler bar.
  if (isSpoiler(item) && !opts.direct) return;

  // Email gate — render the citizen-credentials prompt inside the modal
  // for entries the visitor isn't yet entitled to read.
  if (isLockedForEmail(item)) {
    renderEmailGateModal(item, opts);
    return;
  }

  const content = document.getElementById('modal-content');
  const imgHtml = (item.image && imagesOn)
    ? `<div class="modal-img-hero" style="background-image:url('${item.image}')"></div>`
    : '';

  const audioHtml = item.narration ? `
        <div class="modal-narration">
          <div class="ma-player">
            <button class="ma-play" id="ma-play" onclick="toggleModalAudio()" aria-label="Play narration">${PLAY_SVG}</button>
            <div class="ma-progress" onclick="seekModalAudio(event)">
              <div class="ma-progress-fill" id="ma-fill"></div>
            </div>
            <div class="ma-times"><span id="ma-cur">0:00</span><span class="ma-sep">/</span><span id="ma-tot">0:00</span></div>
          </div>
        </div>` : '';

  // Lore entries use {title, content} instead of {name, role, affil, desc}; fall back gracefully.
  const isLore = !item.role && !item.affil && (item.content || !item.desc);
  const tagLabel = TAG_LABELS[item.tag] || item.tag || (isLore ? 'Lore' : '');
  const body = item.desc ?? item.content ?? '';

  content.innerHTML = `
    ${imgHtml}
    <div class="modal-body">
      ${tagLabel ? `<span class="card-tag tag-${item.tag || 'lore'}">${tagLabel}</span>` : ''}
      <h2 class="modal-title">${iconHtml(item, 'modal-icon')}${displayName(item)}</h2>
      ${isLore ? '' : `
      <dl class="modal-dl">
        <dt>Role</dt>        <dd>${item.role || '—'}</dd>
        <dt>Affiliation</dt> <dd>${item.affil ?? '—'}</dd>
        ${item.aliases ? `<dt>Also known as</dt><dd>${item.aliases}</dd>` : ''}
      </dl>`}
      ${audioHtml}
      ${item.appearance ? `
        <div class="modal-appearance">
          <span class="modal-section-label">Appearance</span>
          <p>${item.appearance}</p>
        </div>` : ''}
      <div class="modal-desc">${body}</div>
      ${updatesHtml(item)}
      ${item.link ? `<a href="${item.link}" class="lore-link-btn" target="_blank" rel="noopener" onclick="event.stopPropagation()">${item.linkLabel || 'Open →'}</a>` : ''}
    </div>
  `;
  document.getElementById('detail-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';

  if (item.narration) initModalAudio(item.narration, item.id, item.voice_id, item._sec);
}

// Chapter-gated renames: names: [{chapter, name}] — the latest one the reader has reached wins.
function displayName(item) {
  let name = item.name ?? item.title ?? '';
  (item.names || []).slice().sort((a, b) => a.chapter - b.chapter)
    .forEach(n => { if (n.chapter <= readerChapter) name = n.name; });
  return name;
}

// Later developments: [{chapter, text}], each shown only once the reader is past that chapter.
function updatesHtml(item) {
  const ups = (item.updates || []).slice().sort((a, b) => (a.chapter ?? 1) - (b.chapter ?? 1));
  if (!ups.length) return '';
  const open = ups.filter(u => (u.chapter ?? 1) <= readerChapter);
  const hidden = ups.length - open.length;
  return `<div class="modal-updates">
    ${open.map(u => `<div class="mu-item"><span class="mu-ch">Ch ${u.chapter}</span><p>${u.text}</p></div>`).join('')}
    ${hidden ? `<p class="mu-hidden">◉ ${hidden === 1 ? 'One later development is' : hidden + ' later developments are'} hidden by your spoiler setting.</p>` : ''}
  </div>`;
}

// ── Time-system soundbits (subtle row sfx in the lore card) ────
let timeSfxAudio = null;
function playTimeSfx(src, rowEl) {
  if (timeSfxAudio) { timeSfxAudio.pause(); timeSfxAudio = null; }
  timeSfxAudio = new Audio(src);
  timeSfxAudio.volume = 0.7;
  timeSfxAudio.play().catch(() => {});
  if (rowEl) {
    rowEl.classList.add('ts-row-active');
    setTimeout(() => rowEl.classList.remove('ts-row-active'), 600);
  }
}

// ── Narrator intro audio (synthesised via Supabase narrate) ────
const NARRATE_URL = 'https://sscpikfblqtmcefegrpv.supabase.co/functions/v1/narrate';
const NARRATE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzY3Bpa2ZibHF0bWNlZmVncnB2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczNzUzMzgsImV4cCI6MjA5Mjk1MTMzOH0.I9qzVnzmiYxwZ6RPLV7KWva8P9L0Q1MHFqgmlmr3g0g';
const narrationBlobCache = {}; // id → blob URL

let modalAudio = null;
let modalAudioRAF = null;
let modalAudioText = '';
let modalAudioId = '';
let modalAudioVoice = null;
let modalAudioLoading = false;

function fmtTime(s) {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

// SVG icons centred to a 16×16 viewBox — perfectly aligned regardless of font.
const PLAY_SVG    = '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M4.5 2.5 L4.5 13.5 L13.5 8 Z" fill="currentColor"/></svg>';
const PAUSE_SVG   = '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><rect x="4" y="3" width="2.5" height="10" fill="currentColor"/><rect x="9.5" y="3" width="2.5" height="10" fill="currentColor"/></svg>';
const LOADING_SVG = '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" class="ma-spin"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 18" stroke-linecap="round"/></svg>';

function setPlayBtn(state) {
  // state: 'play' | 'pause' | 'loading'
  const btn = document.getElementById('ma-play');
  if (!btn) return;
  btn.classList.remove('loading');
  if (state === 'play')    btn.innerHTML = PLAY_SVG;
  if (state === 'pause')   btn.innerHTML = PAUSE_SVG;
  if (state === 'loading') { btn.innerHTML = LOADING_SVG; btn.classList.add('loading'); }
}

function b64ToBlob(b64, mime) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

// Pre-rendered narrations: data/wiki-audio.json maps "<section>-<id>" to {src, h}.
// h is a hash of the narration text it was rendered from; if the text has
// changed since, the file is skipped and the entry falls back to live synthesis.
let wikiAudioManifest = null;
const wikiAudioReady = fetch('data/wiki-audio.json')
  .then(r => r.ok ? r.json() : {})
  .catch(() => ({}))
  .then(m => { wikiAudioManifest = m || {}; });

function narrHash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function preRenderedSrc(text, id, sec) {
  if (!wikiAudioManifest || !id || !sec) return null;
  const e = wikiAudioManifest[sec + '-' + id];
  return e && e.h === narrHash(text.trim()) ? e.src : null;
}

function initModalAudio(text, id, voiceId, sec) {
  stopModalAudio();
  modalAudioText = text;
  modalAudioId = id || text.slice(0, 32);
  modalAudioVoice = voiceId || null;
  const reqId = modalAudioId;
  const useFile = () => {
    if (reqId !== modalAudioId || modalAudio) return;
    const src = preRenderedSrc(text, id, sec);
    if (src) attachModalAudio(src);
    else if (narrationBlobCache[reqId]) attachModalAudio(narrationBlobCache[reqId]);
  };
  if (wikiAudioManifest) useFile(); else wikiAudioReady.then(useFile);
}

function attachModalAudio(url) {
  modalAudio = new Audio(url);
  modalAudio.preload = 'metadata';
  modalAudio.addEventListener('loadedmetadata', () => {
    const tot = document.getElementById('ma-tot');
    if (tot) tot.textContent = fmtTime(modalAudio.duration);
  });
  modalAudio.addEventListener('ended', () => {
    setPlayBtn('play');
    cancelAnimationFrame(modalAudioRAF);
  });
}

async function synthModalAudio() {
  if (modalAudioLoading) return;
  modalAudioLoading = true;
  const reqId    = modalAudioId;
  const reqText  = modalAudioText;
  const reqVoice = modalAudioVoice;
  setPlayBtn('loading');
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 30000);
    const body = reqVoice ? { text: reqText, voiceId: reqVoice } : { text: reqText };
    const res = await fetch(NARRATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + NARRATE_KEY },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    clearTimeout(t);
    const data = await res.json();
    if (!data || !data.audio) throw new Error(data && data.error || 'no audio');
    const blob = b64ToBlob(data.audio, 'audio/mpeg');
    const url  = URL.createObjectURL(blob);
    narrationBlobCache[reqId] = url;
    // Only attach + autoplay if user is still on the same entry
    if (reqId === modalAudioId) {
      attachModalAudio(url);
      setPlayBtn('pause');
      modalAudio.play().then(trackModalAudio).catch(() => setPlayBtn('play'));
    }
  } catch (e) {
    console.warn('[wiki narrate]', e.message);
    if (reqId === modalAudioId) setPlayBtn('play');
    const tot = document.getElementById('ma-tot');
    if (tot && reqId === modalAudioId) tot.textContent = 'error';
  } finally {
    modalAudioLoading = false;
  }
}

function toggleModalAudio() {
  if (!modalAudio && !wikiAudioManifest) {
    setPlayBtn('loading');
    wikiAudioReady.then(() => { if (modalAudio) { setPlayBtn('play'); toggleModalAudio(); } else synthModalAudio(); });
    return;
  }
  if (!modalAudio) {
    synthModalAudio();
    return;
  }
  if (modalAudio.paused) {
    modalAudio.play().then(() => {
      setPlayBtn('pause');
      trackModalAudio();
    }).catch(() => {});
  } else {
    modalAudio.pause();
    setPlayBtn('play');
    cancelAnimationFrame(modalAudioRAF);
  }
}

function trackModalAudio() {
  if (!modalAudio || modalAudio.paused) return;
  const fill = document.getElementById('ma-fill');
  const cur  = document.getElementById('ma-cur');
  if (fill && modalAudio.duration) {
    fill.style.width = (modalAudio.currentTime / modalAudio.duration * 100) + '%';
  }
  if (cur) cur.textContent = fmtTime(modalAudio.currentTime);
  modalAudioRAF = requestAnimationFrame(trackModalAudio);
}

function seekModalAudio(e) {
  if (!modalAudio?.duration) return;
  const track = e.currentTarget;
  const rect  = track.getBoundingClientRect();
  modalAudio.currentTime = ((e.clientX - rect.left) / rect.width) * modalAudio.duration;
  const fill = document.getElementById('ma-fill');
  if (fill) fill.style.width = (modalAudio.currentTime / modalAudio.duration * 100) + '%';
}

function stopModalAudio() {
  if (modalAudio) { modalAudio.pause(); modalAudio = null; }
  cancelAnimationFrame(modalAudioRAF);
}

function closeModal() {
  stopModalAudio();
  document.getElementById('detail-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('detail-overlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ── Cross-tab navigation from map ─────────────────────────
window.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'open-entry') return;
  const slug = e.data.entryId;
  for (const section of SECTIONS) {
    const item = section.data?.find(d =>
      d.id === slug ||
      (d.name ?? d.title ?? '').toLowerCase().replace(/[^a-z0-9]/g, '') === slug.replace(/[^a-z0-9]/g, '')
    );
    if (item) {
      switchTab(section.tab);
      setTimeout(() => openModal(item), 80);
      window.focus();
      // Tell the map we handled it so it stops retrying
      if (e.source) e.source.postMessage({ type: 'entry-opened', entryId: slug }, '*');
      break;
    }
  }
});
init();
