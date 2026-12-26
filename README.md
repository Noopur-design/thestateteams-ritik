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
| Email address, social profiles, address of the site | `content/site.ts` |
| Clips and pictures (all of them are drawn placeholders) | `public/assets`, listed in `content/media.ts` |
| Client logos and quotes | `content/clients.ts` |
| Privacy policy and terms (both are drafts) | `content/legal.ts` |
| Allowing search engines | `isSearchable` in `content/site.ts` |

## Replacing a placeholder

1. Give your picture or clip the same shape as the placeholder. The sizes are in `content/media.ts`.
2. Save it in the same folder in `public/assets` under the same name. That is all.

If you prefer another file name, change it in `content/media.ts`. Clips are silent MP4 files that loop, each with a JPG of its first frame next to it.

| Folder in `public/assets` | Used for |
|---|---|
| `services` | The vertical clip of each service (`podcast-clipping.mp4` and so on): the moving row and the tiles on the home page, the service pages, the menu and the footer |
| `styles` | The samples of the Clean, Dynamic and Story styles |
| `portfolio` | The small pictures on the plan cards, next to the clips on service pages, and in the pictures of the four steps |
| `home` | `phone.webp` and `reframe.webp`, in the pictures of the four steps |
| `brand` | Logo, icons and share picture |

The other files in these folders, and the folders `hero`, `workflow` and `style-kit`, belong to sections that are no longer shown.

## Where things are

| To change | Edit |
|---|---|
| Plans, prices and what is included | `content/pricing.ts` (the monthly totals are worked out from the price per clip) |
| WhatsApp number behind every "Discuss Your Project" button, and the phone number | `contact` in `content/site.ts` |
| Services | `content/services.ts` |
| The four steps and the editing styles | `content/process.ts`, with the pictures of the steps in `components/sections/process/scenes.tsx` |
| Questions and answers | `content/faq.ts`, and per service in `content/services.ts` |
| Top menu, footer | `components/layout/header/navigation.tsx`, `components/layout/footer/Footer.tsx` |
| Home page sections and their order | `app/page.tsx`, with the sections in `components/sections/home` |
| Other pages | `app/<address>/page.tsx` |
| Colors, fonts, spacing | `styles/theme.css` |
| The word with a color behind it in a title | Put it between *stars* in the text |
| Buttons and other building blocks | `components/ui` |
| Forwarding of old addresses | `next.config.ts` |

## The contact form

The form checks its fields and opens a WhatsApp chat with the answers already typed. The visitor presses send there, so nothing is stored on the site.

If you take the WhatsApp number out of `content/site.ts`, the form asks for an email address as well and passes the answers on as JSON to the address in `FORM_ENDPOINT`, for example the address of a form service or an automation tool. Put it in a file called `.env.local`, and in the settings of your hosting:

```
FORM_ENDPOINT=https://…
```

Without a number and without that address, visitors see that the form cannot receive messages yet.

## Good to know

- **Animations** sit next to the component they belong to, in a file ending in `.behaviour.ts`. They load only when needed and stop for visitors who prefer reduced motion.
- **`archive/`** holds pages, texts and pictures of the website this design comes from, and in `clipbomber-old-sections` the sections of earlier versions of this site. Nothing in it is part of the site, so it can be deleted.
