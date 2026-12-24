/**
 * Builds the pictures the living paintings need, into public/scenes/<name>/:
 *   painting.webp  the owner's painting, sharper than the 512px copy
 *   mask.png       which parts move (what red, green and blue mean is noted per scene)
 * and the waterfall's paper kayak.
 *
 * Usage: node scripts/build-scenes.mjs
 * If a painting is replaced, trace its shapes again (all on a 1024 x 1024 grid).
 */
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const ART = "assets/art/Locations/";
const poly = (points, fill) => `<polygon points="${points}" fill="${fill}"/>`;
/** Grass: moves most at the tips, not at all at the roots. */
const tuft = (x1, y1, x2, y2) => `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" fill="url(#tips)"/>`;

const SCENES = {
  // red = falling water, green = pool
  waterfall: [
    poly("404,722 545,708 718,738 878,756 832,778 824,808 790,796 742,794 688,812 664,846 530,856 484,844 432,848 372,826 296,822 286,780 384,772 404,756", "#0f0"),
    poly("490,906 540,890 640,884 672,866 790,872 850,890 930,890 916,930 876,966 780,976 604,974 556,932", "#0f0"),
    poly("386,280 470,284 480,310 494,366 512,412 518,480 534,530 543,600 546,706 412,708 408,600 403,480 394,400 391,330", "#f00"),
    poly("530,852 660,836 664,860 640,882 560,888 528,880", "#f00"),
  ],
  // green = lake, blue = what stands in front of the mist (hut, tree, shore)
  lake: [
    poly("66,550 604,550 604,612 560,618 508,652 500,690 412,702 382,738 316,734 256,784 172,806 100,806 84,740 66,640", "#0f0"),
    poly("505,655 560,615 604,640 610,545 568,540 685,456 780,464 735,430 750,400 800,395 840,330 910,340 950,400 985,480 960,560 985,680 960,780 900,860 700,884 300,900 120,860 170,815 255,790 310,738 385,745 410,705", "#00f"),
  ],
  // red = grass, green = flames, blue = smoke
  tent: [
    tuft(50, 495, 158, 600), tuft(770, 495, 945, 605), tuft(485, 735, 590, 785), tuft(268, 700, 330, 760), tuft(550, 605, 605, 640), tuft(700, 505, 722, 570),
    poly("715,250 830,250 825,440 805,560 740,540 705,430", "#00f"),
    poly("700,640 698,590 745,522 768,528 806,580 804,642 775,650 755,628 735,650", "#0f0"),
  ],
};

for (const [name, shapes] of Object.entries({ ...SCENES, sripada: null, tea: null })) {
  const out = `public/scenes/${name}/`;
  mkdirSync(out, { recursive: true });
  await sharp(`${ART}${name}.png`).resize(840, 840, { withoutEnlargement: true }).webp({ quality: 84 }).toFile(out + "painting.webp");
  if (!shapes) continue;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><defs><linearGradient id="tips" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient></defs><rect width="1024" height="1024"/>${shapes.join("")}</svg>`;
  // Blur at full size, then shrink: sharp would otherwise shrink first.
  const soft = await sharp(Buffer.from(svg)).blur(5).png().toBuffer();
  await sharp(soft).resize(512, 512).removeAlpha().png({ compressionLevel: 9 }).toFile(out + "mask.png");
}

// ---- the paper kayak ----
const kayak = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160" width="400" height="160">
  <defs>
    <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/>
      <feDisplacementMap in="SourceGraphic" scale="4"/>
    </filter>
    <linearGradient id="near" x1="0" x2="1"><stop offset="0" stop-color="#e2762b"/><stop offset=".5" stop-color="#f3a04a"/><stop offset="1" stop-color="#d9681f"/></linearGradient>
    <linearGradient id="far" x1="0" x2="1"><stop offset="0" stop-color="#f8c98a"/><stop offset="1" stop-color="#efb068"/></linearGradient>
  </defs>
  <g filter="url(#ink)" stroke="#2a211b" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M8 62 Q100 74 200 72 Q300 74 392 58 Q300 52 200 54 Q100 52 8 62Z" fill="url(#far)"/>
    <path d="M8 62 Q100 78 200 78 Q300 78 392 58 Q350 118 270 124 L130 124 Q52 118 8 62Z" fill="url(#near)"/>
    <path d="M130 124 L108 73 M270 124 L294 71" stroke-width="2" stroke-opacity=".6" fill="none"/>
    <path d="M108 74 L130 124 L270 124 L294 72 Q200 80 108 74Z" fill="#fff" fill-opacity=".16" stroke="none"/>
    <ellipse cx="200" cy="65" rx="46" ry="8.5" fill="#4a2c18"/>
    <path d="M112 100 L292 24" stroke="#2a211b" stroke-width="9" fill="none"/>
    <path d="M112 100 L292 24" stroke="#e9d3a6" stroke-width="4.5" fill="none"/>
    <path d="M118 90 L84 100 Q74 108 84 118 L124 104Z" fill="#fbf0d6"/>
    <path d="M286 34 L322 22 Q332 14 322 4 L282 20Z" fill="#fbf0d6"/>
  </g>
</svg>`;
await sharp(Buffer.from(kayak)).webp({ quality: 88 }).toFile("public/scenes/waterfall/kayak.webp");
