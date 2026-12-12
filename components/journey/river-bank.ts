import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { waterline } from "./river-course";

// Two rocky points frame the bend. The nearer pine passes to port while
// the writing pavilion stays to starboard, keeping the channel legible.
export function riverBank() {
  const group = new T.Group(),
    batches = new Map<number, T.BufferGeometry[]>();
  const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  function part(c: number, g: T.BufferGeometry) {
    const a = batches.get(c) ?? [];
    a.push(g);
    batches.set(c, a);
  }
  function branch(a: T.Vector3, b: T.Vector3, r: number) {
    const d = b.clone().sub(a),
      g = new T.CylinderGeometry(r * 0.64, r, d.length(), 9);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        T.Object3D.DEFAULT_UP,
        d.normalize(),
      ),
    );
    part(
      0x514839,
      g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2),
    );
  }
  for (const [x, z, h] of [
    // Leave room west of the bend for the portrait tracking shot and its near plane.
    [-7.8, -15.7, 1.13],
    [5.84, -19.9, 0.87],
    [-6.7, -23.1, 1.12],
  ]) {
    for (let i = 0; i < 13; i++) {
      const a = i * 2.3999,
        r = 0.41 * Math.sqrt(i);
      const g = new T.IcosahedronGeometry(1, 1)
        .scale(0.86 + 0.2 * Math.sin(i), h * (0.57 + 0.28 * Math.cos(i)), 0.99)
        .rotateY(a)
        .translate(x + Math.cos(a) * r, 0.02, z + Math.sin(a) * r);
      part([0x616957, 0x737965, 0x898772][i % 3], g);
    }
    const base = v(x, 0.53, z),
      bend = v(x - 0.24, 1.1, z + 0.06),
      fork = v(x + 0.06, 1.75, z + 0.02);
    branch(base, bend, 0.13);
    branch(bend, fork, 0.096);
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4,
        reach = 0.48 + 0.22 * Math.sin(k * 2),
        from = k < 4 ? bend : fork;
      const tip = v(
        from.x + reach * Math.cos(a),
        from.y + 0.27 + (k % 3) * 0.16,
        from.z + reach * Math.sin(a),
      );
      branch(from, tip, 0.047);
      for (let i = 0; i < 5; i++) {
        const phi = i * 2.4 + a;
        part(
          [0x384c3c, 0x53634b, 0x647354][(k + i) % 3],
          new T.IcosahedronGeometry(1, 1)
            .scale(0.28, 0.11, 0.22)
            .rotateY(phi)
            .translate(
              tip.x + 0.2 * Math.cos(phi),
              tip.y + 0.07 * Math.sin(i),
              tip.z + 0.19 * Math.sin(phi),
            ),
        );
      }
    }
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        px = x + Math.cos(a) * 1.5,
        pz = z + Math.sin(a) * 1.25;
      part(
        0x7a8051,
        new T.ConeGeometry(0.018, 0.45 + 0.3 * Math.cos(i * 7), 4)
          .rotateZ(0.22 * Math.sin(i))
          .translate(px, 0.28, pz),
      );
    }
  }
  for (const [color, pieces] of batches) {
    // Non-indexed rocks and indexed branches are batched by material family.
    const uniform = pieces.map((g) => (g.index ? g.toNonIndexed() : g));
    group.add(
      new T.Mesh(
        mergeGeometries(uniform),
        new T.MeshStandardMaterial({ color, roughness: 0.95 }),
      ),
    );
    new Set([...pieces, ...uniform]).forEach((g) => g.dispose());
  }
  group.position.y = waterline;
  return group;
}
