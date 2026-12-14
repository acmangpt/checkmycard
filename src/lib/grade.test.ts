import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { centeringSplit } from "./centering.ts";
import {
  bgsCentering,
  bgsOverall,
  cgcCap,
  cutoffLabel,
  estimateFromWorst,
  GEM_CENTERING,
  passesGem,
  psaVerdict,
  floorToHalf,
  formatGrade,
  psaCap,
  sgcCap,
  tagBand,
  tagScore,
  worstOfSplit,
} from "./grade.ts";

const ten = { corners: 10, edges: 10, flaws: 10 };

function card(front: number, back: number | null, condition = ten) {
  return estimateFromWorst({ front, back, ...condition }).cards;
}

function gradeOf(cards: ReturnType<typeof card>, id: string) {
  const found = cards.find((item) => item.id === id);
  assert.ok(found);
  return found;
}

describe("centering helpers", () => {
  it("floors to the next lower half point", () => {
    assert.equal(floorToHalf(10), 10);
    assert.equal(floorToHalf(9.5), 9.5);
    assert.equal(floorToHalf(9.7), 9.5);
    assert.equal(floorToHalf(9.2), 9);
    assert.equal(floorToHalf(1), 1);
  });

  it("uses the larger percent as the worst side", () => {
    const front = centeringSplit(
      { left: 6, right: 94, top: 5, bottom: 95 },
      { left: 18, right: 88, top: 14, bottom: 90 },
    );
    assert.ok(front);
    assert.equal(worstOfSplit(front), 66.7);
    const back = centeringSplit(
      { left: 8, right: 96, top: 6, bottom: 94 },
      { left: 22, right: 90, top: 12, bottom: 88 },
    );
    assert.ok(back);
    assert.equal(worstOfSplit(back), 70);
  });
});

describe("company centering caps", () => {
  it("applies PSA front and back gates, then 65/35, 70/30, 80/20, else 5", () => {
    assert.equal(psaCap(55, 75), 10);
    assert.equal(psaCap(55.1, 75), 9);
    assert.equal(psaCap(55, 75.1), 9);
    assert.equal(psaCap(60, 90), 9);
    assert.equal(psaCap(60.1, 60), 8);
    assert.equal(psaCap(65, 65), 8);
    assert.equal(psaCap(65.1, 65), 7);
    assert.equal(psaCap(70, 70), 7);
    assert.equal(psaCap(70.1, 70), 6);
    assert.equal(psaCap(80, 80), 6);
    assert.equal(psaCap(80.1, 50), 5);
    assert.equal(psaCap(52, null), 10);
    assert.equal(psaCap(66.7, 70), 7);
  });

  it("applies BGS centering subgrades", () => {
    assert.equal(bgsCentering(50.5, 55), 10);
    assert.equal(bgsCentering(50.6, 55), 9.5);
    assert.equal(bgsCentering(55, 70), 9.5);
    assert.equal(bgsCentering(55.1, 70), 9);
    assert.equal(bgsCentering(60, 80), 9);
    assert.equal(bgsCentering(60.1, 80), 8.5);
    assert.equal(bgsCentering(65, 90), 8.5);
    assert.equal(bgsCentering(65.1, 50), 8);
    assert.equal(bgsCentering(70, 70), 8);
    assert.equal(bgsCentering(70.1, 50), 7);
    assert.equal(bgsCentering(50, null), 10);
  });

  it("lets SGC 9.5 use 60/40 and then the PSA scale", () => {
    assert.equal(sgcCap(50, 55), 10);
    assert.equal(sgcCap(55, 75), 10);
    assert.equal(sgcCap(55.1, 55), 9.5);
    assert.equal(sgcCap(60, 60), 9.5);
    assert.equal(sgcCap(62, 64), 8);
    assert.equal(sgcCap(66, 66), 7);
    assert.equal(sgcCap(60, 70), 7);
  });

  it("lets CGC gem use 55/45 and 75/25, then the PSA scale", () => {
    assert.equal(cgcCap(50, 70), 10);
    assert.equal(cgcCap(55, 75), 10);
    assert.equal(cgcCap(55.1, 50), 9);
    assert.equal(cgcCap(50, 80), 9);
    assert.equal(cgcCap(66, 50), 7);
  });
});

