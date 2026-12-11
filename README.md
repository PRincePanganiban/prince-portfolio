# Prince T. Panganiban — Personal Portfolio

A minimal, static personal portfolio built with plain semantic HTML5, CSS3, and vanilla ES6+ JavaScript for IT 110 (Web Systems and Technologies) and job / OJT applications. No frameworks, external libraries, or build steps are required.

## Structure

- `index.html` — Semantic single-page portfolio markup
- `css/style.css` — Design tokens, light/dark themes, and responsive layout
- `js/main.js` — Mobile navigation, scroll spy, theme toggle, certificate `<dialog>` modal, contact form validation, and footer year
- `assets/profile_3fc1763d.jpg` — Hero portrait photo
- `assets/certificates/` — SoloLearn certificate images (`html.jpg`, `css.jpg`, `javascript.jpg`)
- `assets/projects/` — Project preview screenshots (`minetrack.jpg`, `security-camera.jpg`)
- `favicon.svg` — Site icon

## Open Locally

1. Clone or download the repository.
2. Open `index.html` directly in a web browser (or serve the root folder with VS Code Live Server).

## Deploy to Vercel / Static Host

1. Push the repository to GitHub and import it in Vercel (or Netlify / GitHub Pages).
2. Leave Build Command and Output Directory empty so Vercel serves the static root files (`index.html`, `css/`, `js/`, `assets/`, and `favicon.svg`) directly.