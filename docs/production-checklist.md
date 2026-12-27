# Production checklist

The state of every point of "Backend checklist: from scratch to production" for this project.

| Mark        | Meaning                                                                   |
| ----------- | ------------------------------------------------------------------------- |
| **Done**    | In the code of this repository                                            |
| **Hosting** | Vercel, Neon or GitHub does it, once the database is connected            |
| **Owner**   | Needs an account, a payment or a decision. See `docs/connect-database.md` |
| **Later**   | Not worth it at this size. The note says when it is                       |
| **No**      | Does not apply here. The note says why                                    |

The tables describe the website on Vercel. **On a server of your own** ([hostinger-vps.md](hostinger-vps.md)), these points are different:

| Point                                      | State | Where, or why                                                                                                                                                                        |
| ------------------------------------------ | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| HTTPS, redirect, certificates              | Done  | Caddy, `deploy/caddy/Caddyfile`                                                                                                                                                      |
| Origin hidden, only port 443               | Done  | Only 80, 443 and SSH are open (`ufw`), and neither the app nor the database can be reached. The address of the server itself is known                                                |
| Networks, firewall, SSH, patches           | Done  | `ufw`, `fail2ban`, repairs of Ubuntu by themselves, no rights for the containers that they do not need. A key instead of a password for SSH is better still: that is up to the owner |
| Encrypted environment variables            | No    | They are in a file that only root can read                                                                                                                                           |
| Encryption at rest                         | Later | Bank account, PAN and second steps are encrypted, the disk is not                                                                                                                    |
| CDN and DDoS protection                    | Later | None in front. A service such as Cloudflare needs one change first, see [runbooks.md](runbooks.md)                                                                                   |
| Web application firewall                   | Later | Comes with such a service                                                                                                                                                            |
| Geo or IP blocking                         | Done  | `ufw`, or the firewall in the dashboard of Hostinger                                                                                                                                 |
| Auto-scaling, load balancer, several zones | No    | One server. The next step is a larger plan: 50 visitors at once are no load for the smallest one                                                                                     |
| No single point of failure                 | No    | One server. After a loss, the backup of Hostinger brings it back                                                                                                                     |
| Bulkheads, load shedding                   | Done  | Each container has its limit of memory, and the app its limits for each address                                                                                                      |
| Slow query log                             | Done  | `clipbomber logs db`, from one second on                                                                                                                                             |
| Connection pooler                          | Done  | The pool of the app. There is only one app                                                                                                                                           |
| Separate environments, staging             | Owner | A second small server with its own address                                                                                                                                           |
| Zero-downtime deployments                  | Done  | Requests wait in Caddy for the second or two that the new version needs to start                                                                                                     |
| Rollback in one step                       | Done  | `clipbomber rollback`. By itself, if a new version does not start                                                                                                                    |
| Build once                                 | Done  | The image that was built and tried is the one that runs, and stays for the way back                                                                                                  |
| Migration tested on a copy of the data     | Done  | Before every update, by itself                                                                                                                                                       |
| Daily backups                              | Done  | Every night, kept for 30 days. Back to any minute: later                                                                                                                             |
| Backups encrypted, in another place        | Owner | They are encrypted, but on the same server. For another place: the backups of the whole server at Hostinger, weekly or daily. Hostinger says that it does not encrypt those          |
| Restore tested, time recorded              | Done  | Every night, `clipbomber logs night`                                                                                                                                                 |
| Object storage backed up                   | Owner | The uploads are in the backups of the whole server at Hostinger                                                                                                                      |
| Central store for logs                     | Done  | The journal of the server, 180 days                                                                                                                                                  |
| Metrics and dashboards                     | Later | `clipbomber status`, and the graphs of the server at Hostinger                                                                                                                       |
| Cloud accounts with MFA                    | Owner | Hostinger and GitHub                                                                                                                                                                 |
| Billing alerts                             | No    | The price is fixed                                                                                                                                                                   |

## 1. Foundations and project setup

