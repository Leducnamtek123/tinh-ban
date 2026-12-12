import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export function makeSampan() {
  const group = new T.Group();
  const wood = new T.MeshStandardMaterial({ color: 0x795238, roughness: 0.67 }),
    edge = new T.LineBasicMaterial({ color: 0xc49960 });
  const rail = (u: number, side: number) =>
    new T.Vector3(
      u * 1.05,
      0.12 + 0.24 * Math.pow(Math.abs(u), 2.5),
      side * 0.34 * (1 - u * u),
    );
  const verts: number[] = [],
    idx: number[] = [],
    rims: number[] = [];
  for (let i = 0; i <= 28; i++) {
    const u = i / 14 - 1,
      left = rail(u, -1),
      right = rail(u, 1);
    verts.push(
      ...left.toArray(),
      u * 0.97,
      -0.12 + 0.25 * u * u,
      0,
      ...right.toArray(),
    );
    if (i) {
      const j = i * 3;
      idx.push(
        j - 3,
        j,
        j - 2,
        j,
        j + 1,
        j - 2,
        j - 2,
        j + 1,
        j - 1,
        j + 1,
        j + 2,
        j - 1,
      );
      for (const side of [-1, 1])
        rims.push(
          ...rail((i - 1) / 14 - 1, side).toArray(),
          ...rail(u, side).toArray(),
        );
    }
  }
  const hull = new T.BufferGeometry().setAttribute(
    "position",
    new T.Float32BufferAttribute(verts, 3),
  );
  hull.setIndex(idx);
  hull.computeVertexNormals();
  wood.side = T.DoubleSide;
  group.add(
    new T.Mesh(hull, wood),
    new T.LineSegments(
      new T.BufferGeometry().setAttribute(
        "position",
        new T.Float32BufferAttribute(rims, 3),
      ),
      edge,
    ),
  );
  const planks: T.BufferGeometry[] = [],
    cane: T.BufferGeometry[] = [];
  const beam = (points: T.Vector3[], radius: number) =>
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points),
      Math.max(8, points.length * 3),
      radius,
      6,
      false,
    );
  for (const side of [-1, 1]) {
    for (const height of [0.28, 0.6, 1]) {
      const seam = Array.from({ length: 19 }, (_, i) => {
        const u = i / 9 - 1,
          rim = rail(u, side),
          keel = new T.Vector3(u * 0.97, -0.12 + 0.25 * u * u, 0);
        return keel.lerp(rim, height);
      });
      cane.push(beam(seam, height === 1 ? 0.013 : 0.006));
    }
  }
  for (let j = -9; j <= 9; j++) {
    const u = j / 10,
      width = (1 - u * u) * 0.59;
    planks.push(
      new T.BoxGeometry(0.089, 0.024, width).translate(
        u,
        0.083 + 0.12 * u * u,
        0,
      ),
    );
  }
  // Woven hood over the passenger end, curved cane hoops and crossing lashings.
  const roof = new T.PlaneGeometry(1, 1, 12, 20);
  const rp = roof.getAttribute("position");
  for (let i = 0; i < rp.count; i++) {
    const u = rp.getX(i) + 0.5,
      a = (rp.getY(i) + 0.5) * Math.PI;
    rp.setXYZ(
      i,
      0.18 + 0.51 * u,
      0.14 + 0.32 * Math.sin(a),
      0.225 * Math.cos(a),
    );
  }
  roof.computeVertexNormals();
  const weave = document.createElement("canvas");
  weave.width = weave.height = 128;
  const wg = weave.getContext("2d")!;
  wg.fillStyle = "#ae884d";
  wg.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4)
    for (let x = 0; x < 128; x += 4) {
      wg.fillStyle = (x + y) % 8 ? "#8d6b3e" : "#cdab6c";
      wg.fillRect(x, y, 3, 2);
    }
  const woven = new T.CanvasTexture(weave);
  woven.colorSpace = T.SRGBColorSpace;
  group.add(
    new T.Mesh(
      roof,
      new T.MeshStandardMaterial({
        map: woven,
        side: T.DoubleSide,
        roughness: 0.88,
      }),
    ),
  );
  for (const x of [0.18, 0.31, 0.52, 0.69]) {
    cane.push(
      beam(
        Array.from(
          { length: 15 },
          (_, i) =>
            new T.Vector3(
              x,
              0.14 + 0.325 * Math.sin((Math.PI * i) / 14),
              0.23 * Math.cos((Math.PI * i) / 14),
            ),
        ),
        0.009,
      ),
    );
  }
  const mast = new T.Mesh(new T.CylinderGeometry(0.018, 0.032, 1.63, 9), wood);
  mast.position.set(-0.28, 0.79, 0);
  group.add(mast);
  const sail = new T.PlaneGeometry(1, 1, 12, 10);
  const pos = sail.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5,
      v = pos.getY(i) + 0.5;
    pos.setXYZ(
      i,
      -0.26 + u * (1.05 - 0.48 * v),
      0.31 + v * 1.24 + 0.09 * u,
      0.21 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI),
    );
  }
  sail.computeVertexNormals();
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  const wash = ctx.createLinearGradient(0, 0, 128, 160);
  wash.addColorStop(0, "#f9e0aa");
  wash.addColorStop(1, "#aa7444");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 128, 160);
  for (let y = 0; y < 160; y += 2) {
    ctx.fillStyle = y % 4 ? "#93623735" : "#fff3c567";
    ctx.fillRect(0, y, 128, 1);
  }
  for (let x = 0; x < 128; x += 9) {
    ctx.fillStyle = "#9b6f4b45";
    ctx.fillRect(x, 0, 1, 160);
  }
  for (let y = 15; y < 160; y += 29) {
    ctx.fillStyle = "#90704e";
    ctx.fillRect(0, y, 128, 2);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const swing = (g: T.BufferGeometry) =>
    g.translate(0.26, 0, 0).rotateY(0.43).translate(-0.26, 0, 0);
  swing(sail);
  group.add(
    new T.Mesh(sail, new T.MeshBasicMaterial({ map, side: T.DoubleSide })),
  );
  for (let j = 0; j <= 5; j++) {
    const v = j / 5;
    cane.push(
      swing(
        beam(
          Array.from({ length: 8 }, (_, i) => {
            const u = i / 7;
            return new T.Vector3(
              -0.26 + u * (1.05 - 0.48 * v),
              0.31 + v * 1.24 + 0.09 * u,
              0.009 + 0.21 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI),
            );
          }),
          0.009,
        ),
      ),
    );
  }
  for (const [pieces, tint] of [
    [planks, 0x79543a],
    [cane, 0xc59962],
  ] as const) {
    group.add(
      new T.Mesh(
        mergeGeometries(pieces),
        new T.MeshStandardMaterial({ color: tint, roughness: 0.68 }),
      ),
    );
    pieces.forEach((g) => g.dispose());
  }
  const rigging = [
    new T.Vector3(-0.98, 0.32, 0),
    new T.Vector3(-0.28, 1.6, 0),
    new T.Vector3(1.0, 0.35, 0),
  ];
  group.add(
    new T.Line(
      new T.BufferGeometry().setFromPoints(rigging),
      new T.LineBasicMaterial({ color: 0x66523d }),
    ),
  );
  // A lashing and steering sweep at the aft rail make the two ends distinct.
  const sweep = beam(
    [
      new T.Vector3(0.52, 0.39, 0.19),
      new T.Vector3(0.79, 0.23, 0.32),
      new T.Vector3(1.16, 0.025, 0.49),
    ],
    0.017,
  );
  const blade = new T.SphereGeometry(1, 16, 8)
    .scale(0.19, 0.022, 0.053)
    .rotateY(-0.41)
    .rotateZ(-0.4)
    .translate(1.19, 0.009, 0.51);
  group.add(new T.Mesh(mergeGeometries([sweep, blade]), wood));
  sweep.dispose();
  blade.dispose();
  const pennant = new T.BufferGeometry().setFromPoints([
    new T.Vector3(-0.28, 1.58, 0),
    new T.Vector3(0.095, 1.53, 0.02),
    new T.Vector3(-0.28, 1.46, 0),
  ]);
  group.add(
    new T.Mesh(
      pennant,
      new T.MeshBasicMaterial({ color: 0x994938, side: T.DoubleSide }),
    ),
  );
  const reflection = group.clone(true);
  reflection.traverse((node) => {
    if (node instanceof T.Mesh || node instanceof T.Line) {
      node.material = node.material.clone();
      node.material.transparent = true;
      node.material.opacity = 0.2;
      node.material.depthWrite = false;
    }
  });
  reflection.scale.y = -0.4;
  reflection.position.y = 0.04;
  group.add(reflection);
  return group;
}
