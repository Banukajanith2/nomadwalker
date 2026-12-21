/**
 * Copy and lists for the About page. Edit the words here, not in the page.
 * The numbers on the page (films, hours, places) are worked out from films.ts.
 */

export const about = {
  /** My real name (the channel is Nomad Walker). */
  name: "Banuka Janith",

  portrait: {
    src: "/photos/about/walker-portrait.jpg",
    alt: "Banuka Janith, the Nomad Walker, looking out over green hills and the sea of clouds",
    caption: "up in the hills",
  },

  /** The intro, first person. */
  story: [
    "I'm Banuka Janith, from Sri Lanka, and Nomad Walker is my travel journal on YouTube.",
    "Most travel videos here are quick and loud. Mine are slow. Most often I film long walks into the hill country, nights in a tent wrapped in fog, tea on a campfire and the sunrise over the peaks. But the hills are home base, not the whole map: I also head down to Galle, over to Trinco and anywhere else in Sri Lanka worth a slow film. Then I grade every frame so it feels like you were there with me.",
    "There's no crew and no agency behind it. Most trips it's me and my girlfriend: she often helps me film, and now and then a few friends come along too.",
  ],

  /** Why the hill country is where I end up most: shown as a sticky note. */
  whyHills: [
    "Cold mornings, and mist that turns a familiar trail into somewhere new",
    "Tea country that climbs all the way into the clouds",
    "Waterfalls around nearly every bend",
    "The quiet: out there it's only wind, rain and birds",
  ],

  /** How a trip usually goes: the same journey my films follow. Icons are flat SVGs in /public/illustrations/icons (not the painted trip landmarks). */
  trip: [
    { icon: "waterfall", title: "The hike", text: "Long walks past waterfalls and tea, up to where I'll camp." },
    { icon: "tent", title: "Pitch camp", text: "Find a flat spot, set up the tent before the fog rolls in." },
    { icon: "tea", title: "Campfire tea", text: "Cook outdoors and warm up as the light fades." },
    { icon: "mist", title: "Night in the fog", text: "Rain on the tent and nothing else for miles." },
    { icon: "peak", title: "Sunrise", text: "Up early for the peaks to come out of the clouds, then pack up." },
  ],

  /** The kit I film with. `note` is the short handwritten line beside it. */
  gear: [
    { name: "DJI Mini 5 Pro", kind: "Drone", note: "the wide shots from above" },
    { name: "DJI Action 5 Pro", kind: "Action camera", note: "rain, mud and the ride" },
    { name: "iPhone 15", kind: "Phone camera", note: "the slow cinematic shots" },
    { name: "DaVinci Resolve Studio", kind: "Edit & colour grade", note: "where the cinematic look happens" },
  ],
} as const;
