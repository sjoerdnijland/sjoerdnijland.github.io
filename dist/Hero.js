// Hero — immersive opener with cover + cinematic backdrop
const {
  useEffect,
  useState,
  useRef
} = React;
function Hero({
  onBuy
}) {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const h = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', h, {
      passive: true
    });
    return () => window.removeEventListener('scroll', h);
  }, []);
  const parallax = Math.min(scrollY * 0.35, 300);
  const fade = Math.max(0, 1 - scrollY / 700);
  return /*#__PURE__*/React.createElement("section", {
    className: "hero"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-cinema",
    style: {
      opacity: fade
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/still-mairee.webp",
    alt: "",
    className: "cinema-img",
    width: "1638",
    height: "1638",
    loading: "lazy",
    decoding: "async",
    fetchpriority: "low"
  }), /*#__PURE__*/React.createElement("div", {
    className: "cinema-veil"
  })), /*#__PURE__*/React.createElement("div", {
    className: "hero-bg",
    style: {
      opacity: fade
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "nebula nebula-1"
  }), /*#__PURE__*/React.createElement("div", {
    className: "nebula nebula-2"
  })), /*#__PURE__*/React.createElement("svg", {
    className: "splatter splatter-top",
    viewBox: "0 0 800 400",
    preserveAspectRatio: "none",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("filter", {
    id: "rough"
  }, /*#__PURE__*/React.createElement("feTurbulence", {
    baseFrequency: "0.8",
    numOctaves: "2",
    seed: "3"
  }), /*#__PURE__*/React.createElement("feDisplacementMap", {
    in: "SourceGraphic",
    scale: "6"
  }))), /*#__PURE__*/React.createElement("g", {
    filter: "url(#rough)",
    fill: "#e94a7c",
    opacity: "0.55"
  }, Array.from({
    length: 48
  }).map((_, i) => {
    const x = i * 137 % 800,
      y = i * 89 % 180,
      r = 1 + i * 7 % 7;
    return /*#__PURE__*/React.createElement("circle", {
      key: i,
      cx: x,
      cy: y,
      r: r
    });
  }), Array.from({
    length: 14
  }).map((_, i) => {
    const x = 40 + i * 53 % 760,
      y1 = i * 29 % 60,
      y2 = y1 + 80 + i * 19 % 180;
    return /*#__PURE__*/React.createElement("line", {
      key: `l${i}`,
      x1: x,
      y1: y1,
      x2: x + (i % 2 ? -3 : 3),
      y2: y2,
      stroke: "#e94a7c",
      strokeWidth: 0.7 + i % 3 * 0.35
    });
  }))), /*#__PURE__*/React.createElement("div", {
    className: "hero-inner container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-left",
    style: {
      transform: `translateY(${-parallax * 0.15}px)`
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-meta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label"
  }, "Book I \xB7 Mairee"), /*#__PURE__*/React.createElement("span", {
    className: "mono-label muted"
  }, "A novel by S. Nyland")), /*#__PURE__*/React.createElement("h1", {
    className: "hero-title"
  }, /*#__PURE__*/React.createElement("span", {
    className: "hero-title-the"
  }, "The"), /*#__PURE__*/React.createElement("span", {
    className: "hero-title-main glow-rose"
  }, "Unfolding")), /*#__PURE__*/React.createElement("p", {
    className: "hero-tagline"
  }, /*#__PURE__*/React.createElement("span", {
    className: "hero-tagline-line1"
  }, "Three thousand souls arrive expecting a paradise."), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("em", null, "Something has been expecting them.")), /*#__PURE__*/React.createElement("div", {
    className: "hero-ctas"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary",
    onClick: onBuy
  }, "OUT NOW \u2192 ", /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: '1.1em'
    }
  }, "\u2192")), /*#__PURE__*/React.createElement("a", {
    href: "enter.html",
    className: "btn btn-ghost"
  }, "Join the Fold")), /*#__PURE__*/React.createElement("div", {
    className: "hero-listen"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label muted"
  }, "A psychedelic space opera"), /*#__PURE__*/React.createElement("span", {
    className: "divider-dot"
  }), /*#__PURE__*/React.createElement("span", {
    className: "mono-label muted"
  }, "Available today"))), /*#__PURE__*/React.createElement("div", {
    className: "hero-right",
    style: {
      transform: `translateY(${parallax * 0.1}px) rotate(${-2 + scrollY * 0.005}deg)`
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "cover-wrap"
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/cover.webp",
    alt: "The Unfolding \u2014 Part I: Mairee, by S. Nyland",
    className: "cover-img",
    width: "1500",
    height: "2400",
    fetchpriority: "high",
    decoding: "async"
  }), /*#__PURE__*/React.createElement("div", {
    className: "cover-shadow"
  })), /*#__PURE__*/React.createElement("div", {
    className: "cover-caption"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label muted"
  }, "First Edition")))), /*#__PURE__*/React.createElement("div", {
    className: "scroll-cue",
    style: {
      opacity: fade
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "mono-label muted"
  }, "Scroll \xB7 Unfold"), /*#__PURE__*/React.createElement("div", {
    className: "scroll-line"
  })), /*#__PURE__*/React.createElement("div", {
    className: "uplink-strip",
    style: {
      opacity: fade
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "up-tag"
  }, "\u25C9 UPLINK \xB7 TRANSMISSION"), /*#__PURE__*/React.createElement("span", {
    className: "up-body"
  }, "There is a song in the stone. And if you listen, you can hear the math starting to fail. To unfold. You weren't there. But you're next. \u2014 UNKNOWN")), /*#__PURE__*/React.createElement("style", null, `
        .hero { min-height: 100vh; display: flex; align-items: center; overflow: hidden; position: relative; padding: 140px 0 100px; }
        .hero-cinema { position: absolute; inset: 0; z-index: 0; pointer-events: none; transition: opacity 0.3s; }
        .cinema-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 30%; filter: saturate(0.55) contrast(1.05); opacity: 0.45; }
        .cinema-veil {
          position: absolute; inset: 0;
          background:
            radial-gradient(ellipse at 30% 40%, transparent 0%, rgba(6,22,25,0.6) 45%, rgba(6,22,25,1) 80%),
            linear-gradient(180deg, rgba(6,22,25,0.5) 0%, transparent 30%, rgba(6,22,25,0.85) 100%);
        }
        .hero-bg { position: absolute; inset: 0; z-index: 1; pointer-events: none; transition: opacity 0.3s; }
        .nebula { position: absolute; border-radius: 50%; filter: blur(100px); opacity: 0.35; }
        .nebula-1 { top: -20%; right: -10%; width: 60vw; height: 60vw; background: radial-gradient(circle, rgba(233,74,124,0.45), transparent 60%); }
        .nebula-2 { bottom: -20%; left: -20%; width: 70vw; height: 70vw; background: radial-gradient(circle, rgba(45,91,102,0.5), transparent 60%); }
        .splatter-top { top: 0; left: 0; width: 100%; height: 380px; z-index: 2; }

        .hero-inner { position: relative; z-index: 3; display: grid; grid-template-columns: 1.1fr 1fr; gap: 60px; align-items: center; width: 100%; }
        .hero-meta { display: flex; gap: 24px; align-items: center; margin-bottom: 32px; flex-wrap: wrap; }
        .hero-title { display: flex; flex-direction: column; margin-bottom: 36px; font-family: var(--serif); }
        .hero-title-the { font-size: clamp(1.6rem, 3vw, 2.5rem); letter-spacing: 0.4em; text-transform: uppercase; color: var(--rose); opacity: 0.9; font-weight: 300; margin-bottom: 8px; }
        .hero-title-main { font-size: clamp(4rem, 11vw, 9.5rem); line-height: 0.9; font-weight: 400; letter-spacing: -0.02em; color: var(--ivory); }
        .hero-tagline { font-family: var(--serif); font-size: clamp(1rem, 2.4vw, 1.65rem); line-height: 1.4; color: var(--ivory-2); max-width: 600px; margin: 0 0 48px; font-weight: 300; }
        .hero-tagline-line1 { white-space: nowrap; }
        @media (max-width: 380px) {
          .hero-tagline-line1 { white-space: normal; }
        }
        .hero-tagline em { color: var(--rose-soft); font-style: italic; }
        .hero-ctas { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 48px; }
        .hero-listen { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .divider-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--muted); }

        .hero-right { position: relative; display: flex; flex-direction: column; align-items: center; gap: 16px; transition: transform 0.1s ease-out; }
        .cover-wrap { position: relative; max-width: 420px; width: 100%; }
        .cover-img { width: 100%; height: auto; display: block; box-shadow: 0 40px 80px rgba(0,0,0,0.7), 0 0 60px rgba(233,74,124,0.25), inset 0 0 0 1px rgba(255,255,255,0.08); border-radius: 2px; }
        .cover-shadow { position: absolute; inset: -20px; background: radial-gradient(ellipse at center, rgba(233,74,124,0.25), transparent 70%); filter: blur(40px); z-index: -1; }
        .cover-caption { text-align: center; }

        .scroll-cue { position: absolute; bottom: 80px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 12px; z-index: 5; transition: opacity 0.3s; }
        .scroll-line { width: 1px; height: 48px; background: linear-gradient(to bottom, var(--rose), transparent); animation: pulseDown 2s ease-in-out infinite; }
        @keyframes pulseDown { 0%, 100% { opacity: 0.3; transform: scaleY(0.6); transform-origin: top; } 50% { opacity: 1; transform: scaleY(1); } }

        .uplink-strip {
          position: absolute; bottom: 0; left: 0; right: 0; z-index: 4;
          display: flex; align-items: center; gap: 20px;
          padding: 14px 32px;
          border-top: 1px solid var(--line);
          background: rgba(6,22,25,0.85);
          backdrop-filter: blur(6px);
          font-family: var(--mono); font-size: 0.74rem;
          letter-spacing: 0.08em;
          overflow: hidden;
          transition: opacity 0.3s;
        }
        .up-tag { color: var(--rose); flex-shrink: 0; letter-spacing: 0.18em; }
        .up-body { color: var(--ivory-2); font-style: italic; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        @media (max-width: 960px) {
          .hero-inner { grid-template-columns: 1fr; gap: 40px; text-align: left; }
          .hero-right { order: -1; max-width: 280px; margin: 0 auto; }
          .scroll-cue { display: none; }
        }
      `));
}
window.Hero = Hero;