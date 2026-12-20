import { SiteChrome } from "@/components/layout/SiteChrome";

/** Public pages: wrapped in the header, footer and scroll effects. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
