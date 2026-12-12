import * as T from "three";
import { riverCourse, riverDistance } from "./river-course";
import { besideChart, chartContact } from "./seal-layout";
import { sealDesk, chartDesk } from "./landing";

type Key = [number, T.Vector3, T.Vector3];
const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
function follow(p: number): Key {
  const boat = riverCourse.getPointAt(riverDistance(p));
  const forward = riverCourse.getTangentAt(riverDistance(p));
  const bend = Math.sin(Math.PI * T.MathUtils.clamp((p - 0.28) / 0.149, 0, 1));
  const eye = boat.clone().addScaledVector(forward, -3.18 + 0.87 * bend);
  eye.x -= 1.55 + 1.27 * bend;
  eye.y += 1.55 - 0.55 * bend;
  const reveal = T.MathUtils.smoothstep(p, 0.315, 0.415);
  eye.addScaledVector(forward, -2.3 * reveal);
  eye.y += 1.75 * reveal;
  eye.x -= 0.53 * reveal;
  const look = boat
    .clone()
    .add(v(0, 0.38, 0))
    .addScaledVector(forward, 0.28 + 1.42 * reveal);
  look.x += reveal * 0.55;
  look.y += reveal * 0.86;
  return [p, eye, look];
}
// Shape-preserving cubic interpolation in scroll time. Both ends of each
// interval share the same derivative, including the fixed reading position.
function slope(a: number, b: number, c: number, dt: number, du: number) {
  const u = (b - a) / dt,
    w = (c - b) / du;
  return u * w <= 0
    ? 0
    : (3 * (dt + du)) / ((dt + 2 * du) / u + (2 * dt + du) / w);
}
export function cameraCourse(aspect: number, fov: number) {
  const narrow = 1 - T.MathUtils.smoothstep(aspect, 0.55, 1.1);
  const tan = Math.tan(T.MathUtils.degToRad(fov / 2));
  // The first camera uses the same film gate as its immediately visible render.
  // A resize crops the camera and the baked view by exactly the same amount.
  const gate = aspect <= .6 ? 390/844 : aspect <= 1.16 ? .8 : aspect <= 2.06 ? 1.6 : 2.5;
  const opening = Math.max(0, 2.95 / (2 * tan * gate) - 4.9);
  const reading = Math.max(3.5, 3.29 / (2 * tan * aspect));
  const close = Math.max(0.9, 0.59 / (2 * tan * aspect));
  const s = sealDesk,
    m = chartDesk;
  const keys: Key[] = [
    [0, v(1.05, 0.66, 4.9 + opening), v(0, 0.05, 0)],
    [0.072, v(-1.25, 0.5, 3.52 + opening * 0.73), v(0, 0.14, -0.08)],
    [0.132, v(-2.19, 0.68, 1.84 + opening * 0.36), v(-0.22, 0.1, -0.39)],
    [0.18, v(-2.47, 0.83, -0.99 + opening * 0.13), v(-1.13, 0.0, -5.55)],
    [0.235, v(-3.34, 0.54, -7.72), v(-1.6, -0.68, -14.46)],
    ...[0.28, 0.325, 0.37, 0.404, 0.429].map(follow),
    [0.456, v(s.x - 3.35, 1.14, s.z + 4.0), v(s.x - 0.69, -0.66, s.z + 0.22)],
    [
      0.481,
      v(s.x - 1.1, s.y + 1.1, s.z + 1.94),
      s.clone().add(v(-0.17, 0.16, -0.02)),
    ],
    [
      0.508,
      v(s.x - 0.24, s.y + 0.56 * close, s.z + 0.86 * close),
      s.clone().add(v(0.1, 0.11, 0.06)),
    ],
    [
      0.535,
      v(s.x + 0.26, s.y + 0.64 * close, s.z + 0.82 * close),
      s.clone().add(v(0.18, 0.14, 0.13)),
    ],
    [
      0.573,
      besideChart.clone().add(v(-0.52, 0.73 * close, 0.95 * close)),
      besideChart.clone().add(v(0.08, 0.1, 0)),
    ],
    [
      0.601,
      v(m.x - 1.68, m.y + 1.65 + 0.3 * reading, m.z + 1.64 + 0.1 * reading),
      m.clone().add(v(-0.98, 0, 0)),
    ],
    [
      0.684,
      v(m.x - 0.22, m.y + reading * 0.94, m.z + reading * 0.38),
      m.clone().add(v(-0.2, 0, 0)),
    ],
    [0.75, v(m.x, m.y + reading * 0.987, m.z + reading * 0.16), m],
    [0.884, v(m.x, m.y + reading * 0.987, m.z + reading * 0.16), m],
    [
      0.956,
      chartContact.clone().add(v(0.21, close * 0.94, 0.48 * close)),
      chartContact.clone().add(v(0, 0.12, 0)),
    ],
    [
      0.969,
      chartContact.clone().add(v(0.25, close * 0.94, 0.44 * close)),
      chartContact,
    ],
    [1, v(m.x, m.y + reading * 0.987, m.z + reading * 0.16), m],
  ];
  for (const key of keys)
    if (key[0] >= 0.28 && key[0] <= 0.429) {
      key[1].addScaledVector(key[1].clone().sub(key[2]), 0.39 * narrow);
    }
  const derivatives = keys.map((key, i) => {
    const a = keys[i - 1],
      c = keys[i + 1];
    return [1, 2].map((col) => {
      const speed = v(0, 0, 0);
      if (!a || !c) return speed;
      for (const axis of ["x", "y", "z"] as const)
        speed[axis] = slope(
          (a[col] as T.Vector3)[axis],
          (key[col] as T.Vector3)[axis],
          (c[col] as T.Vector3)[axis],
          key[0] - a[0],
          c[0] - key[0],
        );
      return speed;
    });
  });
  const target = new T.Vector3();
  return (p: number, camera: T.PerspectiveCamera, star: T.Vector3) => {
    const openFov = 2 * T.MathUtils.radToDeg(Math.atan(tan * Math.min(1,gate/aspect)));
    const angle = T.MathUtils.lerp(openFov, fov, T.MathUtils.smootherstep(p,.12,.21));
    if (Math.abs(angle-camera.fov) > .0001) {
      camera.fov = angle;
      camera.updateProjectionMatrix();
    }
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    const a = keys[i],
      b = keys[i + 1],
      dt = b[0] - a[0],
      u = T.MathUtils.clamp((p - a[0]) / dt, 0, 1);
    const u2 = u * u,
      u3 = u2 * u;
    for (const col of [1, 2] as const) {
      (col === 1 ? camera.position : target)
        .copy(a[col])
        .multiplyScalar(2 * u3 - 3 * u2 + 1)
        .addScaledVector(derivatives[i][col - 1], (u3 - 2 * u2 + u) * dt)
        .addScaledVector(b[col], 3 * u2 - 2 * u3)
        .addScaledVector(derivatives[i + 1][col - 1], (u3 - u2) * dt);
    }
    const followStar =
      T.MathUtils.smoothstep(p, 0.09, 0.134) *
      (1 - T.MathUtils.smoothstep(p, 0.204, 0.254));
    target.lerp(star, followStar * 0.93);
    camera.lookAt(target);
  };
}
