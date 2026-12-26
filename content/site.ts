/**
 * TODO: once the domain is connected, the exact address that visitors end up on, with or without www, e.g. "https://www.example.com".
 * While it is empty, the address that Vercel gives the site is used.
 */
const ADDRESS: string = "";

/**
 * The company itself: name, contact details and links. The header, footer, contact page and link previews all read from here.
 *
 * Fields that are still empty are left out of the site. Fill one in, and its link appears.
 */
export const site = {
  name: "ClipBomber",
  /** For the footer, search results and link previews */
  description: "A video clipping agency in India for creators, brands and media teams.",

  /** The address of the live site, for link previews and search engines */
  url: ADDRESS || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ""),
  /** TODO: set this to true once the real content is in place. Until then search engines are asked to stay away. */
  isSearchable: false,

  /** The mark in a rounded square. The mark itself is drawn in components/icons/LogoMark.tsx. */
  icon: "/assets/brand/icon.svg",
  touchIcon: "/assets/brand/icon-180.png",
  /** 1200 × 630, shown when somebody shares a link to the site */
  sharePicture: { url: "/assets/brand/share-picture.jpg", width: 1200, height: 630, alt: "ClipBomber, a video clipping agency in India" },

  contact: {
    /** TODO: the email address for enquiries */
    email: "",
    /** The phone number, written the way visitors should see it */
    phone: "+91 83681 19569",
    /**
     * The WhatsApp number, with the country code. Every "Discuss Your Project" button opens a chat with it,
     * and a WhatsApp button floats on every page. Leave it empty to send visitors to the contact form instead.
     */
    whatsapp: "+91 83681 19569",
    /** TODO: the address of the office, on one line */
    address: "",
  },

  /**
   * Stand-ins for the email address and the office above, shown in the footer and on the contact page while those are empty.
   * They are plain text without a link, and search engines never get them.
   */
  examples: {
    email: "hello@example.com",
    address: "Office 101, Example Tower, Example Road, Example City 000000, India",
  },

  /** TODO: the full addresses of the company's own profiles, e.g. "https://www.instagram.com/…" */
  social: {
    instagram: "",
    youtube: "",
    linkedin: "",
  },
};

/** Whether visitors can write or call us directly */
export const hasContactDetails = Boolean(site.contact.email || site.contact.phone || site.contact.whatsapp);

/** Search engines get a list of our pages only once they are allowed in and the address of the site is known */
export const isListed = site.isSearchable && !!site.url;