| Point                                         | State   | Where, or why                                                                                                                                                                      |
| --------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Requirements written down                     | Done    | `docs/backend.md`                                                                                                                                                                  |
| Language, framework and database chosen       | Done    | TypeScript, Next.js, PostgreSQL: reasons in `docs/backend.md`                                                                                                                      |
| Git, branching, protected main, reviews       | Owner   | Git is there. Protecting `main` is a switch in GitHub, and means that every change waits for somebody's approval                                                                   |
| Layers separated                              | Done    | `app/api` (routes), `lib/server` (logic and data), `lib/admin` (shared rules), `components` (screens)                                                                              |
| Settings from the environment, `.env.example` | Done    | `lib/server/env.ts`, `.env.example`; real files are ignored by Git                                                                                                                 |
| Separate environments                         | Owner   | Previews have no database as long as only "Production" is ticked when you connect it, and they never migrate. For a staging site, connect a second database to "Preview" in Vercel |
| Linter, formatter, pre-commit hook            | Done    | `eslint.config.mjs`, `.prettierrc.json`, `.githooks/pre-commit`                                                                                                                    |
| Lockfile                                      | Done    | `package-lock.json`                                                                                                                                                                |
| Dockerfile and one-command setup              | Done    | `docker compose up`                                                                                                                                                                |
| Central error handler                         | Done    | `route()` in `lib/server/http.ts`                                                                                                                                                  |
| Graceful shutdown                             | Hosting | On Vercel there is no long-running server. In Docker, Next.js finishes open requests on SIGTERM                                                                                    |
| Health endpoints                              | Done    | `/api/health`, `/api/ready`                                                                                                                                                        |
| README                                        | Done    | `README.md`                                                                                                                                                                        |

## 2. Architecture and API design

| Point                                    | State | Where, or why                                              |
| ---------------------------------------- | ----- | ---------------------------------------------------------- |
| Architecture style documented            | Done  | Modular monolith, `docs/backend.md`                        |
| API style                                | Done  | REST with JSON                                             |
| Resource names and verbs                 | Done  | `docs/openapi.json`                                        |
| Status codes                             | Done  | `lib/server/errors.ts`                                     |
| One envelope and one error format        | Done  | `{ data, meta }` or `{ error }`, `lib/server/http.ts`      |
| Versioning                               | Done  | `/api/v1`                                                  |
| Pagination with a maximum                | Done  | 200 at most, `pageQuery`                                   |
| Filtering and sorting from an allow-list | Done  | Lists have one fixed order. Unknown parameters are refused |
| Idempotency keys                         | Done  | `isOnce` in `route()`, tested with two requests at once    |
| Stateless servers                        | Done  | Sessions, limits and files are outside of the server       |
| Schemas and documentation                | Done  | Zod, from which `docs/openapi.json` is made                |
| Background jobs                          | Done  | Table `jobs`, `lib/server/jobs.ts`                         |
| Webhooks signed and verified             | No    | The site receives no webhooks                              |
| Uploads to object storage                | Done  | Vercel Blob, straight from the browser                     |

## 3. Database and data layer

| Point                              | State | Where, or why                                                                                                                   |
| ---------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------- |
| PostgreSQL                         | Done  |                                                                                                                                 |
| Normalised schema with constraints | Done  | `migrations/`                                                                                                                   |
| Versioned migrations with rollback | Done  | `scripts/migrate.mjs`, tried up, down and up again in CI                                                                        |
| Indexes, EXPLAIN                   | Done  | `migrations/`, plans with 20,000 rows in `docs/backend.md`                                                                      |
| No N+1 queries                     | Done  | Papers load items and payments in one query                                                                                     |
| Transactions                       | Done  | `POST /api/v1/changes` is one transaction                                                                                       |
| Connection pooling                 | Done  | `lib/server/db.ts`, and the pooler of Neon                                                                                      |
| Query timeouts                     | Done  | 15 seconds, set on the database                                                                                                 |
| Timestamps, soft delete            | Done  | Clients, enquiries and papers                                                                                                   |
| Two people at once                 | Done  | A version number on every row. The slower one is told                                                                           |
| Least-privilege database user      | Done  | `scripts/app-role.sql`. The browser tests run with it in CI. On Neon it is one more step for a developer, see `docs/backend.md` |
| Database not public                | Owner | Neon is reached over TLS with a password, from anywhere. Private networking needs larger plans                                  |
| Seed data and reset                | Done  | `npm run db:seed`, `npm run db:reset`                                                                                           |
| Retention                          | Done  | The daily job, periods in `docs/backend.md`                                                                                     |

## 4. Authentication

