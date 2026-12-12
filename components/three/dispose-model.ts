import { Mesh, Texture, type Object3D } from "three";
export function disposeModel(group: Object3D) {
  const textures = new Set<Texture>();
  group.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        for (const v of Object.values(m))
          if (v instanceof Texture) textures.add(v);
        m.dispose();
      }
    }
  });
  textures.forEach((t) => t.dispose());
}
