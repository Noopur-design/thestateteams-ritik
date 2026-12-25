# slateteams.com in Next.js

A local copy of https://slateteams.com/, saved on 25 December 2026.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3100. For the faster version, use `npm run build` and then `npm run start`.

## Where things are

| To change | Edit |
|---|---|
| A page's content | `content/pages/<address>.html` (the homepage is `index.html`) |
| Top menu, footer | `content/header.html`, `content/footer.html` |
| Page titles and descriptions | `content/site.json` |
| Page layout and routing | `app/`, `components/`, `lib/site.ts` |
| Contact form handling | `app/api/forms/route.ts` (switched off for now) |
| Images | `public/images` |
| The site's original styles, scripts and animations | `public/_astro` |

Tracking and the chat widget were removed. Videos stream from Mux, so they need internet.

The design, text, images and brand names belong to Slate and its customers. Get permission before publishing this.
