import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function makeStudio(canvas: HTMLCanvasElement, tint: string) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(tint);
  const env = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const reflections = generator.fromScene(env, 0.03);
  env.dispose();
  generator.dispose();
  scene.environment = reflections.texture;
  scene.environmentIntensity = 0.76;
  const sun = new THREE.DirectionalLight(0xffe5c4, 2.6);
  sun.position.set(-3, 5, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.012;
  scene.add(sun, new THREE.HemisphereLight(0xfff6df, 0x818772, 0.95));
  const rim = new THREE.DirectionalLight(0xffe7c8, 1.5);
  rim.position.set(3, 3, -4);
  scene.add(rim);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 32),
    new THREE.MeshStandardMaterial({ color: tint, roughness: 0.92 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.018;
  floor.receiveShadow = true;
  scene.add(floor);
  return {
    scene,
    renderer,
    dispose() {
      sun.shadow.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      reflections.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
