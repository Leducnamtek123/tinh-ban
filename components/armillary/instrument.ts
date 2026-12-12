import {
  CatmullRomCurve3,
  Group,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { Metalwork, brassTone as tone, type Brass } from "./metalwork";

function buildStand(brass: Brass, segments: number) {
  const m = new Metalwork(brass, segments);
  // A turned bronze foot carries the horizon on three curved brackets.
  m.lathe([
    [0, -1.49],
    [0.48, -1.49],
    [0.63, -1.46],
    [0.66, -1.42],
    [0.65, -1.39],
    [0.6, -1.38],
    [0.59, -1.34],
    [0.54, -1.32],
    [0.52, -1.29],
    [0.33, -1.27],
    [0.29, -1.23],
    [0.24, -1.2],
    [0.2, -1.12],
    [0.17, -1.06],
    [0.15, -1.02],
    [0, -1.02],
  ]);
  m.lathe(
    [
      [0.59, -1.355],
      [0.61, -1.348],
      [0.61, -1.336],
      [0.58, -1.327],
    ],
    tone.edge,
  );
  m.lathe(
    [
      [0.31, -1.25],
      [0.34, -1.241],
      [0.33, -1.226],
      [0.29, -1.218],
    ],
    tone.edge,
  );
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3 + 0.2;
    const point = (r: number, y: number, turn = 0) =>
      new Vector3(r * Math.cos(a + turn), y, r * Math.sin(a + turn));
    const profile = [
      [0.32, -1.28],
      [0.67, -1.19],
      [0.88, -0.94],
      [0.82, -0.73],
      [0.87, -0.57],
      [1.04, -0.4],
      [1.12, -0.15],
      [1.14, -0.06],
    ];
    const curve = new CatmullRomCurve3(profile.map(([r, y]) => point(r, y)));
    m.piece(new TubeGeometry(curve, 24, 0.052, 8, false), tone.body);
    const ridge = new CatmullRomCurve3(
      profile.map(([r, y]) => point(r + 0.042, y, 0.013)),
    );
    m.piece(new TubeGeometry(ridge, 22, 0.013, 6, false), tone.edge);
    const scroll = new CatmullRomCurve3(
      [
        [0.68, -1.17],
        [0.84, -1.22],
        [0.93, -1.1],
        [0.88, -1.03],
        [0.82, -1.05],
      ].map(([r, y]) => point(r, y)),
    );
    m.piece(new TubeGeometry(scroll, 15, 0.027, 7, false), tone.shadow);
    m.bead(point(1.14, -0.075), 0.08);
    m.bead(point(0.82, -1.05), 0.045);
  }
  m.band(1.15, 0.105, true);
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    m.bead(
      new Vector3(1.127 * Math.cos(a), 0.063, 1.127 * Math.sin(a)),
      i % 6 === 0 ? 0.032 : 0.016,
    );
  }
  return m.finish();
}
function gimbal(
  brass: Brass,
  segments: number,
  r: number,
  h: number,
  axis: "x" | "z",
  parentRadius: number,
  marked = false,
) {
  const m = new Metalwork(brass, segments);
  m.band(r, h, marked);
  for (const sign of [-1, 1]) {
    const point = (radius: number) =>
      axis === "x"
        ? new Vector3(sign * radius, 0, 0)
        : new Vector3(0, 0, sign * radius);
    m.axle(point(r - 0.025), point(parentRadius + 0.023), 0.03, tone.shadow);
    m.bead(point(r), 0.05);
    m.bead(point(parentRadius + 0.013), 0.043);
  }
  return m.finish();
}
export function makeInstrument(brass: Brass, compact: boolean) {
  const segments = compact ? 64 : 104;
  const stand = buildStand(brass, segments);
  const meridian = gimbal(brass, segments, 1.043, 0.088, "x", 1.15, true);
  const ecliptic = gimbal(brass, segments, 0.903, 0.139, "z", 1.043, true);
  const equator = gimbal(brass, segments, 0.738, 0.053, "x", 0.903);
  stand.add(meridian);
  meridian.add(ecliptic);
  ecliptic.add(equator);
  const core = new Metalwork(brass, segments);
  core.axle(
    new Vector3(0, 0, -0.75),
    new Vector3(0, 0, 0.75),
    0.023,
    tone.edge,
  );
  core.piece(
    new SphereGeometry(0.292, compact ? 28 : 44, compact ? 18 : 28),
    tone.edge,
  );
  core.lathe(
    [
      [0.284, -0.036],
      [0.3, -0.031],
      [0.3, -0.018],
      [0.292, -0.013],
    ],
    tone.shadow,
  );
  core.lathe(
    [
      [0.292, 0.009],
      [0.301, 0.015],
      [0.301, 0.022],
      [0.292, 0.027],
    ],
    tone.body,
  );
  for (const side of [-1, 1]) core.bead(new Vector3(0, 0, 0.33 * side), 0.05);
  equator.add(core.finish());
  stand.rotation.y = -0.28;
  function pose(time: number) {
    // Each spindle lies on a diameter of its parent band. The pivots (and
    // their bearing caps) therefore stay connected throughout each revolution.
    meridian.rotation.x = 1.32 + 0.058 * time;
    ecliptic.rotation.z = -0.91 - 0.092 * time;
    equator.rotation.x = 0.97 + 0.128 * time;
  }
  pose(0);
  return { model: stand, pose };
}
