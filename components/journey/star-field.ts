import * as T from "three";
import type { Chart } from "@/lib/types";

export function celestialField(chart: Chart, compact: boolean) {
  const group = new T.Group(),
    wheel = new T.Group();
  wheel.position.set(-0.45, 0.32, -12);
  wheel.rotation.set(0.12, -0.22, -0.11);
  group.add(wheel);
  const gold = new T.LineBasicMaterial({
    color: 0xe6cc87,
    transparent: true,
    opacity: 0.8,
  });
  const segments: number[] = [];
  const add = (a: T.Vector3, b: T.Vector3) =>
    segments.push(...a.toArray(), ...b.toArray());
  function circle(r: number, tilt = 0) {
    const p = (a: number) =>
      new T.Vector3(r * Math.cos(a), r * Math.sin(a), Math.sin(a) * tilt);
    for (let i = 0; i < 128; i++)
      add(p((i * Math.PI) / 64), p(((i + 1) * Math.PI) / 64));
  }
  circle(2.12);
  circle(2.2);
  circle(1.74, 0.28);
  const at = (angle: number, r: number) =>
    new T.Vector3(Math.sin(angle) * r, Math.cos(angle) * r, 0);
  for (let i = 0; i < 144; i++) {
    const a = (i * Math.PI) / 72;
    add(at(a, 2.12), at(a, i % 12 === 0 ? 1.91 : i % 3 === 0 ? 2 : 2.06));
  }
  const trio = ["Mệnh", "Tài Bạch", "Quan Lộc"].map((name) =>
    at((chart.houses.findIndex((h) => h.title === name) * Math.PI) / 6, 1.74),
  );
  for (let i = 0; i < 3; i++) add(trio[i], trio[(i + 1) % 3]);
  const wire = new T.BufferGeometry().setAttribute(
    "position",
    new T.Float32BufferAttribute(segments, 3),
  );
  wheel.add(new T.LineSegments(wire, gold));
  const labels = document.createElement("canvas");
  labels.width = labels.height = 768;
  const g = labels.getContext("2d")!;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      h = chart.houses[i],
      x = 384 + 294 * Math.sin(a),
      y = 384 - 294 * Math.cos(a);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#fff0c0";
    g.shadowColor = "#182319";
    g.shadowBlur = 6;
    g.font = "22px Lora, serif";
    g.fillText(h.branch, x, y);
    if (["Mệnh", "Tài Bạch", "Quan Lộc"].includes(h.title)) {
      g.font = "17px Lora,serif";
      g.fillText(h.title, 384 + 233 * Math.sin(a), 384 - 233 * Math.cos(a));
    }
  }
  const ink = new T.CanvasTexture(labels);
  ink.colorSpace = T.SRGBColorSpace;
  const layer = new T.Mesh(
    new T.PlaneGeometry(4.9, 4.9),
    new T.MeshBasicMaterial({
      map: ink,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  wheel.add(layer);
  let seed = 181;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const xyz: number[] = [];
  for (let i = 0; i < (compact ? 190 : 420); i++)
    xyz.push((rnd() - 0.5) * 17, (rnd() - 0.4) * 8, 4 - rnd() * 37);
  const specks = new T.BufferGeometry().setAttribute(
    "position",
    new T.Float32BufferAttribute(xyz, 3),
  );
  const particles = new T.Points(
    specks,
    new T.PointsMaterial({
      color: 0xffe4ab,
      size: 0.027,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    }),
  );
  group.add(particles);
  // Continuous strands cross the wheel and lead the eye towards the paper.
  const tracks: number[] = [];
  for (let k = 0; k < 2; k++) {
    const curve = new T.CatmullRomCurve3(
      Array.from(
        { length: 12 },
        (_, i) =>
          new T.Vector3(
            -1.3 + Math.sin(i * 0.86 + k * 0.05) * 2.12,
            -1.2 + 0.5 * Math.sin(i * 0.72 + k * 0.06),
            4 - i * 3.6,
          ),
      ),
    );
    const line = curve.getPoints(180);
    for (let i = 1; i < line.length; i++)
      tracks.push(...line[i - 1].toArray(), ...line[i].toArray());
  }
  const trails = new T.LineSegments(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(tracks, 3),
    ),
    new T.LineBasicMaterial({
      color: 0xd8b876,
      transparent: true,
      opacity: 0.5,
    }),
  );
  group.add(trails);
  return {
    group,
    animate(t: number, p: number) {
      const dissolve =
        T.MathUtils.smoothstep(p, 0.08, 0.22) *
        (1 - T.MathUtils.smoothstep(p, 0.39, 0.49));
      trails.material.opacity = 0.47 * dissolve;
      particles.material.opacity = 0.7 * dissolve;
      wheel.visible = dissolve > 0;
      gold.opacity = 0.8 * dissolve;
      layer.material.opacity = dissolve;
      wheel.rotation.z = -0.11 + p * 0.22;
      particles.rotation.z = 0.013 * Math.sin(t * 0.15);
    },
  };
}
