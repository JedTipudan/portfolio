# Jed Tipudan: Beyond the Interface

A personal portfolio built around one idea. A pane of glass, the interface, slides through a sculpture that writes *jed* in a single stroke. One side is wireframe, the other is finished chrome. The same gesture runs the whole site: the scroll scene after the hero, project previews, page changes, the identity card, and a contact form that turns the sculpture real as you fill it in.

## Run it

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run build` | Checks types, builds, and writes one real HTML page per project into `dist/` |
| `npm run preview` | Serves the built site on your computer |
| `npm test` | Checks the form rules, project links and that every screenshot exists |

## Change the content

Everything you'd want to edit is in `src/data`.

| File | What's inside |
|---|---|
| `profile.ts` | Name, intro, about text, email, location, education, social links |
| `projects.ts` | Projects, status, features, links and screenshots |
| `skills.ts` | Skill groups, and where each skill was used |
| `journey.ts` | The timeline |

Fields left as `''` show a dashed reminder in development and nothing on the published site.

**Add a screenshot:** save `my-shot.webp` (1440×900) and `my-shot-sm.webp` (720 wide) in `public/shots`, then add it to the project's `shots`. The first one is the cover. For phone screens use 780×1688 and add `phone: true`.

## Contact form

The form never claims a message was sent unless a service confirms it.

1. **With a form service:** copy `.env.example` to `.env` and set `VITE_FORM_ENDPOINT` (a free [Formspree](https://formspree.io) form works). Messages are sent from the page.
2. **With only an email in `profile.ts`:** the button opens the visitor's email app with the message ready.
3. **With neither:** the button copies the message and points to Instagram and Facebook.

## Put it online

Every push to `main` builds the site, runs the tests and deploys it to GitHub Pages at
**https://jedtipudan.github.io/portfolio/**. The steps are in `.github/workflows/deploy.yml`.

First time only: in the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.

- **To use a form service on the live site:** add `VITE_FORM_ENDPOINT` under **Settings > Secrets and variables > Actions > Variables**.
- **If you rename the repository or add your own domain:** change `VITE_BASE` and `VITE_SITE_URL` in `deploy.yml`.

The build is plain static files in `dist/`, so Vercel or Netlify work too: build command `npm run build`, output folder `dist`.

## How it's put together

```
src/
  data/        content you edit
  sections/    the parts of the home page
  pages/       project page, 404
  three/       main 3D stage: sculpture, portrait, emblems, particles, shaders
  lab/         the playground experiments
  lib/         router, shared scene state, the signature curve, form rules
scripts/       prerender step and tests
```

- React, TypeScript, Vite, Three.js with React Three Fiber. Page transitions use the browser's View Transitions API.
- `src/lib/script.ts` holds the signature. The sculpture, logo and drawn fallback all come from that one curve. `public/favicon.svg` is a saved copy.
- `public/models/bust.glb` is the portrait: a relief sculpted in Blender from the depth of `public/portrait.webp`. The two must match, so a new photo needs a new relief.
- `public/models/props.glb` holds one emblem per project, also made in Blender. Each object is named after the project's `slug`, with two materials: `chrome`, and `core` for the parts that glow. A project without an emblem still works.
- All metal, light and engraving is computed in shaders, so there are no texture downloads apart from the photo.

**Performance:** text and links load first, then 3D once the browser is idle. Phones get fewer particles and no post-processing. Built-in graphics chips start without the glow effects, and if frames run slow, quality steps down by itself, and rendering stops when the scene is covered.

**Accessibility:** keyboard navigation, quick jump with Ctrl K, visible focus, a skip link, and a motion switch in the navigation. Visitors whose device asks for less motion start in a quiet version with an offer to play everything; the choice is remembered (`src/lib/motion.ts`). Without WebGL the signature is drawn as an SVG, the portrait is the plain photo, and everything else keeps working.
