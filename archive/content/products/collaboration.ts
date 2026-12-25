import { AtSign, Cloud, ExternalLink, Link, MessageSquare, Repeat, Settings, ShieldCheck, SquareCheckBig, Users } from "lucide-react";
import { requestDemo, startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const collaboration: PageContent = {
  meta: {
    title: "Collaboration: Shared Projects & Approvals | Slate",
    description:
      "Share projects, leave comments pinned to the timeline, track status, and run approvals, all inside Slate’s creation studio. Built for content teams.",
  },
  hero: {
    title: "Review where you create. Replace the round-trip.",
    intro:
      "Slate’s collaboration tools keep the whole team, and anyone outside it, in one shared project: cloud-saved work, external review links, comments pinned to the exact frame, @mentions, project statuses, Editor and Viewer access, and approvals from the Slate mobile app. The post gets better without the file ever leaving Slate, and without a second tool to review it in.",
    mobileImage: "1792622475-03-collaboration-thumbnail.webp",
    image: "1792622495-03-collaboration-hero.webp",
  },
  sections: [
    { type: "video", video: { id: "z029tG6J8vclFOO7WODFp02GbYUcL028Zmk", poster: "/images/video-z029tG6J8vclFOO7-6285b8.jpg", width: 2048, height: 1152 } },
    {
      type: "features",
      title: "Features",
      ratio: "6 / 5",
      items: [
        {
          title: "Shared projects, saved to the cloud",
          text: "Every project autosaves and can be shared with the whole account or specific people. See the latest version, see who’s in it, and stop sending files back and forth.",
          image: "1791778651-01-collaboration-shared-cloud-projects.webp",
        },
        {
          title: "Send a review link to anyone.",
          text: "Clients, agencies, athletes, execs, legal: send one link and they review the live project in the browser, no Slate seat, no download, no re-export. Comments land on the exact frame and the fix happens in place. The round-trip that used to need Frame.io, email, and a shared drive is one link.",
          image: "1791778652-02-collaboration-external-review-links.webp",
          button: startForFree,
        },
        {
          title: "Comments pinned to the timestamp",
          text: "Leave feedback directly on the canvas, or attach it to a time range on the video timeline. Reply, react, @mention a teammate, resolve the thread when it’s done.",
          image: "1791778652-03-collaboration-timestamped-comments.webp",
        },
        {
          title: "Project status the whole team can see",
          text: "In Progress, In Review, Needs Revision, Approved, Posted. Set it in the project or from the homepage, and everyone knows where every piece stands without asking.",
          image: "1791778651-04-collaboration-project-statuses.webp",
          button: requestDemo,
        },
        {
          title: "Owner, Editor, Viewer",
          text: "Give the whole team view access and a couple of people edit access. One person edits at a time; anyone with Editor access can take over when it’s their turn.",
          image: "1791778651-05-collaboration-roles-and-editing-handoff.webp",
        },
        {
          title: "Approvals on mobile",
          text: "From the Slate mobile app, send a post to one or more content reviewers with a note. They approve or reject with feedback, and you get the result by email before anything goes out.",
          image: "1791778651-06-collaboration-mobile-approvals.webp",
          button: startForFree,
        },
        {
          title: "Notifications that find the right person",
          text: "@mention someone and they get an in-app notification and an email with a direct link to the comment. No more “did you see my note?”",
          image: "1791778651-07-collaboration-mentions-and-notifications.webp",
        },
        {
          title: "Ask Rio AI to make the edit",
          text: "Ask Rio for a first cut, then leave the cleanup, the comments, and the approvals to the team, all in one place. The AI makes the first pass; your people make the call.",
          image: "1793294407-04-rio-longform-cutdown-v2.webp",
          alt: "Rio cutting a 30-second captioned clip from a full podcast episode",
          button: startForFree,
          isDark: true,
        },
      ],
    },
    {
      type: "abilities",
      title: "Everything you need to work together",
      items: [
        { icon: ExternalLink, text: "External review links, no seat required" },
        { icon: Cloud, text: "Autosave and cloud sync" },
        { icon: Link, text: "Shareable project links" },
        { icon: Users, text: "Account-wide or per-person sharing" },
        { icon: MessageSquare, text: "Canvas and timeline comments" },
        { icon: AtSign, text: "@mentions with in-app and email alerts" },
        { icon: SquareCheckBig, text: "Five project statuses" },
        { icon: Repeat, text: "Take-over editing control" },
        { icon: ShieldCheck, text: "Content reviewer role" },
        { icon: Settings, text: "Account default: private or shared" },
      ],
    },
    { type: "testimonials", button: startForFree },
    {
      type: "makeItTogether",
      text: "Feedback belongs in the project, not in a group chat. Comments stay attached to the exact frame, statuses stay visible to everyone, and the work keeps moving when someone’s out.",
    },
    {
      type: "questions",
      title: "More about Collaboration",
      items: [
        {
          question: "How does collaboration work in Slate?",
          answer:
            "Projects in Slate’s web creation studio save to the cloud and can be shared with your whole account or with specific people as Editors or Viewers. Teammates leave comments on the canvas or on a moment in the timeline, @mention each other, set a project status, and take over editing when it’s their turn.",
        },
        {
          question: "Who is Slate’s collaboration built for?",
          answer:
            "Social teams of two to two hundred who review work before it posts: a social lead approving an intern’s clip, a brand manager signing off on a sponsor graphic, an agency account team reviewing for a client, a newsroom desk editing reporters’ videos. Anyone who has ever lost a round of feedback in a group chat.",
        },
        {
          question: "Can two people edit at the same time?",
          answer:
            "One person edits at a time. Anyone with Editor access can take over control; the previous editor switches to view-only. Everyone sees the latest version.",
        },
        {
          question: "How do approvals work?",
          answer:
            "Admins and Brand Managers can be made content reviewers. From the Slate mobile app, a creator sends a post to one or more reviewers with a note; reviewers approve or reject with feedback, and the creator is notified by email.",
        },
        {
          question: "Can I leave feedback on a specific part of a video?",
          answer:
            "Yes. Comments on a video attach to a time range on the timeline, with a visible marker, so feedback points at the exact moment rather than describing it.",
        },
        {
          question: "What project statuses are there?",
          answer: "In Progress, In Review, Needs Revision, Approved, and Posted. Status can be updated inside the project or from the homepage.",
        },
        {
          question: "Can shared projects be opened on mobile?",
          answer:
            "Shared projects live in the web creation studio today. Projects created in the mobile app save to the device and can be sent for approval from the app.",
        },
        {
          question: "Can Slate replace Frame.io?",
          answer:
            "For social teams, yes. Frame.io reviews a rendered file: someone exports, uploads, waits for comments, then goes back to the editor to fix them and exports again. In Slate the review happens on the live project. Send an external review link to anyone, they comment on the exact frame in the browser with no seat, and the editor fixes it in place. Brand system, media library, approvals, and review are one tool instead of four.",
        },
      ],
    },
  ],
};
