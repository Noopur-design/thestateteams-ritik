import "server-only";

/** Settings from the hosting, see .env.example. Read when they are needed, so that a build works without them. */
const read = (name: string) => process.env[name]?.trim() || undefined;

export const env = {
  get databaseUrl() {
    return read("DATABASE_URL");
  },
  /** Signs, hashes and encrypts. At least 32 characters. */
  get secret() {
    return read("APP_SECRET");
  },
  /** While the secret is being replaced: what was encrypted with the old one can still be read */
  get previousSecret() {
    return read("APP_SECRET_PREVIOUS");
  },
  /** Has to be typed when the first account is made, so that no stranger is faster */
  get setupCode() {
    return read("SETUP_CODE");
  },
  get cronSecret() {
    return read("CRON_SECRET");
  },
  get blobToken() {
    return read("BLOB_READ_WRITE_TOKEN");
  },
  /** Without that token, uploads are kept in this folder */
  get uploadsDir() {
    return read("UPLOADS_DIR") ?? ".data/uploads";
  },
  get resendKey() {
    return read("RESEND_API_KEY");
  },
  get emailFrom() {
    return read("EMAIL_FROM");
  },
  get formEndpoint() {
    return read("FORM_ENDPOINT");
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
  /** How many proxies of our own stand in front, outside of Vercel. 0: nobody may tell us an address. */
  get trustedProxies() {
    return Number(read("TRUSTED_PROXIES") ?? 0);
  },
  /** The image from the Dockerfile, set up by deploy/. It keeps its own logs, and its owner has the command `clipbomber`. */
  get isOwnServer() {
    return !!read("OWN_SERVER");
  },
  get isOnVercel() {
    return !!process.env.VERCEL;
  },
};

/** With a database, the panel has accounts and changes hold for every visitor. Without one, there is only the demo. */
export const isLive = () => !!env.databaseUrl;
