# Runbooks

What to do when something has to be done, or has gone wrong. For the developer, unless it says "owner". How it all works is in [backend.md](backend.md).

The website runs in one of two places, and the steps differ. **On a server of your own** (see [hostinger-vps.md](hostinger-vps.md)) the command `clipbomber` does most of it: log into the server and start with `clipbomber status`. `clipbomber sql` opens the database, and `clipbomber tools node scripts/…` runs a script on it. **On Vercel**, use its dashboard and the commands below.

There, commands that touch the database of the live site need its direct address (without a pooler). Give it to one command only, and do not save it in a file:

```
read -rs DATABASE_URL_UNPOOLED && export DATABASE_URL_UNPOOLED
```

## Deploy

1. Open a pull request. All checks have to be green. Vercel makes a preview, which is the demo, because only production has the database.
2. Merge into `main`. Vercel runs `vercel-build`: first the migrations, then the build. If a migration fails, the build stops and the old version stays online.
3. Look at the site, at `/api/ready`, and log in once.

**On a server of your own**, it asks GitHub every three minutes for a new `main` and puts it online. `clipbomber update` does it at once, `clipbomber auto off` stops it. It does not wait for the checks on GitHub: a version that cannot be built or does not start is left out, but a mistake that only a test finds goes online. So let the checks of a pull request finish before you merge. `clipbomber logs update` shows what it did.

Settings that were changed in Vercel hold only after a redeploy.

## Roll back

- **A new version is broken, on a server of your own:** `clipbomber rollback`. It takes seconds. The broken version stays out, and the next one on GitHub goes online by itself again.
- **A new version is broken, on Vercel:** Deployments, the last good one, Instant Rollback. It takes seconds. While a rollback is active, Vercel does not put new versions of `main` online by itself: promote the repaired one by hand.
- **Only texts, prices or videos are wrong (owner):** History and backup, Published versions, take an older one, publish.
- **The database was changed by a migration:** the older version has to work with it. That is why each migration must fit both versions, see below. Do not run `down` on the live database unless there is no other way: it deletes what the migration added.

## Migrations

- Each one is a pair of files in `migrations/`: `0002_name.up.sql` and `0002_name.down.sql`. A file that ran is never changed. The script checks this.
- The old version still runs while the migration does its work, and it may have to come back afterwards. So: first add (with a default), then use, and remove the old thing in a later release.
- An index on a large table locks it. The script gives up after waiting 10 seconds for a lock, and nothing is changed.
- Try it: `npm run migrate`, `npm run migrate:down`, `npm run migrate`. `node scripts/migrate.mjs status` lists what ran.

## How bad is it?

| Level | Means                                                                                           | Start within     | Tell the owner   |
| ----- | ----------------------------------------------------------------------------------------------- | ---------------- | ---------------- |
| 1     | Data of clients was seen, changed or lost by somebody who must not. Or nobody can open the site | 15 minutes       | at once          |
| 2     | The panel, the enquiries or the uploads do not work                                             | 2 hours          | the same day     |
| 3     | Something is wrong, and there is a way around it                                                | next working day | when it is fixed |

For level 1 and 2: write down times and what you did from the first minute. Look at the logs in Vercel, or with `clipbomber logs app` (each line has a `requestId`, which the panel shows with an error) and at the history in the panel. Afterwards, write half a page: what happened, why, what stops it next time. Look for causes, not for somebody to blame.

## The site is under attack

Many requests at once, high costs, or a site that hardly answers.

**On a server of your own:** `clipbomber logs caddy 1000` shows who asks for what. Block an address with `ufw prepend deny from <address>`, or in the firewall of Hostinger (Security, Firewall), which stops it before it reaches the server. If it comes from everywhere, no single server withstands it: write to the support of Hostinger, and think about a service in front such as Cloudflare. That needs a change in `deploy/caddy/Caddyfile` (`trusted_proxies`) first, or all visitors look like one and share the limits. `clipbomber stop` takes the site down.

