import * as T from "three";
import type { Chart } from "@/lib/types";
import { polish, riverModels } from "./voyage-models";
import { sealPigment } from "./seal-mark";
import { sealPress } from "./seal-press";
import { reflectHull } from "./reflected-hull";
import { riverWater } from "./river-water";
import { riverDistance, placeSampan, riverWake } from "./river-course";
import { riverBank } from "./river-bank";
import { sealDesk, landing } from "./landing";
import { celestialField } from "./star-field";
import { manuscript } from "./manuscript";

type Options = {
  chart: Chart;
  abort: AbortSignal;
  compact: boolean;
  reflectedSky: T.Texture;
  riverMap: T.Texture;
  paperMap: T.Texture;
  weave: T.Texture;
  group: T.Group;
  pause: () => Promise<void>;
  fonts: Promise<unknown>;
};
export async function buildRiverWorld({
  chart,
  abort,
  compact,
  reflectedSky,
  riverMap,
  paperMap,
  weave,
  group: scene,
  pause,
  fonts,
}: Options) {
  const [{ boat, pavilion, seal, row }, proof] = await Promise.all([
    riverModels(abort), new T.ImageLoader().loadAsync(sealPigment),
  ]);
  polish(seal, reflectedSky);
  scene.add(boat, pavilion, seal);
  await pause();
  const dock = landing();
  scene.add(dock);
  pavilion.position.set(sealDesk.x + 0.55, -1.67, sealDesk.z - 4.56);
  pavilion.scale.setScalar(1.32);
  pavilion.rotation.y = -0.12;
  dock.add(pavilion);
  await pause();
  const bank = riverBank(),
    wake = riverWake(),
    water = riverWater(riverMap);
  scene.add(bank, wake.wake, water.mesh, water.sky);
  await fonts;
  await pause();
  const field = celestialField(chart, compact);
  scene.add(field.group);
  await pause();
  const page = manuscript(chart, weave, proof);
  const stamp = sealPress(seal, paperMap, proof);
  scene.add(page.group, stamp.group);
  abort.throwIfAborted();
  for (const object of [dock, boat, stamp.group, page.group])
    object?.traverse((child) => {
      if (child instanceof T.Mesh && !child.material.transparent) {
        child.castShadow = !compact || object !== boat;
        child.receiveShadow = true;
      }
    });
  // Distance-softened silhouettes keep the berth in the morning haze until
  // the camera rounds the bow. The grain is fixed to geometry on reversal.
  const haze = { value: 1 };
  const sunrise = { value: 0 };
  const seen = new Set<T.Material>();
  for (const object of [dock, bank, boat, stamp.group, page.group])
    object?.traverse((child) => {
      if (!(child instanceof T.Mesh)) return;
      for (const material of (Array.isArray(child.material)
        ? child.material
        : [child.material]) as T.Material[]) {
        if (seen.has(material)) continue;
        seen.add(material);
        const prepare = material.onBeforeCompile,
          oldKey = material.customProgramCacheKey();
        material.customProgramCacheKey = () => oldKey + (object === bank ? "-shoreline" : "-bank-haze");
        material.onBeforeCompile = function (shader, renderer) {
          prepare.call(this, shader, renderer);
          shader.uniforms.bankMist = haze;
          shader.uniforms.dawn = sunrise;
          shader.vertexShader =
            "varying vec3 bankPoint; varying float bankDepth;\n" +
            shader.vertexShader.replace(
              "#include <project_vertex>",
              "#include <project_vertex>\n bankDepth=-mvPosition.z;bankPoint=(modelMatrix*vec4(position,1.)).xyz;",
            );
          shader.fragmentShader =
            "uniform float bankMist,dawn; varying vec3 bankPoint; varying float bankDepth;\n" +
            shader.fragmentShader.replace(
              "#include <opaque_fragment>",
              `float veil=bankMist*smoothstep(6.,21.,bankDepth);
            float grain=fract(sin(dot(floor(bankPoint*91.),vec3(17.13,51.87,9.03)))*1987.38);
            ${object === bank ? "if(bankPoint.y < -1.652) discard;" : ""}
            if(grain > dawn*(1.-smoothstep(.84,1.,veil))+.001) discard;
            vec3 air=mix(vec3(.055,.10,.083),vec3(.30,.285,.193),dawn);
            outgoingLight=mix(outgoingLight,air,veil*.63);
            #include <opaque_fragment>`,
            );
        };
      }
    });
  const reflect = reflectHull(boat);
  return {
    pose(p: number, lens: T.PerspectiveCamera) {
      sunrise.value = T.MathUtils.smoothstep(p, .196, .24);
      haze.value = 1 - T.MathUtils.smoothstep(p, 0.33, 0.43);
      field.group.visible = p < 0.245;
      if (field.group.visible) field.animate(p * 18, p * 2.45);
      const river = p > 0.196;
      stamp.group.visible =
        bank.visible =
        boat.visible =
        dock.visible =
        wake.wake.visible =
          river;
      if (river) {
        const distance = riverDistance(p);
        placeSampan(boat, distance);
        row(distance);
        reflect(distance);
        wake.pose(distance);
        stamp.pose(p);
      }
      water.pose(p, lens.aspect, lens.position);
      page.pose(p);
    },
  };
}
