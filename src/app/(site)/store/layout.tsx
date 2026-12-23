/**
 * While the shop is closed, the whole store is a 404 (everywhere, local too).
 *
 * Store pages share the bag: the bag drawer (its tag hangs from SiteHeader), the
 * "added" toast and the quick view live here, so they work on /store and on
 * every product page.
 */
import type { Metadata } from "next";
import { BagCornerTag } from "@/components/store/BagButton";
import { BagDrawer } from "@/components/store/BagDrawer";
import { BagToast } from "@/components/store/BagToast";
import { QuickView } from "@/components/store/QuickView";
import { notFound } from "next/navigation";
import { site } from "@/config/site";
import { getSettings } from "@/data/settings";
import { STORE_SCENE, storeStills } from "@/lib/store";

// Shared store links show the washing line instead of the home page picture.
// (A page's openGraph replaces the root one, so the shared fields are repeated.)
export const metadata: Metadata = {
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_LK",
    images: [{ url: "/share/store.jpg", width: 1200, height: 630, alt: "The Trail Shop by Nomad Walker" }],
  },
};

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  // Shop closed (admin: Site settings → Open the shop off): every store page is a 404,
  // on this computer too (owner).
  if (!getSettings().shopOpen) notFound();
  const stills = storeStills();
  return (
    <>
      {children}
      <BagCornerTag />
      <BagDrawer stills={stills} />
      <QuickView stills={stills} scene={STORE_SCENE} />
      <BagToast />
    </>
  );
}
