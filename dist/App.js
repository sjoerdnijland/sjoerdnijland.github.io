// Suffixed to avoid colliding with Hero.jsx's top-level `const { useState, useEffect } = React` —
// both compile to plain global <script> tags now (no more per-file Babel-standalone scoping),
// so unaliased top-level const declarations collide across files. Matches the existing
// convention already used by Nav.jsx (_N) and Buy.jsx (_DB/_B) for the same reason.
const {
  useState: useState_APP,
  useEffect: useEffect_APP
} = React;
const ACCENTS = {
  rose: {
    main: '#e94a7c',
    deep: '#c72f63',
    soft: '#f39bb4'
  },
  teal: {
    main: '#3b7682',
    deep: '#255761',
    soft: '#88c3cd'
  },
  saffron: {
    main: '#f4ce74',
    deep: '#d8a738',
    soft: '#fbe4b2'
  },
  violet: {
    main: '#c4a6ff',
    deep: '#9b7ae0',
    soft: '#e3d1ff'
  }
};
const FONTS = {
  cormorant: "'Cormorant Garamond', Georgia, serif",
  playfair: "'Playfair Display', Georgia, serif",
  spectral: "'Spectral', Georgia, serif"
};
function App() {
  const [tweaksOn, setTweaksOn] = useState_APP(false);
  const [values, setValues] = useState_APP(window.TWEAK_DEFAULTS);
  useEffect_APP(() => {
    function onMsg(e) {
      const d = e.data;
      if (!d || !d.type) return;
      if (d.type === '__activate_edit_mode') setTweaksOn(true);
      if (d.type === '__deactivate_edit_mode') setTweaksOn(false);
    }
    window.addEventListener('message', onMsg);
    window.parent.postMessage({
      type: '__edit_mode_available'
    }, '*');
    return () => window.removeEventListener('message', onMsg);
  }, []);
  useEffect_APP(() => {
    const a = ACCENTS[values.accent] || ACCENTS.rose;
    const r = document.documentElement;
    r.style.setProperty('--rose', a.main);
    r.style.setProperty('--rose-deep', a.deep);
    r.style.setProperty('--rose-soft', a.soft);
    r.style.setProperty('--serif', FONTS[values.serifFont] || FONTS.cormorant);
    const grainOpacity = (values.grainIntensity || 8) / 100;
    let s = document.getElementById('grain-intensity-style');
    if (!s) {
      s = document.createElement('style');
      s.id = 'grain-intensity-style';
      document.head.appendChild(s);
    }
    s.textContent = `.grain::before { opacity: ${grainOpacity} !important; }`;
  }, [values]);
  function update(edits) {
    setValues(v => {
      const nv = {
        ...v,
        ...edits
      };
      window.parent.postMessage({
        type: '__edit_mode_set_keys',
        edits: nv
      }, '*');
      return nv;
    });
  }
  const onBuy = () => {
    document.getElementById('buy')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Nav, null), /*#__PURE__*/React.createElement(Hero, {
    onBuy: onBuy
  }), /*#__PURE__*/React.createElement(Buy, null), /*#__PURE__*/React.createElement(Synopsis, null), /*#__PURE__*/React.createElement(Excerpt, null), /*#__PURE__*/React.createElement(JoinFold, null), /*#__PURE__*/React.createElement(Buy, {
    id: "buy-bottom"
  }), /*#__PURE__*/React.createElement(CodexInvite, null), /*#__PURE__*/React.createElement(Author, null), /*#__PURE__*/React.createElement(SiteFooter, null));
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));