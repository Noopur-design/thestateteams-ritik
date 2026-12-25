export type Plan = {
  name: string;
  text: string;
  /** Dollars per month. Without a price the plan says "Talk to us". */
  price?: number;
  features: string[];
  button: { href: string; label: string };
};

export const plans: Plan[] = [
  {
    name: "Pro",
    text: "For one person with a deadline: solo social managers, creators, and podcasters.",
    price: 75,
    features: [
      "1 seat, built for solo creators",
      "1 Brand Hub, 75 custom assets",
      "Full editor, unlimited exports",
      "Rio, captions, and translations",
      "Curated licensed music library",
      "250 GB storage, 60-day archive",
      "Help center and chat support",
      "Card billing, monthly or annual",
    ],
    button: { href: "https://app.slateteams.com/onboarding", label: "Start free trial" },
  },
  {
    name: "Team",
    text: "For small social teams of two, to global brands.",
    features: [
      "2 seats to unlimited",
      "Multiple Brand Hubs, unlimited assets",
      "Designer templates from your PSDs",
      "Expanded AI usage, pooled across the team",
      "Full music library plus custom audio",
      "1 to 3 TB+ storage, unlimited archive",
      "Dedicated success manager and QBRs",
      "SSO/SAML, custom MSA, DPA",
    ],
    button: { href: "/get-in-touch", label: "Talk to us" },
  },
];

/** A text, or whether the plan includes it */
export type Cell = string | boolean;

/** The comparison table: one value per plan, in the order of `plans` */
export const comparison: { title: string; rows: { label: string; values: Cell[] }[] }[] = [
  {
    title: "Seats and collaboration",
    rows: [
      { label: "Editor seats", values: ["1 to 3", "5 to unlimited"] },
      { label: "Shared projects, comments, approvals", values: [true, true] },
      { label: "External review links", values: [false, true] },
      { label: "Roles and permissions", values: ["Owner, Editor", "Owner, Editor, Viewer, custom"] },
    ],
  },
  {
    title: "Brand",
    rows: [
      { label: "Brand Hubs", values: ["1", "Multiple"] },
      { label: "Custom brand assets", values: ["75 active", "Unlimited"] },
      { label: "Designer template workflows (PSD)", values: [false, true] },
      { label: "Licensed music and SFX", values: ["Curated library", "Full library plus custom audio upload"] },
    ],
  },
  {
    title: "Editing and AI",
    rows: [
      { label: "Full editor, unlimited exports", values: [true, true] },
      { label: "Rio, the AI editor", values: ["Included", "Pooled and expanded, with committed packages"] },
      { label: "AI captions and translations", values: ["Included", "Included"] },
      { label: "AI tools (background removal, reframe, denoise)", values: ["Included", "Expanded usage"] },
    ],
  },
  {
    title: "Media and storage",
    rows: [
      { label: "Storage", values: ["250 GB", "1 TB to 3 TB+ per property"] },
      { label: "Media Hub", values: [true, "Included, plus media migration support"] },
      { label: "Export archive", values: ["60 days", "Unlimited"] },
    ],
  },
  {
    title: "Support and security",
    rows: [
      { label: "Support", values: ["Help center and chat", "Guided onboarding through dedicated success manager and QBRs"] },
      { label: "Security and paper", values: ["Google SSO, standard terms", "SAML SSO, custom MSA, security review, DPA"] },
      {
        label: "Integrations",
        values: ["Slack, Getty Images, PhotoShelter", "Slack, Getty Images, PhotoShelter, Greenfly, ScorePlay, plus custom CMS and DAM"],
      },
      { label: "Billing", values: ["Card, monthly or annual", "Invoice, annual or multi-year"] },
    ],
  },
];

export const questions = [
  {
    question: "How does the free trial work?",
    answer:
      "Start a free trial of Pro from the website, no sales call. You get the full editor, your Brand Hub, Rio, captions, and the mobile app. When you’re ready, add a card and keep going. If you need more seats or brand control than Pro offers, talk to us.",
  },
  {
    question: "What’s in the Enterprise column?",
    answer:
      "Everything beyond a solo setup. Sales-led plans scale from a five-seat social team to a league-wide deployment with a Brand Hub per property. We quote the deployment: seats, Brand Hubs, AI usage, storage, support level, and paper. Most non-sports teams start small and expand on evidence; sports and media operations are priced on the operation.",
  },
  {
    question: "How is AI usage handled?",
    answer:
      "AI editing, captions, and translations are included on every plan. Pro includes an individual allocation; sales-led plans pool usage across the team and add expanded usage with committed packages sized to your operation.",
  },
  {
    question: "Do you price differently for sports teams and leagues?",
    answer:
      "Yes. Sports, media, and other always-on content operations are priced on the operation, not the seat count, because the volume and real-time pressure are different. Leagues and multi-team groups get a Brand Hub per club under one agreement.",
  },
  {
    question: "Can I add seats later?",
    answer: "Pro goes up to three seats. Beyond that, talk to us and we’ll size the plan; seats, Brand Hubs, and AI usage all expand as the team does.",
  },
  {
    question: "Is annual billing cheaper?",
    answer: "Yes. Pro is $79 per seat per month on an annual commitment versus $99 monthly. Sales-led plans are annual or multi-year by invoice.",
  },
  {
    question: "Will Slate pass our security review?",
    answer:
      "Pro runs on Google SSO and standard terms. Sales-led plans add SAML SSO, a custom MSA, a security review, and a DPA where required. Slate’s AI is non-generative: it edits content you own and invents nothing.",
  },
  {
    question: "What happens if I need to change plans?",
    answer: "Move up any time. Your Brand Hub, templates, and projects come with you.",
  },
];
