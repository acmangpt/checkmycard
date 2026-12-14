import { formatPct, type Split } from "@/lib/centering";

export type ReportGrade = { id: string; grade: string; label: string };

export type ReportDefect = {
  side: "front" | "back";
  type: string;
  impact: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type ReportImageInput = {
  frontUrl: string;
  frontRotation: number;
  front: Split;
  backUrl: string | null;
  backRotation: number;
  back: Split | null;
  corners: number;
  edges: number;
  flaws: number;
  defects: ReportDefect[];
  verdict: string;
  tone: "submit" | "borderline" | "hold";
  harsh: boolean;
  grades: ReportGrade[];
};

const W = 840;
const PAD = 36;

export async function renderReportPng(input: ReportImageInput) {
  const front = await loadImage(input.frontUrl);
  const back = input.backUrl ? await loadImage(input.backUrl).catch(() => null) : null;
  const logo = await loadImage("/acman-sportscard.png?v=2").catch(() => null);
  const scratch = document.createElement("canvas");
  scratch.width = W * 2;
  scratch.height = 3600 * 2;
  const ctx = scratch.getContext("2d");
  if (!ctx) throw new Error("Couldn't save the report.");
  ctx.scale(2, 2);
  const height = paint(ctx, input, front, back, logo);
  const canvas = document.createElement("canvas");
  canvas.width = W * 2;
  canvas.height = height * 2;
  const out = canvas.getContext("2d");
  if (!out) throw new Error("Couldn't save the report.");
  out.drawImage(scratch, 0, 0, W * 2, height * 2, 0, 0, W * 2, height * 2);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Couldn't save the report.");
  return blob;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function paint(
  ctx: CanvasRenderingContext2D,
  input: ReportImageInput,
  front: HTMLImageElement,
  back: HTMLImageElement | null,
  logo: HTMLImageElement | null,
) {
  ctx.fillStyle = "#080b0d";
  ctx.fillRect(0, 0, W, 3600);
  let y = 36;
  ctx.fillStyle = "#e8eef0";
  ctx.font = "700 28px sans-serif";
  ctx.fillText("Card report", PAD, y + 24);
  y += 40;
  ctx.fillStyle = "#93a1aa";
  ctx.font = "16px sans-serif";
  ctx.fillText("Estimate only, not an official grade.", PAD, y + 12);
  y += 36;

  y = photoRow(ctx, front, input.frontRotation, "Front", input.front, input.defects.filter((defect) => defect.side === "front"), y);
  if (back && input.back) {
    y = photoRow(ctx, back, input.backRotation, "Back", input.back, input.defects.filter((defect) => defect.side === "back"), y);
  }
  y += 8;

  const cellW = (W - PAD * 2 - 16) / 3;
  const stats = [
    ["Corners", input.corners],
    ["Edges", input.edges],
    ["Flaws", input.flaws],
  ] as const;
  stats.forEach(([label, value], index) => {
    const x = PAD + index * (cellW + 8);
    round(ctx, x, y, cellW, 84, 14);
    ctx.fillStyle = "#12181c";
    ctx.fill();
    ctx.fillStyle = "#93a1aa";
    ctx.font = "14px sans-serif";
    ctx.fillText(label, x + 14, y + 28);
    ctx.fillStyle = "#e8eef0";
    ctx.font = "700 28px sans-serif";
    ctx.fillText(value.toFixed(1), x + 14, y + 64);
  });
  y += 100;

  ctx.fillStyle = "#e8eef0";
  ctx.font = "700 18px sans-serif";
  ctx.fillText("Defects", PAD, y + 8);
  y += 28;
  const listed = input.defects.length > 0 ? input.defects : [];
  if (listed.length === 0) {
    ctx.fillStyle = "#93a1aa";
    ctx.font = "15px sans-serif";
    ctx.fillText("No defects marked.", PAD, y + 4);
    y += 28;
  } else {
    listed.forEach((defect) => {
      ctx.fillStyle = "#e8eef0";
      ctx.font = "15px sans-serif";
      const side = defect.side === "front" ? "Front" : "Back";
      ctx.fillText(`${side} · ${defect.type} · −${defect.impact}`, PAD, y + 4);
      y += 24;
    });
    y += 8;
  }

  const tone = verdictColors(input.tone, input.harsh);
  ctx.font = "700 20px sans-serif";
  const lines = wrap(ctx, input.verdict, W - PAD * 2 - 32);
  const boxH = 24 + lines.length * 28;
  round(ctx, PAD, y, W - PAD * 2, boxH, 14);
  ctx.fillStyle = tone.bg;
  ctx.fill();
  ctx.strokeStyle = tone.border;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = tone.fg;
  lines.forEach((line, index) => ctx.fillText(line, PAD + 16, y + 28 + index * 28));
  y += boxH + 16;

  input.grades.forEach((grade) => {
    round(ctx, PAD, y, W - PAD * 2, 56, 12);
    ctx.fillStyle = "#12181c";
    ctx.fill();
    chip(ctx, PAD + 12, y + 12, grade.id);
    ctx.fillStyle = "#e8eef0";
    ctx.font = "600 18px sans-serif";
    ctx.fillText(grade.label, PAD + 96, y + 36);
    ctx.font = "700 28px sans-serif";
    const text = grade.grade;
    ctx.fillText(text, W - PAD - 16 - ctx.measureText(text).width, y + 38);
    y += 64;
  });

  y += 8;
  if (logo) {
    const logoH = 56;
    const logoW = (logo.naturalWidth / logo.naturalHeight) * logoH;
    ctx.drawImage(logo, (W - logoW) / 2, y, logoW, logoH);
    y += logoH;
  }
  return y + 28;
}

function photoRow(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  rotation: number,
  title: string,
  split: Split,
  defects: ReportDefect[],
  y: number,
) {
  const boxW = 120;
  const boxH = 156;
  round(ctx, PAD, y, boxW, boxH, 12);
  ctx.save();
  ctx.clip();
  ctx.translate(PAD + boxW / 2, y + boxH / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  const scale = Math.max(boxW / img.naturalWidth, boxH / img.naturalHeight);
  ctx.drawImage(img, (-img.naturalWidth * scale) / 2, (-img.naturalHeight * scale) / 2, img.naturalWidth * scale, img.naturalHeight * scale);
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 2;
  defects.forEach((defect) => {
    const left = (-img.naturalWidth * scale) / 2 + (defect.x / 100) * img.naturalWidth * scale;
    const top = (-img.naturalHeight * scale) / 2 + (defect.y / 100) * img.naturalHeight * scale;
    ctx.strokeRect(left, top, (defect.w / 100) * img.naturalWidth * scale, (defect.h / 100) * img.naturalHeight * scale);
  });
  ctx.restore();
  const x = PAD + boxW + 20;
  ctx.fillStyle = "#2dd4bf";
  ctx.font = "700 13px sans-serif";
  ctx.fillText(title.toUpperCase(), x, y + 28);
  ctx.fillStyle = "#e8eef0";
  ctx.font = "600 22px sans-serif";
  ctx.fillText(`L/R  ${formatPct(split.left)} / ${formatPct(split.right)}`, x, y + 68);
  ctx.fillText(`T/B  ${formatPct(split.top)} / ${formatPct(split.bottom)}`, x, y + 104);
  return y + boxH + 12;
}

function chip(ctx: CanvasRenderingContext2D, x: number, y: number, id: string) {
  round(ctx, x, y, 68, 32, 8);
  const colors: Record<string, [string, string]> = {
    PSA: ["#2f62e6", "#f5f8f8"],
    BGS: ["#e4b36a", "#080b0d"],
    SGC: ["#080b0d", "#e8eef0"],
    CGC: ["#d6253c", "#f5f8f8"],
    TAG: ["#2dd4bf", "#080b0d"],
  };
  const [bg, fg] = colors[id] ?? ["#1c252b", "#e8eef0"];
  ctx.fillStyle = bg;
  ctx.fill();
  if (id === "SGC") {
    ctx.strokeStyle = "#2a363c";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.fillStyle = fg;
  ctx.font = "700 13px sans-serif";
  const width = ctx.measureText(id).width;
  ctx.fillText(id, x + (68 - width) / 2, y + 21);
}

function verdictColors(tone: ReportImageInput["tone"], harsh: boolean) {
  if (tone === "submit") return { bg: "#10241a", border: "#3dbe7a", fg: "#b6f0d0" };
  if (tone === "borderline") return { bg: "#2a2416", border: "#e4b36a", fg: "#e4b36a" };
  if (harsh) return { bg: "#2a1216", border: "#d6253c", fg: "#ff8d98" };
  return { bg: "#1c252b", border: "#2a363c", fg: "#93a1aa" };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function round(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't read a report photo."));
    img.src = src;
  });
}
