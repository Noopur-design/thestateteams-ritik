# The website on a VPS of Hostinger

One command puts everything on your own server: the website, the panel with accounts, the database, the videos, HTTPS and a backup every night. It takes about 30 minutes, most of it waiting, and an iPad is enough. The website on Vercel stays as it is until you take it down.

The names of buttons are those that the help pages of Hostinger had in December 2026. If one looks different, search for the word in the menu on the left.

## What you need

- A VPS of Hostinger. **KVM 1** (4 GB of memory) is enough to start, **KVM 2** (8 GB) has room to grow. Normal web hosting (Single, Premium, Business) does not work for this.
- A domain, if you have one. Without one, the server has an address of its own that works as well, and you can change it later.
- A password manager, for example the app Passwords on your iPad, and an authenticator app on your phone.

If you made anything in the demo of the panel that you want to keep, write it down or download it there first (History and backup). The new panel starts empty.

## 1. Set up the server

1. Open the dashboard of Hostinger (hPanel), then **VPS**, and start the setup of the new server.
2. Location: **India**. Visitors in India then get the pages faster. This cannot be changed later.
3. Operating system: **Plain OS**, then **Ubuntu 24.04**. Nothing from the lists "Docker Application", "Control Panel" or "Application": those take the place that the website needs.
4. Choose a long password for `root` and save it in your password manager.

Is this a server that you have used before? Then choose the system anew: **VPS**, **Manage**, **OS & Panel**, **Operating System**, **Plain OS**. This deletes everything on it.

## 2. Point your domain to the server

Skip this step if you have no domain yet.

1. Open **VPS**, then **Manage**. The overview shows the **IPv4 address** of the server, four numbers with dots. Copy it.
2. Open the DNS settings of the domain. If you bought it at Hostinger: **Domain portfolio**, **Manage** next to the domain, **DNS / Nameservers**. If not, do it where you bought it.
3. Delete all records of the types **A**, **AAAA** and **CNAME** that have the name `@` or `www`. Do not touch the others: `MX` and `TXT` belong to your emails.
4. Add two new ones: type **A**, name `@`, and type **A**, name `www`. Both point to the address of the server.

It takes from a few minutes to a day until this works everywhere. If the domain is at Cloudflare, switch the orange cloud off for both ("DNS only").

## 3. Install the website

1. Open **VPS**, **Manage**, and press **Web console**. A black window opens in a new tab. If nothing opens, allow pop-ups for this page. If it asks for a login, the name is `root`, and the password does not show while you type it.
2. Copy this line, paste it into the window and press Enter:

   ```
   bash <(curl -fsSL https://raw.githubusercontent.com/Noopur-design/thestateteams-ritik/main/deploy/install.sh)
   ```

3. It asks for the address of the website. Type your domain, with or without www, whichever people should see. If you have none yet, press Enter to use the address of the server.
4. Wait about 10 minutes. Leave the window open.

Hostinger does not recommend this window for phones, because it is hard to read there. On an iPad or a computer it works better. If the window closes, open it again and paste the same line.

If the installation stops, it says why and what to do. Running the same line again does no harm and goes on where it stopped.

## 4. Make your account

1. At the end, the window shows the address and a **setup code**. Open the address with `/admin` at the end.
2. Type the setup code, your name, your email address and a new password with at least 12 characters.
3. Scan the picture with the authenticator app, type its six digits, and save the ten recovery codes in your password manager.
4. In the black window, type `clipbomber secrets` and save what it shows in your password manager as well. Without these two, nobody can read your backups on another server.

Do this right away: until there is an account, whoever knows the setup code can make the first one.

## 5. Check that it works

- [ ] Change a word under "Pages and text" and publish it. Another device shows it within seconds.
- [ ] Upload a short video under "Uploads".
- [ ] Send the contact form once yourself. It is in the panel under "Enquiries".
- [ ] Type `clipbomber status` in the black window. It says "works".
- [ ] Open your domain with www and without it, both with `https://` in front. If one of them shows an error, type `clipbomber domain` with your address once more, for example `clipbomber domain www.example.com`.
- [ ] Open **VPS**, **Manage**, **Backups & Monitoring**, **Snapshots & Backups**. Hostinger saves the whole server every week and keeps the last two. Daily backups cost extra. They are worth it for a business: if the server is ever lost, the backups on it are lost as well, and only Hostinger's are left.
- [ ] Take the website down at Vercel (project, Settings, General, Pause Project), so that there are not two of them.

## What you may need later

Open the black window as in step 3 and type:

