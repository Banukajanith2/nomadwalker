import type { Metadata } from "next";
import KeystaticApp from "./keystatic";

/** The trip editor. Outside the (site) group, so no site header or footer. */
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function Layout() {
  return (
    <div data-admin className="contents">
      <KeystaticApp />
    </div>
  );
}
