// After a deploy: tell IndexNow (Bing, Yandex, Seznam, Naver; Bing feeds ChatGPT and Copilot search)
// which pages exist, using the live sitemap. Run by .github/workflows/deploy.yml.
const SITE = 'https://the-unfolding.net';
const KEY = 'b1a5a7d15502524991a116e2619e9036';

const keyRes = await fetch(`${SITE}/${KEY}.txt`, { cache: 'no-store' });
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) throw new Error('indexnow: key file not live yet');

const xml = await (await fetch(`${SITE}/sitemap.xml`, { cache: 'no-store' })).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error('indexnow: no URLs in sitemap');

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'the-unfolding.net', key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
console.log(`indexnow: ${urlList.length} URLs, HTTP ${res.status}`);
if (res.status >= 400 && res.status !== 429) throw new Error(`indexnow: HTTP ${res.status} ${await res.text()}`);