| Point                                                     | State | Where, or why                                                         |
| --------------------------------------------------------- | ----- | --------------------------------------------------------------------- |
| Argon2id                                                  | Done  | `lib/server/auth`                                                     |
| Minimum length                                            | Done  | 12 characters, up to 200                                              |
| Known breached passwords                                  | Done  | Have I Been Pwned, only five characters of a hash are sent            |
| Same message for every failed login                       | Done  | And about the same time                                               |
| Sessions or tokens                                        | Done  | Sessions in the database                                              |
| Cookie flags                                              | Done  | `__Host-`, HttpOnly, Secure, SameSite=Strict                          |
| Short-lived access tokens, refresh tokens                 | No    | Sessions need none. They end after 7 days without a visit, 30 at most |
| JWT checks                                                | No    | No JWT                                                                |
| No tokens in URLs or localStorage                         | Done  | One-time links carry theirs behind `#`, which browsers do not send    |
| New session after login, ended on logout and new password | Done  | `lib/server/sessions.ts`                                              |
| See and end own sessions                                  | Done  | Account screen                                                        |
| Brute-force protection                                    | Done  | Per IP, per account, and both together                                |
| Multi-factor, required for admins                         | Done  | Authenticator app and recovery codes. Owners must                     |
| Email verified                                            | Done  | Nobody can sign up. An account starts with a personal invitation      |
| Password reset                                            | Done  | Works once, 60 minutes, stored hashed                                 |
| Emails about changes and new devices                      | Owner | Built. Needs an email service (`RESEND_API_KEY`)                      |
| Social login                                              | No    | Not offered                                                           |
| API keys for machines                                     | No    | No machine clients                                                    |

## 5. Authorization

| Point                               | State | Where, or why                                                                           |
| ----------------------------------- | ----- | --------------------------------------------------------------------------------------- |
| Deny by default                     | Done  | A route without `access` does not compile, and `tests/routes.test.ts` checks every file |
| Access model                        | Done  | Roles: owner, editor, accounts, viewer                                                  |
| One central place                   | Done  | `lib/admin/policy.ts`, `lib/server/http.ts`                                             |
| Ownership of objects                | Done  | People see only their own sessions. Everything else belongs to the one company          |
| Tenant isolation                    | No    | One company                                                                             |
| Function-level checks               | Done  | On the server, for every operation                                                      |
| Field-level control                 | Done  | Unknown fields are refused                                                              |
| Only allowed fields in answers      | Done  |                                                                                         |
| Least privilege everywhere          | Done  | Roles, database role, CI permissions                                                    |
| Role changes hold at once           | Done  | The role is read for every request                                                      |
| Admin actions restricted and logged | Done  | Second step and audit log. No IP list: the panel is used on the move                    |
| Tests for every role                | Done  | `tests/`                                                                                |

## 6. Input validation and injection defence

| Point                                                  | State | Where, or why                                                                     |
| ------------------------------------------------------ | ----- | --------------------------------------------------------------------------------- |
| Schema on every endpoint                               | Done  | Zod                                                                               |
| Allow-lists, unknown fields refused                    | Done  | `strictObject`                                                                    |
| Limits for size, length and depth                      | Done  | `lib/server/http.ts`                                                              |
| Parameterised queries only                             | Done  | The tag `` sql`…` ``                                                              |
| No SQL from strings                                    | Done  | A lint rule forbids it                                                            |
| Dynamic names from an allow-list                       | Done  | There are none                                                                    |
| Limited database user                                  | Done  | `scripts/app-role.sql`                                                            |
| Database errors not returned                           | Done  | `fromDatabase()`                                                                  |
| Injection scan                                         | Later | Reviewed by hand and covered by tests. A scan with OWASP ZAP needs a staging site |
| NoSQL, XXE, template injection, unsafe deserialisation | No    | None of these is used                                                             |
| Command injection                                      | Done  | The app starts no commands                                                        |
| XSS                                                    | Done  | React escapes texts, no HTML from the panel, Content-Security-Policy              |
| CSRF                                                   | Done  | SameSite=Strict and a check of the origin                                         |
| SSRF                                                   | Done  | Only fixed hosts are asked                                                        |
| Path traversal                                         | Done  | Files have random names made by the server                                        |
| Open redirects                                         | Done  | Links are checked, no redirect to an address from a request                       |
| ReDoS                                                  | Done  | Patterns are short and texts limited                                              |
| Upload type by content, size limit                     | Done  | `lib/server/storage`                                                              |
| Random names in object storage                         | Done  |                                                                                   |
| Safe headers for uploads                               | Done  |                                                                                   |
| Malware scan                                           | No    | Only the team uploads, only pictures and videos                                   |

