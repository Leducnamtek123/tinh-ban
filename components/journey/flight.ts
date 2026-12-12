import * as T from "three";
import type { Chart } from "@/lib/types";
import { huyenchau } from "./voyage-models";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { polish } from "./voyage-models";
import { observatory } from "./observatory";
import { cameraCourse } from "./camera-course";
import { starGuide } from "./star-guide";
import { sealDesk } from "./landing";
import type { buildRiverWorld } from "./river-scene";
export interface Flight {
  setPosition: (position: number) => void;
  setRunning: (on: boolean) => void;
  dispose: () => void;
}
export async function mountFlight(
  canvas: HTMLCanvasElement,
  chart: Chart,
  abort: AbortSignal,
  ready: (v: boolean) => void,
  fonts: Promise<unknown>,
  initialPosition: () => number,
  openingPhase: () => number,
): Promise<Flight> {
  const compact = matchMedia("(max-width:700px)").matches;
  const scene = new T.Scene(),
    loader = new T.TextureLoader();
  const textures = new Set<T.Texture>();
  let renderer: T.WebGLRenderer | undefined;
  const dispose = () => {
    const mats = new Set<T.Material>(),
      geos = new Set<T.BufferGeometry>();
    scene.traverse((o) => {
      if (o instanceof T.Sprite) mats.add(o.material);
      if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Line) {
        geos.add(o.geometry);
        for (const m of Array.isArray(o.material) ? o.material : [o.material])
          mats.add(m);
      }
    });
    for (const m of mats) {
      for (const value of Object.values(m))
        if (value instanceof T.Texture) textures.add(value);
      m.dispose();
    }
    textures.forEach((t) => t.dispose());
    geos.forEach((g) => g.dispose());
    renderer?.dispose();
    renderer?.forceContextLoss();
  };
  try {
    const r = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      stencil: false,
      powerPreference: "high-performance",
    });
    renderer = r;
    r.setClearColor(0, 0);
    const lens = new T.PerspectiveCamera(41, 1, 0.055, 120);
    const env = loader.load("/journey/observatory-small.webp");
    env.mapping = T.EquirectangularReflectionMapping;
    env.colorSpace = T.SRGBColorSpace;
    textures.add(env);
    scene.environment = env;
    scene.environmentIntensity = 0.72;
    const paintedSky = loader.loadAsync("/journey/observatory.webp");
    const paving = loader.loadAsync("/journey/terrace-slate.webp");
    const collect = async (pending: Promise<T.Texture>) => {
      const texture = await pending;
      if (abort.aborted) { texture.dispose(); abort.throwIfAborted(); }
      texture.colorSpace = T.SRGBColorSpace;
      textures.add(texture);
      return texture;
    };
    const probe = new HDRLoader().loadAsync("/journey/terrace-light.hdr").then(map => {
      if (abort.aborted) { map.dispose(); abort.throwIfAborted(); }
      map.mapping = T.EquirectangularReflectionMapping;
      textures.add(map);
      return map;
    });
    const [instrument, skyline, slate, reflectedSky] = await Promise.all([
      huyenchau(abort), collect(paintedSky), collect(paving), probe,
    ]);
    const court = observatory(skyline, slate);
    scene.add(court.terrace, court.dome);
    const globe = instrument.group;
    polish(globe, reflectedSky);
    globe.traverse(node => {
      if (node instanceof T.Mesh) node.castShadow = node.receiveShadow = true;
    });
    scene.add(globe);
    abort.throwIfAborted();
    const guide = starGuide();
    scene.add(guide.group);
    const downstream = new T.Group();
    scene.add(downstream);
    downstream.visible = false;
    let world: Awaited<ReturnType<typeof buildRiverWorld>> | undefined;
    let prepared = false,
      shown = false;
    let lastScroll = -Infinity;
    let lastShadowPose = -1;
    scene.add(new T.HemisphereLight(0xfff1da, 0x8e765a, 1.6));
    const sun = new T.DirectionalLight(0xffe1b5, 2.05);
    sun.target.position.copy(sealDesk);
    sun.position.copy(sealDesk).add(new T.Vector3(-4, 8, 5));
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(compact ? 512 : 1024);
    Object.assign(sun.shadow.camera, {
      near: 0.3,
      far: 23,
      left: -5,
      right: 5,
      top: 5,
      bottom: -5,
    });
    sun.shadow.normalBias = 0.009;
    sun.shadow.bias = -0.0003;
    r.shadowMap.enabled = true;
    r.shadowMap.autoUpdate = false;
    r.shadowMap.type = T.PCFShadowMap;
    scene.add(sun, sun.target);
    const openingLight = new T.Vector3(0, -.6, -.3);
    const sunOffset = new T.Vector3(-4,8,5);
    let poseCamera = cameraCourse(1, 41);
    let p = initialPosition(),
      active = true,
      running = false,
      lost = false,
      id = 0,
      clock = openingPhase(),
      phaseOrigin = performance.now() / 1000 - clock,
      first = true;
    function paint() {
      if (!active || lost || abort.aborted || document.hidden) return;
      if (!prepared && p >= 0.075) {
        if (shown) {
          shown = false;
          ready(false);
        }
        return;
      }
      renderPose(p, lens);
      r.render(scene, lens);
      if (!shown) {
        shown = true;
        ready(true);
      }
      first = false;
    }
    function renderPose(p: number, lens: T.PerspectiveCamera) {
      guide.pose(p);
      poseCamera(p, lens, guide.focus);
      court.pose(p, lens.position);
      sun.target.position.lerpVectors(openingLight, sealDesk, T.MathUtils.smootherstep(p,.13,.24));
      sun.position.copy(sun.target.position).add(sunOffset);
      globe.visible = p < 0.225;
      if (globe.visible) instrument.pose(p, clock);
      if (downstream.visible) world?.pose(p, lens);
      // On the phone the berth is the static caster until the seal moves.
      // Its light-space shadow is identical at every camera angle along the river.
      const shadowPose = compact && p > 0.24 && p <= 0.458 ? 0.24 : p;
      r.shadowMap.needsUpdate = first || shadowPose !== lastShadowPose;
      if (r.shadowMap.needsUpdate) lastShadowPose = shadowPose;
    }
    function idle(now: number) {
      id = 0;
      if (!running || !active || lost || document.hidden || abort.aborted)
        return;
      clock = now / 1000 - phaseOrigin;
      paint();
      if (p < 0.065) queue();
    }
    function queue() {
      if (
        !id &&
        running &&
        active &&
        !lost &&
        !document.hidden &&
        !abort.aborted
      )
        id = requestAnimationFrame(idle);
    }
    function sync() {
      cancelAnimationFrame(id);
      id = 0;
      queue();
    }
    function resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      r.setPixelRatio(Math.min(w <= 700 ? 1.4 : 1.6, devicePixelRatio));
      r.setSize(w, h, false);
      lens.aspect = w / h;
      lens.updateProjectionMatrix();
      poseCamera = cameraCourse(lens.aspect, 41);
      paint();
    }
    // Give native scroll and the opening sphere a paint opportunity between
    // scenery batches. A fling stays on the pre-rendered camera path meanwhile.
    async function pause() {
      do {
        abort.throwIfAborted();
        await new Promise<void>((resolve) => setTimeout(resolve, 28));
      } while (compact && performance.now() - lastScroll < 125);
      abort.throwIfAborted();
    }
    async function prepare() {
      const { buildRiverWorld } = await import("./river-scene");
      const maps = [
        "/journey/dawn-river.webp",
        "/journey/phieu-an.webp",
        "/journey/giay-do.webp",
      ];
      const [riverMap, paperMap, weave] = await Promise.all(
        maps.map(async (src) => {
          const texture = await loader.loadAsync(src);
          if (abort.aborted) {
            texture.dispose();
            abort.throwIfAborted();
          }
          texture.colorSpace = T.SRGBColorSpace;
          textures.add(texture);
          return texture;
        }),
      );
      world = await buildRiverWorld({
        chart,
        abort,
        reflectedSky,
        compact,
        riverMap,
        paperMap,
        weave,
        group: downstream,
        pause,
        fonts,
      });
      await pause();
      const warmLens = lens.clone(),
        target = new T.WebGLRenderTarget(64, 64);
      try {
        downstream.visible = true;
        renderPose(0.39, warmLens);
        const compiling = r.compileAsync(scene, warmLens);
        downstream.visible = false;
        await compiling;
        for (const sample of [0.39, 0.61, 0.98]) {
          await pause();
          downstream.visible = true;
          r.setRenderTarget(target);
          try {
            renderPose(sample, warmLens);
            r.render(scene, warmLens);
          } finally {
            r.setRenderTarget(null);
            downstream.visible = false;
          }
        }
      } finally {
        target.dispose();
      }
      abort.throwIfAborted();
      downstream.visible = true;
      prepared = true;
      canvas.dataset.stage = "river";
      paint();
      queue();
    }
    const io = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    resize();
    canvas.dataset.stage = "opening";
    void prepare().catch(() => {
      if (!abort.aborted) canvas.dataset.stage = "fallback";
    });
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      shown = false;
      ready(false);
      sync();
    };
    const onRestore = () => {
      lost = false;
      clock = openingPhase();
      phaseOrigin = performance.now() / 1000 - clock;
      first = true;
      resize();
      sync();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestore);
    document.addEventListener("visibilitychange", sync);
    return {
      setPosition(value) {
        if (p === value) return;
        p = value;
        lastScroll = performance.now();
        // This call already runs inside the scroll compositing frame.
        // Paint before returning so HUD, camera and ink use the same sample.
        cancelAnimationFrame(id);
        id = 0;
        if (running) {
          paint();
          if (p < 0.065) queue();
        }
      },
      setRunning(on) {
        running = on;
        sync();
      },
      dispose() {
        cancelAnimationFrame(id);
        size.disconnect();
        io.disconnect();
        canvas.removeEventListener("webglcontextlost", onLost);
        canvas.removeEventListener("webglcontextrestored", onRestore);
        document.removeEventListener("visibilitychange", sync);
        dispose();
      },
    };
  } catch (e) {
    dispose();
    throw e;
  }
}
