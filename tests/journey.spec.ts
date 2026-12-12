import { expect, test } from "@playwright/test";
import { Object3D, Vector3 } from "three";
import { previewTransform } from "../components/journey/mobile-preview";
import times from "../components/journey/preview-times.json";
import {
  riverCourse,
  mooring,
  placeSampan,
  waterline,
} from "../components/journey/river-course";

test("bow follows the tangent on the same waterline in both scroll directions", () => {
  const boat = new Object3D();
  const forward = [];
  for (let step = 0; step <= 100; step++) {
    const progress = step / 100;
    placeSampan(boat, progress);
    const bow = new Vector3(-1, 0, 0).applyQuaternion(boat.quaternion);
    expect(bow.dot(riverCourse.getTangentAt(progress))).toBeCloseTo(1, 6);
    expect(boat.position.y).toBeCloseTo(waterline, 6);
    forward.push(boat.position.clone());
  }
  expect(boat.position.distanceTo(mooring)).toBeCloseTo(0, 6);
  for (let step = 100; step >= 0; step--) {
    placeSampan(boat, step / 100);
    expect(boat.position.distanceTo(forward[step])).toBeCloseTo(0, 6);
  }
});

test("each temporary scroll frame is reversible and fits the preview atlas", () => {
  const poses = times.map(previewTransform);
  expect(new Set(poses).size).toBe(times.length);
  expect(times.length).toBeLessThanOrEqual(14 * 8);
  for (let i = times.length - 1; i >= 0; i--) {
    expect(previewTransform(times[i])).toBe(poses[i]);
    if (i > 0) {
      const midpoint = (times[i] + times[i - 1]) / 2;
      expect(previewTransform(midpoint - 1e-8)).toBe(poses[i - 1]);
      expect(previewTransform(midpoint + 1e-8)).toBe(poses[i]);
    }
  }
});

test("poster and opening video agree at the four camera aspect ratios", async ({
  page,
}) => {
  await page.goto("/");
  for (const [width, height, gate] of [
    [390, 844, "mobile"],
    [800, 1000, "tablet"],
    [1440, 900, "wide"],
    [2060, 1000, "wide"],
    [1098, 533, "cinema"],
    [390, 844, "mobile"],
  ] as const) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() =>
        page
          .locator(".flight-poster")
          .evaluate((img) => (img as HTMLImageElement).currentSrc),
      )
      .toContain("observatory-" + gate + "-first.webp");
    const source = page.locator(
      '.preview-globe source[src$="-' + gate + '.mp4"]',
    );
    await expect(source).toHaveCount(1);
    const rule = await source.getAttribute("media");
    expect(
      await page.evaluate(
        (media) => matchMedia(media.split(" and ")[0]).matches,
        rule!,
      ),
    ).toBe(true);
  }
});
