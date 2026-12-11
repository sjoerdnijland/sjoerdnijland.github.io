// ── Shared Supabase client for the homepage ──────────────
const SUPA_URL = 'https://sscpikfblqtmcefegrpv.supabase.co';
const SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzY3Bpa2ZibHF0bWNlZmVncnB2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczNzUzMzgsImV4cCI6MjA5Mjk1MTMzOH0.I9qzVnzmiYxwZ6RPLV7KWva8P9L0Q1MHFqgmlmr3g0g';
const STRIPE_PAYMENT_LINK = 'https://buy.stripe.com/3cIdRagb87TygHedtP4ko0B';
const EPUB_BUCKET_NAME = 'ebooks';
const EPUB_OBJECT_NAME = 'the-unfolding.epub';

// Initialise once, share across components on the homepage.
// Disable navigator.locks coordination on the auth client — without this,
// a stale lock from a crashed tab can hang getSession() indefinitely.
if (!window._homepageDb && window.supabase) {
  window._homepageDb = window.supabase.createClient(SUPA_URL, SUPA_KEY, {
    auth: {
      lock: (_name, _ttl, fn) => fn()
    }
  });
}

// ── Direct-buy list item (sits inside the existing eBook card's store list) ──
function DirectBuyItem() {
  const {
    useState: useState_DB,
    useEffect: useEffect_DB
  } = React;
  const [user, setUser] = useState_DB(null);
  const [paid, setPaid] = useState_DB(false);
  const [loading, setLoading] = useState_DB(true);
  const db = window._homepageDb;
  async function refreshPaid(u) {
    if (!u || !db) {
      setPaid(false);
      return;
    }
    const {
      count,
      error
    } = await db.from('purchases').select('*', {
      count: 'exact',
      head: true
    }).eq('status', 'paid');
    if (error) {
      console.warn('paid check failed:', error);
      setPaid(false);
      return;
    }
    setPaid((count || 0) > 0);
  }
  useEffect_DB(() => {
    if (!db) {
      setLoading(false);
      return;
    }
    let sub;
    db.auth.getSession().then(async ({
      data: {
        session
      }
    }) => {
      const u = session?.user ?? null;
      setUser(u);
      await refreshPaid(u);
      setLoading(false);
    });
    const {
      data
    } = db.auth.onAuthStateChange(async (_evt, session) => {
      const u = session?.user ?? null;
      setUser(u);
      await refreshPaid(u);
    });
    sub = data?.subscription;
    return () => sub?.unsubscribe?.();
  }, []);
  async function signIn(provider = 'discord') {
    if (!db) return;
    if (window._track) window._track('paywall_signin_click', {
      source: 'homepage_buy'
    });
    await db.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin + window.location.pathname,
        scopes: provider === 'discord' ? 'identify email guilds.join' : undefined
      }
    });
  }
  function buyLink() {
    if (!user) return '#';
    const params = new URLSearchParams({
      client_reference_id: user.id
    });
    if (user.email) params.set('prefilled_email', user.email);
    return `${STRIPE_PAYMENT_LINK}?${params}`;
  }

  // Anonymous direct-buy flow: open the FoldGate first (capture email +
  // state), then redirect into Stripe with the new citizen ID as the
  // client_reference_id so the webhook can link the purchase back.
  function joinFoldThenBuy(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (window._track) window._track('paywall_signin_click', {
      source: 'homepage_buy_join_fold'
    });
    const nextUrlTemplate = `${STRIPE_PAYMENT_LINK}?client_reference_id={citizen_id}&prefilled_email={email}`;

    // Already a citizen? Skip the gate and go straight to checkout.
    if (window.FoldGate && window.FoldGate.isSubscribed()) {
      const cid = window.FoldGate.getCitizenId();
      window.location.href = `${STRIPE_PAYMENT_LINK}?client_reference_id=${encodeURIComponent(cid)}`;
      return;
    }
    if (window.FoldGate) {
      window.FoldGate.show({
        context: 'default',
        readerState: 'Just arriving',
        afterSuccess: 'redirect',
        nextUrlTemplate
      }).catch(() => {});
    } else {
      // Last-resort fallback if fold-gate.js didn't load.
      window.location.href = 'enter.html';
    }
  }
  function trackCheckoutClick() {
    if (window._track) window._track('paywall_checkout_click', {
      source: 'homepage_buy',
      user_id: user?.id || null
    });
  }
  async function downloadEpub(e) {
    if (e) e.preventDefault();
    if (!db || !user) return;
    const {
      data,
      error
    } = await db.storage.from(EPUB_BUCKET_NAME).createSignedUrl(EPUB_OBJECT_NAME, 600, {
      download: 'the-unfolding.epub'
    });
    if (error || !data?.signedUrl) {
      console.warn('EPUB signed-url failed:', error);
      alert('Could not generate the download link. Please refresh and try again.');
      return;
    }
    if (window._track) window._track('epub_download', {
      source: 'homepage_buy',
      user_id: user.id
    });
    window.location.href = data.signedUrl;
  }
  if (loading) return null;

  // ── State: signed in + paid → EPUB download replaces the direct-buy slot ──
  if (user && paid) {
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: downloadEpub,
      className: "bl-store-btn bl-store-direct bl-store-owned"
    }, /*#__PURE__*/React.createElement("span", {
      className: "bl-store-arrow"
    }, "\uD83D\uDCD6"), "Download EPUB ", /*#__PURE__*/React.createElement("span", {
      className: "bl-store-note"
    }, "you own this"));
  }

  // ── State: signed in + not paid ──
  if (user && !paid) {
    return /*#__PURE__*/React.createElement("a", {
      href: buyLink(),
      onClick: trackCheckoutClick,
      className: "bl-store-btn bl-store-direct bl-store-featured"
    }, /*#__PURE__*/React.createElement("span", {
      className: "bl-store-arrow"
    }, "\u2192"), "Direct from author ", /*#__PURE__*/React.createElement("span", {
      className: "bl-store-note"
    }, "author's best margin \xB7 no retailer cut"));
  }

  // ── State: anonymous ──
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: joinFoldThenBuy,
    className: "bl-store-btn bl-store-direct bl-store-featured"
  }, /*#__PURE__*/React.createElement("span", {
    className: "bl-store-arrow"
  }, "\u2192"), "Direct \u2014 Join the Fold ", /*#__PURE__*/React.createElement("span", {
    className: "bl-store-note"
  }, "author's best margin \xB7 no retailer cut"));
}

