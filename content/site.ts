/**
 * The company itself: name, contact details and links. The header, footer, contact page and link previews all read from here.
 *
 * Fields that are still empty are left out of the site. Fill one in, and its link appears.
 */
export const site = {
  name: "ClipBomber",
  tagline: "One video. Multiple moments. More content.",
  /** For the footer, search results and link previews */
  description: "AI-powered short-form content production for creators, brands and agencies.",

  /** TODO: the address of the live site, e.g. "https://www.example.com". Link previews need it to find their picture. */
  url: "",
  /** TODO: set this to true once the real content is in place. Until then search engines are asked to stay away. */
  isSearchable: false,

  /** TODO: replace the files in public/assets/brand/ with the final logo. Change the size here if its shape is different. */
  logo: { src: "/assets/brand/logo.svg", width: 199, height: 42 },
  icon: "/assets/brand/icon.svg",
  touchIcon: "/assets/brand/apple-icon.png",
  /** 1200 × 630, shown when somebody shares a link to the site */
  sharePicture: { url: "/assets/brand/share.jpg", width: 1200, height: 630 },

  contact: {
    /** TODO: the email address for enquiries */
    email: "",
    /** TODO: the phone or WhatsApp number, written the way visitors should see it */
    phone: "",
  },

  /** TODO: the full addresses of the company's own profiles, e.g. "https://www.instagram.com/…" */
  social: {
    instagram: "",
    youtube: "",
    linkedin: "",
  },
};

/** Whether visitors can write or call us directly */
export const hasContactDetails = Boolean(site.contact.email || site.contact.phone);
