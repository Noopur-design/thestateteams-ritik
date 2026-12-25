import {
  Archive,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Camera,
  Gamepad2,
  GraduationCap,
  Handshake,
  Headphones,
  Joystick,
  Laptop,
  Laugh,
  Lightbulb,
  Megaphone,
  MessagesSquare,
  Mic,
  MonitorPlay,
  Newspaper,
  PartyPopper,
  Podcast,
  Presentation,
  Radio,
  Rocket,
  School,
  ShoppingBag,
  Smartphone,
  Star,
  Swords,
  Tv,
  UserRound,
  Users,
  Video,
  Webcam,
  Wrench,
} from "lucide-react";
import type { Icon, Section, Service } from "@/lib/page-content";
import { getStarted } from "./links";
import { serviceMedia, workflowMedia } from "./media";

type Media = (typeof serviceMedia)[keyof typeof serviceMedia];
type Content = Omit<Service, "cover" | "page"> & {
  media: Media;
  description: string;
  headline: string;
  intro: string;
  /** The text next to the sample clip, and the color behind it */
  sample: { title: string; text: string; color: string };
  /** Four cards: finding moments, framing, captions and style, checks and delivery */
  method: { title: string; cards: [string, string][] };
  /** Six kinds of recordings */
  sources: [Icon, string][];
  questions: [string, string][];
};

const pictures = [workflowMedia.analysis, workflowMedia.formats, workflowMedia.styles, workflowMedia.delivery];

/** All service pages are built the same way: a sample clip, how we work, what you can send, and questions */
const service = ({ media, description, headline, intro, sample, method, sources, questions, ...card }: Content): Service => {
  const sections: Section[] = [
    {
      type: "mediaText",
      eyebrow: "Sample clip",
      mediaSide: "right",
      video: media.sample,
      tile: sample.color,
      title: sample.title,
      text: sample.text,
      button: getStarted,
    },
    { type: "features", title: method.title, items: method.cards.map(([title, text], i) => ({ title, text, image: pictures[i] })) },
    { type: "abilities", title: "What you can send us", items: sources.map(([icon, text]) => ({ icon, text })) },
    { type: "questions", title: `More about ${card.title}`, items: questions.map(([question, answer]) => ({ question, answer })) },
  ];
  return {
    ...card,
    cover: media.cover,
    page: { meta: { title: card.title, description }, hero: { title: headline, intro, video: media.hero }, sections },
  };
};

