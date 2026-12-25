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

/** A video hosted on Mux */
export type VideoData = {
  id: string;
  poster?: string;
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
