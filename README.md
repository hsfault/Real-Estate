# LUMEN Estates

Front-end mockup of a luxury real estate site. No backend: all content is static.

```
npm install
npm run dev
npm run build
npm run preview
```

## Where things live

- **Brand, contact details, offices:** `src/config/site.js`
- **Residences, cities, team, testimonials:** `src/data/`
- **Colours, type, shapes:** `src/index.css`
- **Images:** `public/images` and `public/portraits`. Replace a file under the same name to swap it.
- **Film:** `public/video/hero-loop.mp4` and `public/video/tour.mp4`. If either is removed, the site falls back to stills.

`three` is pinned to 0.182.0 because later releases log a deprecation warning from inside React Three Fiber.

`vercel.json` sends every route to `index.html`; other hosts need the same rewrite.