**On Vercel**, in this order, all under **Firewall**, names may differ:

1. **Attack Challenge Mode** (also "Attack Mode"): on. Browsers have to pass a short check, known search engines get through. It works at once and ends by itself after the time you choose, at most 24 hours.
2. Block what stands out in the traffic: an address, a country, a user agent, a path.
3. Add a rate limit rule for `/api/` and `/admin`, if the plan has it.
4. **Settings, Billing, Spend Management:** an amount at which Vercel warns or pauses the project. Set this up before there is an attack.
5. The kill switch in the panel stops the pages, but every request still reaches a function. Against an attack, **Pause Project** in the settings of the project is the harder stop. Nobody sees the site then, and the panel is closed as well.

Somebody tries passwords: the history in the panel shows "A login of … failed". The limits slow this down by themselves. If an account was hit, change its password and look at its devices under "Your account".

Spam through the form: 10 messages in 10 minutes for each address are the limit. If it goes on, use step 1 or 2.

## Data got out, or somebody was in

1. **Stop it.** Take the account away (Team, switch it off), or end every session: `delete from sessions;`. If you do not know how they came in, pause the project.
2. **Keep what shows what happened.** On a server of your own, do not switch it off. The logs are in its journal for 180 days: `journalctl --since "2026-12-01" > logs.txt`, and copy this file to your computer. A snapshot in the dashboard of Hostinger keeps the whole server as it is, but only for one day. On Vercel, save the logs now, because it keeps them only for a short time (hours or days, depending on the plan). Export the history: `select * from audit_log where at > '…'`. Do not delete anything.
3. **Replace the secrets** that may be known, see below.
4. **Find out** whose data it was, which, how many people, since when.
5. **Tell the owner,** who decides together with a lawyer what has to be reported.
6. Close the hole, then open the site again.

### Duties in India

This is no legal advice, and rules change. Ask a lawyer now, not on the day it happens, and check the pages of the authorities.

- **CERT-In:** its directions of 28 April 2022 ask companies to report many kinds of incidents, such as a break-in or a leak of data, **within 6 hours** after noticing them. The form and the addresses are on cert-in.org.in. A first report may be incomplete and is completed later. The same directions ask to keep logs for 180 days. A server of your own does that (`deploy/systemd/journald.conf`), and the privacy policy says so. Vercel keeps them for a much shorter time, so ask the lawyer whether this applies here. If so, connect a log drain in Vercel.
- **Digital Personal Data Protection Act, 2023, and its Rules of 2025:** when personal data is affected, they ask to inform the people concerned and the Data Protection Board of India without delay, and to send the Board the details within 72 hours. They come into force in steps, and as far as we know the duties about breaches start in 2027. Let the lawyer say from when they count for you.
- **Contracts:** some clients ask in theirs to be told within a certain time.
- **People in the European Union or other countries** have rules of their own, for example 72 hours for the authority in the EU.

What to have ready: when it began and was noticed, what kind of data and about how many people, what was done, whom to ask, and what people should do themselves.

## Backups

**On a server of your own**, this happens every night at 2:10 in India, and `clipbomber status` shows the newest one: the database is saved and encrypted, put into an empty database next to the real one, and every table is compared. `clipbomber logs night` says how many rows there were and how long it took. The files stay in `/opt/clipbomber/backups` for 30 days. They are on the same disk as the database, so they help after a mistake and not after a fire. For that, there are the backups of the whole server at Hostinger, weekly or daily, which also hold the uploaded files. Copy a file to another place now and then: `scp root@<server>:/opt/clipbomber/backups/<file> .`

**On Vercel**, `.github/workflows/backup.yml` saves the database every night at about 2:15 in India, encrypts it, restores it into an empty database and compares every table. The summary of the run says how many rows there were and how long it took. The files are kept for 30 days.

Set it up once:

