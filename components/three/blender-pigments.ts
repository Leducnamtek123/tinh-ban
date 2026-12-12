import type { Material, MeshStandardMaterial } from "three";

// Base colours of the Blender procedural ramps that have no glTF equivalent.
const pigments: Record<string, number> = {
  Lacquer: 0x402a21,
  "Brushed brass": 0xad7c3b,
  Celadon: 0x47755d,
  "Do paper": 0xe7d3a5,
};
export function restorePigments(material: Material | Material[]) {
  for (const m of Array.isArray(material) ? material : [material]) {
    const color = (m as MeshStandardMaterial).color;
    if (color && m.name in pigments) color.setHex(pigments[m.name]);
  }
}

