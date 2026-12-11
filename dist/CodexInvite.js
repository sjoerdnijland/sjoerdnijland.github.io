// CodexInvite — full-width invitation to the reader's wiki
function CodexInvite() {
  return /*#__PURE__*/React.createElement("section", {
    id: "codex",
    className: "codex-invite"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ci-inner"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ci-bg"
  }), /*#__PURE__*/React.createElement("div", {
    className: "ci-veil"
  }), /*#__PURE__*/React.createElement("div", {
    className: "ci-content"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label"
  }, "The WIKI \xB7 A Reader's Companion"), /*#__PURE__*/React.createElement("h2", {
    className: "ci-title"
  }, "Explore ", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("em", null, "the unknown.")), /*#__PURE__*/React.createElement("p", {
    className: "ci-body"
  }, "The world of ", /*#__PURE__*/React.createElement("em", null, "The Unfolding"), " runs deeper than any single reading. The Codex is a spoiler-aware companion to scout characters, ships, locations, factions, lore, and a full timeline. Set where you are in the book and explore freely without spoilers."), /*#__PURE__*/React.createElement("div", {
    className: "ci-features"
  }, ['40 characters with appearance notes', 'Ships, locations, items & factions', 'Full lore glossary & story timeline', 'Spoilers locked to your chapter'].map(f => /*#__PURE__*/React.createElement("div", {
    key: f,
    className: "ci-feat"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ci-glyph"
  }, "\u25C8"), /*#__PURE__*/React.createElement("span", null, f)))), /*#__PURE__*/React.createElement("a", {
    href: "wiki.html",
    className: "btn btn-primary ci-cta"
  }, "Open the WIKI ", /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: '1.1em'
    }
  }, "\u2192"))))), /*#__PURE__*/React.createElement("style", null, `
        .codex-invite { padding: 140px 0; }

        .ci-inner {
          position: relative;
          overflow: hidden;
          min-height: 480px;
          display: flex;
          align-items: center;
          border: 1px solid var(--line);
        }

        .ci-bg {
          position: absolute; inset: 0;
          background-image: url('assets/still-pool.webp');
          background-size: cover;
          background-position: center;
          filter: saturate(0.5) contrast(1.05) brightness(0.55);
          transition: transform 0.8s ease;
        }
        .ci-inner:hover .ci-bg { transform: scale(1.03); }

        .ci-veil {
          position: absolute; inset: 0;
          background: linear-gradient(
            105deg,
            rgba(6,22,25,0.97) 40%,
            rgba(6,22,25,0.65) 70%,
            rgba(6,22,25,0.25) 100%
          );
        }

        .ci-content {
          position: relative;
          z-index: 2;
          padding: 72px 80px;
          max-width: 660px;
        }

        .ci-title {
          font-size: clamp(2.4rem, 4.5vw, 3.8rem);
          line-height: 1.05;
          font-weight: 300;
          margin: 18px 0 24px;
        }
        .ci-title em { color: var(--rose); font-style: italic; }

        .ci-body {
          font-family: var(--serif);
          font-size: 1.15rem;
          line-height: 1.7;
          color: var(--ivory-2);
          font-weight: 300;
          margin-bottom: 36px;
        }
        .ci-body em { color: var(--rose-soft); font-style: italic; }

        .ci-features {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px 32px;
          margin-bottom: 40px;
        }

        .ci-feat {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: var(--mono);
          font-size: 0.74rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--ivory-2);
        }
        .ci-glyph { color: var(--rose); font-size: 0.85rem; flex-shrink: 0; }

        .ci-cta { font-size: 0.78rem; padding: 16px 28px; }

        @media (max-width: 820px) {
          .ci-content { padding: 48px 32px; }
          .ci-features { grid-template-columns: 1fr; }
          .ci-inner { min-height: unset; }
          .ci-veil {
            background: linear-gradient(180deg, rgba(6,22,25,0.94) 0%, rgba(6,22,25,0.75) 100%);
          }
        }
      `));
}
window.CodexInvite = CodexInvite;