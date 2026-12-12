import * as T from "three";
import { riverCourse, riverDistance, waterline } from "./river-course";
import { sealDesk } from "./landing";

export function starGuide() {
  const group = new T.Group(),
    v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  const pearl = new T.Mesh(
    new T.IcosahedronGeometry(0.047, 2),
    new T.MeshBasicMaterial({ color: 0xffeed0 }),
  );
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d")!,
    glow = g.createRadialGradient(48, 48, 0, 48, 48, 46);
  for (const [offset, color] of [
    [0, "#fff6cb"],
    [0.09, "#ffde99ee"],
    [0.27, "#e99e4480"],
    [0.62, "#e6934124"],
    [1, "#e6934100"],
  ] as const)
    glow.addColorStop(offset, color);
  g.fillStyle = glow;
  g.fillRect(0, 0, 96, 96);
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  halo.scale.setScalar(0.58);
  const n = 32,
    attr = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(
      T.DynamicDrawUsage,
    ),
    colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const f = (1 - i / (n - 1)) ** 1.3;
    colors.set([f * 0.98, f * 0.65, f * 0.25], 3 * i);
  }
  const geo = new T.BufferGeometry()
    .setAttribute("position", attr)
    .setAttribute("color", new T.BufferAttribute(colors, 3));
  const line = new T.Line(
    geo,
    new T.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  line.frustumCulled = false;
  const ripple = new T.Mesh(
    new T.RingGeometry(0.94, 1, 64),
    new T.MeshBasicMaterial({
      color: 0xf9d78f,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  ripple.rotation.x = -Math.PI / 2;
  group.add(pearl, halo, line, ripple);
  const start = new T.CatmullRomCurve3([
    v(0, 0.16, 0),
    v(-0.55, 0.52, -0.53),
    v(-1.55, 0.81, -2.62),
    v(-1.48, 0.05, -5.95),
    v(-1.81, -0.23, -9.4),
    v(-2.04, -0.74, -12.62),
    v(-1.77, -1.61, -14.85),
  ]);
  const pickup = start.getPoint(1),
    forward = new T.Vector3(),
    sample = new T.Vector3();
  function bow(p: number, out: T.Vector3) {
    const d = riverDistance(p);
    riverCourse.getPointAt(d, out);
    riverCourse.getTangentAt(d, forward);
    out.addScaledVector(forward, 0.85);
    out.y += 0.4;
    return out;
  }
  const leave = bow(0.429, new T.Vector3());
  const end = new T.CatmullRomCurve3([
    leave,
    leave.clone().add(v(0.44, 0.38, -0.12)),
    sealDesk.clone().add(v(-0.97, 0.62, 0.54)),
    sealDesk.clone().add(v(-0.48, 0.45, 0.32)),
    sealDesk.clone().add(v(0.11, 0.066, 0.066)),
  ]);
  function sampleAt(p: number, out: T.Vector3) {
    if (p < 0.236)
      return start.getPoint(T.MathUtils.smoothstep(p, 0.079, 0.236), out);
    if (p < 0.429)
      return bow(p, out).lerp(
        pickup,
        1 - T.MathUtils.smoothstep(p, 0.236, 0.266),
      );
    return end.getPoint(T.MathUtils.smoothstep(p, 0.429, 0.514), out);
  }
  function pose(p: number) {
    group.visible = p > 0.073 && p < 0.535;
    if (!group.visible) return;
    sampleAt(p, pearl.position);
    halo.position.copy(pearl.position);
    const strength =
      T.MathUtils.smoothstep(p, 0.073, 0.089) *
      (1 - T.MathUtils.smoothstep(p, 0.503, 0.535));
    const taper=1-.80*T.MathUtils.smoothstep(p,.445,.505);
    halo.scale.setScalar(.58*taper);
    halo.material.opacity = strength*taper;
    pearl.scale.setScalar(strength*taper);
    for (let i = 0; i < n; i++) {
      sampleAt(p - (0.019 * i) / (n - 1), sample);
      attr.setXYZ(i, sample.x, sample.y, sample.z);
    }
    attr.needsUpdate = true;
    line.material.opacity = strength * 0.9;
    const t = T.MathUtils.smoothstep(p, 0.231, 0.263);
    ripple.visible = t > 0 && t < 1;
    ripple.position.set(pickup.x, waterline + 0.022, pickup.z);
    ripple.scale.setScalar(0.05 + t * 0.91);
    ripple.material.opacity = 0.64 * (1 - t);
  }
  return { group, pose, focus: pearl.position };
}
