/**
 * Flat drawings of the store products, recoloured by `colour`.
 * Placeholders until there are real product photos: swap them per product later.
 *
 * Every drawing shares one 200×200 box. The print is the round night badge with
 * the logo (it reads on any fabric colour), plus "NOMAD WALKER" in a colour that
 * contrasts with the fabric.
 */
import { site } from "@/config/site";
import type { ProductKind } from "@/lib/types";

interface Props {
  kind: ProductKind;
  colour?: string;
  /** Film stills for the postcards. */
  stills?: string[];
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}

/** True for light fabrics, so the print text goes dark. */
function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
}

const SHADE = "rgba(0,0,0,.13)";
const LINE = "rgba(0,0,0,.16)";

function Badge({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#0c3646" />
      <circle cx={x} cy={y} r={r - 1.6} fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="1.1" />
      <image href={site.logo.markTight} x={x - r * 0.56} y={y - r * 0.56} width={r * 1.12} height={r * 1.12} />
    </g>
  );
}

function Word({ x, y, size, fabric }: { x: number; y: number; size: number; fabric: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontWeight="800"
      letterSpacing={size * 0.22}
      fill={isLight(fabric) ? "#0c3646" : "#fbf6ea"}
      style={{ fontFamily: "var(--font-display)" }}
    >
      NOMAD WALKER
    </text>
  );
}

