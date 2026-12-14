import { create } from "zustand";
import {
  clampGuide,
  DEFAULT_INNER,
  DEFAULT_OUTER,
  type Band,
  type Edge,
  type Guides,
} from "@/lib/centering";
import { sampleBack, sampleFront } from "@/lib/sample-card";
import type { Mark } from "@/lib/scan-condition";
import { flawsFromImpacts, type Defect } from "@/lib/defects";

export type Side = "front" | "back";
export type Screen = "upload" | "frame" | "condition" | "grade" | "report";

export type SideImage = {
  url: string | null;
  width: number;
  height: number;
  outer: Guides;
  inner: Guides;
  rotation: number;
};

export type ConditionScan = {
  key: string;
  notes: string[];
  sides: { side: Side; rotation: number; marks: Mark[] }[];
};

type CardState = {
  screen: Screen;
  side: Side;
  front: SideImage;
  back: SideImage;
  corners: number;
  edges: number;
  flaws: number;
  defects: Defect[];
  inspecting: boolean;
  conditionScan: ConditionScan | null;
  chooseSide: (side: Side) => void;
  setScreen: (screen: Screen) => void;
  setCondition: (part: "corners" | "edges", value: number) => void;
  addDefect: (defect: Omit<Defect, "id">) => string;
  updateDefect: (id: string, patch: Partial<Omit<Defect, "id" | "side">>) => void;
  removeDefect: (id: string) => void;
  setConditionScan: (scan: ConditionScan | null) => void;
  inspectPhoto: () => void;
  startOver: () => void;
  setImage: (side: Side, file: File) => Promise<void>;
  replaceImage: (side: Side, image: { url: string; width: number; height: number }) => void;
  loadSample: (side: Side) => Promise<void>;
  clearSide: (side: Side) => void;
  moveGuide: (side: Side, band: Band, edge: Edge, value: number) => void;
  setRotation: (side: Side, degrees: number) => void;
  nudgeRotation: (side: Side, delta: number) => void;
  resetGuides: (side: Side) => void;
};

function emptySide(): SideImage {
  return {
    url: null,
    width: 0,
    height: 0,
    outer: { ...DEFAULT_OUTER },
    inner: { ...DEFAULT_INNER },
    rotation: 0,
  };
}

function revokeIfBlob(url: string | null) {
  if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
}

function loadImage(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) {
        reject(new Error("Couldn't read that photo. Use JPEG, PNG, or WebP."));
        return;
      }
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      reject(new Error("Couldn't read that photo. Use JPEG, PNG, or WebP."));
    };
    img.src = src;
  });
}

async function readFile(file: File) {
  if (file.type && !file.type.startsWith("image/")) {
    throw new Error("That file isn't an image.");
  }
  const url = URL.createObjectURL(file);
  try {
    const size = await loadImage(url);
    return { url, ...size };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function scored(defects: Defect[]) {
  return { defects, flaws: flawsFromImpacts(defects.map((defect) => defect.impact)) };
}

function withoutSide(defects: Defect[], side: Side) {
  return scored(defects.filter((defect) => defect.side !== side));
}

function snapCondition(value: number) {
  const snapped = Math.round(value * 2) / 2;
  return Math.min(10, Math.max(1, snapped));
}

export const useCardStore = create<CardState>((set, get) => ({
  screen: "upload",
  side: "front",
  front: emptySide(),
  back: emptySide(),
  corners: 10,
  edges: 10,
  flaws: 10,
  defects: [],
  inspecting: false,
  conditionScan: null,
  chooseSide: (side) => {
    const state = get();
    const has = Boolean(state[side].url);
    set({
      side,
      screen: state.screen === "frame" && !has ? "upload" : state.screen,
    });
  },
  setScreen: (screen) =>
    set({
      screen,
      inspecting: screen === "frame" ? get().inspecting : false,
    }),
  setCondition: (part, value) => set({ [part]: snapCondition(value) }),
  addDefect: (defect) => {
    const id = crypto.randomUUID();
    const defects = [...get().defects, { ...defect, id }];
    set(scored(defects));
    return id;
  },
  updateDefect: (id, patch) => {
    const defects = get().defects.map((defect) => (defect.id === id ? { ...defect, ...patch } : defect));
    set(scored(defects));
  },
  removeDefect: (id) => {
    set(scored(get().defects.filter((defect) => defect.id !== id)));
  },
  setConditionScan: (conditionScan) => set({ conditionScan }),
  inspectPhoto: () => set({ screen: "frame", inspecting: true }),
  startOver: () => {
    const { front, back } = get();
    revokeIfBlob(front.url);
    revokeIfBlob(back.url);
    set({
      screen: "upload",
      side: "front",
      front: emptySide(),
      back: emptySide(),
      corners: 10,
      edges: 10,
      flaws: 10,
      defects: [],
      inspecting: false,
      conditionScan: null,
    });
  },
  setImage: async (side, file) => {
    const loaded = await readFile(file);
    const prev = get()[side].url;
    revokeIfBlob(prev);
    set({
      [side]: {
        url: loaded.url,
        width: loaded.width,
        height: loaded.height,
        outer: { ...DEFAULT_OUTER },
        inner: { ...DEFAULT_INNER },
        rotation: 0,
      },
      ...withoutSide(get().defects, side),
    });
  },
  replaceImage: (side, image) => {
    const prev = get()[side].url;
    revokeIfBlob(prev);
    set({
      [side]: {
        url: image.url,
        width: image.width,
        height: image.height,
        outer: { ...DEFAULT_OUTER },
        inner: { ...DEFAULT_INNER },
        rotation: 0,
      },
      conditionScan: null,
      ...withoutSide(get().defects, side),
    });
  },
  loadSample: async (side) => {
    const sample = side === "front" ? sampleFront() : sampleBack();
    const size = await loadImage(sample.url);
    const prev = get()[side].url;
    revokeIfBlob(prev);
    set({
      [side]: {
        url: sample.url,
        width: size.width,
        height: size.height,
        outer: { ...sample.outer },
        inner: { ...sample.inner },
        rotation: 0,
      },
      ...withoutSide(get().defects, side),
    });
  },
  clearSide: (side) => {
    revokeIfBlob(get()[side].url);
    set({ [side]: emptySide(), ...withoutSide(get().defects, side) });
  },
  moveGuide: (side, band, edge, value) => {
    const current = get()[side];
    const outer = { ...current.outer };
    const inner = { ...current.inner };
    const next = clampGuide(band, edge, value, outer, inner);
    if (band === "outer") outer[edge] = next;
    else inner[edge] = next;
    set({ [side]: { ...current, outer, inner } });
  },
  setRotation: (side, degrees) => {
    const current = get()[side];
    const rotation = Math.round(Math.min(8, Math.max(-8, degrees)) * 1000) / 1000;
    if (rotation === current.rotation) return;
    set({ [side]: { ...current, rotation } });
  },
  nudgeRotation: (side, delta) => {
    const current = get()[side];
    const rotation = Math.round(Math.min(8, Math.max(-8, current.rotation + delta)) * 1000) / 1000;
    if (rotation === current.rotation) return;
    set({ [side]: { ...current, rotation } });
  },
  resetGuides: (side) => {
    const current = get()[side];
    set({
      [side]: {
        ...current,
        outer: { ...DEFAULT_OUTER },
        inner: { ...DEFAULT_INNER },
        rotation: 0,
      },
    });
  },
}));
