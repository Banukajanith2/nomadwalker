/**
 * Display labels and small formatters shared by server pages, client
 * components and the Keystatic admin (keystatic.config.ts). No data access
 * here, so it is safe to import anywhere.
 */
import type { Category, Landmark, Region } from "@/lib/types";

export const CATEGORY_LABELS: Record<Category, string> = {
  camping: "Camping",
  hiking: "Hiking",
  waterfalls: "Waterfalls",
  motorcycle: "Motorcycle trips",
  sacred: "Sacred / pilgrimage",
  beach: "Beaches & coast",
  heritage: "Heritage & culture",
  wildlife: "Wildlife",
};

export const REGION_LABELS: Record<Region, string> = {
  "hatton-nuwara-eliya": "Hatton / Nuwara Eliya",
  kandy: "Kandy",
  "badulla-madolsima": "Badulla / Madolsima",
  "ginigathena-kegalle": "Ginigathena / Kegalle",
  maskeliya: "Maskeliya",
  ratnapura: "Ratnapura / Sinharaja",
  galle: "Galle / South coast",
  colombo: "Colombo / West coast",
  "east-coast": "Trincomalee / East coast",
  "cultural-triangle": "Cultural Triangle",
  north: "Jaffna / North",
};

export const LANDMARK_LABELS: Record<Landmark, string> = {
  peak: "Mountain peak",
  sripada: "Sri Pada",
  tent: "Tent",
  waterfall: "Waterfall",
  tea: "Tea hills",
  lake: "Lake",
  palm: "Palm tree (beach)",
  wave: "Waves (coast)",
  boat: "Boat (sea / lagoon)",
};

/** "2026-11-16" → "16 Nov 2026" (fixed locale so server and browser match). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[m - 1]} ${y}`;
}

/** 14000 → "14K", 14500 → "14.5K". */
export const shortCount = (n: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
