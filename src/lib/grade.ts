import { centeringSplit, type Guides, type Split } from "./centering.ts";

export type CompanyId = "PSA" | "BGS" | "SGC" | "CGC" | "TAG";

export type Subgrade = { name: string; value: number };

export type GradeCard = {
  id: CompanyId;
  grade: number;
  label: string;
  limitedBy: string;
  note?: string;
  subgrades?: Subgrade[];
  score?: number;
  band?: number;
};

export type SideCentering = {
  worst: number;
  split: Split;
};

export type GradeReport = {
  front: SideCentering;
  back: SideCentering | null;
  corners: number;
  edges: number;
  flaws: number;
  cards: GradeCard[];
};

type Tier = { grade: number; front: number; back: number };

const PSA_TIERS: Tier[] = [
  { grade: 10, front: 55, back: 75 },
  { grade: 9, front: 60, back: 90 },
  { grade: 8, front: 65, back: 65 },
  { grade: 7, front: 70, back: 70 },
  { grade: 6, front: 80, back: 80 },
];

const BGS_TIERS: Tier[] = [
  { grade: 10, front: 50.5, back: 55 },
  { grade: 9.5, front: 55, back: 70 },
  { grade: 9, front: 60, back: 80 },
  { grade: 8.5, front: 65, back: 90 },
  { grade: 8, front: 70, back: 70 },
];

const SGC_TIERS: Tier[] = [
  { grade: 10, front: 55, back: 75 },
  { grade: 9.5, front: 60, back: 60 },
  { grade: 8, front: 65, back: 65 },
  { grade: 7, front: 70, back: 70 },
  { grade: 6, front: 80, back: 80 },
];

const CGC_TIERS: Tier[] = [
  { grade: 10, front: 55, back: 75 },
  { grade: 9, front: 60, back: 90 },
  { grade: 8, front: 65, back: 65 },
  { grade: 7, front: 70, back: 70 },
  { grade: 6, front: 80, back: 80 },
];

const WORDS: Record<string, string> = {
  "10": "Gem Mint",
  "9.5": "Mint+",
  "9": "Mint",
  "8.5": "NM-MT+",
  "8": "NM-MT",
  "7.5": "NM+",
  "7": "Near Mint",
  "6.5": "EX-MT+",
  "6": "EX-MT",
  "5.5": "EX+",
  "5": "Excellent",
  "4.5": "VG-EX+",
  "4": "VG-EX",
  "3.5": "Very Good+",
  "3": "Very Good",
  "2.5": "Good+",
  "2": "Good",
  "1.5": "Fair",
  "1": "Poor",
};

export function floorToHalf(n: number) {
  return Math.floor(n * 2 + 1e-9) / 2;
}

export function formatGrade(n: number) {
  const stepped = Math.round(n * 2) / 2;
  return Number.isInteger(stepped) ? String(stepped) : stepped.toFixed(1);
}

export function worstOfSplit(split: Split) {
  return Math.max(split.left, split.right, split.top, split.bottom);
}

function within(worst: number | null, limit: number) {
  if (worst == null) return true;
  return worst <= limit + 0.001;
}

function bestTier(tiers: Tier[], front: number, back: number | null, fallback: number) {
  for (const tier of tiers) {
    if (within(front, tier.front) && within(back, tier.back)) return tier.grade;
  }
  return fallback;
}

export function psaCap(front: number, back: number | null) {
  return bestTier(PSA_TIERS, front, back, 5);
}

export function bgsCentering(front: number, back: number | null) {
  return bestTier(BGS_TIERS, front, back, 7);
}

export function sgcCap(front: number, back: number | null) {
  return bestTier(SGC_TIERS, front, back, 5);
}

export function cgcCap(front: number, back: number | null) {
  return bestTier(CGC_TIERS, front, back, 5);
}

/** Drop one lowest subgrade and average the other three. */
export function bgsOverall(values: number[]) {
  const lowest = Math.min(...values);
  const rest = [...values];
  rest.splice(rest.indexOf(lowest), 1);
  const average = rest.reduce((sum, value) => sum + value, 0) / rest.length;
  const lifted = average >= lowest + 1 - 1e-9;
  return Math.min(lowest + (lifted ? 0.5 : 0), lowest + 1, 10);
}

export function tagScore(values: number[]) {
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.round(average * 100);
}

/** Half-point band for a 100–1000 score. 975–1000 is a 10, 925–974 is 9.5. */
export function tagBand(score: number) {
  const average = Math.min(10, Math.max(1, score / 100));
  return Math.round(average * 2) / 2;
}

function wholeNumber(grade: number) {
  return Math.floor(grade + 1e-9);
}

/** PSA has no half grades. SGC keeps 10 and 9.5; CGC keeps 10. */
function publishGrade(id: CompanyId, raw: number) {
  if (id === "PSA") return wholeNumber(raw);
  if (id === "SGC" && raw < 9.5 - 0.001) return wholeNumber(raw);
  if (id === "CGC" && raw < 10 - 0.001) return wholeNumber(raw);
  return raw;
}

