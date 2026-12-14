import { useEffect, useState } from "react";
import type { Guides } from "@/lib/centering";
import type { SideImage } from "@/lib/card-store";
import { cn } from "@/lib/cn";

const CORNERS = [
  { id: "tl", label: "Top left", x: "left", y: "top" },
  { id: "tr", label: "Top right", x: "right", y: "top" },
  { id: "bl", label: "Bottom left", x: "left", y: "bottom" },
  { id: "br", label: "Bottom right", x: "right", y: "bottom" },
] as const;

type Tile = { id: string; label: string; url: string };

export function CornerTiles({ front, back }: { front: SideImage; back: SideImage | null }) {
  const [which, setWhich] = useState<"front" | "back">("front");
  const photo = which === "back" && back?.url ? back : front;
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [open, setOpen] = useState<Tile | null>(null);

  useEffect(() => {
    if (!photo.url || !photo.width || !photo.height) return;
    let cancel = false;
    setTiles([]);
    setOpen(null);
    void cropCorners(photo)
      .then((next) => {
        if (!cancel) setTiles(next);
      })
      .catch(() => {
        if (!cancel) setTiles([]);
      });
    return () => {
      cancel = true;
    };
  }, [photo]);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-lg font-semibold">Corner close-ups</p>
        {back?.url ? (
          <div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Which photo">
            {(["front", "back"] as const).map((side) => (
              <button
                key={side}
                type="button"
                className={cn(
                  "h-9 rounded-md px-3 text-sm font-semibold",
                  which === side ? "bg-primary text-bg" : "text-muted",
                )}
                onClick={() => setWhich(side)}
              >
                {side === "front" ? "Front" : "Back"}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <p className="mt-1 text-sm text-muted">Tap a corner to enlarge it, then set the Corners slider.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {CORNERS.map((corner) => {
          const tile = tiles.find((item) => item.id === corner.id);
          return (
            <button
              key={corner.id}
              type="button"
              className="relative aspect-square overflow-hidden rounded-xl border border-border bg-bg disabled:opacity-40"
              disabled={!tile}
              aria-label={`Enlarge ${corner.label.toLowerCase()} corner`}
              onClick={() => tile && setOpen(tile)}
            >
              {tile ? <img src={tile.url} alt="" className="h-full w-full object-cover" /> : null}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-1.5 text-left text-xs font-semibold text-white">
                {corner.label}
              </span>
            </button>
          );
        })}
      </div>
      {open ? (
        <div
          className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black/80 px-5"
          role="dialog"
          aria-modal="true"
          aria-label={open.label}
          onClick={() => setOpen(null)}
        >
          <img src={open.url} alt="" className="max-h-[70dvh] w-full max-w-md rounded-xl object-contain" />
          <p className="mt-3 text-base font-semibold text-white">{open.label}</p>
          <button
            type="button"
            className="mt-4 h-12 w-full max-w-md rounded-xl bg-primary text-base font-semibold text-bg"
            onClick={() => setOpen(null)}
          >
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}

async function cropCorners(photo: SideImage): Promise<Tile[]> {
  const img = await loadHtmlImage(photo.url!);
  const scale = Math.min(1, 1100 / Math.max(photo.width, photo.height));
  const width = Math.max(1, Math.round(photo.width * scale));
  const height = Math.max(1, Math.round(photo.height * scale));
  const source = document.createElement("canvas");
  source.width = width;
  source.height = height;
  const ctx = source.getContext("2d");
  if (!ctx) return [];
  ctx.translate(width / 2, height / 2);
  ctx.rotate((photo.rotation * Math.PI) / 180);
  ctx.drawImage(img, -width / 2, -height / 2, width, height);
  const cardW = ((photo.outer.right - photo.outer.left) / 100) * width;
  const cardH = ((photo.outer.bottom - photo.outer.top) / 100) * height;
  const span = Math.max(28, Math.min(cardW, cardH) * 0.22);
  return CORNERS.map((corner) => ({
    id: corner.id,
    label: corner.label,
    url: cropSquare(source, point(photo.outer, corner, width, height), span).toDataURL("image/jpeg", 0.86),
  }));
}

function point(outer: Guides, corner: (typeof CORNERS)[number], width: number, height: number) {
  return {
    x: (outer[corner.x] / 100) * width,
    y: (outer[corner.y] / 100) * height,
  };
}

function cropSquare(source: HTMLCanvasElement, center: { x: number; y: number }, span: number) {
  const tile = 480;
  const out = document.createElement("canvas");
  out.width = tile;
  out.height = tile;
  const ctx = out.getContext("2d");
  if (!ctx) return out;
  ctx.fillStyle = "#10161c";
  ctx.fillRect(0, 0, tile, tile);
  const scale = tile / span;
  ctx.drawImage(source, (0 - (center.x - span / 2)) * scale, (0 - (center.y - span / 2)) * scale, source.width * scale, source.height * scale);
  return out;
}

function loadHtmlImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't read the photo."));
    img.src = src;
  });
}
