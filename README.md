# Dialed Coffee — Mirror (own code)

A 100% mirror of https://www.dialedcoffee.com/ rebuilt from scratch in vanilla
HTML/CSS/JS, from the study in `~/workspace/your_files/dialed-coffee-design-report/`.

**Training mirror:** the layout, motion and behaviour are recreated line by line
from the reference; no font files, photos, videos or can artwork were copied.
The can is a CSS/SVG stylised can per flavour (red / blue / maroon) — a true
3D model is the one known gap vs the reference's Three.js can.

- Stack: static site, Lenis + GSAP vendored locally (`vendor/`), no CDN dependency
- Fonts: Archivo / Inter Tight / Fraunces, vendored woff2 (`fonts/`) — free substitutes for Hando / Affairs
- Sections: loader ("Dialing in" 0→100%), fixed header, hero "GET DIALED. / STAY DIALED.",
  pinned flavour panel (Original Black / Toasted Vanilla / Smooth Mocha), 3 Products carousel,
  Functional Ingredients, Good F\*cking Coffee, testimonials, FAQ (8), S.A.D.N.E.S.S.,
  Subscribe and save, footer with giant Dialed wordmark
- Live: https://dineshmerugu06.github.io/dialed-coffee-mirror/

Run locally: `python3 -m http.server` in this folder.
