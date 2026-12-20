/**
 * The picture shown when a film link is shared (WhatsApp, Facebook, X, Discord...).
 * Built at build time for every film: the YouTube still, a dark fade, the title,
 * the location and the Nomad Walker mark.
 * Note: the built-in font has no Sinhala glyphs, so only the English title is used.
 */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/config/site";
import { getAllFilms, getFilm } from "@/lib/films";
import { thumbnailUrl } from "@/lib/youtube";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Nomad Walker film";

const logo = `data:image/png;base64,${await readFile(join(process.cwd(), "public/brand/logo-mark.png"), "base64")}`;

export function generateStaticParams() {
  return getAllFilms().map((f) => ({ slug: f.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) return new Response("Not found", { status: 404 });

  // Split layout: a journal panel (paper) on the left, the film still on the right.
  // (YouTube stills carry their own big text, so the title never sits on top of them.)
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: 1200, height: 630, background: "#fbf6ea", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 540, height: 630, padding: "56px 48px 48px 60px", color: "#17302f" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 72, height: 72, borderRadius: 36, background: "#0c3646" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG, not HTML */}
              <img src={logo} alt="" width={52} height={53} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 18 }}>
              <div style={{ fontSize: 30, fontWeight: 800 }}>{site.name}</div>
              <div style={{ fontSize: 20, color: "#5d7270" }}>{site.handle}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "#c76a12", letterSpacing: 2, textTransform: "uppercase" }}>
              {film.location.name}
            </div>
            <div style={{ display: "flex", marginTop: 14, fontSize: film.titleEn.length > 34 ? 52 : 62, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1 }}>
              {film.titleEn}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 22, color: "#5d7270" }}>
            <div style={{ display: "flex", padding: "6px 16px", borderRadius: 999, background: "#f28c28", color: "#0c3646", fontWeight: 800, marginRight: 14 }}>
              ▶ {film.duration}
            </div>
            Watch the film
          </div>
        </div>
        <div style={{ display: "flex", width: 660, height: 630, padding: "28px 28px 28px 0" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG, not HTML */}
          <img src={thumbnailUrl(film.youtubeId)} alt="" width={632} height={574} style={{ objectFit: "cover", borderRadius: 18, border: "10px solid white" }} />
        </div>
      </div>
    ),
    size,
  );
}
