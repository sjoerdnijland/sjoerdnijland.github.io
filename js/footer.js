// Shared footer — single source of truth for all non-React pages.
// Keep in sync with SiteFooter in src/Author.jsx.
(function () {
  const el = document.getElementById('site-footer');
  if (!el) return;
  el.innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="nav-logo" style="margin-bottom:14px">
              <span class="dot"></span>
              <span>THE UNFOLDING</span>
            </div>
            <p style="font-family:var(--serif);font-style:italic;font-size:1.05rem;color:var(--ivory-2);max-width:360px">
              Some things in this story read back.<br/>
              You were warned. But you will read it anyway.
            </p>
          </div>
          <div>
            <h4>The Book</h4>
            <a href="index.html#synopsis">Synopsis</a>
            <a href="index.html#excerpt">First Chapter</a>
            ${(window.TU_FEATURES && window.TU_FEATURES.shop) ? '<a href="index.html#buy">Pre-order</a>' : '<a href="enter.html">Join the Fold</a>'}
          </div>
          <div>
            <h4>Community</h4>
            <a href="wiki.html">Wiki</a>
            <a href="https://discord.gg/8CMVWNwMwF" target="_blank" rel="noopener">Discord</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; 2026 STUART NYLAND &middot; ALL RIGHTS, QUIETLY, RESERVED.</span>
          <span style="display:flex;flex-direction:column;gap:6px">
            <span>EDITED BY <a href="https://reedsy.com/laura-josephsen" target="_blank" rel="noopener" style="color:inherit">LAURA JOSEPHSEN</a> AND <a href="https://www.linkedin.com/in/james-allan-lloyd/" target="_blank" rel="noopener" style="color:inherit">JAMES ALLAN LLOYD</a></span>
            <span>DESIGN BY <a href="https://rubreart.com/" target="_blank" rel="noopener" style="color:inherit">MARISKA MAAS (RUBRE ART)</a></span>
          </span>
          <span>
            <a href="legal.html" style="color:var(--muted);text-decoration:none;margin-right:14px">Privacy &amp; Terms</a>
            <a href="https://the-unfolding.net/legal.html#contact" style="color:var(--muted);text-decoration:none;margin-right:14px">Contact</a>
            THE-UNFOLDING.NET
          </span>
        </div>
      </div>
    </footer>`;
})();