## 7. Transport, secrets and data protection

| Point                                     | State   | Where, or why                                                                                           |
| ----------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------- |
| HTTPS, redirect, certificates             | Hosting | Vercel                                                                                                  |
| HSTS                                      | Done    | `next.config.ts`                                                                                        |
| Encrypted connection to the database      | Done    | The certificate is checked                                                                              |
| Security headers                          | Done    | `next.config.ts`, `proxy.ts`                                                                            |
| No version headers                        | Done    |                                                                                                         |
| CORS                                      | Done    | No other site may read the API                                                                          |
| No secrets in code or history             | Done    | Scanned by GitHub and by `scripts/find-secrets.mjs`                                                     |
| Encrypted environment variables           | Hosting | Vercel                                                                                                  |
| Different secrets, rotation               | Done    | `docs/runbooks.md`, `APP_SECRET_PREVIOUS`                                                               |
| Secret scanning                           | Done    | GitHub with push protection, as long as the repository is public. The commit hook and CI always         |
| Encryption at rest                        | Hosting | Neon and Vercel Blob                                                                                    |
| Sensitive fields encrypted                | Done    | Bank account, PAN and the second step. The key is an environment variable, not a key management service |
| Card data                                 | No      | The site takes no cards                                                                                 |
| Personal data only when needed, deletable | Done    | Enquiries and clients can be deleted, for good after 90 days                                            |
| Masked in logs                            | Done    | `lib/server/log.ts`                                                                                     |
| Buckets private, signed URLs              | No      | Uploads are videos for the public site. Papers are never stored as files                                |
| Generic errors with a request ID          | Done    |                                                                                                         |
| Debug mode off                            | Done    |                                                                                                         |

## 8. Rate limiting, DDoS protection and abuse prevention

| Point                                | State   | Where, or why                                                                                                               |
| ------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| CDN and DDoS protection              | Hosting | Vercel, on every plan                                                                                                       |
| Origin hidden, only port 443         | Hosting | Vercel                                                                                                                      |
| Web application firewall             | Owner   | Vercel > Firewall. The managed rules need a paid plan                                                                       |
| Bot check on forms                   | Done    | A hidden field, a time check and limits. A CAPTCHA is not needed yet                                                        |
| Geo or IP blocking                   | Hosting | Vercel > Firewall, `docs/runbooks.md`                                                                                       |
| Limits in a shared store, with a TTL | Done    | PostgreSQL instead of Redis: one service less                                                                               |
| Algorithm                            | Done    | Fixed window                                                                                                                |
| Stricter limits for sensitive routes | Done    | Login, second step, links, form, uploads                                                                                    |
| 429 with Retry-After                 | Done    |                                                                                                                             |
| Timeouts and size limits             | Done    |                                                                                                                             |
| Maximum page size                    | Done    |                                                                                                                             |
| Static answers from the CDN          | Done    | All public pages                                                                                                            |
| Quotas per person                    | Done    | Uploads and invitations                                                                                                     |
| Auto-scaling with an upper limit     | Owner   | Vercel scales by itself. A spending limit is set under Billing on a paid plan; the free plan stops instead of costing money |
| Load shedding                        | Hosting | Vercel answers 429 and 503                                                                                                  |
| Alerts on spikes                     | Owner   | Vercel > Observability, on a paid plan                                                                                      |
| DDoS runbook                         | Done    | `docs/runbooks.md`                                                                                                          |

## 9. Performance and caching

| Point                           | State   | Where, or why                                                                  |
| ------------------------------- | ------- | ------------------------------------------------------------------------------ |
| Targets                         | Done    | `docs/backend.md`                                                              |
| Slow query log                  | Hosting | Neon > Monitoring                                                              |
| Cache                           | Done    | Published content, emptied when somebody publishes. No Redis needed            |
| TTL and invalidation            | Done    | An hour, and at once after publishing                                          |
| Cache stampede                  | Hosting | Next.js renews a page once                                                     |
| HTTP caching, CDN, compression  | Done    | `next.config.ts` and Vercel                                                    |
| Only needed columns and rows    | Done    |                                                                                |
| Heavy work in the background    | Done    | Emails and forwarding                                                          |
| Connections reused              | Done    |                                                                                |
| No heavy work on the event loop | Done    | Argon2 runs in its own thread                                                  |
| Load test                       | Done    | `scripts/load-test.mjs`, on a machine of your own. Never against the live site |

