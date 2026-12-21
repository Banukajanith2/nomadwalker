/**
 * Store products (/store). Edit the words, colours and prices here.
 *
 * EXAMPLE PRICES: the prices below are placeholders so the bag and checkout can be
 * tried. Set the real ones before the shop opens. `status: "soon"` hides "Add to
 * bag" and shows "Notify me" instead; "sold-out" shows a note.
 * Checkout sends the order by email for now (no payment provider yet); a
 * provider's checkout link can replace that later (see CartDrawer). The custom wall map has its own section
 * (MapPosterMaker) and its options live in `posterOptions` below.
 */
import type { Product } from "@/lib/types";

export const store = {
  kicker: "Souvenirs from the trail",
  title: "The Trail Shop",
  intro:
    "Tees, hoodies, caps and maps of the places I film. Small batches, designed around the trips. Nothing is for sale just yet: put your name down and you'll hear first.",
  waitlistSubject: "Trail Shop waitlist",
  /**
   * Kit (kit.com) form that collects the waitlist ("Trail Shop waitlist", account
   * nomad-walker). The site posts emails straight to it; Kit sends the confirm email.
   * Not secret. To change lists, create a form in Kit and put its number here.
   */
  kitFormId: "10362258",
  /** Delivery inside Sri Lanka (example numbers, set the real ones). */
  shipping: { flatLKR: 450, freeOverLKR: 10000 },
  /** Three small promises, shown as sticky notes. Plans, not facts yet: edit freely. */
  notes: [
    { title: "Small batches", text: "Each design is made in a small run, so nothing piles up in a warehouse." },
    { title: "Drawn from the trips", text: "Every print starts from a place I've walked to and filmed." },
    { title: "Keeps the films going", text: "Whatever you pick up helps pay for the next trip, the next tent pitch and the next film." },
  ],
};

export const products: Product[] = [
  {
    slug: "trail-tee",
    name: "Trail Tee",
    kind: "tee",
    blurb: "The everyday one. The Nomad Walker badge on the chest, made for long walks and longer bus rides.",
    details: ["Soft cotton", "Unisex fit", "Badge print"],
    colours: [
      { name: "Campfire", hex: "#f28c28" },
      { name: "Night", hex: "#0c3646" },
      { name: "Forest", hex: "#3f7f3a" },
      { name: "Sand", hex: "#efe2c4" },
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    priceLKR: 3900,
    status: "available",
    drop: "Drop 01",
  },
  {
    slug: "fog-camp-hoodie",
    name: "Fog Camp Hoodie",
    kind: "hoodie",
    blurb: "For the cold hours after the fire dies down, when the mist rolls over the tent.",
    details: ["Heavy fleece", "Kangaroo pocket", "Badge print"],
    colours: [
      { name: "Forest", hex: "#3f7f3a" },
      { name: "Night", hex: "#0c3646" },
      { name: "Mist", hex: "#cfdde2" },
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    priceLKR: 7900,
    status: "available",
    drop: "Drop 01",
  },
  {
    slug: "trail-cap",
    name: "Trail Cap",
    kind: "cap",
    blurb: "Keeps the sun out of your eyes on the climb. A small badge on the front.",
    details: ["Cotton twill", "Adjustable strap", "One size"],
    colours: [
      { name: "Night", hex: "#0c3646" },
      { name: "Sand", hex: "#e7d6ad" },
      { name: "Campfire", hex: "#f28c28" },
    ],
    priceLKR: 2900,
    status: "available",
    drop: "Drop 01",
  },
  {
    slug: "market-tote",
    name: "Market Tote",
    kind: "tote",
    blurb: "For the town market, the beach or the bus up to the hills.",
    details: ["Thick canvas", "Long handles"],
    colours: [
      { name: "Canvas", hex: "#efe4cc" },
      { name: "Ocean", hex: "#2f9fcc" },
      { name: "Night", hex: "#0c3646" },
    ],
    priceLKR: 2500,
    status: "available",
    drop: "Drop 02",
  },
  {
    slug: "sticker-pack",
    name: "Sticker Pack",
    kind: "stickers",
    blurb: "Little pieces of the trail for your bottle, laptop or helmet.",
    details: ["Waterproof vinyl", "Pack of 4"],
    colours: [],
    priceLKR: 900,
    status: "available",
    drop: "Drop 02",
  },
  {
    slug: "postcard-set",
    name: "Postcard Set",
    kind: "postcards",
    blurb: "Stills from the films, printed as postcards. Send one, or pin it above your desk.",
    details: ["Film stills", "Matte card", "Set of 5"],
    colours: [],
    priceLKR: 1200,
    status: "available",
    drop: "Drop 02",
  },
];

/** The custom wall map ("Your trail, on your wall"). */
export const posterOptions = {
  styles: [
    { id: "paper", name: "Sand paper", sea: "#f6ecd6", land: "#7cb65a", hills: "#3f7f3a", ink: "#17302f", accent: "#c9650f" },
    { id: "ocean", name: "Ocean", sea: "#2f9fcc", land: "#f2e3bf", hills: "#d8c393", ink: "#0c3646", accent: "#0c3646" },
    { id: "night", name: "Night sky", sea: "#0c3646", land: "#174c5e", hills: "#226173", ink: "#fbf6ea", accent: "#f28c28" },
  ],
  sizes: ["A3", "A2", "A1"],
  /** Example prices per size, framed. */
  pricesLKR: { A3: 4500, A2: 6500, A1: 8900 } as Record<string, number>,
  frames: [
    { id: "oak", name: "Oak", colour: "#b98a55" },
    { id: "black", name: "Black", colour: "#23272a" },
    { id: "white", name: "White", colour: "#f4f1ea" },
  ],
  /** Most places a visitor can add to their map. */
  maxPlaces: 12,
};

/**
 * Size guide for the tees and hoodies, in cm (flat width across the chest, and length).
 * PLACEHOLDER numbers: replace them with the supplier's chart.
 */
export const sizeGuide = {
  tee: { S: [48, 69], M: [51, 72], L: [54, 74], XL: [57, 76], "2XL": [60, 78] } as Record<string, [number, number]>,
  hoodie: { S: [53, 67], M: [56, 70], L: [59, 72], XL: [62, 74], "2XL": [65, 76] } as Record<string, [number, number]>,
};

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}
