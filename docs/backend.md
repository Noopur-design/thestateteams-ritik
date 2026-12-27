# The backend

How the server part is built, and why. What to do when something goes wrong is in [runbooks.md](runbooks.md).

## Two modes, decided by one setting

|           | Demo                                               | Live                                              |
| --------- | -------------------------------------------------- | ------------------------------------------------- |
| When      | `DATABASE_URL` is missing                          | `DATABASE_URL` is set                             |
| Data      | In the browser (IndexedDB), `lib/cms/workspace.ts` | PostgreSQL                                        |
| Login     | A button. The role only hides parts of the menu    | Accounts, checked by the server for every request |
| "Publish" | This browser shows it                              | Every visitor sees it                             |
| API       | Answers 503, except for the contact form           | Works                                             |

`isLive()` in `lib/server/env.ts` is the only place that decides. The look of the website is the same in both.

## One app, in layers

It is a modular monolith: one Next.js app, one database, no other services that have to run. A few people work in the panel, so splitting it up would only add ways to fail.

```
Browser    components/admin, lib/admin/live-store.ts      keeps what was typed until the server has it
   |
proxy.ts                                                  request id, security headers, kill switch
   |
Routes     app/api/v1/**/route.ts                         only route() of lib/server/http.ts
   |                                                      who may call it, how often, with what, in which form it answers
Modules    lib/server/{auth,data,site,storage}            what is allowed and what happens
   |
Base       lib/server/{db,crypto,sessions,limits,audit,jobs,email,log}
   |
PostgreSQL, Vercel Blob, Resend
```

`lib/admin/{policy,site-state,numbers,money}.ts` hold rules that the browser and the server share, so that both come to the same result. The browser only uses them to be fast. The server decides.

All routes are listed in [openapi.json](openapi.json), written by `npm run openapi`. `tests/routes.test.ts` checks each of them against the policy, and fails when a route is made without `route()` or is open to everybody by accident.

## Data

| Tables                                                              | What for                                                                                           |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `users`, `sessions`, `user_tokens`, `recovery_codes`                | Accounts. Tokens and codes are kept only as SHA-256, passwords as Argon2id                         |
| `site_parts`                                                        | One row for each part of the site that differs from `content/`, once as `draft` and once as `live` |
| `site_versions`                                                     | The last 30 published versions                                                                     |
| `uploads`                                                           | One row for each file in the storage                                                               |
| `business`, `clients`, `leads`, `papers`, `paper_items`, `payments` | Our details, clients, enquiries, quotations and invoices                                           |
| `audit_log`                                                         | Who did what. A trigger refuses to change or delete lines                                          |
| `jobs`                                                              | Work that is tried again: emails, `FORM_ENDPOINT`                                                  |
| `rate_limits`, `idempotency_keys`                                   | Counters, and answers to requests that may arrive twice                                            |

- **Changes** all go through `POST /api/v1/changes`: a list of operations, all or nothing, one request after the other (advisory lock). Each row has a version. Whoever saves an older version gets 409, and the panel says what was not saved.
- **Numbers of invoices** are proposed by the panel. The database refuses one that is taken, and the server counts on in the same transaction. A sent invoice cannot be deleted, only cancelled.
- **Published pages** are cached. `refreshSite()` empties the cache after publishing. If the database is down, visitors keep getting the last pages.
- **Lists** have pages with a cursor, at most 200 rows.

## Accounts

- The first owner is made on `/admin` with `SETUP_CODE`, once in the life of a database. Everybody else gets a link that works once: 7 days for an invitation, 60 minutes for a new password.
- Passwords have at least 12 characters and are compared with a list of stolen ones (haveibeenpwned.com gets the first five characters of a hash, never the password).
- **Owners need a second step** with an authenticator app. For others it is optional. Ten recovery codes, each works once.
- A session is a random token in a cookie (`__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict`). It ends after 7 days without a visit, and after 30 days in any case. Role and account are read for every request, so taking them away works at once.
- What each role may open is in `lib/admin/policy.ts`. The last owner who can log in cannot be removed.

## Protection

| Against                            | What we do                                                                                                                                                 |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Injection                          | `` sql`…` `` is the only way to a query. ESLint refuses everything else outside of `lib/server/db.ts`                                                      |
| Strange input                      | Every body is a strict zod schema with lengths, 64 KB at most unless a route says more                                                                     |
| Other websites acting for somebody | `SameSite=Strict`, and a check of `Origin` and `Sec-Fetch-Site`                                                                                            |
| Scripts in pages                   | Content-Security-Policy, in the panel with a nonce for each request                                                                                        |
| Bad files                          | The first bytes decide about the type, never the name. No SVG, no HTML. 300 MB for a video, 10 MB for a picture, 300 files and 5 GB a day for each account |
| A stolen copy of the database      | No token works from it. Second steps, account number and PAN are encrypted with a key from `APP_SECRET`                                                    |
| Personal data in logs              | `lib/server/log.ts` hides fields with such names. IP addresses in counters are hashed                                                                      |

### Limits

| What                    | At most                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| Login                   | 6 tries in 15 minutes for one account and address, 30 for an address, 60 in an hour for an account |
| Code of the second step | 6 in 15 minutes, 40 a day                                                                          |
| Link for a new password | 3 in an hour for an account, 10 for an address                                                     |
| Contact form            | 10 in 10 minutes for an address                                                                    |
| Reading in the panel    | 300 a minute for an account                                                                        |
| Saving in the panel     | 240 a minute for an account                                                                        |

The numbers are next to each route. They are counted in the database, so they hold for all servers together.

## How long things are kept

