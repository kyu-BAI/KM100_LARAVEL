/**
 * Establishment logos as self-contained SVG data URIs.
 *
 * They are rendered with react-native-web's <Image source={{ uri }}>, so no
 * binary assets or DOM elements are needed and the artwork stays crisp at any
 * size. Each logo is a faithful vector redraw of the official artwork using the
 * sampled brand colours.
 *
 * The corporate KM100 logo (admin view) uses the official artwork shipped in
 * `public/km100-logo.png` instead of a redraw, so it matches the printed badge
 * exactly. See STATIC_LOGOS below.
 */

const ORANGE = '#F58220';
const PETC_NAVY = '#223C87';
const KNOAH_TEAL = '#3E8C9B';
const KNOAH_TEAL_DARK = '#2E6C78';
const RED_GOOSE_RED = '#E2231A';
const STC_CHARCOAL = '#3C3C3B';

const SANS = "Inter, 'Segoe UI', Arial, Helvetica, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

/**
 * Logos served as bundled image files rather than generated SVG. They already
 * live in `public/` (the auth screen uses the same path).
 */
const STATIC_LOGOS = {
  petc: '/logos/petc.png',
  knoahMari: '/logos/knoah-mari.png',
  redGoose: '/logos/red-goose.png',
  stc: '/logos/stc.png'
};

export const LOGO_ASPECT = {
  knoahMari: 512 / 104,
  redGoose: 512 / 111,
  petc: 511 / 512,
  stc: 1,
  km100: 1
};

const round = (n) => Math.round(n * 100) / 100;

function star(cx, cy, outer, fill = ORANGE) {
  const inner = outer * 0.45;
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = ((-90 + i * 36) * Math.PI) / 180;
    points.push(`${round(cx + radius * Math.cos(angle))},${round(cy + radius * Math.sin(angle))}`);
  }
  return `<polygon points="${points.join(' ')}" fill="${fill}"/>`;
}

/* ------------------------------------------------------------------ */
/* Knoah Mari — teal plaque with the wordmark                          */
/* ------------------------------------------------------------------ */
function knoahMariLogo() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 92" width="320" height="92">
  <rect x="3" y="9" width="314" height="74" rx="32" fill="${KNOAH_TEAL}" stroke="${KNOAH_TEAL_DARK}" stroke-width="4"/>
  <circle cx="25" cy="46" r="3.2" fill="${KNOAH_TEAL_DARK}"/>
  <circle cx="295" cy="46" r="3.2" fill="${KNOAH_TEAL_DARK}"/>
  <text x="160" y="59" text-anchor="middle" font-family="${SANS}" font-size="35" font-weight="700" letter-spacing="2.5" fill="#ffffff">KNOAH MARI</text>
</svg>`;
}

/* ------------------------------------------------------------------ */
/* Red Goose — outlined red plaque with serif wordmark                 */
/* ------------------------------------------------------------------ */
function redGooseLogo() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 96" width="340" height="96">
  <rect x="6" y="9" width="328" height="78" rx="34" fill="#ffffff" stroke="${RED_GOOSE_RED}" stroke-width="7"/>
  <circle cx="31" cy="48" r="4.2" fill="${RED_GOOSE_RED}"/>
  <circle cx="309" cy="48" r="4.2" fill="${RED_GOOSE_RED}"/>
  <text x="170" y="64" text-anchor="middle" font-family="${SERIF}" font-size="42" font-weight="700" letter-spacing="1.5" fill="${RED_GOOSE_RED}">RED GOOSE</text>
</svg>`;
}