## 10. Load balancing and scaling

| Point                                     | State   | Where, or why                                                                             |
| ----------------------------------------- | ------- | ----------------------------------------------------------------------------------------- |
| Load balancer: all points                 | Hosting | Vercel runs as many servers as needed behind its own balancer, with health checks and TLS |
| Client IP trusted only from the balancer  | Done    | `ipOf()`                                                                                  |
| WebSockets                                | No      | Not used                                                                                  |
| Sessions and files outside of the servers | Done    |                                                                                           |
| No sticky sessions                        | Done    |                                                                                           |
| Scheduled jobs run once                   | Done    | One cron, and each job is locked by one worker                                            |
| Horizontal scaling, auto-scaling, zones   | Hosting |                                                                                           |
| Read replicas, partitioning               | Later   | From some hundred thousand enquiries on                                                   |
| Connection pooler                         | Hosting | Neon                                                                                      |
| Separate workers                          | Later   | When emails take more than a few seconds a minute                                         |

## 11. Reliability and resilience

| Point                              | State   | Where, or why                                                                             |
| ---------------------------------- | ------- | ----------------------------------------------------------------------------------------- |
| Timeout on every call              | Done    |                                                                                           |
| Retries with backoff and jitter    | Done    | `lib/server/jobs.ts`                                                                      |
| Circuit breaker                    | Later   | The only services are email and YouTube, and nothing waits for them                       |
| Works without what is not critical | Done    | Without email there are links to copy. Without the database the site shows the last state |
| Queue with dead letters            | Done    | Status `dead` in `jobs`                                                                   |
| Handlers idempotent                | Done    | The id of the job goes along                                                              |
| Bulkheads                          | Hosting | Every request has its own function                                                        |
| No single point of failure         | Owner   | A standby database is part of the paid plans of Neon                                      |
| Zero-downtime deployments          | Hosting | Vercel                                                                                    |
| Resource limits, restart           | Done    | `compose.yaml`; on Vercel by the platform                                                 |
| Uptime target                      | Done    | 99.5 % of the checks in a month, `docs/backend.md`                                        |

## 12. Observability

| Point                           | State   | Where, or why                                                                                                                                                                      |
| ------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Structured logs with request ID | Done    | `lib/server/log.ts`                                                                                                                                                                |
| ID passed through               | Done    | `proxy.ts`, `X-Request-Id`                                                                                                                                                         |
| Central store                   | Owner   | Vercel keeps logs for a short time. For longer, connect a log drain                                                                                                                |
| No personal data in logs        | Done    |                                                                                                                                                                                    |
| Metrics and dashboards          | Hosting | Vercel > Observability, Neon > Monitoring                                                                                                                                          |
| Tracing                         | Later   | One service                                                                                                                                                                        |
| Error tracking                  | Owner   | Errors are in the logs. Sentry needs an account                                                                                                                                    |
| Alerts to a person              | Owner   | Prepared. Set the variable `SITE_URL` on GitHub. Then, with your own account, open Actions, "Is the site up?", Disable workflow and Enable workflow: from then on GitHub mails you |
| Uptime monitoring from outside  | Owner   | `.github/workflows/uptime.yml` looks every two hours, after the step above. In a public repository GitHub stops it after 60 days without a commit                                  |
| Audit log that cannot be edited | Done    | Table `audit_log`, refused by the database itself                                                                                                                                  |
| Alerts on security signals      | Later   | The signals are in the audit log                                                                                                                                                   |

## 13. Testing

| Point                                  | State | Where, or why                                                                                                                  |
| -------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------ |
| Unit tests                             | Done  | `tests/unit`                                                                                                                   |
| Integration tests with a real database | Done  | `tests/`                                                                                                                       |
| API tests for every endpoint           | Done  |                                                                                                                                |
| Authorization tests                    | Done  |                                                                                                                                |
| End-to-end tests                       | Done  | `tests/e2e`                                                                                                                    |
| On every pull request                  | Done  | `.github/workflows/ci.yml`. Blocking a merge is a switch in GitHub                                                             |
| Coverage                               | Done  | `npx vitest run --coverage`                                                                                                    |
| Load tests                             | Done  | `scripts/load-test.mjs`                                                                                                        |
| SAST and dependency scan               | Done  | CodeQL (free only for public repositories), Dependabot, npm audit                                                              |
| Dynamic scan                           | Later | Needs a staging site                                                                                                           |
| Penetration test                       | Owner | Not needed for this size. Get one before taking payments                                                                       |
| Migration tested on a copy of the data | Owner | Prepared: start the backup workflow by hand on the branch with the new migration. Needs the private repository and its secrets |

