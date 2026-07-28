# Prince Rauniyar - Premium Portfolio Upgrade

Open **`index.html`** to run the website. There is no build step and the existing design, sections, colors, images, buttons, and layout are preserved.

## Added interaction system

- Smooth desktop cursor spotlight driven by one `requestAnimationFrame` loop
- Motion-sensitive light intensity and hover expansion on buttons, cards, and images
- Cinematic intro loader lasting about three seconds
- Loader appears once per browser session using `sessionStorage`
- Infinite GPU-accelerated typography marquee
- One-time Intersection Observer reveal animations with card staggering
- Animated skill-card accent bars
- Existing reduced-motion and touch-device fallbacks retained

## Certificates

The two uploaded Cisco certificates are included as optimized thumbnails and high-resolution previews:

- CCNA: Introduction to Networks
- CCNA: Switching, Routing, and Wireless Essentials

Click either thumbnail or **View Certificate** to open the responsive lightbox. It supports the close button, outside click, Escape key, keyboard focus, mobile layouts, and deferred loading of the full-resolution preview.

The original PDF files are also stored in the `certificates/` folder.

## Main files

```text
index.html                         main entry point
css/style.css                      existing design and core animation system
css/certificates.css               certificate cards and responsive lightbox
js/script.js                       intro, cursor, marquee, reveal, and page interactions
js/certificates.js                 accessible certificate modal behavior
images/*-thumb.webp                lightweight lazy-loaded thumbnails
images/cert-*.jpg                  high-resolution modal previews
certificates/*.pdf                 original uploaded certificates
```

## Deployment

Upload the contents of this folder to any static host such as GitHub Pages, Netlify, Vercel, or standard cPanel hosting. Keep `index.html` at the site root and preserve the folder structure.

## Validation completed

- HTML parsed successfully
- JavaScript syntax checks passed for both scripts
- All local image, stylesheet, script, and certificate file paths were verified
- Certificate previews were rendered directly from the uploaded PDFs

## Corrected interaction build

- The cursor spotlight now activates from real mouse/pen movement, including on hybrid touchscreen laptops.
- The spotlight is intentionally stronger and expands over links, buttons, cards, images, and certificate previews.
- The cinematic opening uses a new session key, so this corrected build will show the intro once when first opened in a browser session.
- To force-test the intro again during development, open `index.html?intro=1` through a local web server.
