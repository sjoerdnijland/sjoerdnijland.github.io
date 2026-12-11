// Map of Mission Assets — image avatars on zoom + an in-page wiki pane.
// Loaded after js/map.js. Replaces openWiki() so every "→ Wiki" link and
// planet node opens the pane; the pane links on to the full wiki entry.
(function () {
  const svg = document.getElementById('map-svg');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const DATA = {};
  const FILES = ['ships', 'locations', 'factions', 'characters'];
  const ready = Promise.all(FILES.map(f =>
    fetch('data/' + f + '.json').then(r => r.json()).then(list => {
      (Array.isArray(list) ? list : []).forEach(e => { if (e && e.id && !DATA[e.id]) DATA[e.id] = e; });
    }).catch(() => {})
  ));

  const wikiIdOf = mapId => (typeof WIKI_IDS !== 'undefined' && WIKI_IDS[mapId]) || mapId;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ── Which map node is which asset ─────────────────────────
  const NODE_OVERRIDE = { 'n-haulers': 'bygul', 'n-haulers-t': 'trjegul', 'n-orbital-command': 'orbital-command', 'n-stragglers': null };
  function nodeId(g) {
    if (g.id in NODE_OVERRIDE) return NODE_OVERRIDE[g.id];
    const m = (g.getAttribute('onclick') || '').match(/(?:flyTo|openWiki)\('([^']+)'/);
    return m ? m[1] : null;
  }
  function nodeAnchor(g) {
    const s = g.querySelector(':scope > circle, :scope > ellipse, :scope > rect');
    if (!s) { const b = g.getBBox(); return { x: b.x + b.width / 2, y: b.y, h: 0 }; }
    if (s.tagName === 'rect') {
      const x = +s.getAttribute('x'), y = +s.getAttribute('y'), w = +s.getAttribute('width'), h = +s.getAttribute('height');
      return { x: x + w / 2, y: y + h / 2, h: h / 2 };
    }
    const r = +(s.getAttribute('r') || s.getAttribute('ry') || 0);
    return { x: +s.getAttribute('cx'), y: +s.getAttribute('cy'), h: r };
  }
  function shown(el) {
    for (let n = el; n && n !== svg; n = n.parentNode) {
      if (n.style && n.style.display === 'none') return false;
      if (n.id === 'strag-web' && n.style.opacity === '0') return false;
      if (n.id === 'hauler-web' && n.style.opacity === '0') return false;
    }
    return true;
  }

  // ── Avatars ───────────────────────────────────────────────
  const layer = document.createElementNS(NS, 'g');
  layer.id = 'avatar-layer';
  svg.appendChild(layer);
  const defs = svg.querySelector('defs') || svg.insertBefore(document.createElementNS(NS, 'defs'), svg.firstChild);
  const avatars = [];   // {mapId, node, g, img, ring}
  // order = priority when two avatars would overlap
  const PRIORITY = ['brisinger', 'dainn', 'freya', 'ivaldi', 'delta', 'orbit-three', 'orbit-one', 'orbit-two', 'orbital-command',
    'mimir', 'alsvin', 'muninn', 'hugin', 'bygul', 'trjegul', 'mairee', 'solbay', 'kepler'];

  function buildAvatars() {
    const nodes = [...svg.querySelectorAll('g.node')].filter(g => !g.closest('#avatar-layer'));
    nodes.forEach((node, i) => {
      const mapId = nodeId(node);
      if (!mapId) return;
      const e = DATA[wikiIdOf(mapId)];
      if (!e || !e.image) return;
      const cid = 'av-clip-' + i;
      const clip = document.createElementNS(NS, 'clipPath');
      clip.id = cid; clip.setAttribute('clipPathUnits', 'objectBoundingBox');
      const cc = document.createElementNS(NS, 'circle'); cc.setAttribute('cx', .5); cc.setAttribute('cy', .5); cc.setAttribute('r', .5);
      clip.appendChild(cc); defs.appendChild(clip);
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'map-avatar');
      g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', (e.name || mapId) + ', open wiki pane');
      const stem = document.createElementNS(NS, 'line'); stem.setAttribute('class', 'av-stem');
      const halo = document.createElementNS(NS, 'circle'); halo.setAttribute('class', 'av-halo');
      const img = document.createElementNS(NS, 'image');
      img.setAttribute('href', e.image); img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      img.setAttribute('clip-path', `url(#${cid})`);
      const ring = document.createElementNS(NS, 'circle'); ring.setAttribute('class', 'av-ring');
      const tip = document.createElementNS(NS, 'title'); tip.textContent = e.name || mapId;
      g.append(tip, stem, halo, img, ring);
      const open = ev => { ev.stopPropagation(); ev.preventDefault(); openPane(mapId); };
      g.addEventListener('click', open);
      g.addEventListener('mousedown', ev => ev.stopPropagation());
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') open(ev); });
      layer.appendChild(g);
      avatars.push({ mapId, node, g, img, ring, halo, stem, a: nodeAnchor(node) });
    });
    avatars.sort((p, q) => {
      const a = PRIORITY.indexOf(p.mapId), b = PRIORITY.indexOf(q.mapId);
      return (a < 0 ? 99 : a) - (b < 0 ? 99 : b);
    });
  }

  let focusId = null;
  function layoutAvatars() {
    if (!avatars.length) return;
    const rect = svg.getBoundingClientRect();
    const vbw = svg.viewBox.baseVal.width;
    if (!rect.width || !vbw) return;
    const upp = vbw / rect.width;          // svg units per screen pixel
    const zoomedIn = vbw <= 470;
    const R = 21 * upp;                     // ~42px avatar
    const placed = [];
    avatars.forEach(av => {
      const want = (zoomedIn || av.mapId === focusId) && shown(av.node);
      let ok = want;
      const cx = av.a.x, cy = av.a.y - av.a.h - 7 * upp - R;
      if (ok) ok = placed.every(p => Math.hypot(p.x - cx, p.y - cy) > R * 2.15) || av.mapId === focusId;
      av.g.classList.toggle('on', ok);
      if (!ok) return;
      placed.push({ x: cx, y: cy });
      av.img.setAttribute('x', cx - R); av.img.setAttribute('y', cy - R);
      av.img.setAttribute('width', 2 * R); av.img.setAttribute('height', 2 * R);
      [av.ring, av.halo].forEach(c => { c.setAttribute('cx', cx); c.setAttribute('cy', cy); });
      av.ring.setAttribute('r', R); av.ring.setAttribute('stroke-width', 1.5 * upp);
      av.halo.setAttribute('r', R + 3 * upp);
      av.stem.setAttribute('x1', cx); av.stem.setAttribute('y1', cy + R);
      av.stem.setAttribute('x2', av.a.x); av.stem.setAttribute('y2', av.a.y - av.a.h);
      av.stem.setAttribute('stroke-width', upp);
    });
  }
  new MutationObserver(layoutAvatars).observe(svg, { attributes: true, attributeFilter: ['viewBox'] });
  window.addEventListener('resize', layoutAvatars);
  // show/hide follows the layer toggles too
  document.querySelectorAll('.tog, #e-stragglers, #e-orbital-command, #n-stragglers, #n-orbital-command')
    .forEach(b => b.addEventListener('click', () => setTimeout(layoutAvatars, 30)));

  // ── Pane ──────────────────────────────────────────────────
  const pane = document.createElement('aside');
  pane.className = 'map-pane';
  pane.setAttribute('aria-hidden', 'true');
  pane.innerHTML = '<button type="button" class="mp-close" aria-label="Close">×</button><div class="mp-body"></div>';
  document.body.appendChild(pane);
  const body = pane.querySelector('.mp-body');
  function closePane() { pane.classList.remove('open'); pane.setAttribute('aria-hidden', 'true'); focusId = null; layoutAvatars(); }
  pane.querySelector('.mp-close').addEventListener('click', closePane);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePane(); });

  function sidebarFallback(mapId) {
    const el = document.getElementById('e-' + mapId);
    if (!el) return null;
    const t = sel => (el.querySelector(sel) || {}).textContent || '';
    return { name: t('.ae-name') || t('.ae-cn'), role: t('.ae-role'), desc: t('.ae-desc') || t('.ae-cd') };
  }

  function openPane(mapId) {
    const wid = wikiIdOf(mapId);
    const e = DATA[wid] || sidebarFallback(mapId);
    if (!e) { window.open('wiki.html?entry=' + encodeURIComponent(wid), 'unfolding-wiki'); return; }
    const role = [e.role, e.affil].filter(Boolean).join(' · ');
    body.innerHTML =
      (e.image ? `<div class="mp-img"><img src="${esc(e.image)}" alt=""></div>` : '') +
      `<div class="mp-text">` +
      (role ? `<div class="mp-role">${esc(role)}</div>` : '') +
      `<h2 class="mp-name">${esc(e.name || e.title || mapId)}</h2>` +
      (e.desc ? `<p class="mp-desc">${esc(e.desc)}</p>` : '') +
      (e.narration ? `<p class="mp-narr">${esc(e.narration)}</p>` : '') +
      (DATA[wid] ? `<a class="mp-wiki" href="wiki.html?entry=${encodeURIComponent(wid)}" target="unfolding-wiki">Full entry in the wiki →</a>` : '') +
      `</div>`;
    const link = body.querySelector('.mp-wiki');
    if (link && window.openWikiTab) link.addEventListener('click', ev => openWikiTab(mapId, ev));
    pane.classList.add('open'); pane.setAttribute('aria-hidden', 'false');
    pane.scrollTop = 0;
    focusId = mapId; layoutAvatars();
    if (window._track) window._track('map_pane_open', { id: wid });
  }

  // "→ Wiki" links and planet nodes now open the pane
  if (window.openWiki) window.openWikiTab = window.openWiki;
  window.openWiki = function (mapId, ev) {
    if (ev && ev.preventDefault) { ev.preventDefault(); ev.stopPropagation(); }
    ready.then(() => openPane(mapId));
  };
  window.openMapPane = openPane;

  ready.then(() => { buildAvatars(); layoutAvatars(); });
})();
