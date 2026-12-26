// Runs after `vite build` (see package.json). Works on _site/ only:
//   - world/<entry>.html  one plain page per open wiki entry, plus world/index.html
//   - <noscript> text in reader.html, wiki.html and reviews.html, for crawlers that don't run JavaScript
//   - sitemap.xml
//
// Only what a visitor can read without signing in is written out:
// chapter 1, and wiki entries up to chapter 2 (WIKI_EMAIL_GATE_LIMIT in js/wiki.js),
// without their `updates`, which are later developments.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = resolve(ROOT, '_site');
const SITE = 'https://the-unfolding.net';

const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const plain = (s) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// Curly quotes, as in the book: "x" -> “x”, it's -> it’s.
const smart = (s) => s.replace(/(^|[\s(\[—–-])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(\[—–-])'/g, '$1‘').replace(/'/g, '’');
const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const gate = read('js/wiki.js').match(/WIKI_EMAIL_GATE_LIMIT\s*=\s*(\d+)/);
if (!gate) throw new Error('build-seo: WIKI_EMAIL_GATE_LIMIT not found in js/wiki.js');
const OPEN_UNTIL = Number(gate[1]);

const KINDS = [
  ['characters', 'Characters'], ['ships', 'Ships'], ['locations', 'Locations'], ['items', 'Items & tech'],
  ['factions', 'Factions'], ['biology', 'Biology'], ['lore', 'Lore'],
];

const summary = (text, max = 155) => {
  const t = plain(text);
  if (t.length <= max) return t;
  return t.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:.\s—–-]+$/, '') + '…';
};

const entries = KINDS.flatMap(([file, kind]) =>
  json(`data/${file}.json`)
    .filter((d) => (parseInt(d.chapter, 10) || 1) <= OPEN_UNTIL)
    .map((d) => ({ ...d, kind, title: d.name ?? d.title, body: smart(plain(d.desc ?? d.content)), slug: slugify(d.id) })));
const slugs = new Set(entries.map((e) => e.slug));
if (slugs.size !== entries.length) throw new Error('build-seo: two wiki entries share a slug');

// Header and footer come from reviews.html, so they stay in step with the site.
const chrome = (tag) => {
  const m = read('reviews.html').match(new RegExp(`<${tag} class="(?:nav|foot)">[\\s\\S]*?</${tag}>`));
  if (!m) throw new Error(`build-seo: <${tag}> not found in reviews.html`);
  return m[0].replace(/ aria-current="page"/g, '').replace(/href="(?!https?:|\/|#)/g, 'href="/');
};
const HEADER = chrome('header');
const FOOTER = chrome('footer');

function page({ path, title, description, image, crumbs, main }) {
  const url = SITE + path;
  const ld = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + p })),
  };
  return `<!doctype html>
<html lang="en" data-theme="night">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:image" content="${esc(SITE + (image || '/meta/og-2027.jpg'))}" />
<meta property="og:url" content="${url}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="theme-color" content="#0d0b1c" />
<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/favicon-180.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,500&family=Jost:wght@400;500;600&display=swap" />
<link rel="stylesheet" href="/css/tokens.css" />
<link rel="stylesheet" href="/css/components.css" />
<link rel="stylesheet" href="/css/landing.css" />
<link rel="stylesheet" href="/css/mark.css" />
<link rel="stylesheet" href="/css/world.css" />
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${HEADER}
<main id="main">
${main}
</main>
${FOOTER}
<script src="/js/analytics.js" defer></script>
</body>
</html>
`;
}


