export const DEFECT_TYPES = [
  "Whitening",
  "Edge wear",
  "Corner ding",
  "Scratch/scuff",
  "Print line",
  "Dent/crease",
  "Other",
] as const;

export const DEFECT_IMPACTS = [0.5, 1, 2, 3] as const;

export type DefectType = (typeof DEFECT_TYPES)[number];
export type DefectImpact = (typeof DEFECT_IMPACTS)[number];
export type DefectSide = "front" | "back";

export type Defect = {
  id: string;
  side: DefectSide;
  type: DefectType;
  impact: DefectImpact;
  x: number;
  y: number;
  w: number;
  h: number;
};

/** 10 minus the impacts, never below 1, on the half-point scale. */
export function flawsFromImpacts(impacts: number[]) {
  const sum = impacts.reduce((total, impact) => total + impact, 0);
  const raw = Math.round((10 - sum) * 2) / 2;
  return Math.min(10, Math.max(1, raw));
}

export function clampBox(x: number, y: number, w: number, h: number) {
  const width = Math.min(100, Math.max(4, w));
  const height = Math.min(100, Math.max(4, h));
  return {
    x: Math.min(100 - width, Math.max(0, x)),
    y: Math.min(100 - height, Math.max(0, y)),
    w: width,
    h: height,
  };
}

export function boxAt(x: number, y: number) {
  return clampBox(x - 8, y - 6, 16, 12);
}
