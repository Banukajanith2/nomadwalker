/**
 * Keystatic admin: /keystatic
 *
 * Each trip is one JSON file in content/trips/<url-name>.json. "Site settings"
 * (content/settings.json) holds site-wide switches, e.g. opening the shop. The site reads
 * them at build time (src/data/films.ts), so saving a trip in the admin and
 * letting Vercel rebuild is all it takes to update every page.
 *
 *  - On this computer (npm run dev) saves go straight to the files.
 *  - On the live site saves are commits to GitHub, which trigger a Vercel
 *    rebuild (about 1–2 minutes). Needs the GitHub App env vars on Vercel:
 *    KEYSTATIC_GITHUB_CLIENT_ID, KEYSTATIC_GITHUB_CLIENT_SECRET,
 *    KEYSTATIC_SECRET and NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG.
 */
import { collection, config, fields, singleton } from "@keystatic/core";
import { CATEGORY_LABELS, LANDMARK_LABELS, REGION_LABELS } from "./src/lib/labels";

const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

/** One of the two big photos beside the story. Shown 16:9 on the site. */
const mainPhoto = (label: string, where: string) =>
  fields.object(
    {
      image: fields.image({
        label: "Photo (16:9)",
        description: "Must be 16:9 landscape, e.g. 1920×1080 or 1280×720. Other shapes get cropped from the centre.",
        directory: "public/photos/films",
        publicPath: "/photos/films/",
      }),
      caption: fields.text({ label: "Caption", description: "A few words, written by hand under the print." }),
    },
    { label, description: where },
  );

