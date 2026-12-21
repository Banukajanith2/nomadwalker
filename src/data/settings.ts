/**
 * Site-wide switches edited in the Keystatic admin ("Site settings"),
 * stored in content/settings.json. Read at build time, so a change goes live
 * with the rebuild Vercel starts after the admin saves (about 1–2 minutes).
 */
import fs from "node:fs";
import path from "node:path";

export interface SiteSettings {
  /** Shop open: Store in the menu, store pages in the sitemap and indexed by search engines. */
  shopOpen: boolean;
}

const FILE = path.join(process.cwd(), "content", "settings.json");
const DEFAULTS: SiteSettings = { shopOpen: false };

export function getSettings(): SiteSettings {
  try {
    return { ...DEFAULTS, ...(JSON.parse(fs.readFileSync(FILE, "utf8")) as Partial<SiteSettings>) };
  } catch {
    return DEFAULTS;
  }
}
