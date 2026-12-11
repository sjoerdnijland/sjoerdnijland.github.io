// Author + Footer
function Author() {
  return /*#__PURE__*/React.createElement("section", {
    id: "author",
    className: "author"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "author-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "author-portrait"
  }, /*#__PURE__*/React.createElement("div", {
    className: "portrait-frame"
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/author-nyland.webp",
    alt: "Stuart Nyland",
    className: "portrait-img",
    width: "500",
    height: "500",
    loading: "lazy"
  }), /*#__PURE__*/React.createElement("span", {
    className: "pp-caption"
  }, "Stuart Nyland"))), /*#__PURE__*/React.createElement("div", {
    className: "author-body"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label"
  }, "VI / The Author"), /*#__PURE__*/React.createElement("h2", {
    className: "section-title"
  }, "S. Nyland"), /*#__PURE__*/React.createElement("p", {
    className: "author-lede"
  }, "Stuart Nyland (born Sjoerd Nijland, 22 August 1985, in the Netherlands)"), /*#__PURE__*/React.createElement("p", {
    className: "author-body-text"
  }, "He writes at the edge of the genre, where psychological interiors are built as carefully as starships, and where the largest thing in a room is always the thing nobody is saying. Before this book, he worked in (and occasionally against) technology."), /*#__PURE__*/React.createElement("div", {
    className: "editors"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label muted"
  }, "Editorial by"), /*#__PURE__*/React.createElement("p", {
    className: "editors-line"
  }, /*#__PURE__*/React.createElement("a", {
    className: "editor-link",
    href: "https://reedsy.com/laura-josephsen",
    target: "_blank",
    rel: "noopener"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ed-name"
  }, "Laura Josephsen"), /*#__PURE__*/React.createElement("span", {
    className: "ed-role"
  }, "Principal Editor")), /*#__PURE__*/React.createElement("span", {
    className: "ed-sep"
  }, "\xB7"), /*#__PURE__*/React.createElement("a", {
    className: "editor-link",
    href: "https://www.linkedin.com/in/james-allan-lloyd/",
    target: "_blank",
    rel: "noopener"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ed-name"
  }, "James Allan Lloyd"), /*#__PURE__*/React.createElement("span", {
    className: "ed-role"
  }, "Contributing Editor"))))))), /*#__PURE__*/React.createElement("style", null, `
        .author { padding: 140px 0 0; }
        .author-grid {
          display: grid;
          grid-template-columns: 130px 1fr;
          gap: 72px;
          align-items: start;
          margin-bottom: 100px;
        }
        .portrait-frame {
          aspect-ratio: 3/4;
          max-width: 120px;
          border: 1px solid var(--line-strong);
          position: relative;
          overflow: hidden;
          background: var(--ink-2);
          opacity: 0.82;
        }
        .portrait-img {
          width: 100%; height: 100%;
          object-fit: cover;
          filter: grayscale(1) contrast(0.92) brightness(0.88) sepia(0.15);
          transition: filter 0.6s ease, transform 0.8s ease, opacity 0.5s;
          opacity: 0.85;
          mix-blend-mode: luminosity;
        }
        .portrait-frame:hover { opacity: 1; }
        .portrait-frame:hover .portrait-img {
          filter: grayscale(0.4) contrast(1) brightness(0.95) sepia(0.1);
          opacity: 1;
        }
        .portrait-frame::before {
          /* grain */
          content: ""; position: absolute; inset: 0;
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>");
          opacity: 0.28;
          mix-blend-mode: overlay;
          pointer-events: none;
          z-index: 3;
        }
        .portrait-frame::after {
          content: ""; position: absolute; inset: 0;
          background:
            radial-gradient(ellipse at center, transparent 50%, rgba(6,22,25,0.55) 100%),
            linear-gradient(180deg, rgba(45,91,102,0.08) 0%, transparent 30%, transparent 55%, rgba(6,22,25,0.85));
          pointer-events: none;
          z-index: 2;
        }
        .pp-caption {
          position: absolute; bottom: 14px; left: 14px; right: 14px;
          font-family: var(--mono); font-size: 0.64rem;
          letter-spacing: 0.18em; color: var(--ivory-2);
          text-transform: uppercase;
          z-index: 4;
        }

        .author-body .section-title { margin: 12px 0 28px; font-size: 4rem; }
        .author-lede {
          font-family: var(--serif); font-size: 1.3rem;
          color: var(--ivory); line-height: 1.5;
          margin: 0 0 20px; font-weight: 300;
        }
        .author-lede em { color: var(--rose); font-style: italic; }
        .author-body-text {
          font-family: var(--serif); font-size: 1.1rem;
          color: var(--ivory-2); line-height: 1.7;
          margin: 0 0 32px; font-weight: 300;
        }
        .author-links { display: flex; flex-direction: column; gap: 8px; }
        .auth-link {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 12px 0; border-bottom: 1px solid var(--line);
          font-family: var(--mono); font-size: 0.82rem;
          color: var(--ivory); transition: all 0.2s;
        }
        .auth-link:hover { color: var(--rose); border-color: var(--rose); padding-left: 8px; }
        .auth-link-k { color: var(--rose); }

        .editors { margin-top: 24px; padding-top: 24px; border-top: 1px dashed var(--line); }
        .editors .mono-label { display: block; margin-bottom: 14px; opacity: 0.7; }
        .editors-line { display: flex; flex-wrap: wrap; gap: 14px 18px; align-items: baseline; margin: 0; font-family: var(--serif); }
        .editor-link { display: inline-flex; flex-direction: column; gap: 2px; padding: 4px 0; border-bottom: 1px solid transparent; transition: all 0.2s; }
        .editor-link:hover { border-color: var(--rose); }
        .editor-link:hover .ed-name { color: var(--rose); }
        .ed-name { font-family: var(--serif); font-size: 1.05rem; color: var(--ivory); font-style: italic; font-weight: 400; letter-spacing: 0.01em; transition: color 0.2s; }
        .ed-role { font-family: var(--mono); font-size: 0.62rem; letter-spacing: 0.18em; color: var(--muted); text-transform: uppercase; }
        .ed-sep { color: var(--line-strong); font-family: var(--serif); font-size: 1.2rem; align-self: center; }

        .newsletter {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 60px;
          align-items: center;
          padding: 48px;
          border: 1px solid var(--line-strong);
          background: linear-gradient(135deg, rgba(45,91,102,0.2), rgba(233,74,124,0.08));
        }
        .nl-copy h3 { font-size: 2.4rem; margin: 14px 0 10px; line-height: 1.1; }
        .nl-copy p { font-family: var(--serif); font-size: 1.1rem; color: var(--ivory-2); margin: 0; font-style: italic; }
        .nl-form { display: flex; gap: 10px; }
        .nl-form input {
          flex: 1;
          background: transparent; border: 0; border-bottom: 1px solid var(--line-strong);
          color: var(--ivory); font-family: var(--serif); font-size: 1.1rem;
          padding: 12px 0;
        }
        .nl-form input:focus { outline: 0; border-bottom-color: var(--rose); }

        @media (max-width: 820px) {
          .author-grid { grid-template-columns: 1fr; gap: 32px; }
          .newsletter { grid-template-columns: 1fr; gap: 24px; padding: 28px; }
          .portrait-frame { max-width: 140px; }
        }
      `));
}
function SiteFooter() {
  return /*#__PURE__*/React.createElement("footer", {
    className: "footer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "footer-grid"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "nav-logo",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), /*#__PURE__*/React.createElement("span", null, "THE UNFOLDING")), /*#__PURE__*/React.createElement("p", {
    style: {
      fontFamily: 'var(--serif)',
      fontStyle: 'italic',
      fontSize: '1.05rem',
      color: 'var(--ivory-2)',
      maxWidth: 360
    }
  }, "Some things in this story read back.", /*#__PURE__*/React.createElement("br", null), "You were warned. But you will read it anyway.")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", null, "The Book"), /*#__PURE__*/React.createElement("a", {
    href: "index.html#synopsis"
  }, "Synopsis"), /*#__PURE__*/React.createElement("a", {
    href: "index.html#excerpt"
  }, "First Chapter"), /*#__PURE__*/React.createElement("a", {
    href: "index.html#buy"
  }, "Pre-order")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", null, "Community"), /*#__PURE__*/React.createElement("a", {
    href: "wiki.html"
  }, "Wiki"), /*#__PURE__*/React.createElement("a", {
    href: "https://discord.gg/8CMVWNwMwF",
    target: "_blank",
    rel: "noopener"
  }, "Discord"))), /*#__PURE__*/React.createElement("div", {
    className: "footer-bottom"
  }, /*#__PURE__*/React.createElement("span", null, "\xA9 2026 STUART NYLAND \xB7 ALL RIGHTS, QUIETLY, RESERVED."), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", null, "EDITED BY ", /*#__PURE__*/React.createElement("a", {
    href: "https://reedsy.com/laura-josephsen",
    target: "_blank",
    rel: "noopener",
    style: {
      color: 'inherit'
    }
  }, "LAURA JOSEPHSEN"), " AND ", /*#__PURE__*/React.createElement("a", {
    href: "https://www.linkedin.com/in/james-allan-lloyd/",
    target: "_blank",
    rel: "noopener",
    style: {
      color: 'inherit'
    }
  }, "JAMES ALLAN LLOYD")), /*#__PURE__*/React.createElement("span", null, "DESIGN BY ", /*#__PURE__*/React.createElement("a", {
    href: "https://rubreart.com/",
    target: "_blank",
    rel: "noopener",
    style: {
      color: 'inherit'
    }
  }, "MARISKA MAAS (RUBRE ART)"))), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("a", {
    href: "legal.html",
    style: {
      color: 'var(--muted)',
      textDecoration: 'none',
      marginRight: 14
    }
  }, "Privacy & Terms"), /*#__PURE__*/React.createElement("a", {
    href: "https://the-unfolding.net/legal.html#contact",
    style: {
      color: 'var(--muted)',
      textDecoration: 'none',
      marginRight: 14
    }
  }, "Contact"), "THE-UNFOLDING.NET"))));
}
window.Author = Author;
window.SiteFooter = SiteFooter;