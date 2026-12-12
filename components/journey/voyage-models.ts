import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { disposeModel } from "../three/dispose-model";

type Code = "T2" | "B1" | "P1" | "A3";
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function model(code: Code, signal: AbortSignal) {
  const response = await fetch("/journey/" + code + "-voyage.glb", { signal });
  if (!response.ok) throw new Error("Không tải được mẫu " + code);
  const { scene } = await loader.parseAsync(await response.arrayBuffer(), "");
  if (signal.aborted) {
    disposeModel(scene);
    signal.throwIfAborted();
  }
  scene.name = code;
  return scene;
}
export function polish(model: T.Group, sky: T.Texture) {
  model.traverse(node => {
    if (!(node instanceof T.Mesh)) return;
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      if (material instanceof T.MeshStandardMaterial) {
        material.envMap = sky;
        material.envMapIntensity = .87;
      }
    }
  });
}

export async function huyenchau(signal: AbortSignal) {
  const group = await model("T2", signal);
  group.position.set(0, -1.38, 0);
  // Rest orientations and parent-child relationships come from the Blender bearings.
  const hinges = [
    new T.Vector3(1, 0, 0),
    new T.Vector3(0, 1, 0),
    new T.Vector3(0, 0, -1),
  ].map((axis, index) => {
    const ring = group.getObjectByName("Gimbal" + (index + 1))!;
    return { ring, axis, rest: ring.quaternion.clone() };
  });
  const spin = new T.Quaternion();
  const phase = [0, 0.9, 1.6], amplitude = [0.28, 0.38, 0.44], turn = [1.38, -1.2, 1.86];
  return {
    group,
    pose(progress: number, seconds: number) {
      const travel = T.MathUtils.smootherstep(progress, 0, 0.18);
      const idle = 1 - T.MathUtils.smoothstep(progress, 0.004, 0.065);
      const a = seconds * Math.PI / 6;
      hinges.forEach(({ ring, axis, rest }, i) => {
        const angle = idle * amplitude[i] * Math.sin(a + phase[i]) + travel * turn[i];
        ring.quaternion.copy(rest).multiply(spin.setFromAxisAngle(axis, angle));
      });
    },
  };
}

export async function riverModels(signal: AbortSignal) {
  const models = await Promise.allSettled(
    (["B1", "P1", "A3"] as const).map((code) => model(code, signal)),
  );
  const loaded: T.Group[] = [];
  for (const item of models)
    if (item.status === "fulfilled") loaded.push(item.value);
  if (loaded.length !== models.length || signal.aborted) {
    loaded.forEach(disposeModel);
    throw new Error("Chưa tải đủ vật thể ở bến");
  }
  const [hull, pavilion, seal] = loaded;
  const boat = new T.Group();
  hull.scale.setScalar(0.63);
  // Blender's B1 points along +X; the shared bow, guide star and wake use -X.
  hull.rotation.y = Math.PI;
  hull.position.y = -0.17;
  boat.add(hull);
  const port = hull.getObjectByName("PortOar")!,
    starboard = hull.getObjectByName("StarboardOar")!;
  return {
    boat,
    pavilion,
    seal,
    row(d: number) {
      const weight =
        T.MathUtils.smoothstep(d, 0, 0.08) *
        (1 - T.MathUtils.smoothstep(d, 0.82, 0.98));
      const beat = d * Math.PI * 10;
      const sweep = 0.37 * Math.sin(beat) * weight;
      const feather = 0.19 * (1 - Math.cos(beat)) * weight;
      const stow = T.MathUtils.smootherstep(d, 0.8, 1) * 0.86;
      port.rotation.set(-feather, -sweep + stow, 0);
      starboard.rotation.set(feather, sweep - stow, 0);
    },
  };
}
