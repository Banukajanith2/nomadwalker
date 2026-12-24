/**
 * Shared content types.
 *
 * Everything the site shows (films, photos, later products) is described by
 * these types and lives in /src/data. Components only ever read data through
 * the helpers in /src/lib, so swapping the data files for a CMS later means
 * changing those helpers, not the components.
 */

/** Filterable content categories. Add new ones here and in CATEGORY_LABELS. */
export type Category =
  | "camping"
  | "hiking"
  | "waterfalls"
  | "motorcycle"
  | "sacred"
  | "beach"
  | "heritage"
  | "wildlife";

/** Regions used for the region filter and on the map. */
export type Region =
  | "hatton-nuwara-eliya"
  | "kandy"
  | "badulla-madolsima"
  | "ginigathena-kegalle"
  | "galle"
  | "maskeliya"
  | "colombo"
  | "east-coast"
  | "cultural-triangle"
  | "north"
  | "ratnapura";


/** The landmark illustration drawn on the map for a film. Files live in /public/illustrations. */
export type Landmark = "peak" | "sripada" | "tent" | "waterfall" | "tea" | "lake" | "palm" | "wave" | "boat";

export interface Chapter {
  /** Timestamp as shown on YouTube, e.g. "12:05" or "1:02:10". */
  time: string;
  title: string;
}

/** A photo from a trip (uploaded in the admin). Size is read from the file at build time. */
export interface TripPhoto {
  /** Public path, e.g. "/photos/films/<slug>/photos/0/image.jpg". */
  src: string;
  /** Short handwritten caption; also used as the alt text. */
  caption?: string;
  width: number;
  height: number;
}

export interface FilmLocation {
  /** Place name shown on cards and pins, e.g. "Madolsima". */
  name: string;
  /** Longer descriptive line, e.g. "Rathkele Pathana, Madolsima, Badulla". */
  full: string;
  region: Region;
  /** Real coordinates. The map projects these, so new films pin themselves. */
  lat: number;
  lon: number;
}

export interface Film {
  /** URL slug: /films/<slug>. Also the folder name in /public/photos/films. */
  slug: string;
  youtubeId: string;
  titleEn: string;
  /** Sinhala title (optional). Rendered with Noto Sans Sinhala. */
  titleSi?: string;
  /** ISO date, YYYY-MM-DD. */
  published: string;
  /** Video length as shown on YouTube, e.g. "38:14". */
  duration: string;
  location: FilmLocation;
  categories: Category[];
  /** Hue (0-360) of the thumbnail's standout colour, for the card border (scripts/build-thumbnail-hues.mjs). */
  hue?: number;
  /** One or two sentences, first person, used on cards and in SEO descriptions. */
  summary: string;
  /** "About this trip" on the film page: a few short first-person paragraphs. */
  story: string[];
  /** The owner's own Sinhala intro to the trip (from the video description). */
  storySi?: string;
  /** Places / moments seen in the film. */
  highlights: string[];
  /** Practical notes for visitors (permits, access, season...). */
  tips: string[];
  /** Chapter list. Empty until the real timestamps are added. */
  chapters: Chapter[];
  /** Short muted hover preview (desktop only), e.g. "/videos/previews/sri-pada.mp4". */
  previewVideo?: string;
  /** Extra stills (paths under /public) shown as a stack on hover on the film card. */
  stills: string[];
  /** The two big 16:9 photos beside the story (either can be missing). */
  mainPhotos: [TripPhoto | null, TripPhoto | null];
  /** Every other trip photo: the photo diary. */
  photos: TripPhoto[];
  /**
   * Map illustration. Cards are placed automatically around the pin; set
   * `offset` (map units, relative to the pin) only to force a position.
   */
  map: { landmark: Landmark; offset?: { x: number; y: number } };
  /** Show this film in the big "featured" slot on the home page. */
  featured?: boolean;
}

/** Entry in /src/data/photos.json. See Project.md section 14. */
export interface Photo {
  id: string;
  file: string;
  film: string | null;
  location: string;
  region: Region | null;
  alt: string;
  alt_si?: string;
  orientation: "landscape" | "portrait" | "square";
  /** Percentages (0–100), used as CSS object-position so crops keep the subject. */
  focalPoint: { x: number; y: number };
  featured: boolean;
  caption?: string;
  width: number;
  height: number;
}

/* ------------------------------------------------------------------ */
/* Store (/store). Nothing is for sale yet: every product is "soon".   */
/* ------------------------------------------------------------------ */

/** Which drawing the store uses for a product (src/components/store/MerchArt.tsx). */
export type ProductKind = "tee" | "hoodie" | "cap" | "tote" | "stickers" | "postcards" | "poster";

/** "soon" shows a "Notify me" link, "available" a buy button (needs buyUrl), "sold-out" a note. */
export type ProductStatus = "soon" | "available" | "sold-out";

export interface ProductColour {
  name: string;
  hex: string;
}

export interface Product {
  slug: string;
  name: string;
  kind: ProductKind;
  /** One or two sentences, first person. */
  blurb: string;
  /** Short facts shown as chips, e.g. "Heavy cotton". */
  details: string[];
  /** The first colour is the one shown first. Leave empty for products without colours. */
  colours: ProductColour[];
  sizes?: string[];
  /** Price in Sri Lankan rupees. Leave out until it's decided ("Price soon"). */
  priceLKR?: number;
  status: ProductStatus;
  /** Small handwritten label, e.g. "Drop 01". */
  drop?: string;
  /**
   * Where "Buy" goes once the product is on sale: a checkout link from whatever
   * shop provider is chosen later (Shopify, Stripe Payment Link, Daraz…). Keeping
   * it a plain link keeps the provider swappable.
   */
  buyUrl?: string;
}

/** One line in the shopping bag (kept in the visitor's browser, localStorage). */
export interface CartItem {
  /** slug + options, so the same tee in two sizes is two lines. */
  key: string;
  slug: string;
  name: string;
  kind: ProductKind;
  colour?: ProductColour;
  size?: string;
  /** Extra options as text, e.g. the custom wall map's title, style and places. */
  options?: string[];
  priceLKR: number;
  qty: number;
}
