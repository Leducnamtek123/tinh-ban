import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { waterline, mooring } from "./river-course";

export const sealDesk = new T.Vector3(
  mooring.x + 1.56,
  -0.68,
  mooring.z - 1.05,
);
export const chartDesk = sealDesk.clone().add(new T.Vector3(2.78, 0, -0.12));
export const paperScale = 0.79;

function woodGrain() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ab8665";
  ctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 200; i++) {
    const y = ((i * 0.61803399) % 1) * 128;
    ctx.strokeStyle = i % 4 ? "#49301c29" : "#ebbf882e";
    ctx.lineWidth = 0.4 + (i % 3) * 0.35;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      72,
      y + 3 * Math.sin(i),
      155,
      y - 4 * Math.cos(i * 1.2),
      256,
      y,
    );
    ctx.stroke();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

// The last length of planking runs parallel to the boat. Both writing
// surfaces sit on one lacquer desk, with their long edges along the quay.
export function landing() {
  const group = new T.Group(),
    grain = woodGrain();
  const oak = new T.MeshStandardMaterial({
    map: grain,
    color: 0x997751,
    roughness: 0.86,
  });
  const worn = oak.clone();
  worn.color.setHex(0xb29876);
  const lacquer = new T.MeshStandardMaterial({
    map: grain,
    color: 0x70422d,
    roughness: 0.48,
  });
  const brass = new T.MeshStandardMaterial({
    color: 0xb89754,
    metalness: 0.4,
    roughness: 0.41,
  });
  const silk = new T.MeshStandardMaterial({ color: 0x294d46, roughness: 0.87 });
  const rope = new T.MeshStandardMaterial({ color: 0xbbaa7c, roughness: 1 });
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  function part(m: T.Material, g: T.BufferGeometry) {
    const pieces = batches.get(m) ?? [];
    pieces.push(g);
    batches.set(m, pieces);
  }
  function box(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    part(m, new T.BoxGeometry(w, h, d).translate(x, y, z));
  }
  const edge = mooring.x + 0.49,
    floor = waterline + 0.29,
    mid = edge + 3.1,
    z = sealDesk.z;
  for (let i = 0; i < 31; i++)
    box(
      i % 5 === 0 ? worn : oak,
      mid,
      floor - 0.045,
      z - 3.1 + i * 0.21,
      6.2,
      0.09,
      0.205,
    );
  for (const x of [edge + 0.12, mid, mid + 2.92]) {
    box(lacquer, x, floor - 0.19, z, 0.16, 0.23, 6.64);
    for (const dz of [-2.78, -0.65, 1.52, 3.05]) {
      const h = x < mid ? 0.97 : 0.56,
        y = waterline - 0.27;
      part(
        oak,
        new T.CylinderGeometry(0.078, 0.11, h, 12).translate(
          x,
          y + h / 2,
          z + dz,
        ),
      );
      if (x < mid)
        for (let j = 0; j < 3; j++)
          part(
            rope,
            new T.TorusGeometry(0.082, 0.013, 5, 16)
              .rotateX(Math.PI / 2)
              .translate(x, y + h - 0.13 + j * 0.029, z + dz),
          );
    }
  }
  const cx = (sealDesk.x + chartDesk.x) / 2,
    top = sealDesk.y;
  box(lacquer, cx, top - 0.088, z, 5.75, 0.165, 2.96);
  box(brass, cx, top - 0.12, z, 5.76, 0.018, 2.97);
  box(silk, cx, top - 0.009, z, 5.51, 0.018, 2.74);
  for (const side of [-1, 1]) {
    box(brass, cx, top + 0.002, z + side * 1.32, 5.46, 0.004, 0.012);
    box(lacquer, cx, top - 0.245, z + side * 1.29, 5.49, 0.15, 0.085);
    for (const dx of [-2.58, 2.58]) {
      const h = top - floor - 0.13;
      box(lacquer, cx + dx, floor + h / 2, z + side * 1.24, 0.15, h, 0.15);
    }
  }
  for (const [material, pieces] of batches) {
    group.add(new T.Mesh(mergeGeometries(pieces), material));
    pieces.forEach((g) => g.dispose());
  }
  return group;
}
