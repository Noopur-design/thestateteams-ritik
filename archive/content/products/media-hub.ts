import { Archive, Camera, Eye, Folder, Image, MessageSquare, Search, Send, Share2, Smartphone, Sparkles, Upload } from "lucide-react";
import { requestDemo, startForFree } from "@/content/links";
import type { PageContent } from "@/lib/page-content";

export const mediaHub: PageContent = {
  meta: {
    title: "Media Hub: Shared Media Library for Social Teams | Slate",
    description:
      "Slate’s Media Hub keeps your team’s photos and video in one searchable library, connected to Getty, PhotoShelter, Greenfly, Slack, and Sprout Social.",
  },
  hero: {
    title: "All your team’s footage, where you create.",
    intro:
      "Media Hub is the shared media library inside Slate. Upload once, organize by folder and campaign, search by term, and pull photos and video straight into any project on web or in the Slate mobile app (iOS and Android). Connected to Getty Images, PhotoShelter, Greenfly, Slack, and Sprout Social, with AI search across everything you’ve shot coming soon.",
    mobileImage: "1792624286-05-media-hub-thumbnail.webp",
    image: "1792624304-05-media-hub-hero.webp",
  },
  sections: [
    { type: "video", video: { id: "zukJHHZx1vTd400zki2soekqqXnniaKxc", poster: "/images/video-zukJHHZx1vTd400z-ceeba9.jpg", width: 2048, height: 1080 } },
    {
      type: "features",
      title: "Features",
      ratio: "6 / 5",
      items: [
        {
          title: "AI video editing that uses your media library",
          text: "Add your clips to a project and describe the edit. Rio cuts your real footage on a real timeline, in your brand, and the result lands back in the same shared workspace.",
          image: "1793399523-rio-media-hub-first-cut-corrected.webp",
          alt: "Rio making a first cut from footage in Media Hub",
          button: startForFree,
          isDark: true,
        },
        {
          title: "AI search and discovery",
          text: "Slate’s AI will look at every clip and photo in your Media Hub and make it searchable by what’s in it: the people, the moments, the words spoken. Ask for “the goal celebration” or “every time she mentions the launch” and it finds the frame. No tagging, no filenames, no scrubbing.",
          image: "1791752874-02-media-hub-ai-search-discovery.webp",
          alt: "Media Hub: AI search and discovery",
          badge: "Coming Soon",
        },
        {
          title: "One library for the whole team’s footage",
          text: "Upload photos and video once and everyone can find them. Folders, previews, and search terms replace the shared drive, the group chat, and the “can you send me that clip” text.",
          image: "1791752874-01-media-hub-shared-team-library.webp",
          alt: "Media Hub: One library for the whole team’s footage",
          button: startForFree,
        },
        {
          title: "Pull media straight into a project",
          text: "Open any project on web or mobile and drop in media from the hub without downloading, re-uploading, or AirDropping anything. The footage is already where you create.",
          image: "1791752874-03-media-hub-media-in-every-edit.webp",
          alt: "Media Hub: Pull media straight into a project",
        },
        {
          title: "Connected to where your media already lives",
          text: "Bring media in from sources like Google Drive, Dropbox (coming soon) Getty Images, PhotoShelter, Scoreplay, and Slack, and push finished content to publishers like Sprout Social. Fewer downloads, fewer tabs, fewer mistakes.",
          image: "1791752874-04-media-hub-connected-media-sources.webp",
          alt: "Media Hub: Connected to where your media already lives",
          button: requestDemo,
        },
        {
          title: "Saved exports for everything you’ve shipped",
          text: "Every piece of content created in Slate get's saved back to your Media Hub so the whole team can see what went out and repurpose it.",
          image: "1791752874-05-media-hub-saved-exports-archive.webp",
          alt: "Media Hub: Saved exports for everything you’ve shipped",
        },
        {
          title: "Raw clips saved back for repurposing",
          text: "Any footage you drop into a shared projects gets autosaved back to your team's media hub. That means no more searching iPhones or old Slack threads to find social clips. They are all indexed and searchable automatically so your media library grows the more you edit in Slate.",
          image: "1791752873-06-media-hub-source-footage-saved.webp",
          alt: "Media Hub: Raw clips saved back for repurposing",
          button: startForFree,
        },
        {
          title: "Storage that scales with the team",
          text: "Clear storage per workspace, folders per team or property, and asset limits you can see, so a 150-person newsroom and a two-person social team both stay organized.",
          image: "1791752874-07-media-hub-workspace-storage.webp",
          alt: "Media Hub: Storage that scales with the team",
        },
      ],
    },
    {
      type: "abilities",
      title: "Everything you need to manage media",
      items: [
        { icon: Upload, text: "Bulk upload of photos and video" },
        { icon: Folder, text: "Folders and subfolders" },
        { icon: Search, text: "Search terms and filters" },
        { icon: Eye, text: "In-browser preview" },
        { icon: Image, text: "Getty Images integration" },
        { icon: Camera, text: "PhotoShelter integration" },
        { icon: Share2, text: "Greenfly integration" },
        { icon: MessageSquare, text: "Slack integration" },
        { icon: Send, text: "Sprout Social publishing" },
        { icon: Archive, text: "Content Hub archive" },
        { icon: Smartphone, text: "Media Hub in the iOS app" },
        { icon: Sparkles, text: "AI auto-tagging and visual search (coming soon)" },
      ],
    },
    { type: "testimonials", button: startForFree },
    {
      type: "makeItTogether",
      text: "The photographer uploads from the field, the editor cuts from the desk, the social lead posts from the phone. Same library, no file wrangling in between.",
    },
    {
      type: "questions",
      title: "More about Media Hub",
      items: [
        {
          question: "What is Media Hub?",
          answer:
            "Media Hub is the shared media library inside Slate. Upload, preview, organize, and search your team’s photos and video, then pull them straight into projects on web and iOS without downloading or re-uploading.",
        },
        {
          question: "Who is Media Hub for?",
          answer:
            "Teams where footage comes from many people and ends up in many places: a photographer in the field, an editor at a desk, a social lead on a phone. Sports clubs, live event teams, media companies, and multi-location brands use it to replace the shared drive and the group chat as the place footage lives.",
        },
        {
          question: "Which integrations does Slate support?",
          answer:
            "Slate connects to Getty Images, PhotoShelter, Greenfly, and Slack for bringing media in, and to Sprout Social for pushing finished content out to scheduling.",
        },
        {
          question: "How is Media Hub different from a shared drive?",
          answer:
            "A shared drive stores files; Media Hub stores footage where you create. Media is previewable, searchable, organized by folder and collection, and one click away from any project, with no download step.",
        },
        {
          question: "What is Content Hub?",
          answer:
            "Content Hub is the archive of everything your team has exported from Slate. It gives the whole team visibility into what shipped and makes it easy to find and reuse past content.",
        },
        {
          question: "Is there a storage limit?",
          answer:
            "Storage and asset limits depend on your plan and are visible in your workspace. Teams that need more can expand storage without changing how they work.",
        },
        {
          question: "Does Media Hub work on mobile?",
          answer:
            "Yes. Media uploaded to the hub is available in the Slate mobile app (iOS and Android), so footage from the field and footage from the desk live in the same library.",
        },
        {
          question: "Can I search my footage by what’s in it?",
          answer:
            "Coming soon. Slate’s AI will analyze the visuals and the transcript of everything in your Media Hub and make it searchable by content: who’s in the shot, what’s happening, and what was said. Until then, folders, collections, and search terms keep the library organized.",
        },
      ],
    },
  ],
};