describe("BGS overall and TAG score", () => {
  it("adds half a point when the other three average at least 1 higher", () => {
    assert.equal(bgsOverall([10, 10, 10, 10]), 10);
    assert.equal(bgsOverall([9, 10, 10, 10]), 9.5);
    assert.equal(bgsOverall([9, 9.5, 9.5, 9.5]), 9);
    assert.equal(bgsOverall([8, 10, 10, 10]), 8.5);
    assert.equal(bgsOverall([9, 9, 10, 10]), 9);
  });

  it("scores the average of the four values out of 1000 and bands it", () => {
    assert.equal(tagScore([10, 10, 10, 10]), 1000);
    assert.equal(tagBand(1000), 10);
    assert.equal(tagScore([8, 10, 10, 10]), 950);
    assert.equal(tagBand(950), 9.5);
    assert.equal(tagScore([9.5, 9, 10, 10]), 963);
    assert.equal(tagBand(963), 9.5);
    assert.equal(tagBand(975), 10);
    assert.equal(tagBand(924), 9);
    assert.equal(formatGrade(9.5), "9.5");
    assert.equal(formatGrade(10), "10");
  });
});

describe("final grades", () => {
  it("caps the grade by centering and the floored condition minimum", () => {
    const corners = card(52, 60, { corners: 9.7, edges: 10, flaws: 10 });
    assert.equal(gradeOf(corners, "PSA").grade, 9);
    assert.equal(gradeOf(corners, "PSA").label, "Mint");
    assert.match(gradeOf(corners, "PSA").limitedBy, /corners/);
    assert.equal(gradeOf(corners, "SGC").grade, 9.5);
    assert.equal(gradeOf(corners, "CGC").grade, 9);

    const held = card(66.7, 70);
    assert.equal(gradeOf(held, "PSA").grade, 7);
    assert.match(gradeOf(held, "PSA").limitedBy, /front centering \(66\.7%\)/);
    assert.equal(gradeOf(held, "BGS").grade, 8.5);
    assert.equal(gradeOf(held, "BGS").label, "NM-MT+");
    assert.match(gradeOf(held, "BGS").limitedBy, /lift it by 0\.5/);
    assert.equal(gradeOf(held, "SGC").grade, 7);
    assert.equal(gradeOf(held, "CGC").grade, 7);
    const tag = gradeOf(held, "TAG");
    assert.equal(tag.grade, 8);
    assert.equal(tag.score, 950);
    assert.equal(tag.band, 9.5);

    const lifted = gradeOf(card(58, 75), "BGS");
    assert.equal(lifted.grade, 9.5);
    assert.equal(lifted.label, "Gem Mint");
    assert.match(lifted.limitedBy, /front centering/);
    assert.match(lifted.limitedBy, /back centering/);
  });

  it("names SGC and CGC pristine only when the strict gate and condition all clear", () => {
    const sgcGold = gradeOf(card(50, 55), "SGC");
    assert.equal(sgcGold.grade, 10);
    assert.equal(sgcGold.label, "Pristine");

    const sgcGem = gradeOf(card(50, 60), "SGC");
    assert.equal(sgcGem.grade, 10);
    assert.equal(sgcGem.label, "Gem Mint");

    const sgcWorn = gradeOf(card(50, 55, { corners: 9, edges: 10, flaws: 10 }), "SGC");
    assert.equal(sgcWorn.grade, 9);
    assert.equal(sgcWorn.label, "Mint");
    assert.match(sgcWorn.limitedBy, /corners/);

    const cgcGold = gradeOf(card(50, null), "CGC");
    assert.equal(cgcGold.label, "Pristine");
    const cgcGem = gradeOf(card(54, 70), "CGC");
    assert.equal(cgcGem.label, "Gem Mint");
    const cgcBack = gradeOf(card(50, 80), "CGC");
    assert.equal(cgcBack.grade, 9);
    assert.match(cgcBack.limitedBy, /back centering/);
  });

  it("rounds PSA, and the SGC and CGC fallback, down to a whole number", () => {
    const edges = card(58, 70, { corners: 10, edges: 8.5, flaws: 10 });
    const psa = gradeOf(edges, "PSA");
    assert.equal(psa.grade, 8);
    assert.equal(psa.label, "NM-MT");
    assert.match(psa.limitedBy, /edges/);
    assert.doesNotMatch(psa.limitedBy, /centering/);
    assert.equal(gradeOf(edges, "BGS").grade, 9);
    assert.equal(gradeOf(edges, "TAG").grade, 8.5);

    const sgcHalf = card(58, 55, { corners: 10, edges: 8.5, flaws: 10 });
    assert.equal(gradeOf(sgcHalf, "SGC").grade, 8);
    assert.match(gradeOf(sgcHalf, "SGC").limitedBy, /edges/);
    assert.equal(gradeOf(card(58, 55), "SGC").grade, 9.5);
    assert.equal(gradeOf(card(58, 55), "SGC").label, "Mint+");

    assert.equal(gradeOf(sgcHalf, "CGC").grade, 8);
    assert.equal(gradeOf(card(50, 50, { corners: 9.5, edges: 10, flaws: 10 }), "CGC").grade, 9);
    assert.equal(gradeOf(card(50, 50), "CGC").label, "Pristine");
  });

  it("uses the weaker of corners, edges, and obvious flaws", () => {
    const minor = card(50, 50, { corners: 10, edges: 10, flaws: 8 });
    assert.equal(gradeOf(minor, "PSA").grade, 8);
    assert.match(gradeOf(minor, "PSA").limitedBy, /obvious flaws/);
    assert.equal(gradeOf(minor, "BGS").grade, 8.5);
    assert.deepEqual(
      gradeOf(minor, "BGS").subgrades?.map((item) => item.name),
      ["Centering", "Corners", "Edges", "Flaws"],
    );
    assert.deepEqual(
      gradeOf(minor, "BGS").subgrades?.map((item) => item.value),
      [10, 10, 10, 8],
    );
    const tag = gradeOf(minor, "TAG");
    assert.equal(tag.grade, 8);
    assert.equal(tag.score, 950);
    assert.equal(tag.band, 9.5);

    const major = card(50, null, { corners: 10, edges: 9.5, flaws: 5 });
    assert.equal(gradeOf(major, "PSA").grade, 5);
    assert.match(gradeOf(major, "SGC").limitedBy, /obvious flaws/);
    assert.equal(gradeOf(major, "CGC").grade, 5);
    assert.notEqual(gradeOf(major, "BGS").label, "Pristine");
  });

  it("marks a BGS 10 with four 10 subgrades as Pristine and Black Label", () => {
    const bgs = gradeOf(card(50, 50), "BGS");
    assert.equal(bgs.grade, 10);
    assert.equal(bgs.label, "Pristine");
    assert.match(bgs.note ?? "", /Black Label/);
    assert.deepEqual(
      bgs.subgrades?.map((item) => item.value),
      [10, 10, 10, 10],
    );
  });

  it("ignores back centering when no back photo was framed", () => {
    const frontOnly = gradeOf(card(52, null), "PSA");
    assert.equal(frontOnly.grade, 10);
    assert.match(frontOnly.limitedBy, /Not limited/);
    const withBack = gradeOf(card(52, 80), "PSA");
    assert.equal(withBack.grade, 9);
    assert.match(withBack.limitedBy, /back centering/);
  });
});

