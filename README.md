# masanbat_resume

Personal portfolio of Masanbat Mulu, served by GitHub Pages at https://masanbat12.github.io/masanbat_resume/.

A static site with no build step: `index.html`, `styles.css`, `app.js`. English and Hebrew (RTL), light and dark themes, project filters, and a stack list where every skill links to the code that uses it.

## Files

| Path | What it is |
|---|---|
| `index.html` | All page content (English copy lives here) |
| `app.js` | Theme and language toggles, Hebrew strings, project filter, CV button check, anonymous visit beacons |
| `styles.css` | Theme tokens and mobile-first layout using CSS logical properties |
| `assets/cv.pdf` | The CV. The Download CV buttons stay hidden until this file exists |
| `assets/fonts/` | Heebo, self-hosted (SIL OFL) |
| `.github/workflows/pages.yml` | Deploys to Pages on every push to `main` |
| `worker/` | Cloudflare Worker that sends Telegram visit alerts. Not part of the site; see `worker/README.md` |

## Run locally

```
python -m http.server 8080
```

Then open http://localhost:8080. Add `?lang=he` or `?lang=en` to force a language.

## Tracked links

Share these so the alerts say where a visitor came from:

- https://masanbat12.github.io/masanbat_resume/?ref=linkedin
- https://masanbat12.github.io/masanbat_resume/?ref=email
- https://masanbat12.github.io/masanbat_resume/?ref=cv
