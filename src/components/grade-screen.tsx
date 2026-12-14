import { ChevronLeft } from "lucide-react";
import { formatPct, LINE_WARNING, linesLookWrong } from "@/lib/centering";
import { useCardStore } from "@/lib/card-store";
import { cn } from "@/lib/cn";
import {
  cutoffLabel,
  estimateGrades,
  formatGrade,
  GEM_CENTERING,
  passesGem,
  psaVerdict,
  type CompanyId,
  type GradeCard,
} from "@/lib/grade";

const CHIP: Record<CompanyId, string> = {
  PSA: "bg-psa text-on-solid",
  BGS: "bg-warn text-bg",
  SGC: "border border-border bg-bg text-fg",
  CGC: "bg-cgc text-on-solid",
  TAG: "bg-primary text-bg",
};

function VerdictBanner({ title, tone, harsh }: { title: string; tone: "submit" | "borderline" | "hold"; harsh: boolean }) {
  const toneClass =
    tone === "submit"
      ? "border-[#3dbe7a] bg-[#10241a] text-[#b6f0d0]"
      : tone === "borderline"
        ? "border-warn bg-warn/15 text-warn"
        : harsh
          ? "border-cgc bg-cgc/15 text-cgc"
          : "border-border bg-surface-2 text-muted";
  return (
    <p className={cn("rounded-xl border px-4 py-3 text-base font-semibold leading-snug", toneClass)} role="status">
      {title}
    </p>
  );
}

