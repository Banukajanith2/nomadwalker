import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat, Noto_Sans_Sinhala, Nunito_Sans } from "next/font/google";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { BackToTop } from "@/components/motion/BackToTop";
import { site } from "@/config/site";
import "./globals.css";

/*
 * Fonts are self-hosted by next/font (no request to Google at runtime).
 *  - Bricolage Grotesque: headings
 *  - Nunito Sans: body text
 *  - Noto Sans Sinhala: Sinhala text (titles, taglines)
 *  - Caveat: small handwritten map notes
 */
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const body = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--font-sinhala", display: "swap" });
const hand = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: Cinematic Camping & Hiking in Sri Lanka`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_LK",
    images: [{ url: "/photos/hero/highland-walker.png", width: 1672, height: 941 }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/brand/channel-dp.png" },
};

export const viewport: Viewport = {
  themeColor: "#0c3646",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${sinhala.variable} ${hand.variable} antialiased`}
    >
      <body className="flex min-h-dvh flex-col">
        {/* Without JavaScript, show everything that would normally animate in. */}
        <noscript>
          <style>{`[data-reveal],.hero-letter,.hero-fade,.map-pop,.map-island{opacity:1!important;transform:none!important;scale:1!important;filter:none!important;clip-path:none!important}[data-reveal]>.write{mask:none!important;-webkit-mask:none!important}`}</style>
        </noscript>
        <ScrollReveal />
        <SmoothScroll />
        <a
          href="#main"
          className="sr-only z-60 rounded bg-campfire px-4 py-2 font-bold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 overflow-x-clip outline-none">
          {children}
        </main>
        <SiteFooter />
        <BackToTop />
      </body>
    </html>
  );
}