// Buy section — Live launch with smart store routing
function Buy({
  id = 'buy'
}) {
  const {
    useState: useState_B,
    useRef: useRef_B,
    useEffect: useEffect_B
  } = React;
  const [visible, setVisible] = useState_B(false);
  const [countryHint, setCountryHint] = useState_B(null);
  const ref = useRef_B(null);

  // Universal Kobo link — strips /nl/nl/ locale → works in 190+ countries
  const KOBO_UNIVERSAL = 'https://www.kobo.com/ww/en/ebook/the-unfolding-15';
  const BOL_NL = 'https://www.bol.com/nl/nl/p/the-unfolding/9300000279913241/';
  const BOOKMUNDO = 'https://publishnl.bookmundo.com/books/22065296'; // eBook
  const BOOKMUNDO_HARDCOVER = 'https://publishnl.bookmundo.com/site/cart/addBook/sku/0006000745961?lang=en'; // hardcover (direct add-to-cart)
  const GOODREADS = 'https://www.goodreads.com/book/show/251501817-the-unfolding';

  // Amazon Kindle — region-aware via ASIN (same book ID across all Amazon TLDs)
  const AMAZON_ASIN = 'B0GX32VNTY';
  const AMAZON_TLD_BY_REGION = {
    NL: 'nl',
    BE: 'nl',
    GB: 'co.uk',
    UK: 'co.uk',
    IE: 'co.uk',
    DE: 'de',
    AT: 'de',
    CH: 'de',
    FR: 'fr',
    LU: 'fr',
    IT: 'it',
    ES: 'es',
    SE: 'se',
    PL: 'pl',
    CA: 'ca',
    AU: 'com.au',
    NZ: 'com.au',
    JP: 'co.jp',
    IN: 'in',
    MX: 'com.mx',
    BR: 'com.br',
    AE: 'ae',
    SA: 'sa',
    SG: 'sg',
    TR: 'com.tr'
  };
  const amazonTld = AMAZON_TLD_BY_REGION[countryHint] || 'com';
  const AMAZON_URL = amazonTld === 'com' ? `https://www.amazon.com/dp/${AMAZON_ASIN}` : `https://www.amazon.${amazonTld}/-/en/dp/${AMAZON_ASIN}`;
  useEffect_B(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true);
    }, {
      threshold: 0.15
    });
    if (ref.current) obs.observe(ref.current);
    // Detect locale for store hint — no API needed
    const lang = navigator.language || navigator.languages?.[0] || '';
    const region = lang.split('-')[1]?.toUpperCase() || lang.toUpperCase();
    setCountryHint(region);
    return () => obs.disconnect();
  }, []);

  // Pick primary store based on detected region
  const isNL = countryHint === 'NL' || countryHint === 'BE';
  return /*#__PURE__*/React.createElement("section", {
    id: id,
    className: `buy-live ${visible ? 'buy-visible' : ''}`,
    ref: ref
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bl-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label"
  }, "III / Get the Book"), /*#__PURE__*/React.createElement("h2", {
    className: "bl-title"
  }, "The Unfolding", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("em", null, "is out now.")), /*#__PURE__*/React.createElement("p", {
    className: "bl-sub"
  }, "eBook and hardcover available now.")), /*#__PURE__*/React.createElement("div", {
    className: "bl-formats"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bl-card bl-card--hero",
    style: {
      animationDelay: '0s'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "bl-card-flag"
  }, "First Edition"), /*#__PURE__*/React.createElement("div", {
    className: "bl-card-top"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bl-card-label bl-card-label--hero"
  }, "Hardcover"), /*#__PURE__*/React.createElement("div", {
    className: "bl-card-price bl-card-price--hero"
  }, "\u20AC32,50")), /*#__PURE__*/React.createElement("p", {
    className: "bl-card-note bl-card-note--hero"
  }, "Ships from the publisher."), /*#__PURE__*/React.createElement("div", {
    className: "bl-store-list"
  }, /*#__PURE__*/React.createElement("a", {
    href: BOOKMUNDO_HARDCOVER,
    className: "bl-store-btn bl-store-hero",
    target: "_blank",
    rel: "noopener",
    onClick: () => window._track && window._track('click_buy', {
      dest: 'bookmundo_hardcover',
      format: 'hardcover'
    })
  }, /*#__PURE__*/React.createElement("span", {
    className: "bl-store-arrow"
  }, "\u2192"), "Buy the hardcover ", /*#__PURE__*/React.createElement("span", {
    className: "bl-store-note"
  }, "via Bookmundo")))), /*#__PURE__*/React.createElement("div", {
    className: "bl-card bl-card--muted",
    style: {
      animationDelay: '0.12s'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "bl-card-top"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bl-card-label"
  }, "Also available \xB7 eBook"), /*#__PURE__*/React.createElement("div", {
    className: "bl-card-price bl-card-price--muted"
  }, "\u20AC12.50")), /*#__PURE__*/React.createElement("div", {
    className: "bl-store-list"
  }, /*#__PURE__*/React.createElement(DirectBuyItem, null), /*#__PURE__*/React.createElement("a", {
    href: KOBO_UNIVERSAL,
    className: "bl-store-btn",
    target: "_blank",
    rel: "noopener"
  }, /*#__PURE__*/React.createElement("span", {
    className: "bl-store-arrow"
  }, "\u2192"), "Kobo ", /*#__PURE__*/React.createElement("span", {
    className: "bl-store-note"
  }, "190+ countries")), /*#__PURE__*/React.createElement("a", {
    href: AMAZON_URL,
    className: "bl-store-btn",
    target: "_blank",
    rel: "noopener"
  }, /*#__PURE__*/React.createElement("span", {
    className: "bl-store-arrow"
  }, "\u2192"), "Amazon Kindle ", /*#__PURE__*/React.createElement("span", {
    className: "bl-store-note"
  }, "amazon.", amazonTld)), isNL && /*#__PURE__*/React.createElement("a", {
    href: BOL_NL,
    className: "bl-store-btn",
    target: "_blank",
    rel: "noopener"
  }, /*#__PURE__*/React.createElement("span", {
    className: "bl-store-arrow"
  }, "\u2192"), "Bol.com ", /*#__PURE__*/React.createElement("span", {
    className: "bl-store-note"
  }, "Nederland / Belgi\xEB")), /*#__PURE__*/React.createElement("a", {
    href: BOOKMUNDO,
    className: "bl-store-btn",
    target: "_blank",
    rel: "noopener"
  }, /*#__PURE__*/React.createElement("span", {
    className: "bl-store-arrow"
  }, "\u2192"), "Bookmundo")))), /*#__PURE__*/React.createElement("div", {
    className: "bl-reader-cta"
  }, /*#__PURE__*/React.createElement("a", {
    href: "reader.html",
    className: "bl-action-link"
  }, "\u25B6 Read the first chapter free"), /*#__PURE__*/React.createElement("span", {
    className: "bl-sep"
  }, "\xB7"), /*#__PURE__*/React.createElement("a", {
    href: GOODREADS,
    className: "bl-action-link",
    target: "_blank",
    rel: "noopener"
  }, "\u2605 Add on Goodreads")), /*#__PURE__*/React.createElement("div", {
    className: "bl-social-bar"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://www.instagram.com/theunfoldingbook",
    className: "bl-social-btn",
    target: "_blank",
    rel: "noopener",
    title: "Instagram @theunfoldingbook"
  }, /*#__PURE__*/React.createElement("img", {
    src: "meta/insta.png",
    width: "22",
    height: "22",
    alt: "Instagram",
    style: {
      borderRadius: '4px'
    }
  })), /*#__PURE__*/React.createElement("a", {
    href: "https://discord.gg/8CMVWNwMwF",
    className: "bl-social-btn",
    target: "_blank",
    rel: "noopener",
    title: "Join our Discord"
  }, /*#__PURE__*/React.createElement("img", {
    src: "meta/discord.png",
    width: "22",
    height: "22",
    alt: "Discord"
  })))), /*#__PURE__*/React.createElement("style", null, `
        .buy-live {
          padding: 140px 0;
          background: linear-gradient(180deg, transparent, rgba(45,91,102,0.06), transparent);
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.8s cubic-bezier(0.22,1,0.36,1), transform 0.8s cubic-bezier(0.22,1,0.36,1);
        }
        .buy-live.buy-visible { opacity: 1; transform: none; }

        .bl-head { text-align: center; margin-bottom: 56px; }
        .bl-title {
          font-family: var(--serif);
          font-size: clamp(2.4rem, 5vw, 4rem);
          font-weight: 300; line-height: 1.05;
          color: var(--ivory); margin: 16px 0 14px;
        }
        .bl-title em { color: var(--rose); font-style: italic; }
        .bl-sub {
          font-family: var(--serif); font-style: italic;
          color: var(--muted); font-size: 1.05rem; margin: 0;
        }

        .bl-formats {
          display: grid; grid-template-columns: 1.25fr 0.85fr;
          gap: 24px; max-width: 860px; margin: 0 auto 40px;
          align-items: start;
        }
        .bl-card {
          position: relative;
          border: 1px solid var(--line-strong); padding: 28px 24px;
          display: flex; flex-direction: column; gap: 14px;
          background: rgba(6,22,25,0.5);
          transition: border-color 0.25s, box-shadow 0.25s;
          animation: blCardIn 0.6s cubic-bezier(0.22,1,0.36,1) both;
        }

        /* Hardcover — primary/hero card */
        .bl-card--hero {
          padding: 40px 32px 34px;
          border-color: rgba(233,74,124,0.55);
          background:
            linear-gradient(180deg, rgba(233,74,124,0.08), rgba(6,22,25,0.65) 60%);
          box-shadow: 0 0 48px rgba(233,74,124,0.12), inset 0 0 0 1px rgba(233,74,124,0.06);
        }
        .bl-card--hero:hover {
          border-color: rgba(233,74,124,0.9);
          box-shadow: 0 0 60px rgba(233,74,124,0.22), inset 0 0 0 1px rgba(233,74,124,0.12);
        }
        .bl-card-flag {
          position: absolute; top: -11px; left: 24px;
          background: var(--rose); color: var(--ink);
          font-family: var(--mono); font-size: 0.6rem;
          letter-spacing: 0.22em; text-transform: uppercase;
          padding: 5px 12px; border-radius: 2px;
          box-shadow: 0 4px 16px rgba(233,74,124,0.35);
        }
        .bl-card-label--hero {
          color: var(--rose); font-size: 0.7rem; letter-spacing: 0.3em;
        }
        .bl-card-price--hero {
          font-size: 1.9rem; color: var(--ivory);
        }
        .bl-card-note--hero {
          color: var(--ivory-2); font-size: 0.66rem; letter-spacing: 0.16em;
          margin-top: -2px;
        }

        /* eBook — secondary/muted card */
        .bl-card--muted {
          border-color: var(--line);
          background: rgba(6,22,25,0.35);
          opacity: 0.92;
        }
        .bl-card--muted:hover { opacity: 1; border-color: var(--line-strong); }
        .bl-card-price--muted {
          font-size: 1.15rem; color: var(--ivory-2); opacity: 0.85;
        }
        @keyframes blCardIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: none; }
        }
        .bl-card:not(.bl-card--soon):hover {
          border-color: rgba(233,74,124,0.45);
          box-shadow: 0 0 28px rgba(233,74,124,0.08);
        }
        .bl-card--soon {
          border-style: dashed;
          overflow: hidden;
          background:
            linear-gradient(180deg, rgba(6,22,25,0.82), rgba(6,22,25,0.92)),
            url('assets/hardcover-stack.webp') center / cover no-repeat;
          transition: background 0.4s ease, border-color 0.25s;
        }
        .bl-card--soon:hover {
          background:
            linear-gradient(180deg, rgba(6,22,25,0.65), rgba(6,22,25,0.82)),
            url('assets/hardcover-stack.webp') center / cover no-repeat;
        }

        .bl-card-top {
          display: flex; align-items: baseline;
          justify-content: space-between; gap: 12px;
        }
        .bl-card-label {
          font-family: var(--mono); font-size: 0.62rem;
          letter-spacing: 0.28em; text-transform: uppercase; color: var(--muted);
        }
        .bl-card-price {
          font-family: var(--serif); font-size: 1.4rem;
          font-weight: 300; color: var(--ivory);
        }
        .bl-card--soon .bl-card-price {
          font-family: var(--mono); font-size: 0.72rem;
          letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted);
        }
        .bl-card-note {
          font-family: var(--mono); font-size: 0.6rem;
          letter-spacing: 0.14em; color: var(--muted);
          margin: -4px 0 0; text-transform: uppercase;
        }

        /* Primary store button */
        .bl-store-btn {
          display: flex; align-items: center; flex-wrap: wrap; gap: 6px 10px;
          padding: 10px 14px;
          border: 1px solid var(--line); background: transparent;
          color: var(--ivory); font-family: var(--mono);
          font-size: 0.68rem; letter-spacing: 0.14em; text-transform: uppercase;
          text-decoration: none; border-radius: 2px;
          transition: border-color 0.2s, color 0.2s, background 0.2s, padding-left 0.2s;
        }
        .bl-store-btn:hover {
          border-color: var(--rose); color: var(--rose);
          background: rgba(233,74,124,0.06); padding-left: 18px;
        }
        .bl-store-primary {
          border-color: rgba(233,74,124,0.4);
          background: rgba(233,74,124,0.06);
          color: var(--ivory);
        }
        .bl-store-tag {
          display: block; width: 100%;
          font-size: 0.55rem; letter-spacing: 0.12em;
          color: var(--muted); text-transform: uppercase;
          margin-top: 2px; padding-left: 16px;
        }
        .bl-store-note {
          font-size: 0.55rem; color: var(--muted);
          letter-spacing: 0.1em; text-transform: none; font-style: italic;
        }
        .bl-store-arrow {
          color: var(--rose); font-size: 0.75rem;
          flex-shrink: 0;
          transition: transform 0.2s;
        }
        .bl-store-btn:hover .bl-store-arrow { transform: translateX(3px); }

        /* More stores details/summary */
        .bl-more-stores { margin-top: 2px; }
        .bl-more-toggle {
          font-family: var(--mono); font-size: 0.6rem;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: var(--muted); cursor: pointer;
          list-style: none; padding: 6px 0;
          transition: color 0.2s;
        }
        .bl-more-toggle:hover { color: var(--ivory); }
        .bl-more-toggle::-webkit-details-marker { display: none; }
        .bl-store-list {
          display: flex; flex-direction: column; gap: 6px;
          padding-top: 8px;
        }

        /* Coming soon badge */
        .bl-soon-badge {
          font-family: var(--mono); font-size: 0.6rem;
          letter-spacing: 0.2em; text-transform: uppercase;
          color: var(--muted); border: 1px dashed var(--line);
          padding: 10px 14px; text-align: center; border-radius: 2px;
        }

        .bl-actions {
          display: flex; align-items: center; justify-content: center;
          gap: 14px; flex-wrap: wrap;
          max-width: 780px; margin: 0 auto;
          padding-top: 28px; border-top: 1px solid var(--line);
        }
        .bl-action-link {
          display: inline-flex; align-items: center; gap: 7px;
          font-family: var(--mono); font-size: 0.66rem;
          letter-spacing: 0.14em; text-transform: uppercase;
          color: var(--muted); text-decoration: none;
          transition: color 0.2s;
        }
        .bl-action-link:hover { color: var(--ivory); }
        .bl-sep { color: var(--line-strong); font-size: 1rem; }

        .bl-reader-cta {
          display: flex; align-items: center; justify-content: center;
          gap: 14px; flex-wrap: wrap;
          max-width: 780px; margin: 0 auto 16px;
          padding-top: 28px; border-top: 1px solid var(--line);
        }
        .bl-social-bar {
          display: flex; align-items: center; justify-content: center;
          gap: 10px; max-width: 780px; margin: 0 auto;
        }
        .bl-social-btn {
          display: flex; align-items: center; justify-content: center;
          width: 40px; height: 40px;
          border: 1px solid var(--line); border-radius: 6px;
          background: rgba(255,255,255,0.03);
          transition: border-color 0.2s, background 0.2s, transform 0.15s;
          text-decoration: none;
        }
        .bl-social-btn:hover {
          border-color: var(--line-strong);
          background: rgba(255,255,255,0.08);
          transform: translateY(-2px);
        }
        @media (max-width: 720px) {
          .buy-live { padding: 80px 0 100px; }
          .bl-formats { grid-template-columns: 1fr; max-width: 460px; gap: 20px; }
          .bl-card--hero { padding: 32px 22px 28px; }
          .bl-actions { gap: 10px; }
          .bl-sep { display: none; }
        }

        /* ── Direct-buy list item (lives inside .bl-store-list) ── */
        .bl-store-btn.bl-store-direct {
          border-color: rgba(127,178,137,0.5);
          background: rgba(127,178,137,0.07);
          color: var(--ivory);
          font-family: var(--mono);
          font-size: 0.68rem; letter-spacing: 0.14em;
          text-transform: uppercase; cursor: pointer;
        }
        .bl-store-btn.bl-store-direct .bl-store-arrow { color: #7fb289; }
        .bl-store-btn.bl-store-direct:hover {
          border-color: #7fb289;
          background: rgba(127,178,137,0.18);
          color: #cfe8d4;
          padding-left: 18px;
        }
        .bl-store-btn.bl-store-featured {
          border-color: rgba(127,178,137,0.7);
          background: rgba(127,178,137,0.12);
        }
        .bl-store-btn.bl-store-featured .bl-store-note { color: rgba(127,178,137,0.85); font-style: normal; letter-spacing: 0.08em; }
        .bl-store-btn.bl-store-owned {
          border-color: rgba(127,178,137,0.7);
          background: rgba(127,178,137,0.16);
          color: #cfe8d4;
        }

        /* Hardcover primary buy button — filled, larger */
        .bl-store-btn.bl-store-hero {
          border-color: var(--rose);
          background: var(--rose);
          color: var(--ink);
          font-size: 0.78rem;
          padding: 16px 20px;
          letter-spacing: 0.18em;
        }
        .bl-store-btn.bl-store-hero .bl-store-arrow { color: var(--ink); }
        .bl-store-btn.bl-store-hero .bl-store-note {
          color: rgba(6,22,25,0.72); font-style: normal; letter-spacing: 0.1em;
        }
        .bl-store-btn.bl-store-hero:hover {
          background: var(--rose-deep);
          border-color: var(--rose-deep);
          color: var(--ivory);
          padding-left: 24px;
        }
        .bl-store-btn.bl-store-hero:hover .bl-store-arrow { color: var(--ivory); }
        .bl-store-btn.bl-store-hero:hover .bl-store-note { color: rgba(244,234,217,0.85); }
      `));
}
window.Buy = Buy;