1. The repository has to be **private**. In a public one, everybody could download the files, so the job refuses. Three things change with that:
   - Vercel may deploy a private repository only when the author of the commit belongs to your Vercel account or team. Make a small change afterwards and see whether it is deployed.
   - Code scanning is not free for private repositories. Set the repository variable `NO_CODEQL` to `1`, unless you pay for it. GitHub also stops looking for secrets; the commit hook and CI go on doing that.
   - The minutes of GitHub Actions are counted. The checks here need about 600 of the free ones a month.
2. GitHub, Settings, Secrets and variables, Actions, New repository secret: `BACKUP_DATABASE_URL` (the direct address of the database, in Neon the one without "-pooler") and `BACKUP_PASSPHRASE` (at least 20 random characters).
3. Save the passphrase in the password manager of the owner as well. **Without it no backup can be opened, by nobody.**
4. Actions, Backup, Run workflow. Both parts have to be green.

What is **not** in it: sessions, open links and counters, on purpose. And **the uploaded files themselves**, which are in Vercel Blob. Keep the originals of your videos somewhere else.

For Vercel:

|                                     | Goal     | Where it comes from                                                                                             |
| ----------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| How much work may be lost (RPO)     | 24 hours | One backup every night. The history of Neon goes back to the minute, as far as the plan keeps it                |
| How long until it works again (RTO) | 2 hours  | The restore itself takes seconds to minutes. The rest is finding the file, changing the settings and a redeploy |

These are goals and not promises. Try a restore twice a year and write down how long it took.

## Restore a backup

**On a server of your own:** `clipbomber backups` lists them, `clipbomber restore <file>` puts one back. It saves the way it is now first, and goes back to that by itself if the file cannot be read. If the whole server is lost, put back the newest backup in the dashboard of Hostinger (Backups & Monitoring). It is a week old at most, or a day with daily backups.

**On Vercel**, first look whether Neon can take the database back to a time before the mistake (in Neon: Backup & Restore, names may differ). This is faster and loses less.

From a backup, always into a **new and empty** database, so that nothing is lost if it goes wrong:

1. GitHub, Actions, Backup, the run of the right night, download the file at the bottom and unpack it.
2. Make a new database in Neon. If the app uses the limited role, create it there first, see "A role that may do less" in [backend.md](backend.md).
3. `pg_dump` and `pg_restore` of the same version as the database, or a newer one, have to be installed. Then:
   ```
   read -rs BACKUP_PASSPHRASE && export BACKUP_PASSPHRASE
   node scripts/restore.mjs clipbomber.dump.enc
   ```
   It refuses a database that has tables. It compares every table with the backup and says so at the end.
4. Let `DATABASE_URL` and `DATABASE_URL_UNPOOLED` in Vercel point to the new database, and redeploy.
5. `APP_SECRET` has to be the one from the time of the backup. With another one, the second steps of the logins and the bank details cannot be read.
6. Everybody logs in again. Check the newest invoice and the newest enquiry. Delete the old database only after some days.

A backup brings back what was deleted since then. If somebody asked for their data to be deleted, delete it again.

## Replace a secret

When it may be known to somebody, and when a person leaves who knew it.

**On a server of your own**, `clipbomber set <name>` changes one and starts the website again with it. Instead of the steps for `APP_SECRET` below: `clipbomber set APP_SECRET_PREVIOUS` with the old one (`clipbomber secrets` shows it), `clipbomber set APP_SECRET` with a new one (`openssl rand -hex 48`), then `clipbomber tools node scripts/replace-secret.mjs`. After two days, `clipbomber set APP_SECRET_PREVIOUS` with nothing. Keep the old `APP_SECRET` in the password manager for 30 days. After restoring a backup from before the change, set it as `APP_SECRET_PREVIOUS` once more, run `replace-secret.mjs`, and take it away again. After a new `BACKUP_PASSPHRASE`, old backups still need the old one.

**On Vercel**, redeploy after each change:

