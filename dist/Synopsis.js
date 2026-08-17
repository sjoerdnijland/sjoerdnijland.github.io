// Synopsis — with Astrid prologue quote and imagery
function Synopsis() {
  return /*#__PURE__*/React.createElement("section", {
    id: "synopsis",
    className: "synopsis"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container-narrow"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label"
  }, "I / The Pitch"), /*#__PURE__*/React.createElement("h2", {
    className: "section-title"
  }, "A ", /*#__PURE__*/React.createElement("em", null, "small-large"), " story.", /*#__PURE__*/React.createElement("br", null), "Intimate as a whisper.", /*#__PURE__*/React.createElement("br", null), "Vast as a supernova.")), /*#__PURE__*/React.createElement("div", {
    className: "synopsis-body"
  }, /*#__PURE__*/React.createElement("p", {
    className: "lede"
  }, /*#__PURE__*/React.createElement("span", {
    className: "lede-mark"
  }, "\""), "Imagine that every step you take sends a signal to every tree, every shrub, every parasite.", /*#__PURE__*/React.createElement("span", {
    className: "lede-highlight"
  }, " Vibration. Heat. Flesh. Delicious. "), "Is it dead yet? Can we eat it now?", /*#__PURE__*/React.createElement("span", {
    className: "lede-mark"
  }, "\"")), /*#__PURE__*/React.createElement("div", {
    className: "welcome-line"
  }, /*#__PURE__*/React.createElement("span", {
    className: "welcome-hand"
  }, "Welcome to Mairee.")), /*#__PURE__*/React.createElement("div", {
    className: "syn-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "syn-col drop-cap"
  }, /*#__PURE__*/React.createElement("p", null, "Beautiful and terrible in equal measure. Visceral. Haptic. Grand in its ambitions and devastating in its intimacies."), /*#__PURE__*/React.createElement("p", null, "The author asks something of the reader. And by the time they understand the question, they may no longer be the same person. Before the last page, something will be planted in them. It will sit with them long enough to digest them.")), /*#__PURE__*/React.createElement("aside", {
    className: "syn-aside"
  }, /*#__PURE__*/React.createElement("div", {
    className: "aside-block"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label muted"
  }, "Genre"), /*#__PURE__*/React.createElement("p", null, "Psychedelic space opera")), /*#__PURE__*/React.createElement("div", {
    className: "aside-block"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label muted"
  }, "Audience"), /*#__PURE__*/React.createElement("p", null, "Young Adult / Adult \xB7 14+")), /*#__PURE__*/React.createElement("div", {
    className: "aside-block"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label muted"
  }, "Length"), /*#__PURE__*/React.createElement("p", null, "Book I of the saga. 275 pages.")), /*#__PURE__*/React.createElement("div", {
    className: "aside-block"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label muted"
  }, "Comparable"), /*#__PURE__*/React.createElement("p", null, "LOST \xB7 Station Eleven \xB7 Annihilation \xB7 Battlestar Galactica")))), /*#__PURE__*/React.createElement("div", {
    className: "warning-block"
  }, /*#__PURE__*/React.createElement("p", null, "Read carefully, and you'll notice that some things in this story read back."), /*#__PURE__*/React.createElement("p", {
    className: "warn-2"
  }, /*#__PURE__*/React.createElement("em", null, "You were warned. But you will read it anyway.")), /*#__PURE__*/React.createElement("p", {
    className: "warn-3"
  }, "That's how it starts. That's how it ", /*#__PURE__*/React.createElement("span", {
    className: "rose-word"
  }, "unfolds"), ".")))), /*#__PURE__*/React.createElement(Reviews, null), /*#__PURE__*/React.createElement("style", null, `
        .synopsis { padding: 160px 0 80px; position: relative; }
        .section-head { margin-bottom: 72px; }
        .section-title { margin-top: 18px; line-height: 1.05; font-weight: 300; }
        .section-title em { color: var(--rose); font-style: italic; }
        .lede { font-family: var(--serif); font-size: clamp(1.4rem, 2.4vw, 2rem); line-height: 1.4; font-style: italic; color: var(--ivory-2); margin: 0 0 48px; padding-left: 24px; border-left: 1px solid var(--rose); font-weight: 300; }
        .lede-mark { font-size: 1.6em; color: var(--rose); line-height: 0; vertical-align: -0.3em; opacity: 0.6; }
        .lede-highlight { color: var(--rose-soft); font-style: normal; font-weight: 400; }
        .welcome-line { text-align: center; margin: 72px 0; position: relative; }
        .welcome-hand { font-family: 'Chiller', 'Caveat', cursive; font-size: clamp(4.5rem, 9vw, 7.5rem); color: var(--rose); letter-spacing: 0.03em; display: inline-block; text-shadow: 0 4px 40px rgba(233,74,124,0.5); line-height: 1; }
        .welcome-line::before, .welcome-line::after { content: ""; position: absolute; top: 50%; width: 25%; height: 1px; background: linear-gradient(to right, transparent, var(--line-strong), transparent); }
        .welcome-line::before { left: 0; } .welcome-line::after { right: 0; transform: scaleX(-1); }

        .syn-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 60px; margin-bottom: 72px; }
        .syn-col p { font-family: var(--serif); font-size: 1.15rem; line-height: 1.7; color: var(--ivory-2); margin: 0 0 1.2em; }
        .syn-col strong { color: var(--rose); font-weight: 500; }
        .syn-aside { border-left: 1px solid var(--line); padding-left: 28px; display: flex; flex-direction: column; gap: 24px; }
        .aside-block p { margin: 6px 0 0; font-family: var(--serif); font-size: 1.05rem; color: var(--ivory); }

        .warning-block { text-align: center; padding: 48px 24px; margin-top: 40px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
        .warning-block p { font-family: var(--serif); font-size: clamp(1.1rem, 2vw, 1.4rem); margin: 0 0 8px; color: var(--ivory-2); font-weight: 300; }
        .warn-2 em { color: var(--rose-soft); } .warn-3 { font-style: italic; }
        .rose-word { color: var(--rose); font-style: italic; }

        @media (max-width: 820px) {
          .syn-grid { grid-template-columns: 1fr; gap: 32px; }
          .syn-aside { border-left: 0; padding-left: 0; border-top: 1px solid var(--line); padding-top: 28px; flex-direction: row; flex-wrap: wrap; gap: 28px; }
          .aside-block { min-width: 140px; }
        }
      `));
}
window.Synopsis = Synopsis;