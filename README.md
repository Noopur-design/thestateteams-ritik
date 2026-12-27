# ClipBomber website

The website of ClipBomber, built with Next.js, React, TypeScript and Tailwind CSS.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3100. For the faster version, use `npm run build` and then `npm run start`.

## The admin panel

Open `/admin` and click "Open the demo account". Everything on the site can be changed there: every video, all texts, prices, questions and reviews, and there are enquiries, clients, quotations, invoices, a kill switch and a backup.

There is no database yet. The demo keeps its changes in the browser it is used in, so nobody else sees them, and the public site always shows what is written in `content/`. `docs/admin-panel.md` describes how to connect a database.

## Before it goes live

Search for `TODO` in `content/` and `app/api/` to find everything that is still missing:

| What | Where |
|---|---|
| Email address, office address and social profiles. Until then the footer and the contact page show the `examples` | `content/site.ts` |
| Quotes from clients | `content/clients.ts` |
| Privacy policy and terms (both are drafts) | `content/legal.ts` |
| The domain: connect it in the settings of Vercel, then write the exact address that visitors end up on, with or without www | `ADDRESS` in `content/site.ts` |
| Allowing search engines, as the last step. This also fills `/sitemap.xml` | `isSearchable` in `content/site.ts` |

## Adding a clip by hand

Until a database is connected, a clip that every visitor should see goes into the code:

1. Make a vertical MP4 (H.264, 540 × 960) and a JPG of its first frame. Without sound and under 600 KB for the pages, with sound and under 1.5 MB for the portfolio.
2. Save both in `public/assets/clips` or `public/assets/portfolio` under a new name. Do not reuse an old name: browsers and the hosting may keep showing the old picture for weeks.
3. Add it to `content/media.ts`. Then name it in `content/portfolio.ts`, or at its place in `lib/cms/places.ts`.

`/portfolio?category=podcasts` opens the portfolio with a category already chosen, which is handy in a chat with a client.

| Folder in `public/assets` | Used for |
|---|---|
| `clips` | The silent clips on all pages except the portfolio, always shown whole in a card of the same shape. They are cut from finished work of Loopsoop and RareFrames, except `night-race` and `recording-to-clips`, which were made for this site |
| `portfolio` | The clips on `/portfolio`, with sound. Also cut from finished work of Loopsoop and RareFrames |
| `brand` | Logo, icons and share picture |

## Where things are

| To change | Edit |
|---|---|
| Plans, the trial, prices and what is included | `content/pricing.ts` (monthly totals follow from the price per clip) |
| WhatsApp number behind every "Discuss Your Project" button, and the phone number | `contact` in `content/site.ts` |
| Services | `content/services.ts` |
| Titles, paragraphs and buttons | `lib/cms/texts.ts` |
| Which video stands where | `lib/cms/places.ts` |
| The four steps and the editing styles | `content/process.ts` |
| Portfolio and its categories | `content/portfolio.ts` |
| Questions and answers | `content/faq.ts`, and per service in `content/services.ts`. Answers about prices are worked out in `lib/cms/pricing.ts` |
| Top menu, footer | `components/layout/header/navigation.tsx`, `components/layout/footer/Footer.tsx` |
| Pages | `components/pages`, with the addresses in `app/(site)` |
| Sections of the home page and their order | `lib/cms/sections.ts` |
| Logo | `components/icons/LogoMark.tsx`, with the same drawing in `public/assets/brand/mark.svg` and `icon.svg` |
| Colors, fonts, spacing | `styles/theme.css` |
| The word with a color behind it in a title | Put it between *stars* in the text |
| Buttons and other building blocks | `components/ui` |
| Titles and descriptions in search results | `content/seo.ts`, and `searchTitle` in `content/services.ts` |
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
