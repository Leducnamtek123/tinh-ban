import * as T from "three";
import { chartDesk, paperScale } from "./landing";
import type { Chart } from "@/lib/types";
import {
  scrollPaper,
  sheetWidth,
  pageWidth,
  pageHeight,
  unit,
} from "./scroll-paper";
import { inscribe } from "./ink-score";
import { makeRollers, makeBrush } from "./writing-tools";

const ease = T.MathUtils.smoothstep;
export function manuscript(chart: Chart, weave: T.Texture, proof: HTMLImageElement) {
  const group = new T.Group(),
    sheet = scrollPaper(weave),
    ink = inscribe(chart, sheet.edge, proof);
  const [left, right] = makeRollers(),
    brush = makeBrush();
  const paperX = (x: number) => (x - pageWidth / 2) * unit;
  const paperY = (y: number) => (pageHeight / 2 - y) * unit;
  const spot = document.createElement("canvas");
  spot.width = spot.height = 64;
  const g = spot.getContext("2d")!;
  const soft = g.createRadialGradient(32, 32, 1, 32, 32, 31);
  soft.addColorStop(0, "#3a241a73");
  soft.addColorStop(0.45, "#3a241a40");
  soft.addColorStop(1, "#3a241a00");
  g.fillStyle = soft;
  g.fillRect(0, 0, 64, 64);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(spot),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.renderOrder = 1;
  ink.mesh.renderOrder = 2;
  group.add(sheet.mesh, left, right, ink.mesh, brush, shadow);
  let previous = -1;
  function pose(p: number) {
    group.position.copy(chartDesk);
    group.position.y += 0.014;
    group.rotation.x = -Math.PI / 2;
    group.scale.setScalar(paperScale);
    group.visible = p > 0.24;
    if (!group.visible || p === previous) return;
    previous = p;
    const t = T.MathUtils.clamp((p - 0.555) / 0.425, 0, 1);
    // The first column clears the coil before the brush arrives, then each
    // following column rolls out underneath the preceding column's lettering.
    const open =
      0.035 +
      0.3 * ease(t, 0, 0.125) +
      0.22 * ease(t, 0.125, 0.335) +
      0.23 * ease(t, 0.335, 0.485) +
      0.215 * ease(t, 0.485, 0.635);
    sheet.unroll(open);
    left.position.set(-sheetWidth / 2 - 0.026, 0, 0.047);
    right.position.set(sheet.edge.value, 0, sheet.radius.value);
    right.rotation.y = open * 22;
    const tip = ink.pose(t),
      arrive = 1 - ease(t, 0.065, 0.125),
      leave = ease(t, 0.943, 0.956);
    brush.visible = t > 0.065 && t < 0.956;
    brush.position.set(
      paperX(tip.x) + 0.45 * (arrive + leave),
      paperY(tip.y) + 0.5 * (arrive + leave),
      0.008 + tip.lift + 2 * (arrive + leave),
    );
    brush.rotation.set(0.62 + tip.lift, -0.13, -0.59 - 0.13 * Math.sin(t * 19));
    brush.scale.setScalar(1 - arrive - leave);
    shadow.visible = brush.visible;
    if (brush.visible) {
      shadow.scale.set(0.13, 0.38, 1);
      shadow.rotation.z = -0.65;
      shadow.position.set(
        brush.position.x + 0.07,
        brush.position.y + 0.12,
        0.005,
      );
      shadow.material.opacity = (1 - arrive - leave) * 0.52;
    }
  }
  return { group, pose };
}