// ── Where an entry turns up in the open chapters (prologue, chapter 1) ──
const OPEN_CHAPTERS = [
  [json('data/chapters/chapter-0.json'), 'the prologue', (i) => '/listen/prologue/'],
  [json('data/chapters/chapter-1.json'), 'chapter 1', (i) => (i >= 3 ? '/listen/chapter-1-scene-2/' : '/listen/chapter-1/')],
];
const bookText = (t) => plain(String(t).replace(/\[#?[a-zA-Z][^\]]*\]/g, '').replace(/\*/g, ''));
function findInBook(e) {
  const names = [e.title, ...(e.aliases ? String(e.aliases).split(',') : [])].map((n) => n.trim()).filter((n) => n.length >= 4);
  for (const [ch, where, listen] of OPEN_CHAPTERS) {
    for (const [si, sec] of (ch.sections || []).entries()) {
      for (const p of sec.paragraphs || []) {
        const t = bookText(p.text ?? p);
        const sentences = t.match(/[^.!?…]+[.!?…]+[”’)]*\s*/g) || [t];
        const k = sentences.findIndex((x) => names.some((n) => new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(x)));
        if (k >= 0) {
          const quote = sentences.slice(k, k + 2).join('').trim();
          if (quote.length >= 40) return { quote: smart(quote), where, listen: listen(si) };
        }
      }
    }
  }
  return null;
}
// Link the first mention of other open entries inside an entry's text.
function crossLink(text, self) {
  let html = esc(text); const used = new Set();
  const others = entries.filter((o) => o !== self && o.title && o.title.length >= 4).sort((a, b) => b.title.length - a.title.length);
  const marks = [];
  for (const o of others) {
    const re = new RegExp(`\\b(${esc(o.title).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`);
    if (used.has(o.slug) || !re.test(html)) continue;
    html = html.replace(re, () => { marks.push(`<a href="/world/${o.slug}.html">${esc(o.title)}</a>`); return `\u0000${marks.length - 1}\u0000`; });
    used.add(o.slug);
  }
  return html.replace(/\u0000(\d+)\u0000/g, (_, i) => marks[+i]);
}

mkdirSync(resolve(OUT, 'world'), { recursive: true });

for (const e of entries) {
  const facts = [['Role', e.role], ['Affiliation', e.affil], ['Also known as', e.aliases]].filter(([, v]) => v);
  const units = (e.units || []).map((u) => `<li><strong>${esc(u.name)}</strong>: ${esc(u.duration)}. ${esc(u.note)}.</li>`).join('');
  const siblings = entries.filter((o) => o.kind === e.kind && o !== e);
  const hit = findInBook(e);
  writeFileSync(resolve(OUT, 'world', `${e.slug}.html`), page({
    path: `/world/${e.slug}.html`,
    title: `${e.title} — The Unfolding wiki`,
    description: summary(`${e.role ? `${e.title}, ${e.role}. ` : ''}${e.body}`),
    image: e.image ? e.image.replace(/^(?!\/)/, '/') : '',
    crumbs: [['The Unfolding', '/'], ['The world of Mairee', '/world/'], [e.title, `/world/${e.slug}.html`]],
    main: `  <section class="world-entry">
    <div class="wrap${e.image ? '' : ' no-image'}">
      ${e.image ? `<img src="${esc(encodeURI(e.image.replace(/^(?!\/)/, '/')))}" alt="${esc(e.title)}" />` : ''}
      <div>
        <p class="label"><a href="/world/">The world of Mairee</a> · ${esc(e.kind)}</p>
        <h1 class="title">${esc(e.title)}</h1>
        ${facts.length ? `<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
        <div class="prose">
          <p>${crossLink(e.body, e)}</p>
          ${e.appearance ? `<p>${crossLink(smart(plain(e.appearance)), e)}</p>` : ''}
          ${units ? `<ul>${units}</ul>` : ''}
          ${e.narration ? `<p class="world-voice"><em>${esc(smart(plain(e.narration)))}</em></p>` : ''}
          ${hit ? `<figure class="world-quote"><blockquote><p>${esc(hit.quote)}</p></blockquote><figcaption>From ${hit.where} of <em>The Unfolding</em>. <a href="/reader.html">Read it</a> · <a href="${hit.listen}">Listen to the full-cast audio</a></figcaption></figure>` : ''}
          <p class="world-note">From the wiki of <a href="/"><em>The Unfolding</em></a>, a psychedelic space opera by S. Nyland.</p>
        </div>
        <div class="actions">
          <a class="tu-btn tu-btn--bloom" href="/reader.html">Read chapter 1</a>
          <a class="tu-btn tu-btn--quiet" href="/wiki.html?entry=${encodeURIComponent(e.id)}">Open in the wiki</a>
        </div>
      </div>
    </div>
  </section>
  ${siblings.length ? `<section class="world-more"><div class="wrap">
    <h2 class="label">More ${esc(e.kind.toLowerCase())}</h2>
    <ul>${siblings.map((o) => `<li><a href="/world/${o.slug}.html">${esc(o.title)}</a></li>`).join('')}</ul>
  </div></section>` : ''}`,
  }));
}

const groups = KINDS.map(([, kind]) => [kind, entries.filter((e) => e.kind === kind)]).filter(([, l]) => l.length);
writeFileSync(resolve(OUT, 'world', 'index.html'), page({
  path: '/world/',
  title: 'The world of Mairee — The Unfolding',
  description: 'The people, ships, places and technology of Mairee, the living planet in The Unfolding by S. Nyland. Every open entry of the wiki on one page.',
  crumbs: [['The Unfolding', '/'], ['The world of Mairee', '/world/']],
  main: `  <section class="world-index"><div class="wrap">
    <p class="label">The open entries</p>
    <h1 class="title">The world of Mairee</h1>
    <p class="prose">These are the wiki entries from the opening of the book. The rest are in <a href="/wiki.html">the full wiki</a>.</p>
${groups.map(([kind, list]) => `    <h2 class="label">${esc(kind)}</h2>
    <ul>${list.map((e) => `<li><a href="/world/${e.slug}.html">${esc(e.title)}</a><span>${esc(e.role || summary(e.body, 80))}</span></li>`).join('')}</ul>`).join('\n')}
  </div></section>`,
}));

// ── Text for crawlers that don't run JavaScript ─────────────
function inject(file, anchor, html) {
  const p = resolve(OUT, file);
  const src = readFileSync(p, 'utf8');
  const at = src.search(anchor);
  if (at < 0) throw new Error(`build-seo: anchor not found in ${file}`);
  writeFileSync(p, `${src.slice(0, at)}<noscript>${html}</noscript>${src.slice(at)}`);
}

// Drop audio cues such as [nervous], [RESONANT] and [#sfx], and turn the *markup* into HTML.
const prose = (t) => esc(t.replace(/\[#?[a-zA-Z][^\]]*\]/g, '').replace(/[ \t]+/g, ' ').trim())
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/~~([^~]+)~~/g, '$1').replace(/\*/g, '').replace(/\n/g, '<br>');
const ch1 = json('data/chapters/chapter-1.json');
inject('reader.html', /<div class="chapter-content"/, `<article class="chapter-content"><h1>The Unfolding, chapter 1: ${esc(ch1.title)}</h1>${ch1.sections.map((s) =>
  (s.heading ? `<h2>${prose(s.heading)}</h2>` : '') + (s.paragraphs || []).filter((p) => p.text).map((p) => `<p>${prose(p.text)}</p>`).join('')).join('')}</article>`);

inject('wiki.html', /<div id="?characters"? class="?wiki-section/, groups.map(([kind, list]) =>
  `<h2>${esc(kind)}</h2><ul>${list.map((e) => `<li><a href="/world/${e.slug}.html">${esc(e.title)}</a>: ${esc(summary(e.body, 200))}</li>`).join('')}</ul>`).join(''));

inject('reviews.html', /<section class="?rv-readers/, `<ul>${json('data/critical-reviews.json').map((r) =>
  `<li>${r.headline ? `“${esc(plain(r.headline))}” ` : ''}${esc(r.reviewer)}${r.source && r.source !== r.reviewer ? `, ${esc(r.source)}` : ''}${r.overall ? ` (${esc(r.overall)} out of 5)` : ''}</li>`).join('')}</ul>`);

// ── The opening as plain pages: /read/ (prologue and chapter 1, the chapters open without signing in) ──
{
  mkdirSync(resolve(OUT, 'read'), { recursive: true });
  const chapters = [0, 1].map((n) => ({ n, ...json(`data/chapters/chapter-${n}.json`) }));
  const label = (c) => (c.n === 0 ? 'Prologue' : `Chapter ${c.n}`);
  const body = (c) => c.sections.map((s) => {
    const paras = (s.paragraphs || []).filter((p) => p.text).map((p) => `<p>${prose(p.text)}</p>`).join('');
    const head = s.heading ? `<h3>${prose(s.heading)}</h3>` : '';
    return s.type === 'uplink' ? `<aside class="read-uplink">${head}${paras}</aside>` : `${head ? `<div class="read-scene">${head}</div>` : ''}${paras}`;
  }).join('\n');
  const main = `  <article class="read-page"><div class="wrap">
    <p class="label">Read the opening · free</p>
    <h1 class="title">The Unfolding</h1>
    <p class="read-intro">The prologue and first chapter of <em>The Unfolding</em> by <a href="/author.html">S. Nyland</a>. For narration with full character voices, wiki links and the map, open the <a href="/reader.html">online reader</a>.</p>
    <nav class="read-toc" aria-label="Chapters">${chapters.map((c) => `<a href="#${c.n === 0 ? 'prologue' : `chapter-${c.n}`}">${c.title === label(c) ? label(c) : `${label(c)}: ${esc(c.title)}`}</a>`).join('')}</nav>
${chapters.map((c) => `    <section class="read-chapter" id="${c.n === 0 ? 'prologue' : `chapter-${c.n}`}">
      ${c.title === label(c) ? '' : `<p class="label">${label(c)}</p>`}
      <h2 class="title">${esc(c.title)}</h2>
      <div class="prose">
${body(c)}
      </div>
    </section>`).join('\n')}
    <div class="read-next">
      <p>The story continues in the online reader. The rest of Part I is free for Citizens of the Fold.</p>
      <div class="actions"><a class="tu-btn tu-btn--bloom" href="/reader.html">Continue in the reader</a><a class="tu-btn tu-btn--quiet" href="/enter.html">Join the Fold</a></div>
    </div>
  </div></article>`;
  writeFileSync(resolve(OUT, 'read', 'index.html'), page({
    path: '/read/',
    title: 'Read the opening of The Unfolding by S. Nyland — prologue and chapter 1',
    description: 'Read the prologue and first chapter of The Unfolding, a psychedelic space opera by S. Nyland, free: a lone listening post, a silent Earth, and a colony stranded on Mairee.',
    crumbs: [['The Unfolding', '/'], ['Read the opening', '/read/']],
    main,
  }));
}

// ── Reviews as structured data (no star average: the ratings belong to the review sites) ──
{
  const p = resolve(OUT, 'reviews.html');
  const reviews = json('data/critical-reviews.json').map((r) => {
    const who = String(r.reviewer || '').trim();
    const source = String(r.source || '').trim();
    const sameName = who.toLowerCase() === source.toLowerCase();
    return {
      '@type': 'Review',
      name: plain(r.headline),
      reviewBody: plain(r.headline),
      author: sameName ? { '@type': 'Organization', name: source } : { '@type': 'Person', name: who },
      ...(sameName ? {} : { publisher: { '@type': 'Organization', name: source } }),
      ...(r.date ? { datePublished: r.date } : {}),
      ...(r.source_url ? { url: r.source_url } : {}),
      ...(r.overall ? { reviewRating: { '@type': 'Rating', ratingValue: r.overall, bestRating: 5, worstRating: 1 } } : {}),
    };
  });
  const ld = {
    '@context': 'https://schema.org', '@type': 'Book', '@id': `${SITE}/#part-1`,
    name: 'The Unfolding: Mairee', alternateName: 'The Unfolding, Part I', isbn: '9789403891347',
    bookFormat: 'https://schema.org/EBook', inLanguage: 'en', datePublished: '2026-04-27',
    author: { '@type': 'Person', '@id': `${SITE}/#author`, name: 'S. Nyland', url: `${SITE}/author.html` },
    isPartOf: { '@id': `${SITE}/#book` },
    review: reviews,
  };
  const src = readFileSync(p, 'utf8');
  writeFileSync(p, src.replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head>`));
}

// ── Sitemap ─────────────────────────────────────────────────
// indexable full-cast episodes: listen/*/index.html that carry a canonical (the paused Dutch page is noindex)
const LISTEN_EPISODES = readdirSync(resolve(ROOT, 'listen'), { withFileTypes: true }).filter((d) => d.isDirectory())
  .filter((d) => { try { return !readFileSync(resolve(ROOT, 'listen', d.name, 'index.html'), 'utf8').includes('noindex'); } catch { return false; } })
  .map((d) => `/listen/${d.name}/`);
const urls = ['/', '/reader.html', '/wiki.html', '/map.html', '/reviews.html', '/enter.html', '/join-muro.html', '/christmas.html', '/author.html', '/press.html', '/legal.html',
  '/read/', '/world/', '/listen/', ...LISTEN_EPISODES, ...entries.map((e) => `/world/${e.slug}.html`)];
writeFileSync(resolve(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`build-seo: ${entries.length} wiki pages, ${urls.length} URLs in sitemap.xml`);

// ── Cache-busting for plain (non-bundled) scripts ───────────────
// js/*.js files are copied as-is, so browsers could keep an old copy after a deploy.
// Stamp every local js/ src in the built pages with a content hash.
import { createHash } from 'node:crypto';
{
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(resolve(dir, d.name)) : d.name.endsWith('.html') ? [resolve(dir, d.name)] : []);
  const hashes = {};
  const hashOf = (rel) => {
    if (!(rel in hashes)) {
      try { hashes[rel] = createHash('sha1').update(readFileSync(resolve(OUT, rel))).digest('hex').slice(0, 8); }
      catch { hashes[rel] = null; }
    }
    return hashes[rel];
  };
  let n = 0;
  for (const f of walk(OUT)) {
    const src = readFileSync(f, 'utf8');
    const out = src.replace(/(<script[^>]*\ssrc=")(\/?)(js\/[\w.-]+\.js)(")/g, (m, a, slash, rel, z) => {
      const h = hashOf(rel); if (!h) return m; n++; return `${a}${slash}${rel}?v=${h}${z}`;
    });
    if (out !== src) writeFileSync(f, out);
  }
  console.log(`build-seo: cache-busted ${n} script tags`);
}
