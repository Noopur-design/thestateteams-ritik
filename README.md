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
| Email address, office address and social profiles. Until then the footer and the contact page show the `examples` | `content/site.ts` |
| Client logos and quotes | `content/clients.ts` |
| Privacy policy and terms (both are drafts) | `content/legal.ts` |
| The domain: connect it in the settings of Vercel, then write the exact address that visitors end up on, with or without www | `ADDRESS` in `content/site.ts` |
| Allowing search engines, as the last step. This also fills `/sitemap.xml` | `isSearchable` in `content/site.ts` |

## Replacing a clip

1. Make a silent, vertical MP4 (H.264, 540 × 960) of 4 to 8 seconds, under 600 KB, and a JPG of its first frame.
2. Save both in `public/assets/clips` under a new name.
3. Change the name in `content/media.ts`. Do not reuse an old name: browsers and the hosting may keep showing the old picture for weeks.

## Adding a clip to the portfolio

1. Make a vertical MP4 (H.264, 540 × 960) with sound, under 1.5 MB, and a JPG of its first frame.
2. Save both in `public/assets/portfolio` under the same name.
3. Add a line with its category to `content/portfolio.ts`. The button for that category appears by itself.

`/portfolio?category=podcasts` opens the page with a category already chosen, which is handy in a chat with a client.

| Folder in `public/assets` | Used for |
|---|---|
| `clips` | The silent clips on all pages except the portfolio, always shown whole in a card of the same shape. They are cut from finished work of Loopsoop and RareFrames, except `night-race` and `recording-to-clips`, which were made for this site |
| `portfolio` | The clips on `/portfolio`, with sound. Also cut from finished work of Loopsoop and RareFrames |
| `brand` | Logo, icons and share picture |

## Where things are

| To change | Edit |
|---|---|
| Plans, prices and what is included | `content/pricing.ts` (the monthly totals are worked out from the price per clip) |
| WhatsApp number behind every "Discuss Your Project" button, and the phone number | `contact` in `content/site.ts` |
| Services | `content/services.ts` |
| The four steps and the editing styles | `content/process.ts` |
| Portfolio and its categories | `content/portfolio.ts` |
| Questions and answers | `content/faq.ts`, `content/pricing.ts`, and per service in `content/services.ts` |
| Top menu, footer | `components/layout/header/navigation.tsx`, `components/layout/footer/Footer.tsx` |
| Home page sections and their order | `app/page.tsx`, with the sections in `components/sections/home` |
| Other pages | `app/<address>/page.tsx` |
| Logo | `components/icons/LogoMark.tsx`, with the same drawing in `public/assets/brand/mark.svg` and `icon.svg` |
| Colors, fonts, spacing | `styles/theme.css` |
| The word with a color behind it in a title | Put it between *stars* in the text |
| Buttons and other building blocks | `components/ui` |
| Titles and descriptions in search results | `pageMetadata` at the top of each `app/<address>/page.tsx`, and `searchTitle` in `content/services.ts` |
| Facts for search engines | `lib/structured-data.ts`, `app/sitemap.ts`, `app/robots.ts` |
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