export const services: Service[] = [
  service({
    slug: "podcast-clipping",
    title: "Podcast Clipping",
    text: "Full episodes, turned into short clips that stand on their own.",
    audience: "Podcast hosts and networks",
    icon: Podcast,
    media: serviceMedia.podcast,
    description: "Turn full podcast episodes into vertical short-form clips with captions, reframing and clean sound, delivered in scheduled batches.",
    headline: "Every episode holds more than one good moment.",
    intro:
      "Send us the episode, and we look for the stories, opinions and answers worth sharing. Each one becomes a vertical clip with captions, clean sound and a clear beginning and end.",
    sample: {
      title: "It makes sense without the episode.",
      text: "Many people will see the clip before they ever hear the show. So we cut each moment with enough context to follow it, and end it where the thought ends.",
      color: "var(--color-fern)",
    },
    method: {
      title: "How we work on a podcast",
      cards: [
        ["Moments, found in the transcript", "We start with the whole conversation in writing, and mark the passages that could stand on their own."],
        ["The right speaker in frame", "Wide shots and split screens are reframed to 9:16, following whoever is talking."],
        ["Captions that know the show", "One caption style for every episode, with names and terms spelled the way you spell them."],
        ["Sound that holds up on a phone", "Levels are balanced between host and guest, and checked along with captions and framing."],
      ],
    },
    sources: [
      [Mic, "Studio episodes with one or more cameras"],
      [Laptop, "Remote recordings from video calls"],
      [Users, "Guest episodes and co-hosted shows"],
      [UserRound, "Solo episodes"],
      [Archive, "Older episodes from your back catalog"],
      [PartyPopper, "Live recordings with an audience"],
    ],
    questions: [
      [
        "Can you work with episodes that are already published?",
        "Yes. New recordings and older episodes both work, as long as you own the recording or have permission to use it.",
      ],
      [
        "How many clips come out of one episode?",
        "That depends on the length and the content of the episode. Your plan sets how many clips you receive each month, and we pick the strongest moments from what you send.",
      ],
      [
        "Can a clip point to the full episode?",
        "Yes. Tell us what viewers should do next, and we can end the clip with a short line or title that points to the episode.",
      ],
    ],
  }),
  service({
    slug: "talking-head-clipping",
    title: "Talking-Head Clipping",
    text: "One person, one camera, one idea per clip.",
    audience: "Creators and personal brands",
    icon: Video,
    media: serviceMedia.talkingHead,
    description: "Turn long talking-head videos into focused short-form clips with tighter pacing, captions and vertical framing.",
    headline: "One idea. One clip. Straight to the point.",
    intro:
      "Long explanations, vlogs and opinion pieces usually hold several ideas at once. We separate them, tighten the delivery and give every idea a short video of its own.",
    sample: {
      title: "Tighter, and still your voice.",
      text: "Pauses, restarts and detours come out. Your tone, your jokes and your way of explaining things stay in. It still sounds like you, only shorter.",
      color: "var(--color-lavender)",
    },
    method: {
      title: "How we work on talking-head videos",
      cards: [
        ["Ideas, separated", "We split a long recording into the points it makes, and choose the ones that work as a short video."],
        ["Framing that stays on you", "Smart reframing keeps your face where it should be, with zooms that mark a new thought."],
        ["Key words on screen", "Animated captions put the emphasis where you put it, so the message lands with the sound off."],
        ["Checked before you see it", "Captions, framing and sound go through a quality check before delivery."],
      ],
    },
    sources: [
      [MonitorPlay, "Long videos from your channel"],
      [Video, "Vlogs and commentary"],
      [Lightbulb, "Expert explainers and opinions"],
      [Smartphone, "Recordings made on a phone"],
      [Presentation, "Talks and presentations"],
      [Star, "Reviews and recommendations"],
    ],
    questions: [
      [
        "Can you remove mistakes and long pauses?",
        "Yes. Restarts, filler and long pauses are trimmed as part of the edit, as long as the sentence still sounds natural.",
      ],
      [
        "I film on my phone. Is that good enough?",
        "Usually, yes. Clear sound matters most. Please send the original file, not a copy that was compressed by a messaging app.",
      ],
      ["Can you use my fonts and colors?", "Yes. Share your brand assets when we start, and we apply them to captions and titles in every batch."],
    ],
  }),
  service({
    slug: "interview-clipping",
    title: "Interview Clipping",
    text: "The strongest answers, each in a clip of its own.",
    audience: "Media companies and publishers",
    icon: MessagesSquare,
    media: serviceMedia.interview,
    description: "Turn long interviews into clear question-and-answer clips with captions and vertical layouts for two or more speakers.",
    headline: "Good answers deserve a video of their own.",
    intro:
      "Interviews are full of lines worth sharing, often buried somewhere in the middle. We find the question, the answer and the point where it ends, and shape them into one clear clip.",
    sample: {
      title: "The answer and the reaction.",
      text: "Stacked and split layouts keep both people on screen, so viewers see the reaction as well as the reply. When only one person matters, we stay with them.",
      color: "var(--color-gold)",
    },
    method: {
      title: "How we work on interviews",
      cards: [
        ["Answers that stand alone", "We look for replies that are clear without the rest of the conversation, and add the question when it is needed."],
        ["Layouts for two or more", "Split, stacked or single: the frame changes with the conversation and always fits a vertical screen."],
        ["Names and roles", "Every speaker can be introduced with a name and role, in the style of your brand."],
        ["True to what was said", "Shorter should not mean different. We check that a trimmed answer still says what the speaker meant."],
      ],
    },
    sources: [
      [Camera, "Studio interviews with several cameras"],
      [Laptop, "Interviews over a video call"],
      [Users, "Panel discussions"],
      [Handshake, "Conversations with customers"],
      [Newspaper, "Media and press interviews"],
      [Mic, "Interviews at events and on the street"],
    ],
    questions: [
      ["Can you work with separate camera files?", "Yes. Send every angle you have together with the sound, and tell us if you prefer one of them."],
      ["What if the question is not on camera?", "We can show it as a short title at the start of the clip, so the answer still makes sense."],
      [
        "Can my guest see the clips first?",
        "Share the batch with your guest while you review it. Their changes can be part of your consolidated revision round.",
      ],
    ],
  }),
  service({
    slug: "gaming-clipping",
    title: "Gaming Clipping",
    text: "Big plays, funny fails and reactions, cut for vertical.",
    audience: "Streamers and gaming channels",
    icon: Gamepad2,
    media: serviceMedia.gaming,
    description: "Turn long gaming sessions into vertical highlight clips that show the gameplay and the reaction, with energetic editing and captions.",
    headline: "The play, the reaction, the clip.",
    intro: "Hours of gameplay come down to a handful of moments. We find them, and build vertical clips that show the game and your face at the same time.",
    sample: {
      title: "Gameplay and facecam in one frame.",
      text: "We split the picture so viewers can follow the action and see how you react. What stays in the frame and what goes is a choice, not an accident of the crop.",
      color: "var(--color-violet)",
    },
    method: {
      title: "How we work on gaming videos",
      cards: [
        ["Highlights without the searching", "What you say is often the best clue. The transcript helps us locate possible highlights in long sessions."],
        ["Two pictures, one frame", "Gameplay and facecam are framed separately, so neither gets lost in a 9:16 crop."],
        ["Editing with energy", "Punch-ins, emphasis effects and animated captions that keep up with the game."],
        ["Ready to upload", "Exported at 1080 × 1920, after a check of captions, framing and sound."],
      ],
    },
    sources: [
      [Gamepad2, "Full gameplay sessions"],
      [Joystick, "Let’s plays and walkthroughs"],
      [Swords, "Matches and tournaments"],
      [Users, "Co-op and party games"],
      [Laugh, "Reactions and funny moments"],
      [Star, "Reviews and first looks"],
    ],
    questions: [
      [
        "Which games can I send?",
        "Any game you are allowed to publish footage of. Some publishers have rules of their own for videos, so please check those first.",
      ],
      [
        "Do I need a separate facecam recording?",
        "It helps, because we can frame you and the game separately. A recording with the camera already in the picture works too.",
      ],
      [
        "Can you add effects?",
        "Emphasis effects that suit the dynamic style are part of the edit. Complex animations and extensive B-roll may require separate pricing.",
      ],
    ],
  }),
  service({
    slug: "educational-clipping",
    title: "Educational Content Clipping",
    text: "Lessons and lectures, split into clear short explanations.",
    audience: "Educators and coaches",
    icon: GraduationCap,
    media: serviceMedia.educational,
    description: "Turn courses, lectures and tutorials into short vertical explanations with readable visuals and accurate captions.",
    headline: "One lesson, many short explanations.",
    intro: "Courses, lectures and tutorials are built from small steps. We turn those steps into short videos that each explain one thing properly.",
    sample: {
      title: "One concept per clip.",
      text: "Every clip answers one question. We keep the explanation, the example and the takeaway together, and leave the rest for the full lesson.",
      color: "var(--color-orange)",
    },
    method: {
      title: "How we work on educational content",
      cards: [
        ["Concepts, found and sorted", "We go through the lesson by topic, and pick the parts that can be understood without the chapter before."],
        ["Visuals people can read", "Slides, diagrams and screen recordings are enlarged and placed to work on a phone."],
        ["A series that looks like one", "The same titles, captions and layout, so clips from different lessons belong together."],
        ["Terms, double-checked", "Captions are checked against the names and terms in the notes you give us."],
      ],
    },
    sources: [
      [MonitorPlay, "Online courses"],
      [School, "Lectures and classes"],
      [Wrench, "Tutorials and how-to videos"],
      [Presentation, "Workshops and webinars"],
      [BookOpen, "Study guides and explainers"],
      [Handshake, "Coaching sessions you may share"],
    ],
    questions: [
      [
        "Can you work with slides and screen recordings?",
        "Yes. Send the original slides or screen recording along with the video if you have them, so that text stays sharp.",
      ],
      [
        "How do I know the content is still correct?",
        "We shorten what you say, we don’t rewrite it. You can check every clip in the review round before you publish it.",
      ],
      ["Can clips follow the order of my course?", "Yes. Tell us the order you prefer, and we deliver the batch that way."],
    ],
  }),
  service({
    slug: "business-clipping",
    title: "Business & SaaS Clipping",
    text: "Demos, webinars and founder videos, cut into useful clips.",
    audience: "SaaS and business teams",
    icon: BriefcaseBusiness,
    media: serviceMedia.business,
    description: "Turn webinars, product demos and founder videos into short vertical clips your marketing and sales teams can use.",
    headline: "Show the product, not the whole meeting.",
    intro:
      "Webinars, product demos and customer conversations hold the answers your buyers are looking for. We cut them into short videos that your marketing and sales teams can use.",
    sample: {
      title: "The point comes first.",
      text: "Busy people decide quickly whether a video is worth their time. We open with the answer or the result, and then show how it works.",
      color: "var(--color-aqua)",
    },
    method: {
      title: "How we work on business content",
      cards: [
        ["Key messages, pulled out", "We look for clear feature explanations, common objections and strong opinions in your recordings."],
        ["Screens people can read", "Product interfaces are enlarged and followed, so viewers can see what happens."],
        ["On brand in every batch", "Your fonts, colors and logo, applied the same way each time."],
        ["Room for approvals", "Clips arrive in scheduled batches, so your team can review them together."],
      ],
    },
    sources: [
      [MonitorPlay, "Product demos"],
      [Webcam, "Webinars and online events"],
      [Handshake, "Customer conversations"],
      [Building2, "Founder and leadership videos"],
      [Presentation, "Conference talks"],
      [Rocket, "Launches and feature updates"],
    ],
    questions: [
      ["Can you show our product interface?", "Yes. A clean screen recording gives the best result. We enlarge the part of the screen that matters."],
      ["What if a recording is confidential?", "Please talk to us before you send anything sensitive, so we can agree on how it is shared."],
      [
        "Several people need to approve the clips. How does that work?",
        "Collect everyone’s comments on a batch and send them together. One consolidated revision round is included.",
      ],
    ],
  }),
  service({
    slug: "livestream-clipping",
    title: "Livestream Clipping",
    text: "Hours of live video, reduced to the moments people missed.",
    audience: "Live hosts and event organizers",
    icon: Radio,
    media: serviceMedia.livestream,
    description: "Turn hours of livestream recordings into short vertical highlight clips with captions, reframing and cleaner sound.",
    headline: "For everyone who missed it live.",
    intro:
      "A stream is over when it ends, unless you keep the good parts. We go through the recording, look for the highlights and turn them into clips that still work the day after.",
    sample: {
      title: "Live energy, without the waiting.",
      text: "Streams have slow minutes, and clips should not. We cut to the moment, keep just enough of the build-up, and let the reaction play out.",
      color: "var(--color-bolt)",
    },
    method: {
      title: "How we work on livestreams",
      cards: [
        ["Long recordings, sorted", "The transcript shows us where things happen, so highlights in hours of footage are easier to find."],
        ["Room for the chat", "Chat can appear next to you when it is part of the joke or the question."],
        ["One look for every stream", "The same captions and titles each time, whatever the stream was about."],
        ["Clips on a schedule", "Regular streams become a regular supply of clips, checked and delivered in planned batches."],
      ],
    },
    sources: [
      [Radio, "Creator and gaming streams"],
      [MessagesSquare, "Q&A and community sessions"],
      [ShoppingBag, "Live shopping"],
      [Megaphone, "Launches and announcements"],
      [Tv, "Talk shows and news programs"],
      [Headphones, "Radio and studio shows"],
    ],
    questions: [
      ["My recordings are several hours long. Is that a problem?", "No, but let us know in advance. Then we can confirm how much footage fits your plan."],
      [
        "Can you clip a stream while it is still live?",
        "Our standard service works with finished recordings. Urgent delivery may require separate pricing, so please ask us first.",
      ],
      ["Can the chat be visible in the clip?", "Yes, when it is part of the recording or you can share it with us."],
    ],
  }),
];

export const findService = (slug: string) => services.find((item) => item.slug === slug)!;
