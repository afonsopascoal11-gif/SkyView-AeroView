# SkyView AeroView — Website

Static, multi-page marketing website for **SkyView AeroView**, a Maputo-based drone cinematography and aerial photography company.

Pure HTML, CSS and vanilla JavaScript. No frameworks, no build step, no external CDNs or third-party requests.

## Pages

| Page | File | What is on it |
| --- | --- | --- |
| Home | `index.html` | Full-screen hero, capabilities marquee, About teaser with SkyView / AeroView service levels, Services index, Portfolio preview, Packages teaser with the featured 8 Hours package, CTA band |
| About | `about.html` | Interior hero, story and values, Why SkyView AeroView (6 reasons), CTA band |
| Services | `services.html` | Interior hero, six service cards (`#service-cinematography`, `#service-photography`, `#service-weddings`, `#service-editing`, `#service-vr`, `#service-operator`), SkyView / AeroView service-level comparison, CTA band |
| Packages | `packages.html` | Interior hero, SkyView / AeroView tiers, six hourly packages priced in MT, deposit note, three-step booking process, CTA band |
| Portfolio | `portfolio.html` | Interior hero, All / Places / Events filters with live count, eight-image gallery, lightbox viewer (keyboard + click), CTA band |
| Contact | `contact.html` | Interior hero, direct contact cards, social links, booking process recap, booking request form that prepares a WhatsApp or email message |

Shared files: `css/styles.css`, `js/main.js`, `favicon.svg`, `assets/fonts/` (self-hosted Inter + Playfair Display), `assets/images/` (SkyView AeroView media).

## How the site is wired

- Every page repeats the same header, primary navigation, mobile menu and footer so each page is a complete standalone document. All internal links use relative paths, so the site works from a domain root or a GitHub Pages project sub-path (e.g. `https://username.github.io/repository-name/`).
- The active navigation item is written directly into each page (`class="is-active"` plus `aria-current="page"`); there is no scrollspy.
- **Booking pre-selection:** links can prefill the booking form on `contact.html`:
  - Packages on `packages.html` and the Home teaser link to `contact.html?duration=8%20Hours#booking` (1 Hour, 2 Hours, 4 Hours, 8 Hours, 12 Hours, Full Day).
  - Service cards and footer service links use `services.html#service-…`; each service card's **Enquire** link goes to `contact.html?service=<Service>#booking`.
  - `js/main.js` reads `duration` and `service` from `URLSearchParams` and selects the matching option when the page loads.
- **Portfolio:** `js/main.js` handles category filtering (`All 08 / Places 04 / Events 04`), updates the `#filter-summary` live region, and drives the accessible lightbox (open, next/previous, Escape to close, arrow keys, Tab trapping, focus restore). The lightbox markup exists only on `portfolio.html`.
- **Booking form behaviour:** the form never sends anything by itself and shows no automatic confirmation. On submit, `js/main.js` validates the required fields (name, valid email, service, duration, location), marks invalid fields, and then:
  - **Send via WhatsApp** opens `https://wa.me/258878956680?text=…` in a new tab with the request pre-written.
  - **Send via Email** opens a `mailto:skyviewaeroview@gmail.com` message with a subject and body pre-written.
  - The status message explains that the request is prepared for sending, that nothing was sent automatically, and that a booking is confirmed only once SkyView AeroView accepts it and the 50% deposit is received.
  - Without JavaScript, the form cannot prepare a message and a `<noscript>` note points visitors to WhatsApp or email instead.
- **Reduced motion:** animations and transitions are reduced or disabled under `prefers-reduced-motion: reduce`.

## Contact details used on the site

