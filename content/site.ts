/**
 * The company itself: name, contact details and links. The header, footer, contact page and link previews all read from here.
 *
 * Fields that are still empty are left out of the site. Fill one in, and its link appears.
 */
export const site = {
  name: "ClipBomber",
  /** For the footer, search results and link previews */
  description: "A short-form video editing agency for creators, brands and media teams.",

  /** TODO: the address of the live site, e.g. "https://www.example.com". Link previews need it to find their picture. */
  url: "",
  /** TODO: set this to true once the real content is in place. Until then search engines are asked to stay away. */
  isSearchable: false,

  /** The CB mark. The header adds the "ClipBomber" wordmark next to it. */
  logo: { src: "/assets/brand/cb-mark.webp", width: 128, height: 114 },
  icon: "/assets/brand/cb-icon-64.png",
  touchIcon: "/assets/brand/cb-icon-180.png",
  /** 1200 × 630, shown when somebody shares a link to the site */
  sharePicture: { url: "/assets/brand/share.jpg", width: 1200, height: 630 },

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
