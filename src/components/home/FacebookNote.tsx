/**
 * A small paper note at the bottom of the green Subscribe card: join the community on Facebook (the owner's word: never "followers").
 * Quieter than Subscribe on purpose (YouTube comes first). The number is edited in the
 * admin (Site settings); at 0 the note does without it.
 */
import { FacebookIcon } from "@/components/ui/icons";
import { site } from "@/config/site";
import { getSettings } from "@/data/settings";

export function FacebookNote() {
  const community = getSettings().facebookCommunity;
  return (
    <div data-no-scenery data-reveal="pin" className="relative z-10 mx-auto -mt-3 w-fit max-w-full px-2 sm:-mt-6">
      <div className="paper stitched relative flex -rotate-1 flex-col items-center gap-x-10 gap-y-4 rounded-xl px-8 py-6 text-center sm:flex-row sm:px-10 sm:text-left">
        <div>
          <p className="font-hand text-2xl leading-tight text-campfire-deep">More of a Facebook person?</p>
          <p className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
            {community ? `Join ${community.toLocaleString("en-US")} on Facebook` : "Join me on Facebook"}
          </p>
        </div>
        <a
          href={site.social.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-ink/20 px-5 py-2.5 text-sm font-bold text-ink transition hover:border-campfire hover:text-campfire-deep"
        >
          <FacebookIcon className="size-5" />
          Follow on Facebook
        </a>
      </div>
    </div>
  );
}
