import { restorePigments } from "../three/blender-pigments";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { disposeModel } from "../three/dispose-model";

// Fit the entire turntable, including wings, roof corners and the boat's bow.
export function exhibit(canvas: HTMLCanvasElement, model: T.Object3D) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  });
  const scene = new T.Scene();
  scene.background = new T.Color(0x23332e);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const room = new RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  const environment = generator.fromScene(room, 0.04);
  scene.environment = environment.texture;
  room.dispose();
  generator.dispose();
  const sun = new T.DirectionalLight(0xffe4b7, 2.2);
  sun.position.set(-3, 6, 3);
  scene.add(sun, new T.HemisphereLight(0xffebc9, 0x718a81, 1.0), model);
  const sphere = new T.Box3()
    .setFromObject(model)
    .getBoundingSphere(new T.Sphere());
  const pivot = sphere.center;
  const camera = new T.PerspectiveCamera(34, 1, 0.005, 1000);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.target.copy(pivot);
  controls.autoRotateSpeed = 0.68;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const setMotion = () => {
    controls.autoRotate = !reduced.matches;
  };
  reduced.addEventListener("change", setMotion);
  setMotion();
  const direction = new T.Vector3(0.46, 0.64, 1).normalize();
  function size() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const fov = T.MathUtils.degToRad(camera.fov / 2);
    const distance =
      (1.03 * sphere.radius) /
      Math.sin(Math.min(fov, Math.atan((Math.tan(fov) * w) / h)));
    camera.near = Math.max(0.001, sphere.radius * 0.012);
    camera.far = distance * 15;
    controls.minDistance = sphere.radius * 1.16;
    controls.maxDistance = distance * 2.7;
    camera.position.copy(pivot).addScaledVector(direction, distance);
    camera.updateProjectionMatrix();
    controls.update();
  }
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  size();
  let previous = performance.now(),
    frame = 0;
  function draw(now: number) {
    if (document.hidden) return;
    controls.update(Math.min((now - previous) / 1000, 0.08));
    previous = now;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  const sync = () => {
    cancelAnimationFrame(frame);
    previous = performance.now();
    draw(previous);
  };
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    document.removeEventListener("visibilitychange", sync);
    reduced.removeEventListener("change", setMotion);
    cancelAnimationFrame(frame);
    ro.disconnect();
    controls.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
export async function fetchStudy(src: string, signal: AbortSignal) {
  const response = await fetch(src, { signal });
  if (!response.ok) throw new Error("Model unavailable");
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
    await response.arrayBuffer(),
    "",
  );
  if (signal.aborted) {
    disposeModel(gltf.scene);
    signal.throwIfAborted();
  }
  if (src === "/journey/tinh-nghi-prop.glb") {
    gltf.scene.traverse((node) => { if (node instanceof T.Mesh) restorePigments(node.material); });
  }
  return gltf.scene;
}
export { disposeModel };
