import { talkToSales } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const higherEducation: PageContent = {
  meta: {
    title: "Slate for Higher Education: Athletics & Campus Social",
    description:
      "Game-day content for every sport from a small creative staff, templates students fill, ADA-ready captions, one brand system campus-wide. 15+ athletics programs.",
  },
  hero: {
    image: "1793125108-rut-miit-hprgrfoiybc-unsplash-edited.webp",
    intro:
      "Athletic departments at Michigan, ASU, Florida State, Alabama, Stanford, and a dozen more run game day through Slate. The math is the same everywhere: 28 sports, a creative staff of three, ADA on every clip, and new interns every August. Slate puts designer-built templates, a locked brand system, and captions in SIDs’ and students’ hands, on the phone and in the browser. When the rest of campus is ready, admissions, schools, and comms join the same system under the university’s brand.",
  },
  sections: [
    {
      type: "logos",
      title: "Trusted by athletic departments and campus teams at",
      ids: [
        "arizona-state-university",
        "university-of-miami",
        "university-of-cincinnati",
        "university-of-michigan",
        "tcu",
        "dartmouth-college",
        "florida-state-university",
        "university-of-tennessee",
        "university-of-wisconsin",
        "kansas-state-university",
        "indiana-university",
        "university-of-florida",
        "university-of-alabama",
        "michigan-state-university",
        "stanford-university",
      ],
    },
    {
      type: "features",
      title: "How Slate does it",
      items: [
        {
          title: "Game day across every sport, from the sideline",
          text: "Twenty-eight sports, a creative staff of three. Whoever’s at the venue fills in a template on their phone, and lineups, final scores, and highlight clips go out on brand while the game is still going.",
          image: "1792623938-01-game-day.webp",
        },
        {
          title: "Recruiting and signing-day graphics in minutes",
          text: "Commit graphics, visit recaps, and player edits from templates the design team built once. The SID fills the name and the photo; the brand does the rest. Out before the rival’s version.",
          image: "1792623986-02-player-graphics.webp",
          button: talkToSales,
        },
        {
          title: "Templates students and SIDs fill, no Photoshop required",
          text: "Interns turn over every August. The templates don’t. A new student worker’s first post looks like the brand team made it, on web or on their phone.",
          image: "1792624387-template1.webp",
        },
        {
          title: "Per-sport collections under one department brand",
          text: "Football, basketball, and Olympic sports each get their own fonts, logos, overlays, and templates inside one account, with permissions that keep the department’s standard intact.",
          image: "1792624277-04-sport-collections.webp",
        },
        {
          title: "Beyond athletics: admissions, schools, and campus comms on the same system",
          text: "When central marketing joins, every unit gets its own Brand Hub under the university’s. One standard set once, instead of policing every department’s posts.",
          image: "1792015059-01-higher-education.webp",
          button: talkToSales,
        },
        {
          title: "ADA-ready captions by default",
          text: "Captions on every clip, editable word by word, with SRTs for the platforms that need them. The accessibility requirement communications staff carry across every sport, handled in the editor.",
          image: "1792015059-03-higher-education.webp",
        },
        {
          title: "Ask Rio to cut the footage.",
          text: "“Pull the three best answers from the postgame presser and make them vertical.” Rio edits your real footage on a real timeline, in your brand.",
          image: "1793223884-rio-header.webp",
          alt: "Rio turning interviews into a 60-second Reel",
          button: talkToSales,
          isDark: true,
          isWide: true,
        },
      ],
    },
    { type: "testimonials", ids: ["jason-miller", "zach-stipe", "katie-hewitt", "meredith-moser", "rachael-harris"], button: talkToSales },
    {
      type: "questions",
      title: "More on Slate for higher education",
      items: [
        {
          question: "Why do athletic departments use Slate?",
          answer:
            "Because they produce pro-team volume with a fraction of the staff. Slate gives SIDs, student workers, and the creative team designer-built templates, a locked brand system, captions, and a mobile app, so every sport gets game-day content without a design request. Michigan, ASU, Florida State, Alabama, Stanford, and a dozen more run it this way.",
        },
        {
          question: "Can the rest of the university use it too?",
          answer:
            "Yes. Multiple Brand Hubs let athletics, admissions, schools, and departments keep their own templates and assets under one account and one set of permissions. Most campuses start in athletics and expand from there.",
        },
        {
          question: "Is it simple enough for student workers?",
          answer: "Yes. Templates, text presets, and one-tap captions mean a student’s first post looks like the brand team made it. Nobody needs Photoshop.",
        },
        {
          question: "Does it meet accessibility requirements?",
          answer:
            "Captions are editable word by word and export as SRT, which covers the ADA caption requirements communications staff are asked to meet across every sport.",
        },
        {
          question: "How do we handle turnover every semester?",
          answer:
            "Permissions and swappable seats make it easy to onboard a new class of creators each year without losing the brand system they create from. Revoke access in a click when they graduate.",
        },
        {
          question: "How does Slate compare to Canva for a department?",
          answer:
            "Canva templates are editable in every layer by anyone, which is how brand standards drift. Slate templates come from your designers’ own PSDs with brand layers locked, live in a shared Brand Hub with permissions, and sit next to a video editor and captions built for game day.",
        },
      ],
    },
  ],
};
