# Connect the database on Vercel

For a server of your own, such as a VPS of Hostinger, there is [hostinger-vps.md](hostinger-vps.md) instead. Nothing on this page is needed then.

After these steps the panel at `/admin` has its own accounts, and what you publish shows for every visitor. It takes about 30 minutes, and an iPad is enough. The website stays online the whole time.

The names of buttons are from December 2026. Vercel changes its screens now and then, so a button may be called a little different or be in another place. Such steps are marked with **(may look different)**.

## What you need

- Your login for Vercel, where the website runs.
- A password manager, for example the app Passwords on your iPad. You will save three secret texts in it.
- An authenticator app on your phone, for example Google Authenticator, Microsoft Authenticator or Passwords on an iPhone. It shows a code of six digits for the login.
- A look at the prices. Vercel and the database (Neon) both have free plans with limits. The free plan of Vercel is only for private, non-commercial websites, so a company needs a paid one.

If you have made anything in the demo that you want to keep, open the demo first: History and backup, Backup, "Download the backup". The new panel starts empty and cannot open this file by itself. Your developer can help, or you type the few things that matter again.

## 1. Make the database

1. Open vercel.com, log in, and open the project of the website.
2. Open **Storage**, then **Create Database** or **Create Storage** **(may look different)**.
3. Choose **Neon** (it says "Postgres" next to it) and go on. If you are asked to accept the terms of Neon, read and accept them.
4. For the region, choose **Singapore**. The website runs there as well, so the two are close together. This cannot be changed later.
5. Choose a plan. The free one is enough to start. It has a limited number of hours a month. If the panel says one day that the database does not answer, look here first: the hours may be used up, and then you need the next plan.
6. Give it a name, for example `clipbomber`, and create it.
7. Connect it to the project of the website. When you are asked for environments, leave only **Production** ticked. **(may look different)** This way, test versions of the website never touch your data.
8. If there is a field for a prefix, leave it empty.

## 2. Make the storage for videos and pictures

1. Open **Storage** in the same project again, then **Create Storage**, and choose **Blob**.
2. Set the access to **Public**. Visitors have to be able to see the videos. Files get long random names that nobody can guess.
3. Choose **Singapore** as the region, if you are asked.
4. Tick **Add a read-write token env var to this connection**. **(may look different)** Without this tick, uploads do not work.
5. Give it a name and create it. For the environments, leave only **Production** ticked.

If you missed the tick: open the storage, then **Projects**, the three points next to your project, **Update Project Connection**, tick it there and save.

## 3. Load the website again

Vercel gives new settings only to a new version of the website:

1. Open **Deployments** in the project.
2. At the newest one that says "Production", tap the three points, then **Redeploy**, and confirm.
3. Wait until it says **Ready**, about two minutes.

Do the same whenever this page says "redeploy".

## 4. Add the secret texts

1. Open your website with `/admin` at the end. The panel says that one setting is missing, `APP_SECRET`, and shows a long random text that your browser made just now.
2. Copy the text and save it in your password manager under the name `APP_SECRET`. Never send it to anybody, and never change it by yourself: it protects the logins and your bank details.
3. In Vercel, open **Settings**, then **Environment Variables**, and add one: the name is `APP_SECRET`, the value is the text. Tick only **Production**. If there is a switch called **Sensitive**, switch it on. Save.
4. Go back to `/admin` and load the page again. It shows a new random text. Save this one under the name `CRON_SECRET`, in your password manager and in Vercel, in the same way. It lets Vercel start the work of every night, such as deleting files that nobody needs.
5. Add a third one with the name `SETUP_CODE`. The value is a code that you make up, with at least 12 letters and numbers. You type it once in the next step.
6. Redeploy, as in step 3.

## 5. Make your account

1. Open `/admin` again. It says "Welcome to your panel".
2. Type the setup code, your name, your email address and a new password with at least 12 characters. A sentence that only you know is a good password.
3. Now the panel shows a square picture. Open the authenticator app on your phone, tap the plus and scan the picture. The app shows six digits, which you type into the panel together with your password.
4. The panel shows ten recovery codes. **Save them** in your password manager or print them. With one of them you get in if you lose your phone. You see them only this one time.
5. In Vercel, open **Settings**, **Environment Variables**, and delete `SETUP_CODE`. It is not needed any more.

Do step 5 soon after step 4: until there is an account, whoever knows the setup code can make the first one.

## 6. Check that it works

- [ ] In the panel, change a word under "Pages and text" and publish it. Open the website on another device: the new word is there within a few seconds.
- [ ] Upload a short video under "Uploads".
- [ ] Send the contact form of the website once yourself. The enquiry is in the panel under "Enquiries".
- [ ] Under Settings, fill in your address and the details for invoices.
- [ ] Under Team, add a second owner you trust, for example your partner. If you both lose your login, only a developer can help.

## 7. Two things for your developer

- **A copy of the database every night.** It is prepared and needs two secrets on GitHub, see "Backups" in [runbooks.md](runbooks.md). Until this is done, the only safety net is what Neon keeps by itself, which on the free plan is not long.
- **Emails.** Without them, invitations and links for a new password are shown in the panel, and you send them yourself, for example on WhatsApp. For emails you need an account at resend.com and your own domain. The settings are called `RESEND_API_KEY` and `EMAIL_FROM`.

## If something does not work

| The panel says                                | What to do                                                                                                                                                                                   |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Log in to the panel" with a demo account     | The website does not know the database yet. Check that it is connected to **Production**, then redeploy                                                                                      |
| "One setting is missing"                      | Do what the page says. If you have just added the setting, redeploy                                                                                                                          |
| "It is connected, but its tables are missing" | Redeploy. If it stays, open the newest deployment, copy the lines in red and send them to your developer                                                                                     |
| "The database does not answer"                | Wait a minute. If it stays, open Storage in Vercel and look whether the database is paused or over its limit                                                                                 |
| "This is not the setup code"                  | Compare it with the one in Vercel. After changing it there, redeploy                                                                                                                         |
| The code of the app is refused                | Set the time of your phone to automatic, and wait for the next code. If you loaded the page again after you scanned the picture, delete ClipBomber in the app and scan the picture once more |
| "There is no storage for files yet"           | See the tick in step 2, then redeploy                                                                                                                                                        |

To go back to the demo at any time: remove the connection of the database in Vercel under Storage, and redeploy. Your data stays in the database.
