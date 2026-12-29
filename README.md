# ClipBomber website

The website of ClipBomber, built with Next.js, React, TypeScript and Tailwind CSS.

## Run it

You need Node.js 22.18 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3100. Without a database, `/admin` is a demo that keeps its changes in the browser.

Use Chrome or Firefox for the panel with accounts on your own computer. Safari may forget the login there, because it wants HTTPS.

### With a database

You need PostgreSQL 16 or newer. The quickest way is Docker, which brings the database along and needs nothing else:

```
docker compose up --build
```

Open http://localhost:3000/admin. The setup code is `local-setup-code`.

To work on the code, start only a database, with one more for the tests:

```
docker run --name clipbomber-db -d -p 127.0.0.1:5432:5432 -e POSTGRES_DB=clipbomber \
  -e POSTGRES_USER=clipbomber_owner -e POSTGRES_PASSWORD=local-owner postgres:16
docker exec clipbomber-db createdb -U clipbomber_owner clipbomber_test
export TEST_DATABASE_URL=postgres://clipbomber_owner:local-owner@localhost:5432/clipbomber_test
export E2E_DATABASE_URL=$TEST_DATABASE_URL
```

Copy `.env.example` to `.env.local` and fill in `APP_SECRET` and `SETUP_CODE`. Then:

```
APP_ROLE_PASSWORD=local-app npm run db:prepare   # the role that the app uses, and the tables
npm run db:seed                                  # examples, and an account for each role
npm run dev
```

| Command                                   | Does                                                                                                                                                  |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                           | Lint, format, types and tests. All of it has to pass                                                                                                  |
| `npm test`                                | Unit and integration tests. They empty the database in `TEST_DATABASE_URL`, whose name has to contain "test"                                          |
| `npm run test:e2e`                        | A browser clicks through the site, the demo and the live panel. Empties the one in `E2E_DATABASE_URL`. Once before: `npx playwright install chromium` |
| `npm run format`                          | Formats everything                                                                                                                                    |
| `npm run migrate`, `npm run migrate:down` | Runs what is missing, takes back the last one                                                                                                         |
| `npm run db:reset`                        | Empties the database on this computer. Refuses every other one                                                                                        |
| `npm run db:backup`, `npm run db:restore` | An encrypted backup, see `docs/runbooks.md`                                                                                                           |
| `npm run openapi`                         | Writes `docs/openapi.json` after a route was changed                                                                                                  |

## Deploy

There are two ways, and both take every push to `main` by themselves:

- **A server of your own,** for example a VPS of Hostinger: one command installs everything, see `docs/hostinger-vps.md`. The parts are in `deploy/`.
- **Vercel** builds with `npm run vercel-build`, which runs the migrations first. The database and the storage come from there as well, see `docs/connect-database.md`.

`.github/workflows/ci.yml` checks every push and every pull request. When something changes that a server needs, `.github/workflows/server.yml` also installs the website like on a server of your own and clicks through it.

| Document                   | For                                                                       |
| -------------------------- | ------------------------------------------------------------------------- |
| `docs/hostinger-vps.md`    | The owner: the website on a server of your own, step by step              |
| `docs/connect-database.md` | The owner: from the demo to a panel with accounts on Vercel, step by step |
| `docs/admin-panel.md`      | What is in the panel, and where its code is                               |
| `docs/backend.md`          | How the server works, and why                                             |
| `docs/runbooks.md`         | Deploy, roll back, attack, data breach, backup, secrets, lost login       |
| `SECURITY.md`              | Reporting a problem                                                       |

## Before it goes live

Search for `TODO` in `content/` to find everything that is still missing:

| What                                                                                                                                                                                  | Where                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| The city and PIN code of the address, the days of the opening hours, and the social profiles                                                                                          | `content/site.ts`                   |
| Quotes from clients                                                                                                                                                                   | `content/clients.ts`                |
| A lawyer reads the privacy policy, the terms and the refund policy. They are complete, but nobody with a law degree wrote them                                                        | `content/legal.ts`                  |
| The domain, only on Vercel: connect it in the settings there, then write the exact address that visitors end up on, with or without www. On a server of your own: `clipbomber domain` | `ADDRESS` in `content/site.ts`      |
| Allowing search engines, as the last step. This also fills `/sitemap.xml`                                                                                                             | `isSearchable` in `content/site.ts` |

## Adding a clip by hand

