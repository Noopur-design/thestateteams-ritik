# The admin panel, and how to connect a database

The panel at `/admin` is complete, but it keeps its data in the browser it is opened in (IndexedDB). Nobody else sees what is changed there, and the login only opens a demo. This page is for the developer who puts a server behind it.

## How it works now

| Part | Where |
|---|---|
| Everything that can be changed on the site | `SiteDoc` in `lib/cms/types.ts`. The first version comes from `content/`, see `lib/cms/defaults.ts` |
| Everything the panel keeps | `Workspace` in `lib/admin/types.ts`: draft, live, versions, office (business, clients, enquiries, quotations, invoices), team, log |
| Reading and writing | `lib/cms/workspace.ts` |
| Changing, publishing, history | `components/admin/AdminProvider.tsx` |
| Showing it on the site | `components/cms/SiteProvider.tsx` |

`draft` and `live` hold only the top-level keys of `SiteDoc` that were changed. `withChanges()` puts them over the first version.

## 1. Replace `lib/cms/workspace.ts`

Keep the names of the functions, and let them talk to the server:

| Function | With a server |
|---|---|
| `readWorkspace` | Gets the workspace, without the parts that the role may not see |
| `writeWorkspace` | Sends it. Better: only the parts that changed, with the revision they were read at. If the server has a newer one it answers 409, so that two people do not overwrite each other |
| `onWorkspaceChange` | Tells other tabs and people about changes, or asks again when the window gets the focus |
| `saveFile`, `deleteFile`, `listFiles` | Work on the storage service, see 3 |
| `fileUrl`, `readFile`, `restoreFile` | Only needed for `local:` addresses, so for the demo and its backups |
| `isDemoOn`, `setDemoOn`, `clearWorkspace` | Go, together with `components/cms/DemoBar.tsx`, "Start again" and the sentences that mention the demo |
| `rescueWorkspace` | Goes. It keeps the last change in `localStorage` while a tab closes, and client data must not stay there |
| `isLocal` | Stays as long as there are `local:` addresses |
| `showsDraft` | Stays. The preview needs the draft, and only a logged-in account may get it |

`AdminProvider` sends its notes and versions along with the data. On a server, write the log, the time, the author and the version there: the browser can claim anything.

A backup from the demo can fill the database. `components/admin/system/backup.ts` describes the file and reads it.

## 2. Published changes for every visitor

- **Pages:** read the published changes on the server in `app/(site)/layout.tsx` and hand them to `saved` of `SiteChrome`. Every component below already reads from there.
- **The 404 page** (`app/not-found.tsx`) has a `SiteChrome` of its own. Hand them to that one as well.
- **What the server writes itself** still comes from `content/`. Use `withChanges(published)` instead in `lib/metadata.ts`, `lib/structured-data.ts`, `app/layout.tsx` (search engines), `app/robots.ts`, `app/sitemap.ts`, `app/(site)/services/[slug]/page.tsx` (which services exist) and `app/api/forms/route.ts`.
- **`site.url`, icons and the privacy policy and terms** stay in `content/`.
- **Caching:** keep the pages cached, and refresh them when somebody publishes.

## 3. Files

Put uploads into a storage service and keep only their address in the database. Let the browser send the file straight there with an upload link that the server signs for a short time, because a function on Vercel takes at most 4.5 MB per request. The server checks the account, the type and the size before it signs.

`saveFile()` then returns an `https://` address instead of `local:<id>`. `Poster`, `useFileUrl` and the players take both.

## 4. Accounts

**The roles of the demo are no protection.** They only hide parts of the menu, and anybody can choose one on the login page. With real data:

- Replace `components/admin/Login.tsx` and the `SESSION` entry in `components/admin/AdminShell.tsx` with a real login and a session cookie (`HttpOnly`, `Secure`, `SameSite=Lax`).
- Check the session **and** the role in every route handler and server function under the panel, for reading as well. Take the areas of each role from `components/admin/navigation.ts`.
- The last active owner cannot be removed or switched off. `TeamPage` checks this, and the server has to check it as well.
- Check every value before it is stored, not only in the browser: links start with `/`, `https://`, `mailto:` or `tel:`, numbers are numbers, texts have a sensible length, and pictures and videos have the type they claim.
- Limit login attempts, and put `/api/youtube` behind the login.

## 5. The kill switch

`SiteProvider` shows `OfflinePage` when `switches.isOffline` is published, but the server still sends the pages. For a real switch, add `proxy.ts` next to `app/`:

- It reads only the published `isOffline` from a fast store or a short cache, because it runs before every request.
- When it is on, it answers with the offline page, status 503 and `Retry-After`, so that search engines know it is temporary.
- Its `matcher` leaves out `/admin`, the API of the panel, `/_next/static`, `/_next/image` and `/assets`. Otherwise nobody can switch the site on again.
- If the store does not answer, the site stays on.

Without a database, the project can be paused in Vercel under Settings, General, "Pause Project".

## 6. Enquiries

`/api/forms` passes the form on to `FORM_ENDPOINT` and stores nothing. Save each message as a `Lead` with the status `new` first, then pass it on. `submissionId` stays the same when somebody tries again, so make it unique. Add a limit per visitor against spam.

While there is a WhatsApp number, the form opens a chat and sends nothing to the server. Only in the browser of the demo does `lib/admin/add-lead.ts` keep the answers. With a database, let the form post them to `/api/forms` as well, and remove that file.

## 7. Tables

| Table | Columns |
|---|---|
| `site_state` | One row: `draft` and `live` as JSON, `revision`, `updated_at`, `updated_by` |
| `site_versions` | `id`, `changes` as JSON, `note`, `created_at`, `created_by` |
| `files` | `id`, `address`, `type`, `size`, `created_at`, `created_by`. Titles and thumbnails stay in `media` of the site |
| `business` | One row with the fields of `Business` |
| `clients` | The fields of `Client` |
| `leads` | The fields of `Lead`, with a unique `submission_id` |
| `papers` | `id`, `kind`, `number`, `status`, `date`, `until`, `client` as JSON (as it was on that day), `items` as JSON, `discount`, `tax_rate`, `notes`, `terms`, `quote_id`. `kind` and `number` are unique together |
| `payments` | `id`, `paper_id`, `date`, `amount`, `method`, `reference` |
| `members` | `id`, `name`, `email` (unique), `role`, `is_active` |
| `log` | `id`, `at`, `member_id`, `text` |

Give out the numbers of quotations and invoices in the same transaction that saves the paper, so that no number is used twice. Keep amounts in whole paise. All sums are worked out in `lib/admin/money.ts`, which can run on the server as well.
