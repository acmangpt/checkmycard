import { useEffect, useState } from "react";
import { ChevronLeft, ScanLine, ScanSearch } from "lucide-react";
import { CornerTiles } from "@/components/corner-tiles";
import { DefectPhoto } from "@/components/defect-photo";
import { centeringSplit, formatPct, type Guides } from "@/lib/centering";
import { useCardStore, type SideImage } from "@/lib/card-store";
import { cn } from "@/lib/cn";
import { boxAt, DEFECT_IMPACTS, DEFECT_TYPES } from "@/lib/defects";
import { worstOfSplit } from "@/lib/grade";
import { analyzeRgba, scanNote, scoresFromMarks, type Mark } from "@/lib/scan-condition";
import { renderSurface } from "@/lib/surface";

const SLIDERS = [
  {
    key: "corners" as const,
    label: "Corners",
    hint: "Dings, soft tips, and fray. 10 means all four corners are sharp.",
  },
  {
    key: "edges" as const,
    label: "Edges",
    hint: "Chipping and whitening on the cut. 10 means the edges are clean.",
  },
];

function worstLine(outer: { left: number; right: number; top: number; bottom: number }, inner: typeof outer) {
  const split = centeringSplit(outer, inner);
  if (!split) return "Guides need a real border on every side";
  return `Worst side ${formatPct(worstOfSplit(split))}% · L/R ${formatPct(split.left)}/${formatPct(split.right)} · T/B ${formatPct(split.top)}/${formatPct(split.bottom)}`;
}

function photoKey(side: SideImage) {
  const guides = (value: Guides) => `${value.left},${value.right},${value.top},${value.bottom}`;
  return `${side.url ?? ""}@${side.rotation.toFixed(3)}:${guides(side.outer)}:${guides(side.inner)}`;
}

function loadHtmlImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't read the photo."));
    img.src = src;
  });
}

async function rasterize(side: SideImage) {
  const img = await loadHtmlImage(side.url!);
  const scale = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Couldn't read the photo.");
  ctx.translate(width / 2, height / 2);
  ctx.rotate((side.rotation * Math.PI) / 180);
  ctx.drawImage(img, -width / 2, -height / 2, width, height);
  return ctx.getImageData(0, 0, width, height);
}

