import { NotFoundContent } from "@/components/layout/NotFoundContent";
import { SiteChrome } from "@/components/layout/SiteChrome";

/**
 * 404 for addresses that match no page at all. It sits above the (site) layout,
 * so it brings its own header and footer. (A page inside the site that calls
 * notFound() uses app/(site)/not-found.tsx instead, which doesn't: the (site)
 * layout already draws them, and doing it twice showed two headers.)
 */
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundContent />
    </SiteChrome>
  );
}
