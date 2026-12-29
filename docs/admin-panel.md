# The admin panel

The panel at `/admin` changes everything on the site, and keeps the enquiries, clients, quotations and invoices. This page says what is in it and where the code is. How the server works is in [backend.md](backend.md), and how the owner connects the database in [connect-database.md](connect-database.md).

## What is in it

| Group    | Screens                                                                    | Who may open it         |
| -------- | -------------------------------------------------------------------------- | ----------------------- |
| Videos   | Website videos, Uploads, Portfolio                                         | Owner, Editor, Viewer   |
| Website  | Pages and text, Services, Prices, Questions, Blog, Reviews, Search results | Owner, Editor, Viewer   |
| Business | Enquiries, Clients, Quotations, Invoices                                   | Owner, Accounts, Viewer |
| System   | Kill switch, Settings, Team, History and backup                            | Owner, Viewer           |

A viewer sees everything and changes nothing. The rules are in `lib/admin/policy.ts`, the words in `components/admin/system/roles.ts`.

## Demo and live

Without a database the panel is a demo: a button instead of a login, and everything stays in the browser. With a database there are accounts, and the same screens work with the server. Most screens do not know which one it is. Where they differ, they ask `useAdmin().isLive`.

|          | Demo                         | Live                                                                                                  |
| -------- | ---------------------------- | ----------------------------------------------------------------------------------------------------- |
| Changes  | `useDemoStore.ts`, IndexedDB | `useLiveStore.ts` and `lib/admin/live-store.ts`, `POST /api/v1/changes`                               |
| Files    | `local:<id>` in this browser | Vercel Blob, or `/files/<name>` on a server without it                                                |
| Team     | Example people               | Accounts with invitations                                                                             |
| Backup   | A file that can be put back  | A copy for the records. The backup of the database is a job on GitHub, see [runbooks.md](runbooks.md) |
| Examples | Yes                          | No, it starts empty                                                                                   |

## How a change gets to the site

1. A screen calls `change("pricing", …, "Changed the prices")`. The panel shows it at once.
2. In live mode it is sent a second later, together with what came after it. The state is shown at the top: saved, saving, or offline. If the connection breaks, it is sent again, and it still counts once.
3. It is part of the draft, which the whole team shares. Only the preview shows it.
4. "Publish" makes the draft the live state, keeps a version for "Published versions", and refreshes the pages. The kill switch does not wait for this button.

If two people change the same thing, the first one wins. The other one sees "This was not saved", with a list of what it was.

## Where the code is

| Part                                       | Where                                                                                                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Everything that can be changed on the site | `SiteDoc` in `lib/cms/types.ts`. The first version comes from `content/`, see `lib/cms/defaults.ts`           |
| Operations, and what each one does         | `lib/admin/site-state.ts`, used by the browser and the server                                                 |
| The state for all screens                  | `components/admin/AdminProvider.tsx`                                                                          |
| Login, second step, account                | `components/admin/account`                                                                                    |
| Menu                                       | `components/admin/navigation.ts`                                                                              |
| Screens                                    | `components/admin/{videos,content,office,system}`                                                             |
| Sums, tax, rounding                        | `lib/admin/money.ts`                                                                                          |
| The preview                                | `components/cms/SiteProvider.tsx`. In live mode it gets the draft from the panel through a `BroadcastChannel` |

## Something new that can be changed

1. Add it to `SiteDoc` and `defaults.ts`. Old drafts and versions do not have it, so the site has to work without it.
2. Add it to the schemas in `lib/server/data/schemas.ts`, with a length. Without that the server refuses it.
3. If only owners may change it, name it in `systemParts` in `lib/admin/site-state.ts`.
4. Add the field to its screen, and run `npm run check` and `npm run openapi`.