function conditionFloor(corners: number, edges: number, flaws: number) {
  return floorToHalf(Math.min(corners, edges, flaws));
}

function centeringPhrase(
  front: number,
  back: number | null,
  cap: (front: number, back: number | null) => number,
) {
  const fmt = (n: number) => `${n.toFixed(1)}%`;
  if (back == null) return `front centering (${fmt(front)})`;
  const both = cap(front, back);
  const frontLimits = cap(50, back) > both + 0.001;
  const backLimits = cap(front, null) > both + 0.001;
  if (frontLimits && backLimits) {
    return `front centering (${fmt(front)}) and back centering (${fmt(back)})`;
  }
  if (backLimits) return `back centering (${fmt(back)})`;
  if (frontLimits) return `front centering (${fmt(front)})`;
  if (both < 10 - 0.001) {
    return `front centering (${fmt(front)}) and back centering (${fmt(back)})`;
  }
  return `front centering (${fmt(front)})`;
}

function listPhrase(parts: string[]) {
  if (parts.length <= 1) return parts[0] ?? "";
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

function limitedBy(parts: string[], grade: number) {
  if (grade >= 10 - 0.001) return "Not limited — every factor allows a 10";
  if (parts.length === 0) return "Limited by the scale";
  return `Limited by ${listPhrase(parts)}`;
}

function conditionParts(corners: number, edges: number, flaws: number, cap: number) {
  const floor = conditionFloor(corners, edges, flaws);
  if (floor > cap + 0.001) return [];
  const low = Math.min(corners, edges, flaws);
  const parts: string[] = [];
  if (corners <= low + 0.001) parts.push("corners");
  if (edges <= low + 0.001) parts.push("edges");
  if (flaws <= low + 0.001) parts.push("obvious flaws");
  return parts;
}

function standardCard(
  id: CompanyId,
  capValue: number,
  capFn: (front: number, back: number | null) => number,
  front: number,
  back: number | null,
  corners: number,
  edges: number,
  flaws: number,
  label: string,
  note?: string,
): GradeCard {
  const floor = conditionFloor(corners, edges, flaws);
  const grade = publishGrade(id, Math.min(capValue, floor));
  const parts: string[] = [];
  if (capValue <= floor + 0.001) parts.push(centeringPhrase(front, back, capFn));
  parts.push(...conditionParts(corners, edges, flaws, capValue));
  return { id, grade, label, note, limitedBy: limitedBy(parts, grade) };
}

function wordLabel(grade: number) {
  return WORDS[formatGrade(grade)] ?? "";
}

export function sideCentering(outer: Guides, inner: Guides): SideCentering | null {
  const split = centeringSplit(outer, inner);
  if (!split) return null;
  return { split, worst: worstOfSplit(split) };
}

export function estimateFromWorst(input: {
  front: number;
  back: number | null;
  corners: number;
  edges: number;
  flaws: number;
}): Omit<GradeReport, "front" | "back"> & { frontWorst: number; backWorst: number | null } {
  const { front, back, corners, edges, flaws } = input;
  const condAllTen = corners >= 10 - 0.001 && edges >= 10 - 0.001 && flaws >= 10 - 0.001;
  const floor = conditionFloor(corners, edges, flaws);

  const psa = psaCap(front, back);
  const bgsCenter = bgsCentering(front, back);
  const sgc = sgcCap(front, back);
  const cgc = cgcCap(front, back);

  const psaGrade = publishGrade("PSA", Math.min(psa, floor));
  const sgcGrade = publishGrade("SGC", Math.min(sgc, floor));
  const cgcGrade = publishGrade("CGC", Math.min(cgc, floor));
  const tagGrade = Math.min(bgsCenter, floor);

  const sgcPristine =
    sgcGrade >= 10 - 0.001 && within(front, 50) && within(back, 55) && condAllTen;
  const cgcPristine = cgcGrade >= 10 - 0.001 && within(front, 50) && condAllTen;

  const subs = [bgsCenter, corners, edges, flaws];
  const lowest = Math.min(...subs);
  const overall = bgsOverall(subs);
  const rest = [...subs];
  rest.splice(rest.indexOf(lowest), 1);
  const lifted = rest.reduce((sum, value) => sum + value, 0) / rest.length >= lowest + 1 - 1e-9;
  const allTen = subs.every((value) => value >= 10 - 0.001);

  const bgsParts: string[] = [];
  if (bgsCenter <= lowest + 0.001) bgsParts.push(centeringPhrase(front, back, bgsCentering));
  if (corners <= lowest + 0.001) bgsParts.push("corners");
  if (edges <= lowest + 0.001) bgsParts.push("edges");
  if (flaws <= lowest + 0.001) bgsParts.push("obvious flaws");
  const bgsLimit = allTen
    ? "Not limited — all four subgrades are 10"
    : lifted
      ? `${limitedBy(bgsParts, lowest)} — other subgrades lift it by 0.5`
      : limitedBy(bgsParts, overall);

  const score = tagScore(subs);
  const band = tagBand(score);

  const cards: GradeCard[] = [
    standardCard(
      "PSA",
      psa,
      psaCap,
      front,
      back,
      corners,
      edges,
      flaws,
      psaGrade >= 10 - 0.001 ? "Gem Mint" : wordLabel(psaGrade),
    ),
    {
      id: "BGS",
      grade: overall,
      label: allTen ? "Pristine" : Math.abs(overall - 9.5) < 0.001 ? "Gem Mint" : wordLabel(overall),
      note: allTen ? "Black Label — all four subgrades are 10" : undefined,
      limitedBy: bgsLimit,
      subgrades: [
        { name: "Centering", value: bgsCenter },
        { name: "Corners", value: corners },
        { name: "Edges", value: edges },
        { name: "Flaws", value: flaws },
      ],
    },
    standardCard(
      "SGC",
      sgc,
      sgcCap,
      front,
      back,
      corners,
      edges,
      flaws,
      sgcPristine ? "Pristine" : sgcGrade >= 10 - 0.001 ? "Gem Mint" : wordLabel(sgcGrade),
    ),
    standardCard(
      "CGC",
      cgc,
      cgcCap,
      front,
      back,
      corners,
      edges,
      flaws,
      cgcPristine ? "Pristine" : cgcGrade >= 10 - 0.001 ? "Gem Mint" : wordLabel(cgcGrade),
    ),
    {
      ...standardCard(
        "TAG",
        bgsCenter,
        bgsCentering,
        front,
        back,
        corners,
        edges,
        flaws,
        tagGrade >= 10 - 0.001 ? "Gem Mint" : wordLabel(tagGrade),
      ),
      score,
      band,
    },
  ];

  return { frontWorst: front, backWorst: back, corners, edges, flaws, cards };
}

export function estimateGrades(input: {
  frontOuter: Guides;
  frontInner: Guides;
  backOuter?: Guides | null;
  backInner?: Guides | null;
  corners: number;
  edges: number;
  flaws: number;
}): GradeReport | null {
  const front = sideCentering(input.frontOuter, input.frontInner);
  if (!front) return null;
  const back =
    input.backOuter && input.backInner ? sideCentering(input.backOuter, input.backInner) : null;
  const graded = estimateFromWorst({
    front: front.worst,
    back: back?.worst ?? null,
    corners: input.corners,
    edges: input.edges,
    flaws: input.flaws,
  });
  return {
    front,
    back,
    corners: input.corners,
    edges: input.edges,
    flaws: input.flaws,
    cards: graded.cards,
  };
}

/** Worst-side limit for a centering 10, shown as 55/45. */
export const GEM_CENTERING: { id: CompanyId; front: number; back: number }[] = [
  { id: "PSA", front: 55, back: 75 },
  { id: "BGS", front: 50.5, back: 55 },
  { id: "SGC", front: 55, back: 75 },
  { id: "CGC", front: 55, back: 75 },
  { id: "TAG", front: 50.5, back: 55 },
];

export function cutoffLabel(maxSide: number) {
  const max = Math.round(maxSide * 10) / 10;
  const other = Math.round((100 - max) * 10) / 10;
  const text = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
  return `${text(max)}/${text(other)}`;
}

export function centeringMiss(worst: number, limit: number) {
  if (worst <= limit + 0.001) return 0;
  return worst - limit;
}

export type Verdict = {
  tone: "submit" | "borderline" | "hold";
  title: string;
  harsh: boolean;
};

export function psaVerdict(psaGrade: number, frontWorst: number, backWorst: number | null): Verdict {
  if (psaGrade >= 10 - 0.001) {
    return { tone: "submit", title: "SUBMIT — Gem Mint candidate", harsh: false };
  }
  const miss = Math.max(
    centeringMiss(frontWorst, 55),
    backWorst == null ? 0 : centeringMiss(backWorst, 75),
  );
  if (miss > 0 && miss <= 5 + 0.001) {
    const shown = Math.round(miss * 10) / 10;
    const text = (shown < 0.1 ? 0.1 : shown).toFixed(1);
    return { tone: "borderline", title: `BORDERLINE — misses PSA 10 centering by ${text}%`, harsh: false };
  }
  return { tone: "hold", title: `HOLD — likely PSA ${formatGrade(psaGrade)}`, harsh: psaGrade < 8 };
}

export function passesGem(frontWorst: number, backWorst: number | null, frontLimit: number, backLimit: number) {
  if (centeringMiss(frontWorst, frontLimit) > 0) return false;
  if (backWorst != null && centeringMiss(backWorst, backLimit) > 0) return false;
  return true;
}
