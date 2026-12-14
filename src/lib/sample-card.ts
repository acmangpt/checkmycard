import type { Guides } from "@/lib/centering";

export type SampleCard = {
  url: string;
  outer: Guides;
  inner: Guides;
};

function svgUrl(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Front is shifted: left border is twice the right, top heavier than bottom. */
export function sampleFront(): SampleCard {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1400" viewBox="0 0 1000 1400">
  <rect width="1000" height="1400" fill="#101417"/>
  <rect x="60" y="70" width="880" height="1260" fill="#f6f1e6"/>
  <rect x="180" y="196" width="700" height="1064" fill="#102e2c"/>
  <rect x="214" y="236" width="632" height="620" fill="#173f3b"/>
  <circle cx="530" cy="530" r="170" fill="#1f6a60"/>
  <circle cx="530" cy="530" r="92" fill="#f6f1e6"/>
  <rect x="214" y="890" width="168" height="46" fill="#e4b36a"/>
  <text x="298" y="921" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#102e2c">SAMPLE</text>
  <text x="530" y="1024" text-anchor="middle" font-family="sans-serif" font-size="52" font-weight="700" fill="#f6f1e6">FIELD ACE</text>
  <text x="530" y="1084" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#8fd9cf">CENTERING DEMO</text>
  <rect x="214" y="1130" width="632" height="16" fill="#1f6a60"/>
  <rect x="214" y="1162" width="440" height="16" fill="#1f6a60"/>
</svg>`;
  return {
    url: svgUrl(svg),
    outer: { left: 6, right: 94, top: 5, bottom: 95 },
    inner: { left: 18, right: 88, top: 14, bottom: 90 },
  };
}

/** Back is even top to bottom, and heavy on the left. */
export function sampleBack(): SampleCard {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1400" viewBox="0 0 1000 1400">
  <rect width="1000" height="1400" fill="#101417"/>
  <rect x="80" y="84" width="880" height="1232" fill="#efeae0"/>
  <rect x="220" y="168" width="680" height="1064" fill="#102e2c"/>
  <text x="560" y="300" text-anchor="middle" font-family="sans-serif" font-size="46" font-weight="700" fill="#f6f1e6">CARD BACK</text>
  <text x="560" y="360" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#8fd9cf">SAMPLE ONLY</text>
  <rect x="280" y="430" width="560" height="18" fill="#1f6a60"/>
  <rect x="280" y="470" width="480" height="18" fill="#1f6a60"/>
  <rect x="280" y="510" width="520" height="18" fill="#1f6a60"/>
  <rect x="280" y="550" width="400" height="18" fill="#1f6a60"/>
  <rect x="280" y="640" width="560" height="280" fill="#173f3b"/>
  <text x="560" y="800" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="700" fill="#f6f1e6">RULES</text>
  <rect x="280" y="980" width="560" height="18" fill="#1f6a60"/>
  <rect x="280" y="1020" width="460" height="18" fill="#1f6a60"/>
  <rect x="280" y="1060" width="520" height="18" fill="#1f6a60"/>
</svg>`;
  return {
    url: svgUrl(svg),
    outer: { left: 8, right: 96, top: 6, bottom: 94 },
    inner: { left: 22, right: 90, top: 12, bottom: 88 },
  };
}