Until a database is connected, a clip that every visitor should see goes into the code:

1. Make a vertical MP4 (H.264, 540 × 960) and a JPG of its first frame. Without sound and under 600 KB for the pages, with sound and under 1.5 MB for the portfolio.
2. Save both in `public/assets/clips` or `public/assets/portfolio` under a new name. Do not reuse an old name: browsers and the hosting may keep showing the old picture for weeks.
3. Add it to `content/media.ts`. Then name it in `content/portfolio.ts`, or at its place in `lib/cms/places.ts`.

`/portfolio?category=podcasts` opens the portfolio with a category already chosen, which is handy in a chat with a client.

| Folder in `public/assets` | Used for                                                                                                                                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clips`                   | The silent clips on all pages except the portfolio, always shown whole in a card of the same shape. They are cut from finished work of Loopsoop and RareFrames, except `night-race` and `recording-to-clips`, which were made for this site |
| `portfolio`               | The clips on `/portfolio`, with sound. Also cut from finished work of Loopsoop and RareFrames                                                                                                                                               |
| `brand`                   | Logo, icons and share picture                                                                                                                                                                                                               |

## Where things are

With a database, what was published in the panel counts, and the files in `content/` only fill in what nobody has changed there.

| To change                                                                                           | Edit                                                                                                                    |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Plans, the trial, prices and what is included                                                       | `content/pricing.ts` (monthly totals follow from the price per clip)                                                    |
| WhatsApp number behind every "Discuss Your Project" button, phone, email, address and opening hours | `contact` in `content/site.ts`                                                                                          |
| Services                                                                                            | `content/services.ts`                                                                                                   |
| Titles, paragraphs and buttons                                                                      | `lib/cms/texts.ts`                                                                                                      |
| Which video stands where                                                                            | `lib/cms/places.ts`                                                                                                     |
| The four steps and the editing styles                                                               | `content/process.ts`                                                                                                    |
| Portfolio and its categories                                                                        | `content/portfolio.ts`                                                                                                  |
| Questions and answers                                                                               | `content/faq.ts`, and per service in `content/services.ts`. Answers about prices are worked out in `lib/cms/pricing.ts` |
| Articles of the blog                                                                                | `content/blog.ts`, or Blog in the panel                                                                                 |
| Privacy policy, terms, refund policy                                                                | `content/legal.ts`                                                                                                      |
| Top menu, footer                                                                                    | `components/layout/header/navigation.tsx`, `components/layout/footer/Footer.tsx`                                        |
| Pages                                                                                               | `components/pages`, with the addresses in `app/(site)`                                                                  |
| Sections of the home page and their order                                                           | `lib/cms/sections.ts`                                                                                                   |
| Logo                                                                                                | `components/icons/LogoMark.tsx`, with the same drawing in `public/assets/brand/mark.svg` and `icon.svg`                 |
| Colors, fonts, spacing                                                                              | `styles/theme.css`                                                                                                      |
| The word with a color behind it in a title                                                          | Put it between _stars_ in the text                                                                                      |
| Buttons and other building blocks                                                                   | `components/ui`                                                                                                         |
| Titles and descriptions in search results                                                           | `content/seo.ts`, and `searchTitle` in `content/services.ts`                                                            |
| Facts for search engines                                                                            | `lib/structured-data.ts`, `app/sitemap.ts`, `app/robots.ts`                                                             |
| Forwarding of old addresses                                                                         | `next.config.ts`                                                                                                        |

## The contact form

The form checks its fields and opens a WhatsApp chat with the answers already typed. The visitor presses send there. With a database, the answers are also stored as an enquiry in the panel, whether or not the message is sent. Without one, nothing is stored.

If you take the WhatsApp number out of `content/site.ts`, the form asks for an email address as well. The address in `FORM_ENDPOINT` gets the answers as JSON, for example a form service or an automation tool. Put it in a file called `.env.local`, and in the settings of your hosting:

```
FORM_ENDPOINT=https://…
```

Without a database, a number and that address, visitors see that the form cannot receive messages yet.

## Good to know

- **Animations** sit next to the component they belong to, in a file ending in `.behaviour.ts`. They load only when needed and stop for visitors who prefer reduced motion.
- **`archive/`** holds pages, texts and pictures of the website this design comes from, and in `clipbomber-old-sections` the sections of earlier versions of this site. Nothing in it is part of the site, so it can be deleted.