- WhatsApp: **+258 87 895 6680** — <https://wa.me/258878956680>
- Email: **skyviewaeroview@gmail.com**
- Instagram: [@skyviewaeroview](https://www.instagram.com/skyviewaeroview/)
- TikTok: [@skyview.aeroview](https://www.tiktok.com/@skyview.aeroview)
- Facebook: [SkyView-AeroView](https://www.facebook.com/people/SkyView-AeroView/61592560033413/)
- Location: Maputo, Mozambique

## Packages & pricing (Mozambican Meticais — MT)

| Duration | Price |
| --- | --- |
| 1 Hour | 1,489 MT |
| 2 Hours | 2,798 MT |
| 4 Hours | 3,998 MT |
| 8 Hours **(Most Popular)** | 4,998 MT |
| 12 Hours | 6,998 MT |
| Full Day | 9,998 MT |

A 50% deposit is required to confirm a booking. Sending the form or a message is a request only; a booking is confirmed once SkyView AeroView accepts it and the deposit is received.

## Media credits

- All photography and video frames on this site were captured by **SkyView AeroView** (hero, about visuals, service cards and portfolio gallery).
- **Exception:** the VR / Immersive Visual Experiences service card (`assets/images/service-vr.jpg`) uses a public-domain photograph of a man wearing a Meta Quest 3 from Wikimedia Commons (`File:Man_wearing_Oculus_Meta_Quest_3.jpg`). It is illustrative and is credited in the Services page note and in the footer fine print.

## Before publishing — replace the placeholder domain

The following files contain the clearly marked placeholder domain `https://your-domain.example/`:

1. `sitemap.xml` — replace every `https://your-domain.example/` with your live URL.
2. `robots.txt` — replace the `Sitemap:` URL with your live URL.

For GitHub Pages, use the final address shown in the repository's **Settings → Pages** screen, for example `https://username.github.io/repository-name/` (or your custom domain).

Also review the Open Graph image path in each page's `<head>`: `og:image` is currently a relative path (`assets/images/hero-night-event.jpg`). When the live domain is known, change it to an absolute URL (e.g. `https://your-domain.example/assets/images/hero-night-event.jpg`) for best social sharing previews.

## Deploying to GitHub Pages

1. Create a repository and upload the contents of this folder so `index.html` is at the repository root.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select your main branch and the `/ (root)` folder, then save.
4. Wait for the Pages URL to appear, then replace the placeholder domain in `sitemap.xml` and `robots.txt` as described above.
5. Optional: add a `.nojekyll` file at the root if you ever add folders starting with an underscore.

No build command is required — the HTML, CSS, JS and assets are deployed as-is.

## Local preview

Open `index.html` directly in a browser, or serve the folder with any static file server. All links are relative, so both approaches work.

## Project structure

```
.
├── index.html
├── about.html
├── services.html
├── packages.html
├── portfolio.html
├── contact.html
├── favicon.svg
├── robots.txt
├── sitemap.xml
├── README.md
├── css/
│   └── styles.css
├── js/
│   └── main.js
└── assets/
    ├── fonts/
    │   ├── inter-latin.woff2
    │   ├── inter-latin-italic.woff2
    │   ├── playfair-display-latin.woff2
    │   └── playfair-display-latin-italic.woff2
    └── images/
        ├── hero-night-event.jpg
        ├── about-fpv-sunset.jpg
        ├── about-palhota-aerial.jpg
        ├── service-cinematography.jpg
        ├── service-photography.jpg
        ├── service-weddings.jpg
        ├── service-editing.jpg
        ├── service-vr.jpg
        ├── service-operator.jpg
        ├── portfolio-statue.jpg
        ├── portfolio-coast.jpg
        ├── portfolio-garden.jpg
        ├── portfolio-fireworks.jpg
        ├── portfolio-banquet.jpg
        ├── portfolio-palhota.jpg
        ├── portfolio-warehouse.jpg
        └── portfolio-siyabonga.jpg
```

## Content notes

- Prices, services, contact channels and copy are taken from the supplied brief. No extra services, certifications, awards, testimonials, client names or years of experience have been invented.
- The booking form is a request-preparation tool only. No data is stored or transmitted by this website.