describe("verdict and gem cutoffs", () => {
  it("labels a PSA 10 as submit, a near miss as borderline, otherwise hold", () => {
    assert.equal(psaVerdict(10, 55, 75).tone, "submit");
    assert.match(psaVerdict(10, 52, null).title, /SUBMIT — Gem Mint candidate/);

    const near = psaVerdict(9, 58, 70);
    assert.equal(near.tone, "borderline");
    assert.equal(near.title, "BORDERLINE — misses PSA 10 centering by 3.0%");

    const backNear = psaVerdict(9, 52, 79.2);
    assert.equal(backNear.title, "BORDERLINE — misses PSA 10 centering by 4.2%");

    const far = psaVerdict(8, 66.7, 70);
    assert.equal(far.tone, "hold");
    assert.equal(far.title, "HOLD — likely PSA 8");
    assert.equal(far.harsh, false);

    const low = psaVerdict(6, 80, null);
    assert.equal(low.harsh, true);
    assert.match(low.title, /HOLD — likely PSA 6/);

    const condition = psaVerdict(8, 52, null);
    assert.equal(condition.tone, "hold");
  });

  it("ticks a 10 only when both measured axes are inside that grader's cutoff", () => {
    assert.equal(cutoffLabel(55), "55/45");
    assert.equal(cutoffLabel(50.5), "50.5/49.5");
    assert.equal(cutoffLabel(75), "75/25");
    const psa = GEM_CENTERING.find((row) => row.id === "PSA");
    assert.ok(psa);
    assert.equal(passesGem(55, 75, psa.front, psa.back), true);
    assert.equal(passesGem(55.1, 70, psa.front, psa.back), false);
    assert.equal(passesGem(52, null, psa.front, psa.back), true);
    const bgs = GEM_CENTERING.find((row) => row.id === "BGS");
    assert.ok(bgs);
    assert.equal(passesGem(51, 54, bgs.front, bgs.back), false);
  });
});
