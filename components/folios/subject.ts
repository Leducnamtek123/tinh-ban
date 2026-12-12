import { Mesh } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { artPath, type Folio } from "./catalog";
export async function loadFolio(folio: Folio, signal: AbortSignal) {
  const res = await fetch(artPath(folio.id, "glb"), { signal });
  if (!res.ok) throw new Error("Không tải được vật phẩm");
  const data = await res.arrayBuffer();
  signal.throwIfAborted();
  const { scene } = await new GLTFLoader().parseAsync(data, "");
  scene.traverse((o) => {
    if (o instanceof Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return scene;
}
