# Shyam Yadav - Portfolio

Plain HTML/CSS/JS. No build step.

## Run locally

```bash
python -m http.server 5500
```

Then open http://localhost:5500

## Files

| File | What's in it |
| --- | --- |
| `index.html` | All the content: hero, projects, about, stack, experience, contact |
| `styles.css` | Colors (top of file, `:root`), layout, animations |
| `script.js`  | Light/dark toggle, dock, the hero's falling beams, screenshot viewer, résumé pop-up, title reveals |
| `Shyam-Yadav-Resume.pdf` | Public résumé, phone number removed. Linked from the hero and Experience section |
| `assets/projects/` | Project screenshots (WebP, ~1100px wide), shown as plain rounded images that open full size on the page |
| `assets/icons/`    | Tech logos for the "My stack" section (devicon / simple-icons SVGs) |
| `assets/og-image.jpg` | Link-preview card (1200x630) shown when the site is shared on LinkedIn, WhatsApp, X... |
| `assets/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Browser tab and home-screen icons ("SY" in the accent green) |

## Editing

Your photo lives at `assets/me.webp` (800x1000, 4:5). Replace that file to change it.

To change a project screenshot, drop a new image in `assets/projects/` and update the `<img>` inside that
project's `.shot` figure. Tall full-page shots are cropped from the top to fit.
To add a tool to the stack, copy an `<li>` in one of the Stack columns (inside `#about`) and put its SVG in `assets/icons/`.

Colors live at the top of `styles.css`: `:root` for light, `:root[data-theme="dark"]` for dark.
Change `--accent` there to recolor the Résumé button, email link and highlights. The font is Montserrat.

## Deploy (free)

- **GitHub Pages:** push this folder to a repo → Settings → Pages → deploy from `main`.
- **Netlify / Vercel:** drag and drop the folder, or import the repo.

Note: the public résumé has no phone number. Keep your full original as `resume.pdf` or `resume-private.pdf`
(both are git-ignored) and never commit it. When you update your résumé, replace `Shyam-Yadav-Resume.pdf`
with a phone-free copy.
