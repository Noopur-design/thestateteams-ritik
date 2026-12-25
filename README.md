# slateteams.com in Next.js

A copy of https://slateteams.com/, saved on 25 December 2026 and rebuilt with Next.js, React, TypeScript and Tailwind CSS.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3100. For the faster version, use `npm run build` and then `npm run start`.

## Where things are

| To change | Edit |
|---|---|
| Top menu, footer | `components/layout/header/navigation.tsx`, `components/layout/footer/Footer.tsx` |
| Home, pricing, customers and other single pages | `app/<address>/page.tsx`, with their sections in `components/sections` |
| Product and solution pages | `content/products`, `content/solutions` (one file per page) |
| Articles | `content/articles` (one file per article), authors in `content/authors.json` |
| What's new | `content/updates.json` |
| Customer quotes, customer logos | `content/testimonials.json`, `content/logos.json` |
| Legal pages | `content/legal` |
| Links used on many pages, such as "Start for free" | `content/links.ts` |
| Colours, fonts, spacing | `styles/theme.css` |
| Buttons, cards, carousels, pop-ups | `components/ui` |
| Contact form handling | `app/api/forms/route.ts` (switched off for now) |
| Forwarding of old addresses | `next.config.ts` |

## Good to know

- **Adding a picture:** put it in `public/images` and add its width and height to `content/images.json`.
- **Animations** sit next to the component they belong to, in a file ending in `.behaviour.ts`. They load only when needed and stop for visitors who prefer reduced motion.
- **Animated drawings** are Rive files in `public/rive/scenes`.
- **Videos** stream from Mux, so they need internet.
- Tracking and the chat widget were left out.

The design, text, images and brand names belong to Slate and its customers. Get permission before publishing this.
