/**
 * While the shop is closed, the whole store is a 404 (except in local dev).
 *
 * Store pages share the bag: the bag drawer (its tag hangs from SiteHeader), the
 * "added" toast and the quick view live here, so they work on /store and on
 * every product page.
 */
import { BagCornerTag } from "@/components/store/BagButton";
import { BagDrawer } from "@/components/store/BagDrawer";
import { BagToast } from "@/components/store/BagToast";
import { QuickView } from "@/components/store/QuickView";
import { notFound } from "next/navigation";
import { getSettings } from "@/data/settings";
import { STORE_SCENE, storeStills } from "@/lib/store";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  // Shop closed (admin: Site settings → Open the shop off): every store page is a 404
  // on the live site. On this computer (npm run dev) it stays visible for previewing.
  if (!getSettings().shopOpen && process.env.NODE_ENV !== "development") notFound();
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