| You want to                                        | Type                                                                       |
| -------------------------------------------------- | -------------------------------------------------------------------------- |
| see whether everything is fine                     | `clipbomber status`                                                        |
| change the address, e.g. when you bought a domain  | `clipbomber domain www.example.com`                                        |
| go back, because a new version is broken           | `clipbomber rollback`                                                      |
| take the website down, and bring it back           | `clipbomber stop`, `clipbomber start`                                      |
| save the database now, for example before big work | `clipbomber backup`                                                        |
| get in again when no owner can log in              | `clipbomber new-owner your@email.com`                                      |
| make the repository on GitHub private              | `clipbomber key`, do what it says, and only then make it private on GitHub |
| see everything it can do                           | `clipbomber help`                                                          |

### Emails

Without them, invitations and links for a new password are shown in the panel, and you send them yourself, for example on WhatsApp. That works well for a small team. For emails:

1. Make an account at resend.com and add your domain there. Put the DNS records that it shows next to the ones you have, and wait until it says "Verified".
2. Make an API key there. In the black window, type `clipbomber set RESEND_API_KEY` and paste it.
3. Type `clipbomber set EMAIL_FROM`, with a value exactly like this: `ClipBomber <team@your-domain.com>`
4. Try it: log out, press "Forgot your password?" and type your address. The page says the same whether it works or not. Only the email in your inbox counts.

If nothing comes, type `clipbomber set RESEND_API_KEY` and press only Enter. The panel then shows the links again.

### New versions

They come by themselves: every change on `main` at GitHub is online after 5 to 10 minutes. If a new version cannot be built or does not start, the old one goes on, and `clipbomber status` says so. If you would rather decide yourself: `clipbomber auto off`, and then `clipbomber update` whenever you want.

Protect your login at GitHub with a second step. Whoever can change the code there can change your server.

## If something does not work

| You see                                     | What to do                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| "… points to …, which is another server"    | Step 2: an old record is still there, or the change needs more time. Take the address of the server for now, and change it later                                                                                                                                                                                   |
| "Another program on this server …"          | The server has a panel or a template on it. Choose Ubuntu 24.04 anew, see step 1. This deletes everything on it                                                                                                                                                                                                    |
| The browser warns that the site is not safe | Wait two minutes. If it stays, look under **VPS**, **Manage**, **Security**, **Firewall**. If one is switched on there, it has to accept HTTP (80), HTTPS (443) and SSH (22). Then type `clipbomber restart` and wait two minutes. Still there: `clipbomber logs caddy`, and send the last lines to your developer |
| "Back in a moment" for more than 5 minutes  | `clipbomber restart`. If that does not help: `clipbomber logs app`, and send the last lines to your developer                                                                                                                                                                                                      |
| A change on GitHub does not show            | Wait 10 minutes, then `clipbomber status`. It says whether that version was left out. `clipbomber update` tries it again and shows what is wrong                                                                                                                                                                   |
| The code of the authenticator is refused    | Set the time of your phone to automatic. If you loaded the page again after scanning the picture, delete ClipBomber in the app and scan it once more                                                                                                                                                               |
| "Disk … % full", more than 85               | Take a larger plan at Hostinger, which keeps everything on the disk. Deleting videos under "Uploads" helps only much later: a file goes 30 days after the last of the 30 kept versions that still has it                                                                                                           |

## For developers

Everything is in `/opt/clipbomber`: `app/` is this repository, `settings.env` holds the passwords and keys, `backups/` the encrypted backups of the last 30 days, `state/` which version is online. The parts are in [deploy/](../deploy): `install.sh` for a new server, `clipbomber` for everything after that, `compose.yaml` with Caddy, the app and PostgreSQL. What to do in an emergency is in [runbooks.md](runbooks.md).

- Only Caddy (80, 443) and SSH can be reached from outside. The app listens on this server only, and the database has no way out at all.
- An update builds the image on the server, saves the database, runs the migrations and starts the new version. Requests wait in Caddy for these seconds. The version before stays on the disk for `clipbomber rollback`.
- Every night at 2:10 in India: a backup, a test that puts it into an empty database and compares every table, and the daily job of the app. Repairs of Ubuntu come by themselves, with a restart at 3:45 if one is needed. Docker is not among them: run `apt update && apt upgrade` a few times a year.
- Logs are in the journal of the server for 180 days: `clipbomber logs`, or `journalctl CONTAINER_NAME=clipbomber-app-1`.
- To move to another server: install it there and press Enter at the question, so that it gets the address of the server. On the old one, `clipbomber stop` and then `clipbomber backup`. Copy this backup into `backups/` of the new one and give it to the user 1000, set the old `BACKUP_PASSPHRASE` and `APP_SECRET` there with `clipbomber set`, then `clipbomber restore <file>`. Copy the uploads from the volume `clipbomber_uploads`. When everything is there, point the DNS to the new server, and then `clipbomber domain <address>`.
