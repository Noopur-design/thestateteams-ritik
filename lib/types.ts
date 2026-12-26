export type ImageData = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Tiny preview shown while the image loads */
  blur?: string;
  /** Animated images are served as they are */
  animated?: boolean;
};

/** A video clip: a file from public/ (`src`), or a video hosted on Mux (`id`, its playback id) */
export type VideoData = ({ src: string; id?: undefined } | { id: string; src?: undefined }) & {
  /** Still picture shown until the video plays, best its first frame */
  poster?: string;
  /** What it shows. Only where the clip is the content, not next to a text that says the same. */
  alt?: string;
  width: number;
  height: number;
};

export type Testimonial = {
  quote: string;
  name: string;
  /** Job title and company */
  role: string;
  photo?: ImageData;
  logo?: ImageData;
};

export type ProductCard = {
  href: string;
  title: string;
  text: string;
  image: ImageData;
  isNew?: boolean;
};

export type Brand = { name: string; industry?: string; logo: ImageData };

export type ArticleCardData = {
  slug: string;
  title: string;
  category: string;
  date: string;
  image?: ImageData;
  brand?: Brand;
  isCustomerStory: boolean;
};
