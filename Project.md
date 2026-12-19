# Project Brief: Nomad Walker — Official Channel Website

## 1. What this is
Build a creative, cinematic website for **Nomad Walker**, a Sri Lankan travel, camping and hiking YouTube channel. The site is a home for the channel's viewers: a place to watch the films, explore the locations, and follow the creator. It must be built so a **merch shop can be added later** without a rewrite.

## 2. The channel
- **Name:** Nomad Walker (formerly "Nomad Lens"; older videos still say Nomad Lens, so don't use that name on the site)
- **Handle:** @nomadwalkersl
- **Platform:** YouTube (about 1.6K subscribers and 49 videos at the time of writing, still growing)
- **Creator:** Banuka, a Sri Lankan solo creator. The brand is deliberately a **single personal persona** ("one wanderer"), not a team or agency. Write site copy in first person singular ("I", "my"), never "we".
- **Niche:** cinematic travel, camping and hiking in Sri Lanka, with a focus on the central highlands (hill country).
- **Positioning:** one of the few Sri Lankan travel channels with a properly **colour-graded, cinematic** look. Most local travel vlogs are fast, loud and informational. This channel is slow, atmospheric and immersive.
- **Content focus:** long-form films of 17 to 41 minutes. (There are also Shorts, but the site should focus on long-form.)
- **Language:** titles and descriptions mix **Sinhala and English**. The audience is mainly Sri Lankan, so the site should be **bilingual-friendly** (English primary, Sinhala accents in titles and taglines, with proper Sinhala font support such as Noto Sans Sinhala).

## 3. Content style and tone
- Immersive, unhurried "travel film" feel, not a quick vlog.
- Recurring ingredients: misty highlands, cold mornings, tents pitched in the fog, campfire tea and cooking outdoors, sunrise over the peaks, motorcycle journeys to the trailhead, waterfalls, long hikes, quiet ambient sound.
- Shot in 4K with a colour-graded cinematic look. Gear includes DJI Mini 5 Pro (drone), DJI Action 5 Pro, and DaVinci Resolve Studio for grading.
- Mood words: **misty, quiet, raw, untamed, cinematic, peaceful, adventurous, authentic, highland**.
- Videos follow a chaptered journey structure: intro, ride or travel, arrival, setting up camp, evening, night, sunrise, hike, pack up, outro.
- Sometimes features his wife on trips ("travel with wife"), which gives some films a gentle, personal feel.
- Often rides a motorcycle (Yamaha FZ-S) to destinations and camps there.

## 4. Current long-form videos (real data)
Use these as the initial content. Store them in a data file (JSON or TS) so new videos are easy to add. Thumbnails come from `https://i.ytimg.com/vi/<VIDEO_ID>/maxresdefault.jpg`.

| # | Title | Video ID | Published | Length | Views | Location / theme |
|---|-------|----------|-----------|--------|-------|------------------|
| 1 | වැසි මැද අවාරේ සිරිපා කරුණාව / Off Season Sri Pada Hike in Heavy Rain | `ICwk1lgagvY` | 2026-11-16 | 38:14 | ~4.4K | Sri Pada (Adam's Peak) off-season pilgrimage hike in heavy rain via the **Hatton–Nallathanniya** trail. Features Mohini Ella, Makara Thorana, Rathu Palama, Seetha Gangula, Idikatu Pahana, Mahagiri Daba, and the Uda Maluwa summit. Includes practical notes (police permission and wildlife office ticket needed off-season). |
| 2 | වැවතැන්න සොඳුරු පාරාදීසයේ ගෙවුනු රාත්‍රියක් / Wewathenna Camping | `wMIFXAm_hPk` | 2026-10-10 | 30:00 | ~5.5K | Wewathenna, Medamahanuwara, Kandy. A misty, "mini Horton Plains" campsite beside a reservoir, with a cabana. |
| 3 | Haritha Kanda Camping / Sri Lanka's "Little New Zealand" | `Mx_jz6HcYkY` | 2026-09-03 | 35:01 | ~0.6K | Haritha Kanda, Bopaththalawa (Hatton area), on the Pekoe Trail. Tent camping, campfire tea, outdoor cooking, a freezing morning. |
| 4 | Camping in Misty Rathkele Pathana, Madolsima / රත්කැලේ පතනේ රැයක් | `Eqw0Y8Nwk3M` | 2026-05-11 | 41:19 | ~5.1K | Rathkele Pathana, Madolsima, Badulla. Misty highland camping, tea-leaf weighing, campfire BBQ, sunrise, mountain hike. The channel's strongest watch-time video. |
| 5 | Aberdeen Falls Adventure, Kayaking & Hiking / ඇබර්ඩීන් ඇල්ල | `ydimp-NMpeU` | 2026-04-12 | 17:12 | ~0.3K | Aberdeen Falls (98 m), Ginigathena. A one-day trip with 300+ steps down, a swim under the falls, and a kayak ride. |

Older long-form films referenced in descriptions, whose IDs/details can be added later:
- Ambuluwawa Spiral Tower — `nndnyP22DmM`
- Galle, Sri Lanka | A Cinematic Escape — `caJyi8AzecY`
- Hatton Maskeliya, Sri Lanka | Cinematic Travel Vlog — `10satHTwRZI`

**Content categories** to build filters around: *Camping*, *Hiking*, *Waterfalls*, *Motorcycle trips*, *Sacred / pilgrimage*.
**Regions** to build a map or filter around: Hatton / Nuwara Eliya hill country, Kandy, Badulla / Madolsima, Ginigathena / Kegalle, Galle, Maskeliya.

## 5. Social links (current)
- YouTube: @nomadwalkersl
- Instagram: https://www.instagram.com/nomadwalkersl
- Facebook: https://www.facebook.com/NomadWalkerSL
- TikTok: https://www.tiktok.com/@nomadwalkersl

## 6. Audience
- Primarily **Sri Lankans** (local travellers, campers, hikers, and people who enjoy the highlands), many on mobile and often on slower connections.
- Secondary: the diaspora and international viewers who want to see Sri Lanka beyond the usual tourist spots.
- They want to: watch the films, discover camping and hiking spots, see the practical info (routes, permissions, contacts), and connect with the creator.

## 7. Website goals
1. Make the first impression feel like a **film title sequence**, not a template.
2. Let visitors easily watch the long-form videos (YouTube embeds, loaded lazily).
3. Turn each video into a **destination page** with chapters, location info, practical tips, and a "watch on YouTube" CTA.
4. Drive subscribers: a prominent subscribe button plus social links.
5. Be **shop-ready** for future merch.

## 8. Suggested pages
- **Home:** full-screen cinematic hero (looping muted drone or mist footage, or a layered parallax photo), tagline, featured film, latest films, a short "about" teaser, subscribe CTA.
- **Films:** grid of all long-form videos with filters (camping, hiking, waterfalls, region).
- **Film detail (`/films/[slug]`):** embedded video, clickable chapter list that deep-links to timestamps, location details, practical tips, related films.
- **Map / Journeys:** an interactive or stylised map of Sri Lanka with pins for each film location.
- **About:** the story of Nomad Walker, the single-wanderer persona, gear used, and why Sri Lanka's highlands.
- **Gear:** the camera, drone and editing kit (optional, can later hold affiliate links).
- **Contact / Collabs:** simple form or email link for brand and collaboration enquiries.
- **Shop (placeholder now, real later):** a "Coming soon" page or hidden route, plus the architecture below.

## 9. Design direction
- **Overall:** dark, cinematic, immersive, like a film festival site meets an outdoor brand. Letterboxed 2.39:1 hero crops, subtle film grain, slow fades, generous whitespace.
- **Palette:** deep near-black / charcoal base, misty off-whites, a cool mountain-blue or teal accent (the existing logo uses a blue gradient on black), and optionally a warm campfire-orange accent for CTAs and highlights.
- **Typography:** a refined display serif or elegant wide sans for headings, a clean sans for body, and Noto Sans Sinhala for Sinhala text.
- **Motion:** parallax mist layers, smooth scroll, hover previews on film cards, text reveals. Keep it tasteful, respect `prefers-reduced-motion`, and keep it fast on mobile.
- **Logo:** the current mark is a white "N" + "L" with a blue gradient and a mountain peak on a black background. A redesign is planned, so keep the logo as a single swappable asset.
- **Mobile-first.** Most visitors will arrive from phones.

## 10. Shop-readiness requirements (important)
Even though there's no shop yet:
- Structure the app so `/shop`, `/shop/[product]`, `/cart` and `/checkout` can be added without restructuring.
- Keep **content (films, products) in data files or a CMS-ready layer**, not hard-coded in components.
- Keep a reusable `ProductCard` pattern in mind and leave a nav slot for "Shop" that can be toggled by a feature flag.
- Keep the payment/commerce provider **undecided and swappable** (for example Shopify Storefront, Stripe Checkout, or a print-on-demand service). Don't lock in anything yet.
- Likely future merch: tees, hoodies, caps, stickers, prints of cinematic stills, camp mugs.

## 11. Technical preferences
- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS, or another modern equivalent if you recommend it.
- **Animation:** Framer Motion or GSAP.
- **Hosting:** free-tier friendly (Vercel or Netlify). Budget is minimal.
- **Performance:** lazy-load YouTube embeds with a thumbnail facade, optimise images (`next/image`), and aim for Lighthouse 90+ on mobile.
- **SEO:** proper metadata, Open Graph images per film, `VideoObject` structured data, a sitemap, and clean slugs. The channel's watch time comes mostly from search, so SEO matters.
- **Accessibility:** semantic HTML, alt text, keyboard navigation, sufficient contrast.
- **i18n:** English as the main language, with Sinhala text supported throughout. Full translation can come later.

## 12. What I want from you (Claude Code)
1. Propose the architecture and folder structure, then ask me anything essential before coding.
2. Build the home page and the Films pages first, using the real data above.
3. Then add the film detail template, the About page, and the map.
4. Add the shop scaffolding last, behind a feature flag.
5. Keep the code clean and commented, since I'll maintain and extend this myself.

## 13. Design reference and direction

### Reference (inspiration only)
`/reference` contains screenshots and a PDF of pissbaby.shop, a YouTuber's site built as a journey map. Study the *ideas*: the page as a map, a route line that guides scrolling, content "pinned" to the map like paper objects, illustrated landmarks, and a location strip. **Do NOT copy** its assets, illustrations, fonts, colors, layout, copy, or names. Nomad Walker's version must be visually original.

### Concept: "The Walker's Map of Sri Lanka"
The site is a hand-drawn field map of the island. Scrolling follows a single winding route from trip to trip. Each film is a stop.

- **Route line:** a topographic-contour or trail-style SVG line that draws itself as you scroll (stroke-dashoffset or GSAP ScrollTrigger). Hill-country contour lines should be a recurring motif, since the channel is about the highlands.
- **Film cards as field items:** each film is pinned to the map at a slight angle, styled like a trail ticket, postcard or polaroid, with a waypoint dot, the title (English + Sinhala) and its location. Hover lifts the card and plays a short preview. Click opens the film page.
- **Illustrated landmarks** that match the real films: a tent in the mist, a kettle on a campfire, tea leaves and a tea-picker's basket, a Yamaha motorcycle, Sri Pada's silhouette, Aberdeen Falls, a kayak. These are original illustrations or ink-wash style art, placed along the route.
- **Location strip:** a swipeable strip of real stills with a pin and place name (Hatton, Wewathenna, Bopaththalawa, Madolsima, Ginigathena).
- **Footer:** an illustrated Nomad Walker character (backpack, hiking boots, motorbike) waving, with simple boxed links (About, Contact, Socials, later Shop/FAQ/Returns).

### Look and feel (deliberately different from the reference)
- **Surface:** misty cream/stone paper (cool, not warm parchment), with a faint fog gradient and grain. Optionally a dark "night camp" theme toggle.
- **Palette:** mist grey-cream base, deep tea-green and slate-teal for text and lines, a warm campfire orange as the single accent for CTAs and pins.
- **Type:** a bold condensed or grotesque display face for English titles (pick something that is not the one in the reference), a readable serif/sans for body, and Noto Sans Sinhala for Sinhala.
- **Motion:** slow drifting mist layers, route line drawing on scroll, cards settling onto the map. Respect `prefers-reduced-motion`; keep it light for mobile and slower connections.

### Shop later
A "Field Supplies" section styled the same way: products pinned to the map like objects, a waypoint dot and a price tag. Likely items: tees, caps, enamel camp mugs, stickers, cinematic prints of the highlands, a printed Sri Lanka trail map. Build the layout so a product card is a variant of the film card.

### Assets
Illustrations will be custom-made or AI-assisted and replaceable. Build the layout so every illustration is a swappable SVG/PNG in `/public/illustrations`, with simple placeholder shapes until the final art exists.

## 14. Photography-first update (supersedes the illustration assumptions in section 13)

The owner will supply real photos from his trips and cinematic scenery shots. Photography is the main visual material of the site. Illustrations are now optional accents only (a few small hand-drawn details such as route markers, a compass, or a tent doodle).

### How to use the photos
- **Hero:** a full-bleed cinematic hero using 3 to 5 wide landscape shots that cross-fade or slowly Ken Burns zoom, with a drifting mist overlay. Use a letterboxed 2.39:1 crop on desktop and a tall crop on mobile (art-directed per breakpoint with `<picture>`, not just CSS cropping).
- **Journey map:** photos are pinned along the scrolling route line as paper-cut "prints": slightly rotated, thin white borders (polaroid or contact-print style), soft shadows, small tape or pin details, each with a waypoint dot and a place name. Hovering lifts and straightens a print.
- **Film cards:** each film uses its YouTube thumbnail plus 2 to 3 extra stills that appear as a small stack on hover.
- **Location strip:** a swipeable strip of landscape stills with a pin icon and place name (Hatton, Wewathenna, Bopaththalawa, Madolsima, Ginigathena, and future spots).
- **Film detail pages:** a full-width cinematic still at the top, a photo gallery with a lightbox, chapter list, and location info.
- **About page:** a portrait of Nomad Walker (or a back-view shot looking over a landscape), plus gear shots.
- **Texture details:** the owner's own close-ups (tea leaves, campfire, kettle, tent zip, boots, mist on grass) are used as small cut-out accents and section dividers.

### Visual consistency
- All photos should share one colour-graded look (the owner grades in DaVinci Resolve). Do not apply heavy filters in CSS. Light unifying treatments only: a subtle grain overlay and a gentle shadow/vignette for text legibility.
- Keep text on photos readable with gradient scrims. Never place small text directly on a busy image.
- Dark mode ("night camp") should deepen the overlays, not recolour the photos.

### Asset structure
```
/public/photos
  /hero            wide shots for the home hero (landscape + portrait crops)
  /films/<slug>    stills per film (e.g. rathkele-pathana, wewathenna, haritha-kanda, sri-pada, aberdeen-falls)
  /places          location strip images, one per location
  /about           portrait, gear, behind-the-scenes
  /details         cut-out style close-ups
  /textures        mist overlays, grain, paper
/data/photos.json  manifest (see below)
```
Each photo has a manifest entry:
`id, file, film (slug or null), location, region, alt (English), alt_si (optional Sinhala), orientation, focalPoint {x,y}, featured (bool), caption`
The focal point is used for `object-position` so crops never cut off the subject.

### Image performance (important: many visitors are on mobile and slower connections)
- Use `next/image` (or equivalent) with responsive `srcset`, AVIF/WebP output, and generated blur placeholders.
- Originals go in at about 2400 px on the long edge, sRGB, high-quality JPEG. The build pipeline creates the smaller sizes.
- Lazy-load everything below the fold. Preload only the first hero image.
- Keep the home page under roughly 1.5 MB on first load on mobile.
- Never hot-link images from social platforms. Serve everything from the project or a CDN.

### Placeholders until photos arrive
Build every layout with neutral placeholder images (solid misty gradients with the intended crop shown), so swapping in real photos only means dropping files in and editing `photos.json`.