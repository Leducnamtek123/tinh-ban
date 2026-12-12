import {sealPoint} from "./seal-layout";
import * as T from "three";
import type { Chart } from "@/lib/types";
import { pageWidth as W, pageHeight as H, unit } from "./scroll-paper";

type Point = [number, number];
type Mark = {
  weight: number;
  tip: (u: number) => Point;
  draw: (a: number, b: number) => void;
  a: number;
  b: number;
};
const rows = [3, 3, 3, 2, 1, 0, 0, 0, 0, 1, 2, 3],
  cols = [2, 1, 0, 0, 0, 0, 1, 2, 3, 3, 3, 3];


export function inscribe(chart: Chart, edge: { value: number }, proof: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = W * 2;
  c.height = H * 2;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.scale(2, 2);
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 12, 12);
  const marks: Mark[] = [],
    position: number[] = [],
    uv: number[] = [],
    time: number[] = [],
    color: number[] = [],
    indices: number[] = [];
  const rgb = new T.Color();
  function vertex(x: number, y: number, u: number, v: number, t: number) {
    position.push((x - W / 2) * unit, (H / 2 - y) * unit, 0.003);
    uv.push(u, 1 - v);
    time.push(t);
    color.push(rgb.r, rgb.g, rgb.b);
  }
  function path(points: Point[], width: number, tone: string, taper = false) {
    const spline = new T.CatmullRomCurve3(
      points.map(([x, y]) => new T.Vector3(x, y, 0)),
    );
    const length = spline.getLength();
    const tip = (u: number): Point => {
      const p = spline.getPointAt(u);
      return [p.x, p.y];
    };
    marks.push({
      a: 0,
      b: 0,
      weight: Math.sqrt(length) * 1.6,
      tip,
      draw(a, b) {
        rgb.set(tone);
        const base = position.length / 3,
          n = Math.max(4, Math.ceil(length / 6));
        for (let i = 0; i <= n; i++) {
          const t = i / n,
            [x, y] = tip(t),
            dir = spline.getTangentAt(t);
          const r =
            (width *
              (taper
                ? (0.12 + 0.88 * Math.pow(Math.sin(Math.PI * t), 0.58)) *
                  (0.95 + 0.08 * Math.cos(15 * t))
                : 1)) /
            2;
          for (const k of [-1, 1])
            vertex(
              x + dir.y * r * k,
              y - dir.x * r * k,
              0.005,
              0.005,
              a + (b - a) * t,
            );
          if (i) {
            const j = base + 2 * i;
            indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
          }
        }
      },
    });
  }
  function label(
    text: string,
    x: number,
    y: number,
    font: string,
    tone: string,
    center = false,
    max = 215,
  ) {
    text = text.normalize("NFC");
    g.font = font;
    g.textAlign = "left";
    g.fillStyle = "#fff";
    const m = g.measureText(text),
      width = Math.min(max, m.width),
      start = center ? x - width / 2 : x;
    g.fillText(text, start, y, max);
    const stretch = Math.min(1, max / Math.max(1, m.width));
    const left = Math.floor(
        start - Math.max(0, m.actualBoundingBoxLeft) * stretch - 4,
      ),
      right = Math.ceil(
        start + Math.max(width, m.actualBoundingBoxRight * stretch) + 4,
      ),
      top = Math.floor(y - m.actualBoundingBoxAscent - 3),
      bottom = Math.ceil(y + m.actualBoundingBoxDescent + 3);
    const pixels = g.getImageData(
      2 * left,
      2 * top,
      2 * (right - left),
      2 * (bottom - top),
    );
    const heights: number[] = [];
    for (let i = 0; i < pixels.width; i += 4) {
      let sum = 0,
        mass = 0;
      for (let j = 0; j < pixels.height; j++) {
        const a = pixels.data[(i + j * pixels.width) * 4 + 3];
        sum += j * a;
        mass += a;
      }
      heights.push(mass ? top + sum / mass / 2 : (heights.at(-1) ?? y - 5));
    }
    marks.push({
      a: 0,
      b: 0,
      weight: 5 + width / 13,
      tip(t) {
        const k = t * (heights.length - 1),
          j = Math.floor(k);
        return [
          left + (right - left) * t,
          T.MathUtils.lerp(
            heights[j],
            heights[Math.min(j + 1, heights.length - 1)],
            k - j,
          ),
        ];
      },
      draw(a, b) {
        rgb.set(tone);
        const n = position.length / 3;
        for (const [px, py] of [
          [left, top],
          [left, bottom],
          [right, top],
          [right, bottom],
        ])
          vertex(px, py, px / W, py / H, px === left ? a : b);
        indices.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
      },
    });
  }
  let scheduled = 0;
  function schedule(start: number, end: number) {
    const group = marks.slice(scheduled);
    const total = group.reduce((s, m) => s + m.weight + 5, 0);
    let cursor = start;
    for (const m of group) {
      const scale = (end - start) / total;
      m.a = cursor;
      m.b = cursor + m.weight * scale;
      m.draw(m.a, m.b);
      cursor = m.b + 5 * scale;
    }
    scheduled = marks.length;
  }
  const grid = "#796644",
    dark = "#223d31",
    red = "#813e26";
  const windows = [0.125, 0.335, 0.485, 0.635, 0.826];
  for (let col = 0; col < 4; col++) {
    const x = 46 + col * 233,
      y = 108,
      h = 162;
    const rule = (x1: number, y1: number, x2: number, y2: number) =>
      path(
        [
          [x1, y1],
          [x2, y2],
        ],
        1.85,
        grid,
      );
    if (col === 2) {
      rule(x, y, x, y + h);
      rule(x, y + 3 * h, x, y + 4 * h);
    } else rule(x, y, x, y + 4 * h);
    for (let row = 0; row <= 4; row++)
      if (row !== 2 || col === 0 || col === 3)
        rule(x, y + h * row, x + 233, y + h * row);
    if (col === 3) rule(x + 233, y, x + 233, y + 4 * h);
    for (const [i, house] of chart.houses.entries()) {
      if (cols[i] !== col) continue;
      const yy = y + rows[i] * h;
      label(house.branch, x + 13, yy + 26, "19px Lora", grid);
      label(house.title, x + 13, yy + 62, "600 30px Lora", dark);
      (house.major.length ? house.major : ["Vô chính diệu"]).forEach((s, j) =>
        label(s, x + 13, yy + 98 + 31 * j, "26px Lora", red),
      );
    }
    schedule(windows[col], windows[col + 1]);
  }
  label("Lá số Tử Vi", 512, 89, "51px VietBrush, Lora", dark, true, 420);
  // The eight brush movements of 命 are separate pressure-tapered ribbons.
  const strokes: Point[][] = [
    [
      [510, 294],
      [494, 319],
      [461, 350],
      [437, 364],
    ],
    [
      [508, 302],
      [530, 320],
      [556, 342],
      [581, 349],
    ],
    [
      [476, 348],
      [503, 346],
      [540, 342],
    ],
    [
      [460, 371],
      [463, 387],
      [466, 410],
    ],
    [
      [461, 372],
      [479, 369],
      [493, 369],
      [491, 397],
    ],
    [
      [463, 402],
      [478, 401],
      [492, 398],
    ],
    [
      [507, 367],
      [526, 364],
      [551, 361],
      [552, 383],
      [548, 403],
      [538, 398],
    ],
    [
      [510, 368],
      [511, 400],
      [509, 435],
    ],
  ];
  for (const stroke of strokes) path(stroke, 11, dark, true);
  label(
    chart.yearName + " · " + chart.cuc,
    512,
    490,
    "28px Lora",
    dark,
    true,
    425,
  );
  label(
    "Mệnh tại " + chart.destinyBranch + " · Thân cư " + chart.bodyHouse,
    512,
    532,
    "21px Lora",
    grid,
    true,
    425,
  );
  label(
    "Giờ " + chart.hourBranch + " · " + chart.polarity,
    512,
    789,
    "21px Lora",
    grid,
    true,
    500,
  );
  schedule(0.826, 0.947);
  const [sx, sy] = sealPoint;
  const r = 44;
  g.drawImage(proof, sx - r, sy - r, 2 * r, 2 * r);
  rgb.set("#ffffff");
  const n = position.length / 3;
  for (const [dx, dy] of [
    [-r, -r],
    [-r, r],
    [r, -r],
    [r, r],
  ])
    vertex(sx + dx, sy + dy, (sx + dx) / W, (sy + dy) / H, 0.963);
  indices.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
  const atlas = new T.CanvasTexture(c),
    clock = { value: 0 };
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.anisotropy = 4;
  const mat = new T.MeshBasicMaterial({
    map: atlas,
    transparent: true,
    vertexColors: true,
    depthWrite: false,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = (s) => {
    s.uniforms.inkTime = clock;
    s.uniforms.flatEdge = edge;
    s.vertexShader =
      "attribute float written; varying float inkAt, paperX;\n" +
      s.vertexShader;
    s.vertexShader = s.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n inkAt=written;paperX=position.x;",
    );
    s.fragmentShader =
      "uniform float inkTime,flatEdge; varying float inkAt,paperX;\n" +
      s.fragmentShader;
    s.fragmentShader = s.fragmentShader.replace(
      "#include <alphamap_fragment>",
      "#include <alphamap_fragment>\n if(paperX>flatEdge||inkAt>inkTime||diffuseColor.a<0.01) discard;",
    );
  };
  const geom = new T.BufferGeometry();
  for (const [name, data, size] of [
    ["position", position, 3],
    ["uv", uv, 2],
    ["color", color, 3],
    ["written", time, 1],
  ] as const)
    geom.setAttribute(name, new T.Float32BufferAttribute(data, size));
  geom.setIndex(indices);
  const mesh = new T.Mesh(geom, mat);
  function pose(t: number) {
    clock.value = t;
    let i = marks.findIndex((m) => t < m.b);
    if (i < 0) i = marks.length - 1;
    const m = marks[i];
    if (t < m.a && i > 0) {
      const prev = marks[i - 1],
        u = T.MathUtils.smoothstep(t, prev.b, m.a),
        from = prev.tip(1),
        to = m.tip(0);
      return {
        x: T.MathUtils.lerp(from[0], to[0], u),
        y: T.MathUtils.lerp(from[1], to[1], u),
        lift: Math.sin(u * Math.PI) * 0.11,
      };
    }
    const [x, y] = m.tip(T.MathUtils.clamp((t - m.a) / (m.b - m.a), 0, 1));
    return { x, y, lift: 0 };
  }
  return { mesh, pose };
}
