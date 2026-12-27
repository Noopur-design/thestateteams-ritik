// Refuses passwords and keys in lines that are about to be added.
//
//   node scripts/find-secrets.mjs --staged        what is about to be committed
//   node scripts/find-secrets.mjs origin/main     what this branch adds to another one
import { execFileSync } from "node:child_process";

const patterns = [
  ["a private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["a key of AWS", /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["a token of GitHub", /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],
  ["a token of Vercel Blob", /\bvercel_blob_rw_[A-Za-z0-9_]{20,}/],
  ["a key of Resend", /\bre_[A-Za-z0-9]{6,}_[A-Za-z0-9]{16,}\b/],
  ["a key of Stripe, Slack or Google", /\b([sr]k_live_[A-Za-z0-9]{16,}|xox[abprs]-[A-Za-z0-9-]{10,}|AIza[A-Za-z0-9_-]{35})\b/],
  // Passwords on this computer are no secret
  ["the password of a database", /\bpostgres(ql)?:\/\/[^\s:@/]+:(?!(local-[a-z]+|\$\{?[A-Za-z_]+\}?|<[^>]+>|…|\.\.\.)@)[^\s:@/]+@(?!localhost|127\.0\.0\.1)/],
  [
    "a value of a secret setting",
    /\b(APP_SECRET|APP_SECRET_PREVIOUS|CRON_SECRET|SETUP_CODE|BACKUP_PASSPHRASE)\s*[=:]\s*["']?(?!["']|[\w-]*(for-tests|for-this-computer|local))[A-Za-z0-9+/_-]{20,}/,
  ],
];
const files = /(^|\/)\.env(?!\.example$)[^/]*$|\.(pem|p12|pfx|dump|enc)$|(^|\/)id_(rsa|ed25519)$/;

const against = process.argv[2] ?? "--staged";
const diff = execFileSync("git", ["diff", against === "--staged" ? "--cached" : `${against}...HEAD`, "--unified=0", "--no-color", "--diff-filter=ACMR"], {
  encoding: "utf8",
  maxBuffer: 256 * 1024 * 1024,
});

const found = [];
let file = "";
let line = 0;
for (const text of diff.split("\n")) {
  if (text.startsWith("+++ ")) {
    file = text.slice(4).replace(/^b\//, "");
    if (files.test(file)) found.push(`${file}: this kind of file does not belong into the repository`);
  } else if (text.startsWith("@@")) line = Number(text.match(/\+(\d+)/)?.[1] ?? 0);
  else if (text.startsWith("+")) {
    // The value itself is never printed, because logs are kept
    for (const [name, pattern] of patterns) if (pattern.test(text)) found.push(`${file}:${line}: this looks like ${name}`);
    line++;
  }
}
if (found.length) {
  console.error(`${found.join("\n")}\n\nTake it out, and if it was a working secret, replace it: see docs/runbooks.md.`);
  process.exit(1);
}
console.log("No secrets found.");
