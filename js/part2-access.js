// Part II access (reader + wiki).
//
// Until release (spring 2027) Part II is only open to people with the access
// code. The chapter files in data/chapters/p2/ are AES-GCM encrypted with a key
// derived from that code (PBKDF2-SHA256), so the text is not readable without it.
// Entering the code once stores the derived key in this browser (localStorage).
//
// Re-encrypt after a text change: scripts/encrypt-part2.py (needs the code).
(function () {
  const STORE = 'tu_part2_key';
  const ACCESS_URL = 'data/chapters/p2/access.json';
  const PART2_FIRST = 26;
  const PART2_LAST = 55;

  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const toB64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));

  // Pre-read: one chapter (the first of Part II) for readers of the earlier
  // Part One, opened by a link with its own key (?preread=…), sent by email.
  // That key opens only chapter-26.pre.json, nothing else.
  const PRE_STORE = 'tu_preread_key';
  try {
    const u = new URL(location.href);
    const pre = u.searchParams.get('preread');
    if (pre && /^[A-Za-z0-9_-]{40,50}$/.test(pre)) {
      try { localStorage.setItem(PRE_STORE, pre); } catch (e) {}
      window.__tuPreread = pre;
      u.searchParams.delete('preread');
      history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    }
  } catch (e) {}
  function prereadKey() {
    if (window.__tuPreread) return window.__tuPreread;
    try { return localStorage.getItem(PRE_STORE); } catch (e) { return null; }
  }
  function hasPreread() { return !!prereadKey(); }
  async function fetchPreread(url) {
    const raw = prereadKey();
    if (!raw) throw new Error('locked');
    const bytes = Uint8Array.from(atob(raw.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - raw.length % 4) % 4)), c => c.charCodeAt(0));
    const key = await importRaw(bytes);
    const blob = await (await fetch(url)).json();
    try { return JSON.parse(await decryptBlob(key, blob)); }
    catch (e) { try { localStorage.removeItem(PRE_STORE); } catch (_) {} throw new Error('locked'); }
  }

  let keyPromise = null;
  let accessPromise = null;

  function storedKey() {
    try { return localStorage.getItem(STORE); } catch (e) { return null; }
  }

  function isUnlocked() { return !!storedKey(); }

  function getAccess() {
    if (!accessPromise) accessPromise = fetch(ACCESS_URL, { cache: 'no-cache' }).then(r => r.json());
    return accessPromise;
  }

  function importRaw(raw) {
    return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['decrypt']);
  }

  function getKey() {
    const raw = storedKey();
    if (!raw) return Promise.reject(new Error('locked'));
    if (!keyPromise) keyPromise = importRaw(b64(raw));
    return keyPromise;
  }

  async function decryptBlob(key, blob) {
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(blob.iv) }, key, b64(blob.ct));
    return new TextDecoder().decode(pt);
  }

  // Try a code. Resolves true (and remembers it) when it is right.
  async function unlock(code) {
    code = (code || '').trim();
    if (!code || !window.crypto?.subtle) return false;
    const acc = await getAccess();
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: b64(acc.salt), iterations: acc.iter },
      base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
    try {
      if (await decryptBlob(key, acc.check) !== acc.checkText) return false;
    } catch (e) { return false; }
    const raw = await crypto.subtle.exportKey('raw', key);
    try { localStorage.setItem(STORE, toB64(raw)); } catch (e) { /* private mode: unlocked for this page only */ }
    keyPromise = Promise.resolve(key);
    window.dispatchEvent(new CustomEvent('part2-unlocked'));
    return true;
  }

  function lock() {
    try { localStorage.removeItem(STORE); } catch (e) {}
    keyPromise = null;
  }

  // Fetch and decrypt an encrypted JSON file ({iv, ct}).
  async function fetchJson(url) {
    const key = await getKey();
    const blob = await (await fetch(url)).json();
    try {
      return JSON.parse(await decryptBlob(key, blob));
    } catch (e) {
      lock();               // stored key no longer matches (code changed)
      throw new Error('locked');
    }
  }

  // A small inline "access code" form. onSuccess runs after a correct code.
  function form(onSuccess) {
    const wrap = document.createElement('form');
    wrap.className = 'p2-code';
    wrap.innerHTML = `
      <label class="p2-code-label" for="p2-code-input">Have an access code?</label>
      <span class="p2-code-row">
        <input id="p2-code-input" type="password" autocomplete="off" spellcheck="false" placeholder="Access code">
        <button type="submit">Unlock</button>
      </span>
      <span class="p2-code-msg" aria-live="polite"></span>`;
    wrap.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = wrap.querySelector('input');
      const msg = wrap.querySelector('.p2-code-msg');
      msg.textContent = 'Checking…';
      const ok = await unlock(input.value).catch(() => false);
      if (ok) { msg.textContent = 'Unlocked.'; onSuccess && onSuccess(); }
      else { msg.textContent = 'That code doesn’t open Part II.'; input.select(); }
    });
    return wrap;
  }

  window.Part2Access = { isUnlocked, unlock, lock, fetchJson, form, hasPreread, fetchPreread, PART2_FIRST, PART2_LAST };
})();
