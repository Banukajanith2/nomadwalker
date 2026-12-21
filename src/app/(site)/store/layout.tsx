/**
 * Store pages share the bag: the bag drawer (its tag hangs from SiteHeader), the
 * "added" toast and the quick view live here, so they work on /store and on
 * every product page.
 */
import { BagCornerTag } from "@/components/store/BagButton";
import { BagDrawer } from "@/components/store/BagDrawer";
import { BagToast } from "@/components/store/BagToast";
import { QuickView } from "@/components/store/QuickView";
import { STORE_SCENE, storeStills } from "@/lib/store";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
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
