import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { sealDesk, chartDesk } from "./landing";
import { waterline } from "./river-course";

export function pavilion() {
  const group = new T.Group(),
    batches = new Map<number, T.BufferGeometry[]>();
  const mid = (sealDesk.x + chartDesk.x) / 2,
    back = sealDesk.z - 2.0,
    floor = waterline + 0.27,
    eave = floor + 2.79;
  const wood = 0x583326,
    bronze = 0xb09660,
    tile = 0x405954;
  const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  function part(color: number, g: T.BufferGeometry) {
    const a = batches.get(color) ?? [];
    a.push(g);
    batches.set(color, a);
  }
  function box(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    part(c, new T.BoxGeometry(w, h, d).translate(x, y, z));
  }
  function beam(c: number, a: T.Vector3, b: T.Vector3, r: number) {
    const delta = b.clone().sub(a),
      g = new T.CylinderGeometry(r, r, delta.length(), 8);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        T.Object3D.DEFAULT_UP,
        delta.normalize(),
      ),
    );
    part(c, g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2));
  }
  for (const dx of [-2.72, 0, 2.72]) {
    const x = mid + dx;
    part(
      wood,
      new T.CylinderGeometry(0.092, 0.12, eave - floor, 16).translate(
        x,
        (floor + eave) / 2,
        back,
      ),
    );
    part(
      0x727263,
      new T.CylinderGeometry(0.15, 0.18, 0.18, 16).translate(
        x,
        floor + 0.09,
        back,
      ),
    );
    for (const sign of [-1, 1])
      beam(
        wood,
        v(x, eave - 0.55, back),
        v(x + sign * 0.43, eave - 0.12, back),
        0.065,
      );
  }
  box(wood, mid, eave - 0.09, back, 6.15, 0.2, 0.22);
  box(bronze, mid, eave - 0.16, back + 0.12, 6.1, 0.018, 0.016);
  // Tile rows and ridges follow one curved roof surface. The gallery is open
  // on the water side so the moving lens can pass above the writing desk.
  const roof = (x: number, z: number) =>
    v(
      mid + x,
      eave +
        0.12 +
        0.59 * (1 - Math.pow(Math.abs(z), 0.7)) +
        0.37 * Math.pow(Math.abs(x) / 3.32, 6) * Math.abs(z),
      back + z * 0.82,
    );
  const verts: number[] = [],
    idx: number[] = [];
  for (let j = 0; j <= 20; j++)
    for (let i = 0; i <= 44; i++) {
      verts.push(...roof((i / 44 - 0.5) * 6.64, j / 10 - 1).toArray());
      if (i && j) {
        const n = j * 45 + i;
        idx.push(n - 46, n - 1, n, n - 46, n, n - 45);
      }
    }
  const skin = new T.BufferGeometry().setAttribute(
    "position",
    new T.Float32BufferAttribute(verts, 3),
  );
  skin.setIndex(idx);
  skin.computeVertexNormals();
  group.add(
    new T.Mesh(
      skin,
      new T.MeshStandardMaterial({ color: tile, side: T.DoubleSide }),
    ),
  );
  for (let i = 0; i <= 54; i++)
    for (const sign of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const x = (i / 54 - 0.5) * 6.64;
        beam(
          0x758077,
          roof(x, (sign * k) / 3),
          roof(x, (sign * (k + 1)) / 3),
          0.021,
        );
      }
  for (let i = 0; i < 40; i++)
    for (const z of [-1, 0, 1])
      beam(
        z ? tile : bronze,
        roof((i / 40 - 0.5) * 6.64, z),
        roof(((i + 1) / 40 - 0.5) * 6.64, z),
        0.046,
      );
  for (const dx of [-2.15, -1.42, 1.42, 2.15]) {
    const x = mid + dx,
      y = floor + 1.25;
    for (const side of [-1, 1]) {
      box(wood, x + side * 0.32, y, back, 0.045, 1.63, 0.062);
      box(wood, x + side * 0.15, y, back, 0.021, 1.63, 0.039);
      beam(
        bronze,
        v(x - 0.28, y, back + 0.03),
        v(x, y + side * 0.31, back + 0.03),
        0.014,
      );
      beam(
        bronze,
        v(x, y + side * 0.31, back + 0.03),
        v(x + 0.28, y, back + 0.03),
        0.014,
      );
    }
    for (const h of [-0.8, -0.47, 0.47, 0.8])
      box(wood, x, y + h, back, 0.66, 0.043, 0.06);
  }
  for (const dx of [-2.04, 2.04]) {
    const x = mid + dx,
      z = back + 0.39,
      y = eave - 0.58;
    beam(bronze, v(x, eave + 0.04, z), v(x, y + 0.21, z), 0.009);
    part(
      0xf2af57,
      new T.SphereGeometry(1, 24, 16)
        .scale(0.16, 0.23, 0.16)
        .translate(x, y, z),
    );
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5;
      const rib = new T.CatmullRomCurve3(
        Array.from({ length: 9 }, (_, i) => {
          const t = 0.36 + ((Math.PI - 0.72) * i) / 8;
          return v(
            x + 0.161 * Math.sin(t) * Math.cos(a),
            y + 0.232 * Math.cos(t),
            z + 0.161 * Math.sin(t) * Math.sin(a),
          );
        }),
      );
      part(bronze, new T.TubeGeometry(rib, 8, 0.004, 4, false));
    }
    for (const sign of [-1, 1])
      part(
        wood,
        new T.CylinderGeometry(0.087, 0.087, 0.03, 12).translate(
          x,
          y + sign * 0.206,
          z,
        ),
      );
    part(0xa74a33, new T.ConeGeometry(0.025, 0.13, 8).translate(x, y - 0.3, z));
  }
  for (let i = 0; i < 48; i++) {
    const t = i / 47,
      x = mid - 4 + 14 * t,
      z = back - 2.14 + 0.6 * Math.sin(t * 12) - Math.max(0, 2 - x) * 2.2;
    part(
      i % 3 ? 0x717665 : 0x8c8976,
      new T.SphereGeometry(1, 10, 7)
        .scale(
          0.68 + Math.abs(Math.sin(i)),
          0.38 + 0.27 * (1 + Math.sin(i * 8.21)),
          1.46,
        )
        .rotateY(Math.sin(i))
        .translate(x, waterline + 0.04, z),
    );
  }
  for (const [color, parts] of batches) {
    group.add(
      new T.Mesh(
        mergeGeometries(parts),
        new T.MeshStandardMaterial({ color, roughness: 0.78 }),
      ),
    );
    parts.forEach((p) => p.dispose());
  }
  return group;
}
