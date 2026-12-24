/**
 * Post a page on Facebook. A plain link to Facebook's own share window: none of Facebook's code
 * runs on this site. Facebook takes the picture and title from the page's Open Graph tags.
 */
import { FacebookIcon } from "@/components/ui/icons";
import { site } from "@/config/site";

export function FacebookShare({ path }: { path: string }) {
  return (
    <a
      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(site.url + path)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-full border-2 border-ink/20 px-4 py-2 text-sm font-bold text-ink transition hover:border-campfire hover:text-campfire-deep"
    >
      <FacebookIcon className="size-4" />
      Share on Facebook
    </a>
  );
}
