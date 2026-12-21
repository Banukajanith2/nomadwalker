import { NotFoundContent } from "@/components/layout/NotFoundContent";

/**
 * 404 for pages inside the site that call notFound() (unknown film, closed shop…).
 * The (site) layout around it already has the header and footer.
 */
export default function NotFound() {
  return <NotFoundContent />;
}
