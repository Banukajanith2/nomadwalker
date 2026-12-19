import type { Film } from "@/lib/types";

/**
 * All long-form films, newest first.
 *
 * To add a new film:
 *  1. Copy one entry and change the fields.
 *  2. Find real coordinates with `npm run place -- <name>` (searches the GeoNames
 *     gazetteer in data/geo) and paste lat/lon into `location`. The map places
 *     the pin and its card automatically.
 *  3. Optional: drop stills in /public/photos/films/<slug>/ and list them in `stills`,
 *     and a hover clip in /public/videos/previews/<slug>.mp4 as `previewVideo`.
 *
 * Chapters are empty for now. Paste them from the YouTube description later.
 */
export const films: Film[] = [
  {
    slug: "sri-pada-off-season",
    youtubeId: "ICwk1lgagvY",
    titleEn: "Off Season Sri Pada Hike in Heavy Rain",
    titleSi: "වැසි මැද අවාරේ සිරිපා කරුණාව",
    published: "2026-11-16",
    duration: "38:14",
    location: {
      name: "Sri Pada",
      full: "Sri Pada (Adam's Peak), via the Hatton–Nallathanniya trail",
      region: "hatton-nuwara-eliya",
      lat: 6.8088, // GeoNames: Adam's Peak
      lon: 80.4972,
    },
    categories: ["hiking", "sacred"],
    summary:
      "An off-season pilgrimage to the summit of Sri Pada through heavy rain, climbing the quiet Hatton–Nallathanniya trail when the crowds are gone.",
    highlights: [
      "Mohini Ella",
      "Makara Thorana",
      "Rathu Palama",
      "Seetha Gangula",
      "Idikatu Pahana",
      "Mahagiri Daba",
      "Uda Maluwa (the summit)",
    ],
    tips: [
      "Off-season climbs need police permission and a ticket from the wildlife office.",
      "Expect heavy rain, leeches and slippery steps out of season. Pack a rain shell and good grip.",
    ],
    chapters: [],
    // TEMP: demo clip so the desktop hover preview can be tested. Replace with this film's own clip.
    previewVideo: "/videos/previews/demo.mp4",
    stills: [],
    map: { landmark: "peak" },
  },
  {
    slug: "wewathenna-camping",
    youtubeId: "wMIFXAm_hPk",
    titleEn: "Wewathenna Camping",
    titleSi: "වැවතැන්න සොඳුරු පාරාදීසයේ ගෙවුනු රාත්‍රියක්",
    published: "2026-10-10",
    duration: "30:00",
    location: {
      name: "Wewathenna",
      full: "Wewathenna, Medamahanuwara, Kandy",
      region: "kandy",
      lat: 7.19, // APPROXIMATE: confirm the exact campsite location
      lon: 80.86,
    },
    categories: ["camping"],
    summary:
      "A night beside a misty reservoir at Wewathenna, a quiet 'mini Horton Plains' hidden in the hills above Kandy.",
    highlights: ["Misty grasslands beside the reservoir", "Cabana stay", "Cold morning fog"],
    tips: [],
    chapters: [],
    stills: [],
    map: { landmark: "lake" },
  },
  {
    slug: "haritha-kanda-camping",
    youtubeId: "Mx_jz6HcYkY",
    titleEn: "Haritha Kanda Camping, Sri Lanka's \"Little New Zealand\"",
    published: "2026-09-03",
    duration: "35:01",
    location: {
      name: "Bopaththalawa",
      full: "Haritha Kanda, Bopaththalawa (Hatton area), on the Pekoe Trail",
      region: "hatton-nuwara-eliya",
      lat: 6.8505, // GeoNames: Bopaththalawa
      lon: 80.7137,
    },
    categories: ["camping", "hiking"],
    summary:
      "Pitching my tent on the rolling green hills of Haritha Kanda on the Pekoe Trail: campfire tea, cooking outdoors and a freezing highland morning.",
    highlights: ["Tent camping on open hills", "Campfire tea", "Outdoor cooking", "A freezing sunrise"],
    tips: [],
    chapters: [],
    stills: [],
    map: { landmark: "tent" },
  },
  {
    slug: "rathkele-pathana-madolsima",
    youtubeId: "Eqw0Y8Nwk3M",
    titleEn: "Camping in Misty Rathkele Pathana, Madolsima",
    titleSi: "රත්කැලේ පතනේ රැයක්",
    published: "2026-05-11",
    duration: "41:19",
    location: {
      name: "Madolsima",
      full: "Rathkele Pathana, Madolsima, Badulla",
      region: "badulla-madolsima",
      lat: 7.1185, // GeoNames: Rathkele estate, Madulsima
      lon: 81.1442,
    },
    categories: ["camping", "hiking"],
    summary:
      "A night in the mist at Rathkele Pathana: tea-leaf weighing with the estate, a campfire BBQ, sunrise over the ridges and a mountain hike.",
    highlights: ["Tea-leaf weighing", "Campfire BBQ", "Sunrise over the mist", "Mountain hike"],
    tips: [],
    chapters: [],
    stills: [],
    map: { landmark: "tea" },
    featured: true,
  },
  {
    slug: "aberdeen-falls",
    youtubeId: "ydimp-NMpeU",
    titleEn: "Aberdeen Falls Adventure, Kayaking & Hiking",
    titleSi: "ඇබර්ඩීන් ඇල්ල",
    published: "2026-04-12",
    duration: "17:12",
    location: {
      name: "Ginigathena",
      full: "Aberdeen Falls (98 m), Ginigathena",
      region: "ginigathena-kegalle",
      lat: 6.9478, // GeoNames: Aberdeen Falls
      lon: 80.5004,
    },
    categories: ["waterfalls", "hiking"],
    summary:
      "A one-day trip to the 98 m Aberdeen Falls: 300+ steps down, a swim beneath the falls and a kayak ride.",
    highlights: ["300+ steps down to the pool", "Swim under the falls", "Kayak ride"],
    tips: ["Wear shoes with good grip for the 300+ steps, and save energy for the climb back up."],
    chapters: [],
    stills: [],
    map: { landmark: "waterfall" },
  },
];