| Secret                                | How                                                                                                                                                                                            | What happens                                                                               |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `APP_SECRET`                          | See below                                                                                                                                                                                      | Nobody is logged out                                                                       |
| `CRON_SECRET`                         | Write a new one into Vercel                                                                                                                                                                    | Nothing                                                                                    |
| `SETUP_CODE`                          | Delete it. It is only needed once                                                                                                                                                              | Nothing                                                                                    |
| Password of the database              | In Neon, reset the password of the role. If the connection comes from the Vercel Marketplace, rotate it there, and check that `DATABASE_URL` has changed. Then `BACKUP_DATABASE_URL` on GitHub | The site shows the last pages it knows, and the panel is closed until the redeploy is done |
| `BLOB_READ_WRITE_TOKEN`               | In Vercel, open the Blob store, make a new token                                                                                                                                               | Uploads that are running stop                                                              |
| `RESEND_API_KEY`                      | At resend.com, make a new one, change it in Vercel, delete the old one                                                                                                                         | Nothing. Emails that fail are tried again                                                  |
| `BACKUP_PASSPHRASE`                   | Change it on GitHub                                                                                                                                                                            | Old files still need the old one. Keep it for 30 days                                      |
| Password of a person                  | Your account, Password. Or an owner makes a link under Team                                                                                                                                    | All other devices are logged out                                                           |
| Login of GitHub, Vercel, Neon, Resend | Change the password there, look at devices and tokens, use a second step                                                                                                                       |                                                                                            |

`APP_SECRET` encrypts the second steps of the logins, the bank details and the waiting emails:

1. In Vercel, write the old one into `APP_SECRET_PREVIOUS` and a new one into `APP_SECRET`. Redeploy. The app now writes with the new one and reads both.
2. With both in the environment, run `node scripts/replace-secret.mjs`. It says how many values it encrypted again.
3. Delete `APP_SECRET_PREVIOUS` after two days, and redeploy. Until then, answers that are kept for repeated requests may need it.

If a secret was committed: replace it first. Taking it out of the history of Git does not help, because somebody may have it already.

## Nobody can log in as owner

1. Lost phone: "I do not have my phone" on the login page, and one of the recovery codes.
2. Lost phone and codes: another owner opens Team, the person, "Lost the phone".
3. Forgotten password: "Forgot your password?", or another owner makes a link under Team.
4. No owner left. Make sure that it is the owner who asks, by a call to a number you already know. Then:
   ```
   node scripts/new-owner.mjs name@company.com "Full Name"
   ```
   On a server of your own: `clipbomber new-owner name@company.com "Full Name"`. It prints the end of an address, or there the whole one, which works once and for one hour. Put it behind the address of the website and give it only to this person. The old password, the second step and all sessions of the account are gone. The history shows that this was done.

## The kill switch does not go off

The panel stays open while the site is off: `/admin`, Kill switch. If the panel does not work either:

```
update site_parts set value = jsonb_set(value, '{isOffline}', 'false'), version = default where key = 'switches';
```

Every page is back after an hour at the latest, or at once after `clipbomber restart`. The other switches stay as they were.

## A job has failed

Emails and messages to `FORM_ENDPOINT` are tried 6 times, with longer and longer pauses. Nothing runs by itself in between: waiting jobs run after the next login, invitation or enquiry, and every night. After the sixth time they are "dead":

```
select id, kind, attempts, last_error, created_at from jobs where status = 'dead';
update jobs set status = 'waiting', attempts = 0, run_after = now() where id = '…';
```

## Somebody asks what we know about them, or wants it deleted

1. Make sure that it is them.
2. Search their name, phone and email under Enquiries and Clients. "Download a copy" under History and backup has everything in one file.
3. Deleting an enquiry in the panel hides it at once and removes it after 90 days. To remove it now: `delete from leads where id = '…' and deleted_at is not null;`. A deleted client goes after 90 days as well. To remove one sooner, do the same with `clients`.
4. Invoices have to be kept for years under the tax rules. Ask the accountant before you delete one.
5. In backups it is gone after 30 days.
