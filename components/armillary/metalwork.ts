import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshMatcapMaterial,
  Quaternion,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export interface Brass {
  plain: MeshMatcapMaterial;
  engraved: MeshMatcapMaterial;
}
export const brassTone = {
  edge: 0xfff4df,
  body: 0xe8d8b8,
  shadow: 0xa89471,
  inlay: 0x736757,
};
const up = new Vector3(0, 1, 0);

// Consolidate pieces which move together. A thousand individual graduation
// marks are unnecessary: the incisions travel with the cylindrical band's UVs.
export class Metalwork {
  private sections = new Map<MeshMatcapMaterial, BufferGeometry[]>();
  constructor(
    readonly brass: Brass,
    readonly segments: number,
  ) {}
  piece(
    geometry: BufferGeometry,
    tone: number = brassTone.body,
    material = this.brass.plain,
    transform?: Matrix4,
  ) {
    if (transform) geometry.applyMatrix4(transform);
    const c = new Color(tone),
      count = geometry.getAttribute("position").count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) c.toArray(colors, i * 3);
    geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
    const parts = this.sections.get(material) ?? [];
    parts.push(geometry);
    this.sections.set(material, parts);
  }
  lathe(profile: [number, number][], tone: number = brassTone.body) {
    this.piece(
      new LatheGeometry(
        profile.map(([r, y]) => new Vector2(r, y)),
        this.segments,
      ),
      tone,
    );
  }
  bead(at: Vector3, radius: number, tone: number = brassTone.edge) {
    this.piece(
      new SphereGeometry(radius, 12, 8).translate(at.x, at.y, at.z),
      tone,
    );
  }
  axle(
    from: Vector3,
    to: Vector3,
    radius: number,
    tone: number = brassTone.shadow,
  ) {
    const dir = to.clone().sub(from);
    const frame = new Matrix4().compose(
      from.clone().lerp(to, 0.5),
      new Quaternion().setFromUnitVectors(up, dir.clone().normalize()),
      new Vector3(1, 1, 1),
    );
    this.piece(
      new CylinderGeometry(radius, radius, dir.length(), 12),
      tone,
      this.brass.plain,
      frame,
    );
  }
  band(radius: number, height: number, engraved: boolean) {
    const y = height / 2,
      r = radius,
      depth = 0.031,
      lip = 0.009;
    this.lathe(
      [
        [r, -y],
        [r - depth, -y],
        [r - depth, y],
        [r, y],
      ],
      brassTone.shadow,
    );
    this.piece(
      new CylinderGeometry(r, r, height, this.segments, 1, true),
      brassTone.body,
      engraved ? this.brass.engraved : this.brass.plain,
    );
    for (const sign of [-1, 1]) {
      const rimY = y * sign;
      this.lathe(
        [
          [r - depth, rimY - lip],
          [r, rimY - lip],
          [r + lip, rimY],
          [r, rimY + lip],
          [r - depth, rimY + lip],
        ],
        brassTone.edge,
      );
    }
  }
  finish(): Group {
    const group = new Group();
    for (const [material, parts] of this.sections) {
      const merged = mergeGeometries(parts);
      parts.forEach((part) => part.dispose());
      if (!merged) throw new Error("Incompatible armillary geometry");
      merged.computeBoundingSphere();
      group.add(new Mesh(merged, material));
    }
    this.sections.clear();
    return group;
  }
}
