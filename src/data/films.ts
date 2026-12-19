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
      "Sri Pada (Adam's Peak) in the quiet off-season: heavy rain, thick mist and an empty Hatton–Nallathanniya trail all the way to the summit.",
    story: [
      "In the pilgrim season, Sri Pada (Adam's Peak) is packed with hundreds of thousands of devotees. Off-season it turns into a completely different place: quiet, misty and untamed.",
      "I climbed the Hatton–Nallathanniya trail through heavy rain and thick fog. Out of season the climb comes with wild animals, landslides and plenty of other challenges, but the forest is turning green again, wildflowers bloom along the path and the steps are overgrown. It's a completely different experience from the season climb.",
    ],
    storySi: "ශ්‍රී පාදය (Sri Pada / Adam's Peak) යනු වන්දනා සමයේ ලක්ෂ සංඛ්‍යාත බැතිමතුන්ගෙන් පිරී ඉතිරී යන පූජනීය බිමක් වුවද, අවාරයේදී (Off-season) එය සම්පූර්ණයෙන්ම වෙනස්ම ස්වභාවයක් ගන්නා නිස්කලංක හා නිදහස් පුදබිමක්.",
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
      "Off-season, only the Hatton–Nallathanniya and Ratnapura–Palabaddala trails are open. Every other route is strictly closed.",
      "On the Hatton route, get permission from the Nallathanniya Police first, then buy your entry ticket at the Wildlife Office near Makara Thorana.",
      "Expect heavy rain, thick mist, leeches and slippery steps out of season. Pack a rain shell and shoes with good grip.",
      "Wild animals and landslides are real risks off-season, so check the weather before you set off.",
    ],
    chapters: [
      { time: "00:00", title: "Intro" },
      { time: "01:47", title: "Mohini Ella" },
      { time: "02:55", title: "Ride to Nallathanniya Police" },
      { time: "06:20", title: "Starting Point" },
      { time: "11:55", title: "Makara Thorana / Wildlife Office" },
      { time: "14:50", title: "Off Season Waterfalls" },
      { time: "16:27", title: "Rathu Palama" },
      { time: "20:15", title: "Japanese Sama Temple" },
      { time: "23:50", title: "Seetha Gangula" },
      { time: "24:45", title: "Rathu Ambalama" },
      { time: "27:11", title: "Idikatu Pahana" },
      { time: "30:12", title: "Mahagiri Daba" },
      { time: "34:44", title: "Ehela Kanuwa" },
      { time: "36:00", title: "Uda Maluwa Summit" },
      { time: "37:20", title: "Descent & Outro" },
    ],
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
      "A cold, misty night camping at Wewathenna, Kandy's 'mini Horton Plains', above the reservoir in Medamahanuwara.",
    story: [
      "Wewathenna, in Medamahanuwara in the Kandy district, is a misty grassland that looks a lot like Horton Plains, and it's a favourite campsite with people who love the outdoors.",
      "I set up camp on the cold, misty plains, watched the evening over the mountains and the reservoir, and woke up to crisp morning air and the sunrise. This film is all about the freezing wind and the rugged beauty of the highlands.",
    ],
    storySi: "මහනුවර දිස්ත්‍රික්කයේ මැදමහනුවර පිහිටි වැවතැන්න කියන්නේ හෝර්ටන් තැන්නට සමාන මීදුමෙන් වැසුණු, ස්වභාවධර්මයට ආදරය කරන අය අතර ඉතා ජනප්‍රිය මනරම් කඳවුරු බිමක්.",
    highlights: ["Misty grasslands beside the reservoir", "Cabana stay", "Cold morning fog"],
    tips: [
      "Wewathenna is in Medamahanuwara, in the Kandy district.",
      "Nights on the plains are cold and the wind is freezing. Bring warm layers and a tent that can handle wind.",
      "If you'd rather not pitch a tent, there's a cabana at Wewathenna too.",
    ],
    chapters: [
      { time: "00:00", title: "Intro" },
      { time: "02:04", title: "Journey to Campgrounds" },
      { time: "03:46", title: "Reaching Wewathenna" },
      { time: "05:13", title: "Setting Up Camp" },
      { time: "10:14", title: "Evening Tea & Scenery" },
      { time: "13:20", title: "Dinner & Night Vibes" },
      { time: "17:27", title: "Morning Sunrise" },
      { time: "20:38", title: "Scenic Views & Around the Lake" },
      { time: "22:24", title: "Morning Tea & Breakfast" },
      { time: "26:02", title: "Wewathenna Cabana" },
      { time: "28:07", title: "Packing Up" },
      { time: "28:47", title: "Outro" },
    ],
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
      "Camping and cooking on Haritha Kanda in Bopaththalawa, Sri Lanka's 'Little New Zealand', on the Pekoe Trail.",
    story: [
      "Haritha Kanda in Bopaththalawa is a paradise for anyone looking for quiet, misty hill country. People call it Sri Lanka's 'Little New Zealand'.",
      "I trekked the weather-beaten highland trails, pitched my tent under a cold night sky, made hot tea by the campfire, cooked dinner outdoors and woke up to a freezing morning in the mountains.",
    ],
    storySi: "බෝපත්තලාවේ පිහිටි හරිත කන්ද කියන්නේ මීදුමෙන් වැසුණු, නිස්කලංක කඳුකර සුන්දරත්වය සොයන ඕනෑම කෙනෙකුට පාරාදීසයක්.",
    highlights: ["Tent camping on open hills", "Campfire tea", "Outdoor cooking", "A freezing sunrise"],
    tips: [
      "Haritha Kanda is in Bopaththalawa, on the Pekoe Trail.",
      "Mornings up here are freezing. Pack a warm sleeping bag and plenty of layers.",
      "There's nothing to buy on the hill, so carry a stove and everything you need to cook.",
    ],
    chapters: [
      { time: "00:00", title: "Intro" },
      { time: "00:31", title: "Beginning of the journey" },
      { time: "07:33", title: "Arrival & Scenery" },
      { time: "15:55", title: "Pitching Tents" },
      { time: "17:22", title: "Making Tea" },
      { time: "18:35", title: "Cooking Dinner" },
      { time: "25:25", title: "Morning in the Mountains" },
      { time: "32:00", title: "Cooking Breakfast" },
      { time: "33:41", title: "Heading Back" },
      { time: "34:35", title: "Outro" },
    ],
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
      "Camping on Rathkele Pathana in Madolsima: misty highland plains, a campfire BBQ and a golden sunrise over the peaks.",
    story: [
      "Rathkele Pathana, high in the hills of Madolsima, is a paradise for anyone looking for quiet, misty highlands.",
      "On the way I stopped to watch the tea leaves being weighed, then set up camp on the cold plains and spent the night around a campfire BBQ. The morning brought crisp air, a golden sunrise over the peaks and a hike along the highland trails.",
    ],
    storySi: "මඩොල්සිම සුන්දර කඳුකරයේ පිහිටි රත්කැලේ පතන කියන්නේ මීදුමෙන් වැසුණු, නිස්කලංක බව සොයන ඕනෑම කෙනෙකුට පාරාදීසයක්.",
    highlights: ["Tea-leaf weighing", "Campfire BBQ", "Sunrise over the mist", "Mountain hike"],
    tips: [
      "Rathkele Pathana is in Madolsima, in the Badulla district.",
      "The plains get cold and misty at night. Pack warm layers.",
      "Stay for the sunrise: it comes up golden over the peaks.",
    ],
    chapters: [
      { time: "00:00", title: "Intro" },
      { time: "01:49", title: "Beginning of the journey" },
      { time: "03:12", title: "Madolsima Scenery" },
      { time: "05:24", title: "Tea leaves Weighing" },
      { time: "09:11", title: "Rathkele Campgrounds" },
      { time: "12:17", title: "Campfire & BBQ" },
      { time: "23:35", title: "Morning Sunrise" },
      { time: "31:38", title: "Mountain Hike" },
      { time: "37:30", title: "Heading Back" },
      { time: "39:01", title: "Getting Ready to Leave" },
      { time: "40:42", title: "Outro" },
    ],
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
      "A one-day trip to Aberdeen Falls in Ginigathena: a 98 m waterfall, 300+ steps down to its base, a swim and a kayak ride.",
    story: [
      "Aberdeen Falls in Ginigathena is a 98-metre waterfall, a true hidden paradise in the central highlands.",
      "On this one-day trip I followed the lush trails and went down more than 300 steps to the base of the falls, stood right under the waterfall and finished with a kayak ride.",
    ],
    storySi: "අබර්ඩීන් ඇල්ල කියන්නේ ගිනිගත්හේන ප්‍රදේශයේ පිහිටා තිබෙන, සොබාදහමේ අපූර්වත්වය මැනවින් විදහාපාන සැබෑම සැඟවුණු පාරාදීසයක්.",
    highlights: ["300+ steps down to the pool", "Swim under the falls", "Kayak ride"],
    tips: [
      "It works as a one-day trip. On the way you cross the Ihala Pelellegama bridge.",
      "Wear shoes with good grip for the 300+ steps, and save energy for the climb back up.",
      "I go through the routes and directions to the falls in the film, at 03:09.",
    ],
    chapters: [
      { time: "00:00", title: "Intro" },
      { time: "01:22", title: "Ihala Pelellegama Bridge" },
      { time: "01:52", title: "On the Way" },
      { time: "03:09", title: "Aberdeen Falls Routes & Directions" },
      { time: "06:25", title: "The Hike: Entrance to the Waterfall" },
      { time: "10:03", title: "At Aberdeen Falls" },
      { time: "13:25", title: "Under the Waterfall" },
      { time: "15:20", title: "Kayak Ride Adventure" },
      { time: "16:19", title: "Final Thoughts & Outro" },
    ],
    stills: [],
    map: { landmark: "waterfall" },
  },
];