| What                                                          | How long                                                       |
| ------------------------------------------------------------- | -------------------------------------------------------------- |
| Sessions                                                      | 30 days at most, with address and browser                      |
| Answers to repeated requests                                  | 2 days                                                         |
| Finished jobs                                                 | 14 days, without their contents                                |
| Uploads that were not finished                                | 1 day                                                          |
| Files that nothing uses any more                              | 30 days after the last use, counting the kept versions         |
| Deleted enquiries, clients, quotations and drafts of invoices | 90 days                                                        |
| History                                                       | Without end. It names the person in the team and what was done |
| Backups on GitHub                                             | 30 days                                                        |

`/api/cron/daily` does this every night at about 2:00 in India (`vercel.json`, or `clipbomber night` on a server of your own).

## Goals

Goals to measure against, not promises: the site and `/api/ready` answer in 99.5% of the checks of a month. Pages come within half a second at the server for 95 of 100 requests. What is published shows within 10 seconds, the kill switch as well. Backups: see [runbooks.md](runbooks.md).

Watched by `.github/workflows/uptime.yml` every two hours, once the repository variable `SITE_URL` is set. `node scripts/load-test.mjs` measures a server of your own. Never point it at the live site.

## Speed of the database

Measured with 20,000 clients, enquiries and invoices and 50,000 lines of history, on a machine with 4 cores. Every list and the login use an index:

| Question                          | Plan                                                           | Time   |
| --------------------------------- | -------------------------------------------------------------- | ------ |
| First page of a list, 200 entries | Index scan `clients_newest`, the same for enquiries and papers | 0.1 ms |
| A page after 19,000 entries       | The same index, starting at the place of the last page         | 0.4 ms |
| Who is asking                     | Index scan `sessions_token_hash_key`                           | 0.1 ms |
| Is this number taken              | Index scan `papers_number`                                     | 0.1 ms |
| Newest lines of the history       | Index scan backwards on the key                                | 0.1 ms |

The kill switch is asked for on every page. On Vercel the answer comes from `app/site-state`, which is cached like a page, so visitors do not keep the database awake. Its free hours are for the panel, the form and one question an hour.

## Against the usual attacks

The OWASP Top 10 of 2021, and what stands against each here. It was reviewed in December 2026 by trying to break in as a stranger, as each role, and with a copy of the database.

| Risk                                       | What stands against it                                                                                    |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Broken access control                      | Every route names who may use it, checked in one place, with a test for each role and route               |
| Cryptographic failures                     | TLS everywhere, Argon2id, AES-256-GCM for bank account, PAN and second step, tokens stored only as a hash |
| Injection                                  | Values never become SQL, texts are never put out as HTML, a content policy, strict schemas                |
| Insecure design                            | Limits on everything that can be guessed, one-time links, no public sign-up                               |
| Security misconfiguration                  | Security headers with a test, no default account once there is a database, errors without details         |
| Vulnerable components                      | Few packages, Dependabot, `npm audit` in CI                                                               |
| Identification and authentication failures | Second step for owners, known passwords refused, sessions that can be ended                               |
| Software and data integrity failures       | Lockfile, CI, no scripts from other sites                                                                 |
| Logging and monitoring failures            | A history that the database protects, one line for each request, a check from outside                     |
| Server-side request forgery                | The server only calls fixed addresses                                                                     |

## Decisions

- **PostgreSQL and plain SQL** instead of an ORM: the queries are few, and a constraint in the database holds for every program. The cost: types of rows are written by hand.
- **Our own accounts** instead of a service: about five people log in, no client data leaves for another company, and there is no monthly price. The cost: we have to keep this part up to date. It is small and has the most tests.
- **Limits, queue and cache in PostgreSQL and Next.js** instead of Redis: one thing less to pay and to run. When the counters show up as a load on the database, this is the part to move.
- **Two places to run, one program.** On Vercel, the database and the files are services. On a server of your own (`deploy/`), PostgreSQL runs next to the app, files are in a folder, and Caddy gets the certificates. What differs in the code is in `lib/server/env.ts`: with `BLOB_READ_WRITE_TOKEN` files go to Vercel Blob, `OWN_SERVER` changes some advice in the panel and a line in the privacy policy.
- **On Vercel, uploads go from the browser straight to Vercel Blob,** because a function takes 4.5 MB at most. The server hands out a token for one name, type and size, and looks at the file afterwards. Files are public under random names.
- **Drafts are saved for the whole team,** not for each person. Two people see each other's changes, and are told when they change the same thing.
- **`APP_SECRET` is not in the database.** The cost: without it, the encrypted fields are lost. That is why it belongs into a password manager.

## A role that may do less

By default the app logs into the database as its owner. It works, but the app could then also delete tables. Better, and set up like this in `compose.yaml` and `deploy/`: the app uses the role `clipbomber_app`, which may read and write rows and cannot change the history. For Neon:

1. Run in its SQL editor: `create role clipbomber_app login password '<a long random password>';` and then the rest of `scripts/app-role.sql`.
2. In Vercel, `DATABASE_URL` gets the address with a pooler and this role. `DATABASE_URL_UNPOOLED` keeps the owner and the direct address, for the migrations. Variables that come from the Marketplace may be locked: then connect the database with a prefix such as `NEON_`, and add these two by hand.

## What is not there

- No second region. On Vercel: if Singapore is down, so is the panel. Cached pages may still be served.
- No virus scanner for uploads. Only people with an account can upload.
- The uploaded files are not in the backup of the database. On a server of your own, they are in the backups of the whole server at Hostinger.
- A server of your own is one server. If it is down, so is the website, until it is repaired or its backup runs on another one.
- Logs are kept as long as the plan of Vercel keeps them, see "Duties in India" in [runbooks.md](runbooks.md).