/* ------------------------------------------------------------------ */
/* PETC — navy roundel, orange car + wordmark                          */
/* ------------------------------------------------------------------ */
function petcLogo() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <path id="petc-top" d="M 30 100 A 70 70 0 0 1 170 100"/>
    <path id="petc-bottom" d="M 16 100 A 84 84 0 0 0 184 100"/>
  </defs>
  <circle cx="100" cy="100" r="99" fill="${PETC_NAVY}"/>
  <circle cx="100" cy="100" r="69" fill="#ffffff"/>

  ${star(36, 47, 8.5)}
  ${star(164, 47, 8.5)}

  <text font-family="${SANS}" font-size="29" font-weight="700" letter-spacing="1.5">
    <textPath href="#petc-top" startOffset="50%" text-anchor="middle"><tspan fill="${ORANGE}">KM</tspan><tspan fill="#ffffff">100</tspan></textPath>
  </text>

  <text font-family="${SANS}" font-size="11.5" font-weight="700" letter-spacing="1.6" fill="#ffffff">
    <textPath href="#petc-bottom" startOffset="50%" text-anchor="middle">PRIVATE EMISSION TESTING CENTER</textPath>
  </text>

  <!-- exhaust cloud -->
  <g fill="#ffffff" stroke="${ORANGE}" stroke-width="4">
    <circle cx="52" cy="86" r="7"/>
    <circle cx="43" cy="94" r="5.5"/>
    <circle cx="52" cy="101" r="4.5"/>
  </g>

  <!-- car -->
  <path d="M 60 105 C 60 95 66 90 76 89 L 88 88 L 99 75 L 124 75 L 137 88 L 147 89 C 158 91 162 96 162 105 L 162 110 L 60 110 Z"
        fill="#ffffff" stroke="${ORANGE}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M 94 87 L 102 78 L 114 78 L 114 87 Z" fill="#ffffff" stroke="${ORANGE}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M 120 87 L 120 78 L 130 78 L 140 87 Z" fill="#ffffff" stroke="${ORANGE}" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="81" cy="108" r="9" fill="#ffffff" stroke="${ORANGE}" stroke-width="5"/>
  <circle cx="143" cy="108" r="9" fill="#ffffff" stroke="${ORANGE}" stroke-width="5"/>

  <text x="100" y="140" text-anchor="middle" font-family="${SANS}" font-size="26" font-weight="800" letter-spacing="1.2" fill="${PETC_NAVY}">PETC</text>

  <rect x="62" y="145" width="76" height="5" rx="2.5" fill="${ORANGE}"/>
  <rect x="69" y="153" width="62" height="5" rx="2.5" fill="${ORANGE}"/>
  <rect x="77" y="160" width="46" height="5" rx="2.5" fill="${ORANGE}"/>
</svg>`;
}

/* ------------------------------------------------------------------ */
/* STC / KM100 — charcoal roundel, orange pinwheel                     */
/* ------------------------------------------------------------------ */
function stcLogo() {
  const arm = (angle) => `<g transform="rotate(${angle} 100 100)">
      <line x1="100" y1="88" x2="100" y2="58" stroke="${ORANGE}" stroke-width="20" stroke-linecap="round"/>
    </g>`;
  const head = (angle) => `<g transform="rotate(${angle} 100 100)">
      <circle cx="100" cy="140" r="7.5" fill="${ORANGE}"/>
    </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <path id="stc-top" d="M 30 100 A 70 70 0 0 1 170 100"/>
    <path id="stc-bottom" d="M 16 100 A 84 84 0 0 0 184 100"/>
  </defs>
  <circle cx="100" cy="100" r="99" fill="${STC_CHARCOAL}"/>
  <circle cx="100" cy="100" r="69" fill="#ffffff"/>

  ${star(36, 47, 8)}
  ${star(164, 47, 8)}

  <text font-family="${SANS}" font-size="29" font-weight="700" letter-spacing="1.5">
    <textPath href="#stc-top" startOffset="50%" text-anchor="middle"><tspan fill="${ORANGE}">KM</tspan><tspan fill="#ffffff">100</tspan></textPath>
  </text>

  <text font-family="${SANS}" font-size="11" font-weight="700" letter-spacing="1.2" fill="#ffffff">
    <textPath href="#stc-bottom" startOffset="50%" text-anchor="middle">SKILLS AND TRAINING CENTER, INC.</textPath>
  </text>

  <g>
    <circle cx="100" cy="100" r="17" fill="${ORANGE}"/>
    ${arm(0)}
    ${arm(120)}
    ${arm(240)}
    ${head(0)}
    ${head(120)}
    ${head(240)}
  </g>
</svg>`;
}

const BUILDERS = {
  knoahMari: knoahMariLogo,
  redGoose: redGooseLogo,
  petc: petcLogo,
  stc: stcLogo
};

const cache = {};

export function getBrandLogoUri(logoKey = 'petc') {
  if (STATIC_LOGOS[logoKey]) return STATIC_LOGOS[logoKey];
  const key = BUILDERS[logoKey] ? logoKey : 'petc';
  if (!cache[key]) {
    cache[key] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(BUILDERS[key]())}`;
  }
  return cache[key];
}