export function ConditionScreen() {
  const front = useCardStore((s) => s.front);
  const back = useCardStore((s) => s.back);
  const corners = useCardStore((s) => s.corners);
  const edges = useCardStore((s) => s.edges);
  const flaws = useCardStore((s) => s.flaws);
  const defects = useCardStore((s) => s.defects);
  const addDefect = useCardStore((s) => s.addDefect);
  const updateDefect = useCardStore((s) => s.updateDefect);
  const removeDefect = useCardStore((s) => s.removeDefect);
  const setScreen = useCardStore((s) => s.setScreen);
  const setCondition = useCardStore((s) => s.setCondition);
  const setConditionScan = useCardStore((s) => s.setConditionScan);
  const conditionScan = useCardStore((s) => s.conditionScan);
  const inspectPhoto = useCardStore((s) => s.inspectPhoto);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState("");
  const [surfaceOn, setSurfaceOn] = useState(false);
  const [surface, setSurface] = useState(75);
  const [lookSide, setLookSide] = useState<"front" | "back">("front");
  const [relief, setRelief] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const values = { corners, edges };
  const frontReady = Boolean(front.url) && centeringSplit(front.outer, front.inner) !== null;
  const backFramed = Boolean(back.url);
  const scanKey = `${photoKey(front)}|${photoKey(back)}`;
  const shown = lookSide === "back" && back.url ? back : front;
  const sideDefects = defects.filter((defect) => defect.side === lookSide);
  const selected = defects.find((defect) => defect.id === selectedId) ?? null;

  useEffect(() => {
    if (!surfaceOn || !shown.url) return;
    let cancel = false;
    const photo = shown.url;
    renderSurface(photo)
      .then((next) => {
        if (cancel) {
          URL.revokeObjectURL(next);
          return;
        }
        setRelief((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return next;
        });
      })
      .catch(() => {
        if (!cancel) setRelief(null);
      });
    return () => {
      cancel = true;
    };
  }, [surfaceOn, shown.url]);

  useEffect(() => {
    if (surfaceOn) return;
    setRelief((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [surfaceOn]);

  async function scanPhoto() {
    if (!front.url) return;
    setScanning(true);
    setScanError("");
    try {
      const frontImage = await rasterize(front);
      const frontScan = analyzeRgba(frontImage.data, frontImage.width, frontImage.height, front.outer, front.inner);
      const sides: { side: "front" | "back"; rotation: number; marks: Mark[] }[] = [
        { side: "front", rotation: front.rotation, marks: frontScan.marks },
      ];
      let cornerScore = frontScan.corners;
      let edgeScore = frontScan.edges;
      if (back.url) {
        const backImage = await rasterize(back);
        const backScan = analyzeRgba(backImage.data, backImage.width, backImage.height, back.outer, back.inner);
        sides.push({ side: "back", rotation: back.rotation, marks: backScan.marks });
        cornerScore = Math.min(cornerScore, backScan.corners);
        edgeScore = Math.min(edgeScore, backScan.edges);
      }
      const labeled = sides.flatMap((side) =>
        side.marks.map((mark) => ({
          ...mark,
          label: `${side.side === "front" ? "Front" : "Back"} ${mark.label.toLowerCase()}`,
        })),
      );
      setCondition("corners", cornerScore);
      setCondition("edges", edgeScore);
      setConditionScan({ key: scanKey, notes: scanNote(labeled), sides });
      setSurfaceOn(true);
    } catch {
      setScanError("Couldn't scan that photo. Set the scores yourself.");
    } finally {
      setScanning(false);
    }
  }

  useEffect(() => {
    if (!front.url || conditionScan?.key === scanKey) return;
    let cancel = false;
    setScanning(true);
    setScanError("");
    void (async () => {
      try {
        const frontImage = await rasterize(front);
        if (cancel) return;
        const frontScan = analyzeRgba(frontImage.data, frontImage.width, frontImage.height, front.outer, front.inner);
        const sides: { side: "front" | "back"; rotation: number; marks: Mark[] }[] = [
          { side: "front", rotation: front.rotation, marks: frontScan.marks },
        ];
        let cornerScore = frontScan.corners;
        let edgeScore = frontScan.edges;
        if (back.url) {
          const backImage = await rasterize(back);
          if (cancel) return;
          const backScan = analyzeRgba(backImage.data, backImage.width, backImage.height, back.outer, back.inner);
          sides.push({ side: "back", rotation: back.rotation, marks: backScan.marks });
          cornerScore = Math.min(cornerScore, backScan.corners);
          edgeScore = Math.min(edgeScore, backScan.edges);
        }
        if (cancel) return;
        const labeled = sides.flatMap((side) =>
          side.marks.map((mark) => ({
            ...mark,
            label: `${side.side === "front" ? "Front" : "Back"} ${mark.label.toLowerCase()}`,
          })),
        );
        setCondition("corners", cornerScore);
        setCondition("edges", edgeScore);
        setConditionScan({ key: scanKey, notes: scanNote(labeled), sides });
      } catch {
        if (!cancel) setScanError("Couldn't scan that photo. Set the scores yourself.");
      } finally {
        if (!cancel) setScanning(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [scanKey, front, back, front.url, conditionScan?.key, setCondition, setConditionScan]);

  function dismissMark(sideName: "front" | "back", index: number) {
    if (!conditionScan || conditionScan.key !== scanKey) return;
    const removed = conditionScan.sides.find((side) => side.side === sideName)?.marks[index];
    if (!removed) return;
    const sides = conditionScan.sides.map((side) =>
      side.side === sideName ? { ...side, marks: side.marks.filter((_, markIndex) => markIndex !== index) } : side,
    );
    const labeled = sides.flatMap((side) =>
      side.marks.map((mark) => ({
        ...mark,
        label: `${side.side === "front" ? "Front" : "Back"} ${mark.label.toLowerCase()}`,
      })),
    );
    const scores = scoresFromMarks(labeled);
    if (removed.kind === "corner") setCondition("corners", scores.corners);
    else if (removed.kind === "edge") setCondition("edges", scores.edges);
    setConditionScan({ key: conditionScan.key, notes: scanNote(labeled), sides });
  }

  if (!front.url) {
    return (
      <div className="safe-top flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-lg font-semibold">Add the front of the card first.</p>
        <button type="button" className="h-12 rounded-xl bg-primary px-5 font-semibold text-bg" onClick={() => setScreen("upload")}>
          Back to photos
        </button>
      </div>
    );
  }

  return (
    <div className="safe-top safe-bottom h-full overflow-y-auto">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-5 py-4">
        <header className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Back to guides"
            className="grid size-11 shrink-0 place-items-center rounded-lg text-fg"
            onClick={() => setScreen("frame")}
          >
            <ChevronLeft className="size-6" />
          </button>
          <div>
            <p className="text-xs font-semibold tracking-widest text-primary">STEP 2</p>
            <h1 className="text-3xl font-semibold leading-none">Condition</h1>
          </div>
        </header>

        <p className="text-base text-muted">
          Score what you can see. Half points are allowed. {backFramed ? "Back centering is included." : "No back photo, so only the front centering counts."}
        </p>

        <div className="rounded-xl border border-border bg-surface px-4 py-3 text-sm">
          <p className="font-semibold">Front</p>
          <p className="mt-1 font-mono text-muted">{worstLine(front.outer, front.inner)}</p>
          {backFramed ? (
            <>
              <p className="mt-3 font-semibold">Back</p>
              <p className="mt-1 font-mono text-muted">{worstLine(back.outer, back.inner)}</p>
            </>
          ) : null}
        </div>

        {shown.url ? (
          <DefectPhoto
            url={shown.url}
            width={shown.width}
            height={shown.height}
            rotation={shown.rotation}
            relief={surfaceOn ? relief : null}
            opacity={surface / 100}
            defects={sideDefects}
            selectedId={selected?.side === lookSide ? selected.id : null}
            onPlace={(x, y) => {
              const box = boxAt(x, y);
              const id = addDefect({ side: lookSide, type: "Whitening", impact: 0.5, ...box });
              setSelectedId(id);
            }}
            onChange={(id, box) => updateDefect(id, box)}
            onSelect={setSelectedId}
          />
        ) : null}
        {back.url ? (
          <div className="grid grid-cols-2 gap-2">
            {(["front", "back"] as const).map((name) => (
              <button
                key={name}
                type="button"
                className={cn(
                  "h-11 rounded-xl text-sm font-semibold",
                  (name === "back" ? lookSide === "back" : lookSide !== "back") ? "bg-primary text-bg" : "border border-border bg-surface-2",
                )}
                onClick={() => setLookSide(name)}
              >
                {name === "front" ? "Front" : "Back"}
              </button>
            ))}
          </div>
        ) : null}

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-lg font-semibold">Defects</p>
            <p className="font-mono text-3xl font-medium tabular-nums">{flaws.toFixed(1)}</p>
          </div>
          <p className="mt-1 text-sm text-muted">Score is 10 minus the impacts, and it cannot go below 1.</p>
          {selected ? (
            <div className="mt-3 flex flex-col gap-3 rounded-xl border border-border bg-surface p-3">
              <div className="flex flex-wrap gap-2">
                {DEFECT_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={cn(
                      "h-10 rounded-lg px-3 text-sm font-semibold",
                      selected.type === type ? "bg-primary text-bg" : "border border-border bg-surface-2",
                    )}
                    onClick={() => updateDefect(selected.id, { type })}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                {DEFECT_IMPACTS.map((impact) => (
                  <button
                    key={impact}
                    type="button"
                    className={cn(
                      "h-11 flex-1 rounded-lg font-mono text-sm font-semibold",
                      selected.impact === impact ? "bg-primary text-bg" : "border border-border bg-surface-2",
                    )}
                    onClick={() => updateDefect(selected.id, { impact })}
                  >
                    −{impact}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {defects.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No defects marked. Tap the card to drop a box.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {defects.map((defect) => (
                <li key={defect.id} className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2">
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="font-semibold">{defect.type}</span>
                    <span className="mt-0.5 block text-muted">
                      {defect.side === "front" ? "Front" : "Back"} · −{defect.impact}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="h-11 rounded-lg border border-border px-3 text-sm font-semibold"
                    onClick={() => {
                      setLookSide(defect.side);
                      setSelectedId(defect.id);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="h-11 rounded-lg border border-border px-3 text-sm font-semibold"
                    onClick={() => {
                      removeDefect(defect.id);
                      if (selectedId === defect.id) setSelectedId(null);
                    }}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-sm text-muted">Small dents and fine scratches can't be detected from a photo.</p>
        </div>

        <button
          type="button"
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 text-base font-semibold disabled:opacity-40"
          disabled={scanning || !frontReady}
          onClick={() => void scanPhoto()}
        >
          <ScanLine className="size-5" aria-hidden />
          {scanning ? "Scanning the photo…" : "Scan photo for flaws"}
        </button>
        {scanError ? <p className="text-sm text-warn">{scanError}</p> : null}
        {conditionScan?.key === scanKey ? (
          <div className="flex flex-col gap-3">
            {conditionScan.sides
              .filter((side) => side.marks.length > 0)
              .map((side) => {
                const photo = side.side === "front" ? front : back;
                if (!photo.url) return null;
                return (
                  <figure key={side.side}>
                    <div
                      className="relative overflow-hidden rounded-xl border border-border bg-bg"
                      style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                    >
                      <img
                        src={photo.url}
                        alt=""
                        className="absolute inset-0 h-full w-full"
                        style={{ transform: `rotate(${side.rotation}deg)` }}
                        draggable={false}
                      />
                      {side.marks.map((mark, index) => (
                        <div
                          key={`${mark.label}-${index}`}
                          className={cn(
                            "absolute rounded-sm border-2",
                            mark.kind === "flaw" ? "border-cgc bg-cgc/25" : "border-warn bg-warn/25",
                          )}
                          style={{ left: `${mark.x}%`, top: `${mark.y}%`, width: `${mark.w}%`, height: `${mark.h}%` }}
                        />
                      ))}
                    </div>
                    <figcaption className="mt-1 text-sm text-muted">{side.side === "front" ? "Front" : "Back"}</figcaption>
                  </figure>
                );
              })}
            <ul className="flex flex-col gap-2">
              {conditionScan.sides.flatMap((side) =>
                side.marks.map((mark, index) => (
                  <li
                    key={`${side.side}-${mark.label}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3 py-2"
                  >
                    <span className="text-sm">
                      <span className="font-semibold">
                        {side.side === "front" ? "Front" : "Back"} {mark.label.toLowerCase()}
                      </span>
                      <span className="mt-0.5 block text-muted">{mark.reason}</span>
                    </span>
                    <button
                      type="button"
                      className="h-11 shrink-0 rounded-lg border border-border px-3 text-sm font-semibold"
                      onClick={() => dismissMark(side.side, index)}
                    >
                      It's okay
                    </button>
                  </li>
                )),
              )}
            </ul>
            <ul className="flex flex-col gap-1 text-sm text-muted">
              {(conditionScan.sides.some((side) => side.marks.length > 0)
                ? conditionScan.notes.slice(-1)
                : conditionScan.notes
              ).map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-col gap-5">
          {front.url ? <CornerTiles front={front} back={back.url ? back : null} /> : null}
          {SLIDERS.map((slider) => (
            <label key={slider.key} className="block">
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-lg font-semibold">{slider.label}</span>
                <span className="font-mono text-3xl font-medium tabular-nums">{values[slider.key].toFixed(1)}</span>
              </span>
              <input
                className="grade-slider"
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={values[slider.key]}
                aria-valuemin={1}
                aria-valuemax={10}
                aria-valuenow={values[slider.key]}
                aria-valuetext={values[slider.key].toFixed(1)}
                onChange={(event) => setCondition(slider.key, Number(event.target.value))}
              />
              <span className="block text-sm text-muted">{slider.hint}</span>
            </label>
          ))}
        </div>

        <button
          type="button"
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 text-base font-semibold"
          onClick={inspectPhoto}
        >
          <ScanSearch className="size-5" aria-hidden />
          Inspect zoomed photo
        </button>

        <button
          type="button"
          className="h-12 rounded-xl bg-primary text-base font-semibold text-bg disabled:opacity-40"
          disabled={!frontReady}
          onClick={() => setScreen("grade")}
        >
          See grade estimate
        </button>
        {!frontReady ? (
          <p className="text-sm text-warn">Move the guides so every border has some width.</p>
        ) : null}

        <div className="sticky bottom-0 z-10 -mx-5 border-t border-border bg-bg/95 px-3 py-2 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={surfaceOn}
              className={cn(
                "flex h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-semibold",
                surfaceOn ? "bg-primary text-bg" : "border border-border bg-surface-2",
              )}
              onClick={() => setSurfaceOn((on) => !on)}
            >
              <ScanLine className="size-5" aria-hidden />
              Surface
            </button>
            {surfaceOn ? (
              <input
                className="grade-slider min-w-0 flex-1"
                type="range"
                min={0}
                max={100}
                step={1}
                value={surface}
                aria-label="Surface overlay"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={surface}
                aria-valuetext={`${surface} percent`}
                onChange={(event) => setSurface(Number(event.target.value))}
              />
            ) : (
              <p className="text-xs text-muted">Fade a relief over the photo to see fine scratches.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

