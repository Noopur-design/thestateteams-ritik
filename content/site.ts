/**
 * The company itself: name, contact details and links. The header, footer, contact page and link previews all read from here.
 *
 * Fields that are still empty are left out of the site. Fill one in, and its link appears.
 */
export const site = {
  name: "ClipBomber",
  tagline: "One video. Multiple moments. More content.",
  /** For the footer, search results and link previews */
  description: "A short-form video editing agency for creators, brands and media teams.",

  /** TODO: the address of the live site, e.g. "https://www.example.com". Link previews need it to find their picture. */
  url: "",
  /** TODO: set this to true once the real content is in place. Until then search engines are asked to stay away. */
  isSearchable: false,

  /** The CB mark. The header adds the "ClipBomber" wordmark next to it. */
  logo: { src: "/assets/brand/cb-mark.png", width: 900, height: 801 },
  icon: "/assets/brand/cb-icon-512.png",
  touchIcon: "/assets/brand/cb-icon-512.png",
  /** 1200 × 630, shown when somebody shares a link to the site */
  sharePicture: { url: "/assets/brand/share.jpg", width: 1200, height: 630 },

  contact: {
    /** TODO: the email address for enquiries */
    email: "",
    /** TODO: the phone number, written the way visitors should see it */
    phone: "",
    /**
     * TODO: the WhatsApp number with the country code, e.g. "+91 98765 43210".
     * Once it is filled in, every "Discuss Your Project" button opens a WhatsApp chat, and a WhatsApp button floats on every page.
     */
    whatsapp: "",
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