function CutoffTable({ frontWorst, backWorst }: { frontWorst: number; backWorst: number | null }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full text-left text-sm">
        <caption className="px-3 py-2 text-left text-sm text-muted">
          Grade 10 centering. Your worst axis is front {formatPct(frontWorst)}%
          {backWorst == null ? ". Back wasn’t framed." : `, back ${formatPct(backWorst)}%.`}
        </caption>
        <thead className="bg-surface-2 text-xs tracking-wide text-muted uppercase">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold">
              Grader
            </th>
            <th scope="col" className="px-2 py-2 font-semibold">
              Front 10
            </th>
            <th scope="col" className="px-2 py-2 font-semibold">
              Back 10
            </th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">
              10
            </th>
          </tr>
        </thead>
        <tbody>
          {GEM_CENTERING.map((row) => {
            const pass = passesGem(frontWorst, backWorst, row.front, row.back);
            return (
              <tr key={row.id} className="border-t border-border">
                <th scope="row" className="px-3 py-2 font-semibold">
                  {row.id}
                </th>
                <td className="px-2 py-2 font-mono tabular-nums">{cutoffLabel(row.front)}</td>
                <td className="px-2 py-2 font-mono tabular-nums">{cutoffLabel(row.back)}</td>
                <td className={cn("px-3 py-2 text-right font-semibold", pass ? "text-[#7dcea0]" : "text-cgc")}>
                  <span aria-label={pass ? "Pass" : "Fail"}>{pass ? "✓" : "✗"}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Chip({ id }: { id: CompanyId }) {
  return (
    <span className={cn("grid h-9 min-w-14 place-items-center rounded-lg px-2 text-xs font-bold tracking-widest", CHIP[id])}>
      {id}
    </span>
  );
}

function CompanyCard({ card }: { card: GradeCard }) {
  return (
    <article
      className="rounded-2xl border border-border bg-surface p-4"
      aria-label={`${card.id} ${formatGrade(card.grade)} ${card.label}. ${card.limitedBy}`}
    >
      <div className="flex items-center gap-3">
        <Chip id={card.id} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold leading-tight">{card.label}</p>
        </div>
        <p className="font-mono text-5xl font-medium tabular-nums leading-none">{formatGrade(card.grade)}</p>
      </div>
      {card.note ? <p className="mt-3 text-sm font-medium text-warn">{card.note}</p> : null}
      {card.subgrades ? (
        <dl className="mt-4 grid grid-cols-4 gap-2">
          {card.subgrades.map((item) => (
            <div key={item.name} className="rounded-lg bg-bg px-1 py-2 text-center">
              <dt className="text-xs text-muted">{item.name}</dt>
              <dd className="mt-1 font-mono text-lg tabular-nums">{formatGrade(item.value)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {card.score != null && card.band != null ? (
        <p className="mt-3 font-mono text-sm text-fg tabular-nums">
          {card.score} / 1000
          <span className="text-muted"> · score band {formatGrade(card.band)}</span>
        </p>
      ) : null}
      <p className="mt-3 text-sm text-muted">{card.limitedBy}</p>
    </article>
  );
}

export function GradeScreen() {
  const front = useCardStore((s) => s.front);
  const back = useCardStore((s) => s.back);
  const corners = useCardStore((s) => s.corners);
  const edges = useCardStore((s) => s.edges);
  const flaws = useCardStore((s) => s.flaws);
  const setScreen = useCardStore((s) => s.setScreen);
  const startOver = useCardStore((s) => s.startOver);
  const linesWrong =
    linesLookWrong(front.outer, front.inner) || (Boolean(back.url) && linesLookWrong(back.outer, back.inner));
  const report =
    front.url && !linesWrong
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

  return (
    <div className="safe-top safe-bottom h-full overflow-y-auto">
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-5 py-4">
        <header className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Back to condition"
            className="grid size-11 shrink-0 place-items-center rounded-lg text-fg"
            onClick={() => setScreen("condition")}
          >
            <ChevronLeft className="size-6" />
          </button>
          <div>
            <p className="text-xs font-semibold tracking-widest text-primary">ESTIMATE</p>
            <h1 className="text-3xl font-semibold leading-none">Grade estimate</h1>
          </div>
        </header>

        {report ? (
          <>
            <VerdictBanner {...psaVerdict(report.cards.find((item) => item.id === "PSA")?.grade ?? 5, report.front.worst, report.back?.worst ?? null)} />
            <CutoffTable frontWorst={report.front.worst} backWorst={report.back?.worst ?? null} />
          </>
        ) : null}

        <div className="rounded-xl border border-warn bg-surface-2 px-4 py-3">
          <p className="text-base font-semibold">Estimate only, not an official grade.</p>
          <p className="mt-1 text-sm text-muted">A real grade is given in hand. This only reads your guides and sliders.</p>
        </div>

        {!report ? (
          <div className="rounded-2xl border border-cgc bg-cgc/15 p-4" role="alert">
            <p className="font-semibold text-cgc">{linesWrong ? LINE_WARNING : "The front guides need a border on every side."}</p>
            <button type="button" className="mt-4 h-12 w-full rounded-xl bg-primary font-semibold text-bg" onClick={() => setScreen("frame")}>
              Fix the guides
            </button>
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-border bg-surface px-4 py-3 text-sm">
              <p>
                <span className="font-semibold">Front worst side </span>
                <span className="font-mono tabular-nums">{formatPct(report.front.worst)}%</span>
                <span className="text-muted">
                  {" "}
                  · L/R {formatPct(report.front.split.left)}/{formatPct(report.front.split.right)} · T/B{" "}
                  {formatPct(report.front.split.top)}/{formatPct(report.front.split.bottom)}
                </span>
              </p>
              {report.back ? (
                <p className="mt-2">
                  <span className="font-semibold">Back worst side </span>
                  <span className="font-mono tabular-nums">{formatPct(report.back.worst)}%</span>
                  <span className="text-muted">
                    {" "}
                    · L/R {formatPct(report.back.split.left)}/{formatPct(report.back.split.right)} · T/B{" "}
                    {formatPct(report.back.split.top)}/{formatPct(report.back.split.bottom)}
                  </span>
                </p>
              ) : (
                <p className="mt-2 text-muted">Back wasn’t framed, so back centering is not used.</p>
              )}
            </div>
            {report.cards.map((item) => (
              <CompanyCard key={item.id} card={item} />
            ))}
          </>
        )}

        <button
          type="button"
          className="h-12 rounded-xl bg-primary text-base font-semibold text-bg disabled:opacity-40"
          disabled={!report}
          onClick={() => setScreen("report")}
        >
          View report
        </button>
        <button
          type="button"
          className="h-12 rounded-xl border border-border bg-surface-2 text-base font-semibold"
          onClick={startOver}
        >
          Start over
        </button>
      </div>
    </div>
  );
}