export default config({
  // GitHub mode once the Keystatic GitHub App exists (its env vars are set on
  // Vercel); until then, and always on this computer, edit the files directly.
  // NEXT_PUBLIC_KEYSTATIC_SETUP=github forces GitHub mode on this computer:
  // only needed once, to run Keystatic's "create GitHub App" setup.
  storage:
    (process.env.NODE_ENV !== "development" && process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG) ||
    process.env.NEXT_PUBLIC_KEYSTATIC_SETUP === "github"
      ? { kind: "github", repo: "Banukajanith2/nomadwalker" }
      : { kind: "local" },
  ui: {
    brand: { name: "Nomad Walker" },
  },
  singletons: {
    // Site-wide switches, saved to content/settings.json (read by src/data/settings.ts).
    settings: singleton({
      label: "Site settings",
      path: "content/settings",
      format: { data: "json" },
      schema: {
        shopOpen: fields.checkbox({
          label: "Open the shop",
          description:
            "On: \"Store\" appears in the menu, the store pages go in the sitemap and Google may show them. Off: the store still works at /store, but it's hidden. Goes live about 1–2 minutes after saving.",
          defaultValue: false,
        }),
        facebookCommunity: fields.integer({
          label: "Facebook community",
          description: "How many people are with you on Facebook. Shown on the home and About pages. It doesn't update by itself: type the new number when the page grows. 0 hides it.",
          defaultValue: 0,
          validation: { min: 0 },
        }),
      },
    }),
  },
  collections: {
    trips: collection({
      label: "Trips",
      slugField: "title",
      path: "content/trips/*",
      format: { data: "json" },
      entryLayout: "form",
      columns: ["title", "published"],
      schema: {
        title: fields.slug({
          name: { label: "Title (English)", validation: { isRequired: true } },
          slug: {
            label: "URL name",
            description: "The trip's web address: /films/<url-name>. Don't change it after publishing, or old links break.",
          },
        }),
        show: fields.checkbox({
          label: "Show on site",
          description: "Untick to hide this trip everywhere (home, films, map, sitemap) without deleting it.",
          defaultValue: true,
        }),
        featured: fields.checkbox({
          label: "Featured",
          description: "Show in the big 'Featured film' spot on the home page. Tick only one trip; if none is ticked, the newest is used.",
          defaultValue: false,
        }),
        titleSi: fields.text({ label: "Title (Sinhala)" }),
        youtube: fields.text({
          label: "YouTube link",
          description: "Paste the video link (or just the video ID).",
          validation: { isRequired: true },
        }),
        published: fields.date({
          label: "Published on YouTube",
          validation: { isRequired: true },
        }),
        duration: fields.text({
          label: "Video length",
          description: "As shown on YouTube, e.g. 38:14 or 1:02:10.",
          validation: { isRequired: true, pattern: { regex: /^\d{1,2}(:\d{2}){1,2}$/, message: "Use mm:ss or h:mm:ss" } },
        }),
        location: fields.object(
          {
            name: fields.text({
              label: "Place name",
              description: "Short, shown on cards and map pins, e.g. Madolsima.",
              validation: { isRequired: true },
            }),
            full: fields.text({
              label: "Full location",
              description: "Longer line, e.g. Rathkele Pathana, Madolsima, Badulla.",
              validation: { isRequired: true },
            }),
            region: fields.select({
              label: "Region",
              options: options(REGION_LABELS),
              defaultValue: "hatton-nuwara-eliya",
            }),
            lat: fields.number({
              label: "Latitude",
              description: "Sri Lanka is between 5.9 and 9.9. Find it with `npm run place -- <name>` or Google Maps.",
              step: 0.0001,
              validation: { isRequired: true, min: 5.8, max: 10 },
            }),
            lon: fields.number({
              label: "Longitude",
              description: "Sri Lanka is between 79.5 and 81.9.",
              step: 0.0001,
              validation: { isRequired: true, min: 79.4, max: 82 },
            }),
          },
          { label: "Location" },
        ),
        categories: fields.multiselect({
          label: "Trip type",
          options: options(CATEGORY_LABELS),
          defaultValue: [],
        }),
        landmark: fields.select({
          label: "Map illustration",
          description: "The little drawing shown on the map card.",
          options: options(LANDMARK_LABELS),
          defaultValue: "tent",
        }),
        summary: fields.text({
          label: "Short summary",
          description: "One or two sentences, first person. Used on cards, the map and Google.",
          multiline: true,
          validation: { isRequired: true },
        }),
        story: fields.text({
          label: "About this trip",
          description: "A few short paragraphs, first person. Leave an empty line between paragraphs.",
          multiline: true,
        }),
        storySi: fields.text({ label: "About this trip (Sinhala)", multiline: true }),
        highlights: fields.array(fields.text({ label: "Highlight" }), {
          label: "Highlights",
          description: "Places and moments in the film.",
          itemLabel: (props) => props.value || "New highlight",
        }),
        tips: fields.array(fields.text({ label: "Note", multiline: true }), {
          label: "Field notes",
          description: "Practical tips for anyone going: permits, access, weather, what to pack.",
          itemLabel: (props) => props.value || "New note",
        }),
        chapters: fields.array(
          fields.object({
            time: fields.text({
              label: "Time",
              validation: { isRequired: true, pattern: { regex: /^\d{1,2}(:\d{2}){1,2}$/, message: "Use mm:ss or h:mm:ss" } },
            }),
            title: fields.text({ label: "Title", validation: { isRequired: true } }),
          }),
          {
            label: "Chapters",
            description: "Same as the YouTube description timestamps.",
            itemLabel: (props) =>
              `${props.fields.time.value || "--:--"}  ${props.fields.title.value || "New chapter"}`,
          },
        ),
        mainPhoto1: mainPhoto("Main photo 1", "Beside the first part of the story, on the right."),
        mainPhoto2: mainPhoto("Main photo 2", "Beside the second part of the story, on the left."),
        photos: fields.array(
          fields.object({
            image: fields.image({
              label: "Photo",
              directory: "public/photos/films",
              publicPath: "/photos/films/",
              validation: { isRequired: true },
            }),
            caption: fields.text({
              label: "Caption",
              description: "A few words, written by hand under the print, e.g. 'tea break at the top'. Also used for screen readers.",
            }),
          }),
          {
            label: "Photo diary",
            description: "Every other photo from the trip, shown as a scrapbook wall after the field notes. Drag to reorder. JPG, PNG or WebP; any shape works.",
            itemLabel: (props) => props.fields.caption.value || props.fields.image.value?.filename || "Photo",
          },
        ),
        previewVideo: fields.file({
          label: "Hover preview clip",
          description: "Optional. 16:9, 1280×720, 5–6 s loop, no audio, MP4, about 1.5 MB at most.",
          directory: "public/videos/previews",
          publicPath: "/videos/previews/",
        }),
      },
    }),
  },
});
