# ClipBomber website

The website of ClipBomber, built with Next.js, React, TypeScript and Tailwind CSS.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3100. For the faster version, use `npm run build` and then `npm run start`.

## Before it goes live

Search for `TODO` in `content/` and `app/api/` to find everything that is still missing:

| What | Where |
|---|---|
| Logo, icon and share picture | `public/assets/brand` |
| Email address, phone number, social profiles, address of the site | `content/site.ts` |
| Clips and pictures (all of them are drawn placeholders) | `public/assets`, listed in `content/media.ts` |
| Client logos and quotes | `content/clients.ts` |
| Privacy policy and terms (both are drafts) | `content/legal.ts` |
| Where the contact form should be sent | `FORM_ENDPOINT`, see below |
| Allowing search engines | `isSearchable` in `content/site.ts` |

## Replacing a placeholder

1. Give your picture or clip the same shape as the placeholder. The sizes are in `content/media.ts`.
2. Save it in the same folder in `public/assets` under the same name. That is all.

If you prefer another file name, change it in `content/media.ts`. Clips are silent MP4 files that loop, each with a JPG of its first frame next to it.

| Folder in `public/assets` | Used for |
|---|---|
| `hero` | The four slides at the top of the home page |
| `home` | The other animated sections of the home page |
| `services` | Cover, top clip and sample clip of each service |
| `styles` | The samples of the Clean, Dynamic and Story styles |
| `portfolio` | The wall of clips on the home page |
| `workflow` | Pictures of how the work is done |
| `style-kit` | The pictures in the yellow Brand Kit section |
| `brand` | Logo, icons and share picture |

## Where things are

| To change | Edit |
|---|---|
| Plans, prices and what is included | `content/pricing.ts` (the monthly totals are worked out from the price per clip) |
| Services | `content/services.ts` |
| The four steps and the editing styles | `content/process.ts` |
| Questions and answers | `content/faq.ts`, and per service in `content/services.ts` |
| Top menu, footer | `components/layout/header/navigation.tsx`, `components/layout/footer/Footer.tsx` |
| Home page sections and their order | `app/page.tsx`, with the sections in `components/sections/home` |
| Other pages | `app/<address>/page.tsx` |
| Colors, fonts, spacing | `styles/theme.css` |
| Buttons, cards, carousels, pop-ups | `components/ui` |
| Forwarding of old addresses | `next.config.ts` |

## The contact form

The form checks its fields and passes them on as JSON to the address in `FORM_ENDPOINT`, for example the address of a form service or an automation tool. Put it in a file called `.env.local`, and in the settings of your hosting:

```
FORM_ENDPOINT=https://…
```

Without it, visitors see that the form cannot receive messages yet.

## Good to know

- **Animations** sit next to the component they belong to, in a file ending in `.behaviour.ts`. They load only when needed and stop for visitors who prefer reduced motion.
- **Animated drawings** are Rive files in `public/rive/scenes`. Some of them contain text, which can be changed in the Rive editor.
- **`archive/`** holds pages, texts and pictures of the website this design comes from. Nothing in it is part of the site, so it can be deleted.
