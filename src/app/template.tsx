/**
 * Re-mounts on every navigation.
 *  - Browsers with View Transitions: the old page fades out and the new one rises in
 *    (classes page-out / page-in in globals.css), while film thumbnails morph into
 *    the film page header.
 *  - Other browsers: the CSS .page-enter fade-up instead.
 */
import { ViewTransition } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div className="page-enter">{children}</div>
    </ViewTransition>
  );
}
