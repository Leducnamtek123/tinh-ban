import * as T from "three";

// Y is up throughout the flight. The sampan's pointed bow is local -X,
// with the canopy towards +X. Both the camera and the wake use this course.
export const waterline = -1.65;
export const mooring = new T.Vector3(1.28, waterline, -24.5);
export const riverCourse = new T.CatmullRomCurve3(
  [
    [-1.65, -14.8],
    [-1.05, -15.8],
    [-0.26, -17.45],
    [0.38, -19.1],
    [0.86, -21.0],
    [mooring.x, -23.1],
    [mooring.x, mooring.z],
  ].map(([x, z]) => new T.Vector3(x, waterline, z)),
  false,
  "centripetal",
);
export function riverDistance(p: number) {
  return T.MathUtils.smootherstep(p, 0.235, 0.455);
}
const direction = new T.Vector3();
export function placeSampan(hull: T.Object3D, distance: number) {
  riverCourse.getPointAt(distance, hull.position);
  riverCourse.getTangentAt(distance, direction);
  hull.rotation.set(0, Math.atan2(direction.z, -direction.x), 0);
}

export function riverWake() {
  const count = 32,
    positions = new Float32Array(count * 2 * 2 * 3);
  const geom = new T.BufferGeometry(),
    attr = new T.BufferAttribute(positions, 3);
  attr.setUsage(T.DynamicDrawUsage);
  geom.setAttribute("position", attr);
  const wake = new T.LineSegments(
    geom,
    new T.LineBasicMaterial({
      color: 0xe0d1a2,
      transparent: true,
      opacity: 0.53,
      depthWrite: false,
    }),
  );
  wake.frustumCulled = false;
  const tangent = new T.Vector3(),
    sample = new T.Vector3(),
    length = riverCourse.getLength();
  let prev = -1;
  return {
    wake,
    pose(d: number) {
      if (prev === d) return;
      prev = d;
      wake.material.opacity =
        0.5 *
        T.MathUtils.smoothstep(d, 0, 0.08) *
        (1 - T.MathUtils.smoothstep(d, 0.87, 1));
      // Adjacent line segments share an endpoint, as do the port and
      // starboard offsets. Sample the course once per cross-section.
      for (let j = 0; j <= count; j++) {
        const t = j / count;
        const along = Math.max(0, d - (0.64 + t * 1.85) / length);
        riverCourse.getPointAt(along, sample);
        riverCourse.getTangentAt(along, tangent);
        const width = 0.19 + 0.52 * t + 0.018 * Math.sin(17 * t);
        for (const side of [-1, 1]) {
          const x = sample.x - tangent.z * width * side;
          const z = sample.z + tangent.x * width * side;
          const i = (side === 1 ? count * 2 : 0) + j * 2;
          if (j > 0) attr.setXYZ(i - 1, x, waterline + 0.014, z);
          if (j < count) attr.setXYZ(i, x, waterline + 0.014, z);
        }
      }
      attr.needsUpdate = true;
    },
  };
}
