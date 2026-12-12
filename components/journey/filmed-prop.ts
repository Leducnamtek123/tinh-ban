import { restorePigments } from "../three/blender-pigments";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { disposeModel } from "../three/dispose-model";

type Take = { projection: number[]; rigs: Record<string, number[]> }[];
type Pose = { offset: T.Vector3; turn: T.Quaternion; scale: T.Vector3 };
const identity = new T.Matrix4();

// The Blender meshes are in their frame-one coordinates. Project the two
// surrounding film exposures onto those same surfaces, independently of the
// visitor's camera. A scroll reversal never has to wait for an MP4 seek.
export async function filmedProp(
  name: "tinh-nghi" | "an-ngoc",
  signal: AbortSignal,
  compact: boolean,
) {
  const base = "/journey/" + name;
  const [model, take, lighting] = await Promise.allSettled([
    new GLTFLoader().loadAsync(base + (compact ? "-mobile.glb" : "-prop.glb")),
    fetch(base + "-take.json", { signal }).then(async (response) => {
      if (!response.ok) throw Error("Missing film calibration");
      return (await response.json()) as Take;
    }),
    new T.TextureLoader().loadAsync(
      base + (compact ? "-mobile.webp" : "-light.webp"),
    ),
  ]);
  if (
    signal.aborted ||
    model.status !== "fulfilled" ||
    take.status !== "fulfilled"
  ) {
    if (model.status === "fulfilled") disposeModel(model.value.scene);
    if (lighting.status === "fulfilled") lighting.value.dispose();
    throw Error("Film geometry unavailable");
  }
  const group = model.value.scene;
  const frames = take.value;
  const atlas = lighting.status === "fulfilled" ? lighting.value : null;
  if (atlas) {
    atlas.colorSpace = T.SRGBColorSpace;
    atlas.generateMipmaps = false;
    atlas.minFilter = T.LinearFilter;
  }
  const tiles = { value: new T.Vector4() };
  const blend = { value: 0 };
  const projection = frames.map((f) => new T.Matrix4().fromArray(f.projection));
  const controls = new Map<
    string,
    {
      nodes: T.Object3D[];
      poses: Pose[];
      matrices: T.Matrix4[];
      first: { value: T.Matrix4 };
      next: { value: T.Matrix4 };
    }
  >();
  // Keep Blender node transforms separate from the Y-up scene transform.
  for (const root of group.children) {
    const key = String(root.userData.rig ?? "fixed");
    let rig = controls.get(key);
    if (!rig) {
      const matrices = frames.map((f) =>
        f.rigs[key] ? new T.Matrix4().fromArray(f.rigs[key]) : identity,
      );
      const poses = matrices.map((m) => {
        const offset = new T.Vector3(),
          turn = new T.Quaternion(),
          scale = new T.Vector3();
        m.decompose(offset, turn, scale);
        return { offset, turn, scale };
      });
      rig = {
        nodes: [],
        matrices,
        poses,
        first: { value: new T.Matrix4() },
        next: { value: new T.Matrix4() },
      };
      controls.set(key, rig);
    }
    rig.nodes.push(root);
    const { first, next } = rig;
    root.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      restorePigments(o.material);
      // Clone per rig: shared brass on independently moving gimbals needs its
      // own projector. Static paper and linework stay crisp at close range.
      if (!atlas || (name === "an-ngoc" && key === "fixed")) return;
      const configure = (original: T.MeshStandardMaterial) => {
        const m = original.clone();
        m.onBeforeCompile = (shader) => {
          Object.assign(shader.uniforms, {
            filmLight: { value: atlas },
            firstExposure: first,
            nextExposure: next,
            filmTiles: tiles,
            filmBlend: blend,
          });
          shader.vertexShader =
            "uniform mat4 firstExposure,nextExposure; varying vec4 exposureA,exposureB;\n" +
            shader.vertexShader.replace(
              "#include <begin_vertex>",
              "#include <begin_vertex>\n exposureA=firstExposure*vec4(position,1.);exposureB=nextExposure*vec4(position,1.);",
            );
          shader.fragmentShader =
            `uniform sampler2D filmLight; uniform vec4 filmTiles; uniform float filmBlend;
            varying vec4 exposureA, exposureB;
            vec3 exposure(vec4 point, vec2 tile, vec3 base) {
              vec2 uv=point.xy/point.w*.5+.5;
              vec2 inset=min(uv,1.-uv);
              float edge=smoothstep(.001,.025,min(inset.x,inset.y));
              vec2 dx=dFdx(uv),dy=dFdy(uv);
              float front=step(.0,dx.x*dy.y-dx.y*dy.x);
              vec3 light=texture2D(filmLight,(tile+clamp(uv,.003,.997))/vec2(8.,5.)).rgb;
              return mix(base,light,edge*front*.78);
            }
          ` +
            shader.fragmentShader.replace(
              "#include <opaque_fragment>",
              "outgoingLight=mix(exposure(exposureA,filmTiles.xy,outgoingLight),exposure(exposureB,filmTiles.zw,outgoingLight),filmBlend);\n#include <opaque_fragment>",
            );
        };
        return m;
      };
      o.material = Array.isArray(o.material)
        ? o.material.map(configure)
        : configure(o.material);
    });
  }
  let previous = -1,
    previousRelease = -1;
  function pose(time: number, release = 0) {
    const t = T.MathUtils.clamp(time, 0, 1);
    if (t === previous && release === previousRelease) return;
    previousRelease = release;
    previous = t;
    const f = t * (frames.length - 1),
      i = Math.floor(f),
      j = Math.min(i + 1, frames.length - 1);
    const a = Math.min(38, Math.floor(t * 39)),
      b = a + 1;
    const ia = Math.round((a * 79) / 39),
      ib = Math.round((b * 79) / 39);
    blend.value = T.MathUtils.clamp((f - ia) / (ib - ia), 0, 1);
    tiles.value.set(a % 8, 4 - Math.floor(a / 8), b % 8, 4 - Math.floor(b / 8));
    for (const [key, rig] of controls) {
      rig.first.value.multiplyMatrices(projection[ia], rig.matrices[ia]);
      rig.next.value.multiplyMatrices(projection[ib], rig.matrices[ib]);
      if (key === "fixed") continue;
      const from = rig.poses[i],
        to = rig.poses[j];
      for (const node of rig.nodes) {
        node.position.lerpVectors(from.offset, to.offset, f - i);
        if (key === "Seal") {
          node.position.x -= 0.91 * release;
          node.position.y += 0.23 * Math.sin(Math.PI * release);
          node.position.z -= 0.6 * release;
        }
        node.quaternion.slerpQuaternions(from.turn, to.turn, f - i);
        node.scale.lerpVectors(from.scale, to.scale, f - i);
      }
    }
  }
  pose(0);
  return { group, pose, disposeLighting: () => atlas?.dispose() };
}
