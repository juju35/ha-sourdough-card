// Illustrated 90 px headers (jar, bench, journal) with textured ground bars, day/night lighting, and zoom button.

export const SOURDOUGH_ICONS = {
  jar: "M12,2C8.5,2 4,3.5 4,7V10C4,11.1 4.9,12 6,12V19C6,20.1 6.9,21 8,21H16C17.1,21 18,20.1 18,19V12C19.1,12 20,11.1 20,10V7C20,3.5 15.5,2 12,2M12,4C14.7,4 17.5,5.1 17.9,7H6.1C6.5,5.1 9.3,4 12,4M8,12H16V19H8V12Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
  chevron: "M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",
};

export const svgPath = (d, cls = "icon") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function zoomButton(open, t) {
  const label = t(open ? "zoom_out" : "zoom_in");
  return `<button class="zoom" type="button" title="${label}" aria-label="${label}" aria-expanded="${open}">${svgPath(open ? SOURDOUGH_ICONS.collapse : SOURDOUGH_ICONS.expand)}</button>`;
}

export function sourdoughScene({ layout, night, rise = 2, tone, animate, uid }) {
  const id = (n) => `${uid}${n}`;
  const active = tone === "fermenting" || tone === "ready";
  const doughTop = Math.max(22, Math.min(52, 54 - (rise - 1) * 14)).toFixed(1);
  const bubbleAnim = (d) =>
    animate && active
      ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -6" dur="2.2s" begin="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.85;0" dur="2.2s" begin="${d}s" repeatCount="indefinite"/>`
      : "";

  if (layout === "bench") {
    return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <pattern id="${id("st")}" width="24" height="8" patternUnits="userSpaceOnUse">
          <rect width="24" height="8" fill="${night ? "#232a34" : "#d5dce3"}"/>
          <rect width="23" height="7" fill="${night ? "#2c3542" : "#e2e8ee"}"/>
        </pattern>
      </defs>
      <rect width="520" height="82" fill="${night ? "#171e27" : "#eef2f6"}"/>
      <g transform="translate(352,22)">
        <rect x="4" y="10" width="28" height="48" rx="4" fill="rgba(220,235,245,0.5)" stroke="#94a3b8" stroke-width="1.2"/>
        <rect x="6" y="24" width="24" height="32" rx="2" fill="#ead8b1"/>
        <rect x="3" y="42" width="30" height="2.5" fill="#c9332b"/>
      </g>
      <g transform="translate(394,28)">
        <rect x="4" y="10" width="26" height="42" rx="4" fill="rgba(220,235,245,0.5)" stroke="#94a3b8" stroke-width="1.2"/>
        <rect x="6" y="26" width="22" height="24" rx="2" fill="#c9b18a"/>
        <rect x="3" y="38" width="28" height="2.5" fill="#d97706"/>
      </g>
      <g transform="translate(440,48)">
        <ellipse cx="26" cy="24" rx="24" ry="12" fill="#d4b079" stroke="#a6814c" stroke-width="1"/>
        <ellipse cx="26" cy="20" rx="20" ry="8" fill="#f3e7cf"/>
      </g>
      <rect y="82" width="520" height="8" fill="url(#${id("st")})"/>
      <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.20)"/>
    </svg>`;
  }

  if (layout === "journal") {
    return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <pattern id="${id("ok")}" width="48" height="8" patternUnits="userSpaceOnUse">
          <rect width="48" height="8" fill="${night ? "#4f3722" : "#a87948"}"/>
          <line x1="0" y1="4" x2="48" y2="4" stroke="${night ? "#3a2716" : "#8f6338"}" stroke-width=".6"/>
        </pattern>
      </defs>
      <rect width="520" height="82" fill="${night ? "#1e2228" : "#f1ebe1"}"/>
      <g transform="translate(360,34)">
        <ellipse cx="48" cy="46" rx="44" ry="4" fill="rgba(0,0,0,0.24)"/>
        <path d="M8 44 C8 18 28 8 48 8 C68 8 88 18 88 44 Z" fill="#b45309"/>
        <path d="M12 42 C12 21 30 12 48 12 C66 12 84 21 84 42 Z" fill="#d97706"/>
        <path d="M28 20 Q48 14 68 22 Q48 26 28 20 Z" fill="#f5d08a"/>
        <path d="M32 28 Q48 24 62 30" fill="none" stroke="#92400e" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <g transform="translate(460,22)">
        <rect y="10" width="26" height="48" rx="4" fill="rgba(220,235,245,0.5)" stroke="#94a3b8" stroke-width="1"/>
        <rect x="2" y="24" width="22" height="32" rx="2" fill="#ead8b1"/>
      </g>
      <rect y="82" width="520" height="8" fill="url(#${id("ok")})"/>
      <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.20)"/>
    </svg>`;
  }

  return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <pattern id="${id("wd")}" width="52" height="8" patternUnits="userSpaceOnUse">
        <rect width="52" height="8" fill="${night ? "#4f3722" : "#b98b5b"}"/>
        <line x1="0" y1="3" x2="52" y2="3" stroke="${night ? "#3b2817" : "#a07447"}" stroke-width=".6"/>
      </pattern>
    </defs>
    <rect width="520" height="82" fill="${night ? "#1b2028" : "#f3ede2"}"/>
    <rect x="290" width="230" height="60" fill="${night ? "#232933" : "#e6dfd3"}"/>
    <g transform="translate(334,36)">
      <rect x="2" y="8" width="28" height="38" rx="4" fill="#e8dcc6" stroke="#c5b496" stroke-width="1"/>
      <path d="M4 8 L8 2 L24 2 L28 8 Z" fill="#dfd0b6"/>
      <rect x="6" y="20" width="20" height="10" rx="1" fill="#b45309"/>
    </g>
    <g transform="translate(418,12)">
      <ellipse cx="26" cy="70" rx="22" ry="2.5" fill="rgba(0,0,0,0.22)"/>
      <rect x="8" y="14" width="36" height="54" rx="5" fill="rgba(220,235,245,0.45)" stroke="rgba(160,180,195,0.8)" stroke-width="1.4"/>
      <path d="M10 ${doughTop} Q18 ${Number(doughTop) - 4} 26 ${doughTop} Q34 ${Number(doughTop) - 5} 42 ${doughTop} L42 65 C42 66 40 67 38 67 L14 67 C12 67 10 66 10 65 Z" fill="#ead8b1"/>
      ${active ? `<circle cx="19" cy="48" r="1.8" fill="#c7a977">${bubbleAnim(0)}</circle><circle cx="31" cy="54" r="1.5" fill="#c7a977">${bubbleAnim(0.7)}</circle><circle cx="25" cy="42" r="1.3" fill="#c7a977">${bubbleAnim(1.4)}</circle>` : ""}
      <rect x="7" y="51" width="38" height="3" rx="1" fill="#c9332b"/>
      <rect x="6" y="10" width="40" height="5" rx="2" fill="rgba(235,245,255,0.75)" stroke="#94a3b8" stroke-width="1"/>
      <line x1="13" y1="20" x2="13" y2="62" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-linecap="round"/>
    </g>
    <rect y="82" width="520" height="8" fill="url(#${id("wd")})"/>
    <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
  </svg>`;
}
