import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cameraPlatform, coverCrop, rankCamera, rankMode, stillStrategy } from "./best-camera.ts";

describe("best camera ranking", () => {
  it("picks the main rear camera over the front, ultra-wide, and telephoto", () => {
    const cameras = [
      { deviceId: "front", label: "Front camera", maxWidth: 4000, maxHeight: 3000, facing: "user" },
      { deviceId: "ultra", label: "Back Ultra Wide", maxWidth: 4000, maxHeight: 3000, facing: "environment" },
      { deviceId: "tele", label: "Back Telephoto", maxWidth: 4000, maxHeight: 3000, facing: "environment" },
      { deviceId: "main", label: "Back camera", maxWidth: 4000, maxHeight: 3000, facing: "environment" },
    ];
    const best = cameras.slice().sort((a, b) => rankCamera(b) - rankCamera(a))[0];
    assert.equal(best.deviceId, "main");
  });

  it("uses the rear sensor with the most pixels when labels are missing", () => {
    const low = rankCamera({ deviceId: "a", label: "", maxWidth: 1920, maxHeight: 1080, facing: "environment" });
    const high = rankCamera({ deviceId: "b", label: "", maxWidth: 4032, maxHeight: 3024, facing: "environment" });
    assert.ok(high > low);
  });

  it("prefers a portrait card-shaped sensor over a wide 1080p frame", () => {
    assert.ok(rankMode(3024, 4032) > rankMode(3840, 2160));
    assert.ok(rankMode(3024, 4032) > rankMode(1920, 1080));
  });

  it("center-crops a wide frame so the subject does not slide left", () => {
    const crop = coverCrop(4032, 3024, 390 / 844);
    assert.ok(Math.abs(crop.sx - (4032 - crop.sw) / 2) < 0.01);
    assert.equal(crop.sy, 0);
    assert.ok(crop.sw < 4032);
    assert.ok(crop.sw > 1080);
  });

  it("keeps an iPhone still when it is sharper than the preview, and drops a mismatched Android still", () => {
    assert.equal(cameraPlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X)"), "ios");
    assert.equal(cameraPlatform("Mozilla/5.0 (Linux; Android 15; Pixel)"), "android");
    assert.equal(stillStrategy("ios", 1080 / 1920, 3024 / 4032), "center");
    assert.equal(stillStrategy("android", 1080 / 1920, 4032 / 3024), "skip");
    assert.equal(stillStrategy("ios", 1920 / 1080, 4032 / 2268), "match");
  });
});
