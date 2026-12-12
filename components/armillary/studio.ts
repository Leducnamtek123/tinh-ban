import {
  Group,
  Mesh,
  MeshMatcapMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  WebGLRenderer,
} from "three";
import { makeInstrument } from "./instrument";

export interface Studio {
  setRunning: (enabled: boolean) => void;
  dispose: () => void;
}
export async function openStudio(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  onPaint: (ready: boolean) => void,
  scrollAngle?: { readonly current: number },
): Promise<Studio> {
  const compact = matchMedia("(max-width:650px)").matches;
  const loader = new TextureLoader();
  const assets: Texture[] = [];
  const materialList: MeshMatcapMaterial[] = [];
  let renderer: WebGLRenderer | undefined;
  let model: Group | undefined;
  function release() {
    model?.traverse((node) => {
      if (node instanceof Mesh) node.geometry.dispose();
    });
    materialList.forEach((material) => material.dispose());
    assets.forEach((texture) => texture.dispose());
    renderer?.dispose();
    renderer?.forceContextLoss();
  }
  // Wait for both requests, including on failure, so either texture can be released.
  try {
    const results = await Promise.allSettled(
      ["brass", "graduations"].map(async (name) => {
        const tex = await loader.loadAsync(
          "/images/armillary/" + name + ".webp",
        );
        tex.colorSpace = SRGBColorSpace;
        assets.push(tex);
        return tex;
      }),
    );
    signal.throwIfAborted();
    const [finish, scale] = results;
    if (finish.status !== "fulfilled" || scale.status !== "fulfilled")
      throw new Error("Armillary textures unavailable");
    const plain = new MeshMatcapMaterial({
      matcap: finish.value,
      vertexColors: true,
    });
    const engraved = new MeshMatcapMaterial({
      matcap: finish.value,
      map: scale.value,
      vertexColors: true,
    });
    materialList.push(plain, engraved);
    const gl = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
      stencil: false,
    });
    renderer = gl;
    gl.setClearColor(0, 0);
    const scene = new Scene();
    const instrument = makeInstrument({ plain, engraved }, compact);
    model = instrument.model;
    scene.add(model);
    const camera = new PerspectiveCamera(30, 1, 0.1, 24);
    camera.position.set(2.45, 1.42, 4.85);
    camera.lookAt(0, -0.19, 0);
    let elapsed = 0,
      last = 0,
      raf = 0,
      running = false,
      contextLost = false,
      painted = false;
    function paint() {
      if (contextLost || signal.aborted) return;
      const progress = scrollAngle?.current ?? 0;
      instrument.model.rotation.y = -0.28 + progress * 0.55;
      instrument.pose(elapsed + progress * 7);
      gl.render(scene, camera);
      if (!painted) {
        painted = true;
        onPaint(true);
      }
    }
    function resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const small = matchMedia("(max-width:650px)").matches;
      gl.setPixelRatio(Math.min(small ? 1.25 : 1.65, devicePixelRatio));
      gl.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      paint();
    }
    function draw(now: number) {
      raf = requestAnimationFrame(draw);
      const delta = now - last;
      if (delta < 1000 / 30 - 1) return;
      last = now;
      elapsed += Math.min(delta / 1000, 0.1);
      paint();
    }
    function sync() {
      cancelAnimationFrame(raf);
      if (running && !document.hidden && !contextLost) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    }
    const lost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      painted = false;
      onPaint(false);
      sync();
    };
    const restored = () => {
      contextLost = false;
      resize();
      sync();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    document.addEventListener("visibilitychange", sync);
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    resize();
    return {
      setRunning(enabled) {
        running = enabled;
        sync();
      },
      dispose() {
        cancelAnimationFrame(raf);
        size.disconnect();
        document.removeEventListener("visibilitychange", sync);
        canvas.removeEventListener("webglcontextlost", lost);
        canvas.removeEventListener("webglcontextrestored", restored);
        release();
      },
    };
  } catch (error) {
    release();
    throw error;
  }
}
