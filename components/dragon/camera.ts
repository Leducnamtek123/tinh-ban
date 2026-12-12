import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
export function createCamera(canvas: HTMLCanvasElement) {
  const camera = new THREE.PerspectiveCamera(36, 1, 0.03, 100);
  camera.position.set(2.0, 1.88, 4.35);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 1.26, 0);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.autoRotateSpeed = 1.2;
  controls.minDistance = 2.6;
  controls.maxDistance = 7;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.update();
  controls.saveState();
  function zoom(factor: number) {
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(
      THREE.MathUtils.clamp(
        offset.length() * factor,
        controls.minDistance,
        controls.maxDistance,
      ),
    );
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }
  return { camera, controls, zoom };
}
