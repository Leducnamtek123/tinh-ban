import { OrthographicCamera, Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
export function makeCamera(canvas: HTMLCanvasElement) {
  const cam = new OrthographicCamera(-2, 2, 1.5, -1.5, 0.1, 60);
  cam.position.set(2.05, 4.05, 4.4);
  const orbit = new OrbitControls(cam, canvas);
  orbit.target.set(0, 0.19, 0);
  orbit.enablePan = false;
  orbit.enableDamping = true;
  orbit.autoRotateSpeed = 0.65;
  orbit.minZoom = 0.78;
  orbit.maxZoom = 1.8;
  orbit.minPolarAngle = 0.16;
  orbit.maxPolarAngle = Math.PI * 0.475;
  orbit.update();
  orbit.saveState();
  const resize = (w: number, h: number) => {
    const a = w / h;
    const height = Math.max(2.45, 3.8 / a);
    cam.top = height / 2;
    cam.bottom = -height / 2;
    cam.right = cam.top * a;
    cam.left = -cam.right;
    cam.updateProjectionMatrix();
  };
  function turn(rad: number) {
    const offset = cam.position
      .clone()
      .sub(orbit.target)
      .applyAxisAngle(new Vector3(0, 1, 0), rad);
    cam.position.copy(orbit.target).add(offset);
    orbit.update();
  }
  return { cam, orbit, resize, turn };
}
