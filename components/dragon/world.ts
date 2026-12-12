import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
export function createWorld(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.23;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x142c28);
  scene.fog = new THREE.FogExp2(0x142c28, 0.048);
  const env = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const lightmap = pmrem.fromScene(env, 0.04);
  scene.environment = lightmap.texture;
  scene.environmentIntensity = 0.8;
  env.dispose();
  pmrem.dispose();
  const key = new THREE.DirectionalLight(0xffe2b2, 3);
  key.position.set(3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0003;
  scene.add(key, new THREE.HemisphereLight(0xffefd6, 0x596c62, 1.15));
  const rim = new THREE.DirectionalLight(0xe9fff7, 2.1);
  rim.position.set(-3, 3, -3);
  scene.add(rim);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.23, 0.11, 80),
    new THREE.MeshStandardMaterial({
      color: 0x31423b,
      roughness: 0.62,
      metalness: 0.35,
    }),
  );
  base.position.y = -0.065;
  base.receiveShadow = true;
  scene.add(base);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0x263d35, roughness: 0.96 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.125;
  floor.receiveShadow = true;
  scene.add(floor);
  return {
    renderer,
    scene,
    dispose() {
      key.shadow.dispose();
      lightmap.dispose();
      for (const o of [base, floor]) {
        o.geometry.dispose();
        o.material.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
