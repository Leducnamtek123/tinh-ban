import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
export async function loadDragon() {
  const { scene: figure } = await new GLTFLoader().loadAsync(
    "/models/rong.glb",
  );
  const bounds = new THREE.Box3().setFromObject(figure);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = 2.55 / size.y;
  figure.scale.multiplyScalar(scale);
  figure.position.set(
    -center.x * scale,
    -bounds.min.y * scale,
    -center.z * scale,
  );
  figure.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  const pivot = new THREE.Group();
  pivot.add(figure);
  return pivot;
}
export { disposeModel as releaseDragon } from "../three/dispose-model";