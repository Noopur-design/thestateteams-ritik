/** The pages of the site, as the admin panel lists them */
export const pages = [
  { id: "home", name: "Home", path: "/" },
  { id: "services", name: "Services", path: "/services" },
  { id: "service", name: "Service pages", path: "/services/podcast-clipping" },
  { id: "portfolio", name: "Portfolio", path: "/portfolio" },
  { id: "how", name: "How It Works", path: "/how-it-works" },
  { id: "pricing", name: "Pricing", path: "/pricing" },
  { id: "about", name: "About", path: "/about" },
  { id: "blog", name: "Blog", path: "/blog" },
  { id: "faq", name: "Questions", path: "/faq" },
  { id: "contact", name: "Contact", path: "/get-in-touch" },
  { id: "all", name: "All pages", path: "/" },
] as const;

export type PageId = (typeof pages)[number]["id"];

export type TextField = {
  key: string;
  page: PageId;
  section: string;
  label: string;
  /** A title can mark one word with *stars*: it gets a green background */
  kind: "title" | "text" | "button";
  value: string;
};

const field = (page: PageId, section: string, key: string, label: string, kind: TextField["kind"], value: string): TextField => ({
  page,
  section,
  key,
  label,
  kind,
  value,
});

/** Titles, paragraphs and buttons with their first version. What repeats, such as questions, has a list of its own in SiteDoc. */
export const textFields: TextField[] = [
  field("home", "Top", "home.hero.line1", "Title, before the changing word", "title", "Turn long"),
  field("home", "Top", "home.hero.line2", "Title, second line", "title", "into hundreds of clips."),
  field(
    "home",
    "Top",
    "home.hero.text",
    "Text",
    "text",
    "A clipping agency that finds the best moments in your recordings and cuts them into Reels, Shorts and TikToks.",
  ),
  field("home", "Why clipping matters", "home.why.title", "Title", "title", "Why clipping *matters*."),
  field(
    "home",
    "Why clipping matters",
    "home.why.text",
    "Text under the title",
    "text",
    "New people find you through short videos, and stay for the long ones.",
  ),
  field("home", "Why clipping matters", "home.why.long.title", "Without clips: title", "text", "One long video a week"),
  field("home", "Why clipping matters", "home.why.long.text", "Without clips: result", "text", "4 days a month"),
  field("home", "Why clipping matters", "home.why.clips.title", "With clips: title", "text", "The same videos, clipped"),
  field("home", "Why clipping matters", "home.why.clips.text", "With clips: result", "text", "All 30 days"),
  field("home", "What we clip", "home.services.title", "Title", "title", "We clip whatever you *record*."),
  field("home", "The four steps", "home.process.title", "Title", "title", "Send the footage, we *clip* it."),
  field("home", "Prices", "home.pricing.title", "Title", "title", "The more clips, the *less* each one costs."),
  field("home", "Reviews", "home.reviews.title", "Title", "title", "What clients *say*."),
  field("home", "Questions", "home.questions.title", "Title", "title", "Questions and *answers*."),
  field("services", "Top", "services.top.title", "Title", "title", "One team for every kind of *footage*."),
  field("services", "Top", "services.top.text", "Text", "text", "Pick what you record. We know how to cut it for a vertical screen."),
  field("service", "What to send", "service.sources.title", "Title", "title", "What you can *send* us."),
  field("service", "Questions", "service.questions.title", "Title", "title", "Questions and *answers*."),
  field("service", "Other services", "service.others.title", "Title", "title", "We also *clip* these."),
  field("portfolio", "Top", "portfolio.top.title", "Title", "title", "See the *clips* first."),
  field(
    "portfolio",
    "Top",
    "portfolio.top.text",
    "Text",
    "text",
    "Choose a category to see the clips closest to your own videos. Tap one to play it with sound.",
  ),
  field("portfolio", "Under the clips", "portfolio.call.title", "First words, in bold", "text", "Do you record something similar?"),
  field("portfolio", "Under the clips", "portfolio.call.text", "Text", "text", "Tell us what it is and how many clips you need."),
  field("how", "Top", "how.top.title", "Title", "title", "You record it and we *clip* it."),
  field("how", "Top", "how.top.text", "Text", "text", "We find the best moments in your long videos and cut each one out as a short vertical clip."),
  field("how", "What to send", "how.helpful.title", "Title", "title", "What to send us *first*."),
  field(
    "how",
    "What to send",
    "how.helpful.text",
    "Text",
    "text",
    "Once we agree on the plan, the original file is all we need. The rest helps us pick better moments.",
  ),
  field("how", "Questions", "how.questions.title", "Title", "title", "Before you *send* it."),
  field("pricing", "Top", "pricing.top.title", "Title", "title", "You pay per *clip*."),
  field("pricing", "Top", "pricing.top.text", "Text", "text", "The more you order, the less each one costs."),
  field("pricing", "Table", "pricing.table.title", "Title", "title", "Compare both *speeds*."),
  field("pricing", "Questions", "pricing.questions.title", "Title", "title", "Questions about *pricing*."),
  field("contact", "Top", "contact.top.title", "Title", "title", "Tell us about your *videos*."),
  field("contact", "Top", "contact.top.text", "Text", "text", "We reply with the plan that fits what you record."),
  field("contact", "Chat picture", "contact.chat.question", "Question of the client", "text", "Can the captions use our brand fonts?"),
  field("contact", "Chat picture", "contact.chat.answer", "Our answer", "text", "Yes. Send them with your first video."),
  field("contact", "What happens next", "contact.next.title", "Title", "title", "What happens *next*."),
  field("about", "Top", "about.top.title", "Title", "title", "We only do *clips*."),
  field(
    "about",
    "Top",
    "about.top.text",
    "Text",
    "text",
    "ClipBomber is a video clipping agency in India. You record long videos, and we cut the best moments out of them for phone screens.",
  ),
  field("about", "Why we do this", "about.why.title", "Title", "title", "Good moments get *lost*."),
  field(
    "about",
    "Why we do this",
    "about.why.text1",
    "First paragraph",
    "text",
    "A long recording is full of things worth sharing, and most of them are never seen again. To find them, somebody has to sit through the whole video once more. That takes as long as the recording itself, and the cutting comes on top. So it often does not happen.",
  ),
  field(
    "about",
    "Why we do this",
    "about.why.text2",
    "Second paragraph",
    "text",
    "This part is our whole job. We go through your podcast, interview, stream or lesson, pick the parts that make sense on their own, and turn each one into a short vertical video.",
  ),
  field(
    "about",
    "Why we do this",
    "about.why.text3",
    "Third paragraph",
    "text",
    "You get the files and post them yourself, or pass them to your own editor. Your channel stays in your hands.",
  ),
  field("about", "How we work", "about.how.title", "Title", "title", "What you can *count* on."),
  field("about", "How we work", "about.how1.title", "First point: title", "text", "People pick the moments"),
  field(
    "about",
    "How we work",
    "about.how1.text",
    "First point: text",
    "text",
    "Software may help us search a long recording. A person decides what becomes a clip.",
  ),
  field("about", "How we work", "about.how2.title", "Second point: title", "text", "You pay for clips"),
  field(
    "about",
    "How we work",
    "about.how2.text",
    "Second point: text",
    "text",
    "The price depends on the number of clips and the delivery time, and never on views.",
  ),
  field("about", "How we work", "about.how3.title", "Third point: title", "text", "No promises about views"),
  field(
    "about",
    "How we work",
    "about.how3.text",
    "Third point: text",
    "text",
    "That is up to the platform and its audience. We promise the work, and you can check it.",
  ),
  field("about", "How we work", "about.how4.title", "Fourth point: title", "text", "Your footage stays yours"),
  field("about", "How we work", "about.how4.text", "Fourth point: text", "text", "We use it for your clips and show them in our portfolio only if you agree."),
  field("blog", "Top", "blog.top.title", "Title", "title", "Notes about *clipping*."),
  field("blog", "Top", "blog.top.text", "Text", "text", "What we have learned from cutting long videos into short ones, for people who record them."),
  field("blog", "Under an article", "blog.more.title", "Title above the other articles", "title", "More about *clipping*."),
  field("blog", "Under an article", "blog.call.title", "First words, in bold", "text", "Do you have a recording ready?"),
  field("blog", "Under an article", "blog.call.text", "Text", "text", "Tell us what it is about, and we find the clips in it."),
  field("faq", "Top", "faq.top.title", "Title", "title", "Ask us *anything*."),
  field("faq", "Top", "faq.top.text", "Text", "text", "Most questions are answered here. If yours is missing, send us a message."),
  field("faq", "Parts", "faq.home.title", "Above the general questions", "text", "About clipping"),
  field("faq", "Parts", "faq.sending.title", "Above the questions about sending", "text", "Sending your recording"),
  field("faq", "Parts", "faq.pricing.title", "Above the questions about prices", "text", "Prices and plans"),
  field("all", "Editing styles", "styles.title", "Title", "title", "Three styles to *start* from."),
  field("all", "Editing styles", "styles.text", "Text", "text", "Add your fonts, colors and logo, and the clips look like yours."),
  field("all", "In every plan", "included.title", "Title", "title", "What you get in every *plan*."),
  field("all", "Card for everything else", "else.title", "Title", "title", "Got something else?"),
  field("all", "Card for everything else", "else.button", "Button", "button", "Ask us"),
  field("all", "Above the footer", "footer.call.title", "Title", "title", "Your next video is already *recorded*."),
  field("all", "Buttons", "button.start", "Main button, opens WhatsApp", "button", "Discuss Your Project"),
  field("all", "Buttons", "button.pricing", "To the prices", "button", "See Pricing"),
  field("all", "Buttons", "button.portfolio", "To the portfolio", "button", "See Portfolio"),
  field("all", "Buttons", "button.services", "To all services", "button", "All Services"),
  field("all", "Buttons", "button.question", "Next to the questions", "button", "Ask us something else"),
];

const TITLE_LIMIT = 60;
/** The title of a page with the site name behind it, unless it is already there or makes the title too long for search results */
export const titleOf = (title: string, siteName: string) => {
  const full = `${title} | ${siteName}`;
  return title.includes(siteName) || full.length > TITLE_LIMIT ? title : full;
};
