# Security

## Report a problem

Please do not open a public issue. Use **Security, Report a vulnerability** on the page of this repository on GitHub, so that only the maintainers read it. If that button is not there, use the contact page of the website and write only that it is about security, without details.

Say what you found, how to repeat it, and what somebody could do with it. We answer as soon as we can, and tell you when it is fixed. Please give us time to repair it before you write about it.

Please do not look at data of other people, do not change or delete anything, do not send many requests, and do not try to trick people who work here. We are grateful for every report that keeps to this.

## What is supported

Only the version that is online, which is the newest one on `main`.

## For everybody who works on this

- How it is protected is in [docs/backend.md](docs/backend.md). What to do in an emergency is in [docs/runbooks.md](docs/runbooks.md).
- Secrets are only in the settings of the hosting and in a password manager. The hook before each commit and the checks on GitHub look for them. If one was committed, replace it first.
- No data of clients on your own computer, in tests, in screenshots or in issues. `npm run db:seed` makes examples.
- Use a second step for GitHub, Vercel, Neon and Resend.
