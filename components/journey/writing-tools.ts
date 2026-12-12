import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { sheetHeight } from "./scroll-paper";

type Section = [height: number, radius: number, pigment: number];
const surface = (metalness: number, roughness: number) =>
  new T.MeshStandardMaterial({ vertexColors: true, metalness, roughness });

function turned(profile: Section[], sides: number, fluting = 0, bent = false) {
  const geo = new T.LatheGeometry(
    profile.map(([y, r]) => new T.Vector2(r, y)),
    sides,
  );
  const pos = geo.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const color = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const [y, r, pigment] = profile[i % profile.length];
    const a = (Math.floor(i / profile.length) / sides) * Math.PI * 2;
    const flute = 1 + fluting * Math.cos(12 * a);
    pos.setX(
      i,
      pos.getX(i) * flute + (bent ? Math.sin((y / 0.24) * Math.PI) * 0.012 : 0),
    );
    pos.setZ(i, pos.getZ(i) * flute);
    color
      .setHex(pigment)
      .multiplyScalar(
        0.96 + 0.09 * Math.cos(a * 9 + r * 12) + 0.035 * Math.sin(15 * a + y),
      );
    color.toArray(colors, 3 * i);
  }
  geo.setAttribute("color", new T.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function batch(parts: T.BufferGeometry[], mat: T.Material) {
  const geometry = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return new T.Mesh(geometry, mat);
}

export function makeRollers() {
  const h = sheetHeight / 2,
    sides = 40;
  const shaft = turned(
    [
      [-h - 0.195, 0.001, 0x402515],
      [-h - 0.18, 0.052, 0x613321],
      [-h - 0.14, 0.066, 0x8f522e],
      [-h - 0.1, 0.048, 0x482920],
      [-h - 0.04, 0.077, 0x8a5536],
      [-h, 0.054, 0x4c2d23],
      [h, 0.054, 0x71422a],
      [h + 0.04, 0.077, 0x945c38],
      [h + 0.1, 0.048, 0x482920],
      [h + 0.14, 0.066, 0x8f522e],
      [h + 0.18, 0.052, 0x613321],
      [h + 0.195, 0.001, 0x402515],
    ],
    sides,
  );
  const hardware: T.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    const profile: Section[] = [
      [0.001, 0.057, 0x88714c],
      [0.009, 0.091, 0xac8246],
      [0.016, 0.094, 0xf1d48e],
      [0.025, 0.087, 0xc9a465],
      [0.032, 0.079, 0x785631],
      [0.042, 0.078, 0xe2c488],
      [0.047, 0.073, 0x886e4b],
      [0.049, 0.07, 0xa07c4f],
    ];
    hardware.push(
      turned(profile, sides, 0.026)
        .scale(1, side, 1)
        .translate(0, h * side, 0),
    );
    for (const offset of [0.117, 0.158]) {
      const y = (h + offset) * side;
      hardware.push(
        turned(
          [
            [y - 0.005, 0.064, 0x89683e],
            [y, 0.069, 0xeacc85],
            [y + 0.005, 0.064, 0xad864e],
          ],
          sides,
        ),
      );
    }
  }
  const left = new T.Group();
  left.add(
    new T.Mesh(shaft, surface(0.12, 0.32)),
    batch(hardware, surface(0.42, 0.31)),
  );
  return [left, left.clone()];
}

export function makeBrush() {
  // The pointed end is the origin, so tilt and lift cannot displace a contact.
  const brush = new T.Group(),
    sides = 40;
  const hair = turned(
    [
      [0, 0.0009, 0x13140f],
      [0.028, 0.006, 0x191b16],
      [0.071, 0.018, 0x26302a],
      [0.116, 0.032, 0x50483d],
      [0.157, 0.044, 0xae946e],
      [0.204, 0.048, 0xddcaa5],
      [0.235, 0.044, 0xb8a383],
    ],
    sides,
    0.075,
    true,
  );
  const handle = turned(
    [
      [0.227, 0.043, 0x33231d],
      [0.24, 0.053, 0x311e17],
      [0.263, 0.053, 0x39251c],
      [0.294, 0.049, 0x182a23],
      [0.315, 0.047, 0x223a31],
      [0.329, 0.045, 0x402e1a],
      [0.342, 0.041, 0xc68c44],
      [0.55, 0.037, 0xd8aa67],
      [0.564, 0.043, 0x845b30],
      [0.578, 0.039, 0xbb874b],
      [0.705, 0.034, 0xddb170],
      [0.86, 0.03, 0xc59253],
      [0.875, 0.034, 0x684123],
      [0.886, 0.033, 0xa67742],
      [0.98, 0.031, 0xb17c46],
      [0.986, 0.034, 0x232f24],
      [1.019, 0.03, 0x354638],
      [1.03, 0.008, 0x30251b],
    ],
    sides,
  );
  const bands = [0.243, 0.267, 0.31, 0.324, 0.993].map((y, i) => {
    const r = [0.054, 0.053, 0.048, 0.047, 0.035][i];
    return turned(
      [
        [y - 0.004, r, 0x916839],
        [y, r + 0.001, 0xf3d497],
        [y + 0.004, r, 0xc8a463],
      ],
      sides,
    );
  });
  const loop = new T.CatmullRomCurve3(
    [
      [0, 1.024, 0],
      [-0.018, 1.056, 0],
      [-0.008, 1.088, 0],
      [0.017, 1.076, 0],
      [0.008, 1.024, 0],
    ].map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  const cord = new T.Mesh(
    new T.TubeGeometry(loop, 18, 0.0045, 5, false),
    new T.MeshStandardMaterial({ color: 0x843b2c }),
  );
  brush.add(
    batch([hair, handle], surface(0.08, 0.48)),
    batch(bands, surface(0.38, 0.32)),
    cord,
  );
  return brush;
}