export function MerchArt({ kind, colour = "#efe4cc", stills = [], className = "", style, title }: Props) {
  const c = colour;
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {kind === "tee" && (
        <g>
          <path
            d="M72 28 Q100 44 128 28 L166 44 Q178 60 188 82 L160 96 L150 82 L151 172 Q100 180 49 172 L50 82 L40 96 L12 82 Q22 60 34 44 Z"
            fill={c}
            stroke={LINE}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* sleeves a touch darker, collar, a few folds */}
          <path d="M34 44 Q22 60 12 82 L40 96 L50 82 L51 58 Z" fill={SHADE} opacity=".6" />
          <path d="M166 44 Q178 60 188 82 L160 96 L150 82 L149 58 Z" fill={SHADE} opacity=".6" />
          <path d="M72 28 Q100 50 128 28" fill="none" stroke={SHADE} strokeWidth="5" strokeLinecap="round" />
          <path d="M68 128 Q74 150 66 168 M134 124 Q127 150 135 168" fill="none" stroke="rgba(0,0,0,.07)" strokeWidth="3" strokeLinecap="round" />
          <Badge x={100} y={82} r={17} />
          <Word x={100} y={117} size={8.5} fabric={c} />
        </g>
      )}

      {kind === "hoodie" && (
        <g>
          <path
            d="M64 44 L40 52 Q28 80 22 130 L20 168 L42 170 L48 120 L48 176 Q100 184 152 176 L152 120 L158 170 L180 168 L178 130 Q172 80 160 52 L136 44 Z"
            fill={c}
            stroke={LINE}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* cuffs and waistband */}
          <path d="M20 160 L43 162 L42 170 L20 168 Z M180 160 L157 162 L158 170 L180 168 Z" fill={SHADE} />
          <path d="M48 168 Q100 176 152 168 L152 176 Q100 184 48 176 Z" fill={SHADE} />
          {/* hood */}
          <path d="M64 44 C60 14 140 14 136 44 C124 58 76 58 64 44 Z" fill={c} stroke={LINE} strokeWidth="1.2" />
          <path d="M64 44 C60 14 140 14 136 44 C124 58 76 58 64 44 Z" fill={SHADE} opacity=".7" />
          <path d="M78 44 C82 26 118 26 122 44 C112 54 88 54 78 44 Z" fill="rgba(0,0,0,.3)" />
          {/* drawstrings */}
          <path d="M91 53 L89 82 M109 53 L111 82" stroke="#fbf6ea" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="89" cy="84" r="2.2" fill="#fbf6ea" />
          <circle cx="111" cy="84" r="2.2" fill="#fbf6ea" />
          {/* pocket */}
          <path d="M66 140 L134 140 L142 168 L58 168 Z" fill="rgba(0,0,0,.09)" />
          <Badge x={100} y={104} r={14} />
          <Word x={100} y={131} size={7.5} fabric={c} />
        </g>
      )}

      {kind === "cap" && (
        <g>
          {/* seen from the front, like the other pieces: crown, side panels, seams, button */}
          <path d="M47 126 C43 82 60 50 100 49 C140 50 157 82 153 126 Z" fill={c} stroke={LINE} strokeWidth="1.2" />
          <path d="M47 126 C43 82 60 50 100 49 C76 60 66 88 67 116 Z" fill={SHADE} />
          <path d="M153 126 C157 82 140 50 100 49 C124 60 134 88 133 116 Z" fill={SHADE} />
          <path d="M100 49 C76 60 66 88 67 116 M100 49 C124 60 134 88 133 116 M100 49 L100 70" fill="none" stroke={SHADE} strokeWidth="1.6" />
          <circle cx="62" cy="80" r="1.8" fill="rgba(0,0,0,.3)" />
          <circle cx="138" cy="80" r="1.8" fill="rgba(0,0,0,.3)" />
          <ellipse cx="100" cy="48.5" rx="6.5" ry="3.4" fill={c} stroke={LINE} strokeWidth="1.2" />
          {/* curved peak: a sliver of its dark underside, then the top */}
          <path d="M50 144 C64 135 80 131 100 131 C120 131 136 135 150 144 C137 139.5 120 137.5 100 137.5 C80 137.5 63 139.5 50 144 Z" fill={c} />
          <path d="M50 144 C64 135 80 131 100 131 C120 131 136 135 150 144 C137 139.5 120 137.5 100 137.5 C80 137.5 63 139.5 50 144 Z" fill="rgba(0,0,0,.42)" />
          <path d="M46 123 C62 113 80 109 100 109 C120 109 138 113 154 123 C162 131 167 143 166 150 C165 155 160 154 155 150 C139 139 120 134 100 134 C80 134 61 139 45 150 C40 154 35 155 34 150 C33 143 38 131 46 123 Z" fill={c} stroke={LINE} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M46 123 C62 113 80 109 100 109 C120 109 138 113 154 123 C162 131 167 143 166 150 C165 155 160 154 155 150 C139 139 120 134 100 134 C80 134 61 139 45 150 C40 154 35 155 34 150 C33 143 38 131 46 123 Z" fill="rgba(255,255,255,.08)" />
          <path d="M46 123 C62 113 80 109 100 109 C120 109 138 113 154 123 L157 127 C140 117 120 113.5 100 113.5 C80 113.5 60 117 43 127 Z" fill="rgba(0,0,0,.18)" />
          <path d="M41 138 C60 125 80 121 100 121 C120 121 140 125 159 138 M39 144 C59 131 80 127 100 127 C120 127 141 131 161 144" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1" strokeDasharray="3 2.6" />
          <Badge x={100} y={86} r={17} />
        </g>
      )}

      {kind === "tote" && (
        <g>
          <path d="M70 80 C68 22 98 22 96 80 M104 80 C102 22 132 22 130 80" fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" />
          <path d="M70 80 C68 22 98 22 96 80 M104 80 C102 22 132 22 130 80" fill="none" stroke={SHADE} strokeWidth="7" strokeLinecap="round" />
          <path d="M44 74 L156 74 L164 182 L36 182 Z" fill={c} stroke={LINE} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M44 74 L156 74 L157 86 L43 86 Z" fill="rgba(0,0,0,.08)" />
          <path d="M120 86 Q126 130 118 180" fill="none" stroke="rgba(0,0,0,.06)" strokeWidth="4" />
          <Badge x={100} y={124} r={21} />
          <Word x={100} y={163} size={8.5} fabric={c} />
        </g>
      )}

      {kind === "stickers" && (
        <g>
          <rect x="26" y="26" width="148" height="152" rx="10" fill="#fffdf6" stroke="rgba(0,0,0,.08)" transform="rotate(-4 100 100)" />
          <g transform="rotate(-4 100 100)" style={{ filter: "drop-shadow(0 1.5px 1.5px rgba(0,0,0,.18))" }}>
            {/* round badge */}
            <circle cx="70" cy="70" r="27" fill="#fff" />
            <Badge x={70} y={70} r={23} />
            {/* mountain */}
            <path d="M104 92 L128 52 L140 70 L148 60 L170 92 Z" fill="#fff" stroke="#fff" strokeWidth="8" strokeLinejoin="round" />
            <path d="M104 92 L128 52 L140 70 L148 60 L170 92 Z" fill="#3f7f3a" />
            <path d="M121 64 L128 52 L135 63 L130 60 L126 65 Z" fill="#fbf6ea" />
            {/* tent */}
            <circle cx="68" cy="138" r="24" fill="#fff" />
            <circle cx="68" cy="138" r="20" fill="#f28c28" />
            <path d="M52 150 L68 122 L84 150 Z" fill="#0c3646" />
            <path d="M64 150 L68 140 L72 150 Z" fill="#f2b45a" />
            {/* tagline pill */}
            <rect x="98" y="122" width="68" height="34" rx="17" fill="#2f9fcc" stroke="#fff" strokeWidth="4" />
            <text x="132" y="136" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff" style={{ fontFamily: "var(--font-display)" }}>
              DRIVEN BY
            </text>
            <text x="132" y="147" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff" style={{ fontFamily: "var(--font-display)" }}>
              WANDERLUST
            </text>
          </g>
        </g>
      )}

      {kind === "poster" && (
        <g>
          <rect x="44" y="24" width="112" height="152" rx="2" fill="#b98a55" />
          <rect x="52" y="32" width="96" height="136" fill="#fffdf7" />
          <rect x="58" y="38" width="84" height="104" fill="#f6ecd6" />
          <path d="M98 50c-6 2-9 10-11 18-3 12-6 22-3 34 3 10 10 18 18 18s14-10 15-20c1-14-4-28-9-38-3-7-6-13-10-12z" fill="#7cb65a" />
          <circle cx="100" cy="96" r="3" fill="#c9650f" />
          <circle cx="94" cy="104" r="3" fill="#c9650f" />
          <rect x="74" y="150" width="52" height="6" rx="2" fill="#17302f" opacity=".7" />
        </g>
      )}

      {kind === "postcards" && (
        <g>
          {[2, 1, 0].map((i) => {
            const rot = [-3, 7, -10][i];
            const dx = [0, 10, -8][i];
            const dy = [0, -8, 6][i];
            return (
              <g key={i} transform={`translate(${dx} ${dy}) rotate(${rot} 100 100)`} style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,.2))" }}>
                <rect x="30" y="52" width="140" height="96" rx="3" fill="#fffdf6" />
                {stills[i] ? (
                  <image href={stills[i]} x="36" y="58" width="128" height="72" preserveAspectRatio="xMidYMid slice" />
                ) : (
                  <rect x="36" y="58" width="128" height="72" fill="#2f9fcc" />
                )}
                {i === 0 && (
                  <text x="100" y="143" textAnchor="middle" fontSize="10" fill="#17302f" style={{ fontFamily: "var(--font-hand)" }}>
                    greetings from the trail
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
