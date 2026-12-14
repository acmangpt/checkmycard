import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Download } from "lucide-react";
import { formatPct } from "@/lib/centering";
import { useCardStore } from "@/lib/card-store";
import { cn } from "@/lib/cn";
import { estimateGrades, formatGrade, psaVerdict, type CompanyId } from "@/lib/grade";
import { downloadBlob, renderReportPng } from "@/lib/report-image";
import type { Defect } from "@/lib/defects";

const CHIP: Record<CompanyId, string> = {
  PSA: "bg-psa text-on-solid",
  BGS: "bg-warn text-bg",
  SGC: "border border-border bg-bg text-fg",
  CGC: "bg-cgc text-on-solid",
  TAG: "bg-primary text-bg",
};

export function ReportScreen() {
  const front = useCardStore((s) => s.front);
  const back = useCardStore((s) => s.back);
  const corners = useCardStore((s) => s.corners);
  const edges = useCardStore((s) => s.edges);
  const flaws = useCardStore((s) => s.flaws);
  const defects = useCardStore((s) => s.defects);
  const setScreen = useCardStore((s) => s.setScreen);
  const startOver = useCardStore((s) => s.startOver);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const report = front.url
    ? estimateGrades({
        frontOuter: front.outer,
        frontInner: front.inner,
        backOuter: back.url ? back.outer : null,
        backInner: back.url ? back.inner : null,
        corners,
        edges,
        flaws,
      })
    : null;
  const verdict = report ? psaVerdict(report.cards.find((item) => item.id === "PSA")?.grade ?? 5, report.front.worst, report.back?.worst ?? null) : null;

  async function save() {
    if (!report || !front.url || !verdict) return;
    setSaving(true);
    setError("");
    try {
      const blob = await renderReportPng({
        frontUrl: front.url,
        frontRotation: front.rotation,
        front: report.front.split,
        backUrl: back.url,
        backRotation: back.rotation,
        back: report.back?.split ?? null,
        corners,
        edges,
        flaws,
        defects,
        verdict: verdict.title,
        tone: verdict.tone,
        harsh: verdict.harsh,
        grades: report.cards.map((card) => ({ id: card.id, grade: formatGrade(card.grade), label: card.label })),
      });
      downloadBlob(blob, "card-grade-report.png");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save the report.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="safe-top safe-bottom h-full overflow-y-auto">
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-5 py-4">
        <header className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Back to grade estimate"
            className="grid size-11 shrink-0 place-items-center rounded-lg text-fg"
            onClick={() => setScreen("grade")}
          >
            <ChevronLeft className="size-6" />
          </button>
          <div>
            <p className="text-xs font-semibold tracking-widest text-primary">REPORT</p>
            <h1 className="text-3xl font-semibold leading-none">Card report</h1>
          </div>
        </header>

        {!report || !verdict ? (
          <div className="rounded-2xl border border-border bg-surface p-4">
            <p className="font-semibold">Frame a front photo before making a report.</p>
            <button type="button" className="mt-4 h-12 w-full rounded-xl bg-primary font-semibold text-bg" onClick={startOver}>
              Start over
            </button>
          </div>
        ) : (
          <>
            <article className="rounded-2xl border border-border bg-surface p-4">
              <p className="text-sm text-muted">Estimate only, not an official grade.</p>
              <PhotoLine
                url={front.url!}
                width={front.width}
                height={front.height}
                rotation={front.rotation}
                title="Front"
                split={report.front.split}
                defects={defects.filter((defect) => defect.side === "front")}
              />
              {report.back && back.url ? (
                <PhotoLine
                  url={back.url}
                  width={back.width}
                  height={back.height}
                  rotation={back.rotation}
                  title="Back"
                  split={report.back.split}
                  defects={defects.filter((defect) => defect.side === "back")}
                />
              ) : (
                <p className="mt-3 text-sm text-muted">Back wasn’t framed.</p>
              )}
              <dl className="mt-4 grid grid-cols-3 gap-2">
                {[
                  ["Corners", corners],
                  ["Edges", edges],
                  ["Flaws", flaws],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-bg px-2 py-2">
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="font-mono text-2xl font-medium tabular-nums">{Number(value).toFixed(1)}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4">
                <p className="text-sm font-semibold">Defects</p>
                {defects.length === 0 ? (
                  <p className="mt-1 text-sm text-muted">No defects marked.</p>
                ) : (
                  <ul className="mt-2 flex flex-col gap-1 text-sm">
                    {defects.map((defect) => (
                      <li key={defect.id} className="text-muted">
                        <span className="text-fg">{defect.side === "front" ? "Front" : "Back"}</span>
                        {` · ${defect.type} · −${defect.impact}`}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <p
                className={cn(
                  "mt-4 rounded-xl border px-3 py-3 text-sm font-semibold leading-snug",
                  verdict.tone === "submit" && "border-[#3dbe7a] bg-[#10241a] text-[#b6f0d0]",
                  verdict.tone === "borderline" && "border-warn bg-warn/15 text-warn",
                  verdict.tone === "hold" && verdict.harsh && "border-cgc bg-cgc/15 text-cgc",
                  verdict.tone === "hold" && !verdict.harsh && "border-border bg-surface-2 text-muted",
                )}
              >
                {verdict.title}
              </p>
              <ul className="mt-4 flex flex-col gap-2">
                {report.cards.map((card) => (
                  <li key={card.id} className="flex items-center gap-3 rounded-xl bg-bg px-3 py-2">
                    <span className={cn("grid h-8 min-w-12 place-items-center rounded-md px-1.5 text-xs font-bold tracking-widest", CHIP[card.id])}>
                      {card.id}
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-semibold">{card.label}</span>
                    <span className="font-mono text-2xl font-medium tabular-nums">{formatGrade(card.grade)}</span>
                  </li>
                ))}
              </ul>
            </article>
            {error ? <p className="text-sm text-warn">{error}</p> : null}
            <button
              type="button"
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-base font-semibold text-bg disabled:opacity-40"
              disabled={saving}
              onClick={() => void save()}
            >
              <Download className="size-5" aria-hidden />
              {saving ? "Saving…" : "Save as image"}
            </button>
            <button
              type="button"
              className="h-12 rounded-xl border border-border bg-surface-2 text-base font-semibold"
              onClick={startOver}
            >
              Start over
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function PhotoLine({
  url,
  width,
  height,
  rotation,
  title,
  split,
  defects,
}: {
  url: string;
  width: number;
  height: number;
  rotation: number;
  title: string;
  split: { left: number; right: number; top: number; bottom: number };
  defects: Defect[];
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const scale = box.w && box.h && width && height ? Math.min(box.w / width, box.h / height) : 0;
  const fitW = width * scale;
  const fitH = height * scale;
  return (
    <div className="mt-3 flex items-center gap-3">
      <div ref={frame} className="relative h-28 w-20 shrink-0 overflow-hidden rounded-lg bg-bg">
        <div className="absolute inset-0" style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "center center" }}>
          <img src={url} alt="" className="h-full w-full object-contain" draggable={false} />
          <div
            className="absolute"
            style={{ left: (box.w - fitW) / 2, top: (box.h - fitH) / 2, width: fitW, height: fitH }}
          >
            {defects.map((defect) => (
              <span
                key={defect.id}
                className="absolute border-2 border-primary"
                style={{ left: `${defect.x}%`, top: `${defect.y}%`, width: `${defect.w}%`, height: `${defect.h}%` }}
              />
            ))}
          </div>
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold tracking-widest text-primary">{title.toUpperCase()}</p>
        <p className="mt-1 font-mono text-sm tabular-nums">
          L/R {formatPct(split.left)} / {formatPct(split.right)}
        </p>
        <p className="font-mono text-sm tabular-nums">
          T/B {formatPct(split.top)} / {formatPct(split.bottom)}
        </p>
      </div>
    </div>
  );
}