## 14. CI/CD, deployment and infrastructure security

| Point                               | State   | Where, or why                                                                    |
| ----------------------------------- | ------- | -------------------------------------------------------------------------------- |
| CI on every push                    | Done    | `.github/workflows/ci.yml`                                                       |
| Staging, then approval              | Owner   | Every branch gets a preview in Vercel. An approval step needs protected branches |
| Build once                          | Later   | Vercel can promote a preview to production                                       |
| Rollback in one step                | Hosting | Vercel > Deployments > Instant Rollback                                          |
| Migrations as a step                | Done    | `vercel-build`                                                                   |
| Feature flags                       | Done    | Switches in the panel                                                            |
| Pipeline secrets                    | Hosting | GitHub                                                                           |
| Dependency scanning                 | Done    | Dependabot                                                                       |
| Unused dependencies removed         | Done    |                                                                                  |
| Container images pinned and minimal | Done    | `Dockerfile`                                                                     |
| Infrastructure as code              | Done    | `vercel.json`, `compose.yaml`. Two services do not need Terraform                |
| Networks, firewall, SSH, patches    | Hosting | There are no servers of our own                                                  |
| Containers not as root, read-only   | Done    |                                                                                  |
| Cloud accounts with MFA             | Owner   | Switch it on in Vercel, GitHub and Neon                                          |
| Admin panels not public             | Done    | `/admin` needs an account. Owners need a second step, for others it is optional  |
| Billing alerts                      | Owner   | Vercel and Neon > Billing                                                        |

## 15. Backups, disaster recovery and incident response

| Point                                 | State   | Where, or why                                                                            |
| ------------------------------------- | ------- | ---------------------------------------------------------------------------------------- |
| Daily backups, point-in-time recovery | Hosting | Neon, for the period of the plan. A second copy: `.github/workflows/backup.yml`          |
| Encrypted, in another place           | Owner   | The workflow runs once the repository is private and has its secrets                     |
| Restore tested, time recorded         | Owner   | Prepared, after every nightly backup, once the repository is private and has its secrets |
| RPO and RTO                           | Done    | `docs/runbooks.md`                                                                       |
| Object storage backed up              | Owner   | Keep the original videos                                                                 |
| Retention                             | Done    | 30 days                                                                                  |
| Disaster recovery plan                | Done    | `docs/runbooks.md`                                                                       |
| Incident plan                         | Done    | `docs/runbooks.md`                                                                       |
| Breach procedure                      | Done    | `docs/runbooks.md`                                                                       |
| Review after an incident              | Done    | Template in `docs/runbooks.md`                                                           |

## 16. Compliance and pre-launch final check

| Point                         | State | Where, or why                                                                                            |
| ----------------------------- | ----- | -------------------------------------------------------------------------------------------------------- |
| Privacy policy and terms      | Owner | They describe what the site does. A lawyer should read them                                              |
| Law identified                | Owner | India's DPDP Act. The duties are named in `docs/runbooks.md`                                             |
| Export and delete data        | Done  | In the panel, on request                                                                                 |
| PCI DSS                       | No    | No card payments                                                                                         |
| Where services keep data      | Done  | `docs/backend.md`                                                                                        |
| OWASP Top 10                  | Done  | Reviewed, table in `docs/backend.md`                                                                     |
| Default credentials changed   | Done  | With a database there is no demo account                                                                 |
| Headers checked from outside  | Owner | securityheaders.com, after the deployment                                                                |
| Limits and firewall tested    | Done  | Limits are tested. The firewall is on Vercel                                                             |
| Secrets rotated               | Owner | New ones are made for the live site                                                                      |
| Backups and restore           | Owner | After the database is connected                                                                          |
| A test alert reaches a person | Owner | Leave a wrong `SITE_URL` until a check by the clock has failed and the mail has arrived. Then correct it |
| Load test at peak             | Owner | Against a staging site, not the live one                                                                 |
| Rollback tested               | Owner | Once in Vercel                                                                                           |
| Documentation up to date      | Done  |                                                                                                          |
| Domain and certificate dates  | Owner | After a domain is bought. Vercel renews certificates                                                     |
