import {
  BufferGeometry,
  Float32BufferAttribute,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

// Positions use the same image coordinates as the 1672 × 941 landscape so the
// glints follow the sky when the browser crops the painting on narrow screens.
export function mountStars(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
  camera.position.z = 3;
  const positions: number[] = [],
    phases: number[] = [];
  let seed = 217;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }
  for (let i = 0; i < 84; i++) {
    const x = i % 3 === 0 ? random() * 0.21 : 0.72 + random() * 0.27;
    positions.push(x, random() * 0.86 + 0.015, random() * 0.95);
    phases.push(random() * 6.28);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("phase", new Float32BufferAttribute(phases, 1));
  const uniforms = {
    time: { value: 0 },
    ratioX: { value: 1 },
    ratioY: { value: 1 },
    originX: { value: 0.5 },
    dpr: { value: 1 },
  };
  const material = new ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: `
      attribute float phase; uniform float time, ratioX, ratioY, originX, dpr;
      varying float gleam;
      void main(){
        vec2 uv = position.xy + vec2(.004 * sin(time*.12+phase), .007*sin(time*.09+phase));
        float depth = position.z;
        gleam=pow(.5+.5*sin(time*(.37+depth*.24)+phase),2.);
        vec2 clip = vec2((uv.x*ratioX-(ratioX-1.)*originX)*2.-1.,1.-(uv.y*ratioY-(ratioY-1.)*.5)*2.);
        gl_Position=vec4(clip,0.,1.);
        gl_PointSize=dpr*(3.+depth*depth*14.)*(.72+.28*gleam);
      }`,
    fragmentShader: `
      varying float gleam;
      void main(){
        vec2 p=abs(2.*gl_PointCoord-1.);
        float r=length(p);
        float halo=.25*exp(-r*r*9.);
        float core=exp(-r*r*110.);
        float rays=(exp(-p.x*32.-p.y*3.8)+exp(-p.y*32.-p.x*3.8))*.55;
        float a=min(1.,halo+core+rays)*(1.-smoothstep(.70,1.,r))*(.22+.78*gleam);
        gl_FragColor=vec4(1.,.92,.70,a);
      }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.max(w / 1672, h / 941),
      ratio = Math.min(window.devicePixelRatio, 1.25);
    uniforms.ratioX.value = (1672 * scale) / w;
    uniforms.ratioY.value = (941 * scale) / h;
    uniforms.originX.value = matchMedia("(max-width:650px)").matches
      ? 0.89
      : 0.5;
    uniforms.dpr.value = ratio;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  let frame = 0,
    last = 0,
    elapsed = 0;
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (now - last < 48) return;
    elapsed += Math.min((now - last) / 1000, 0.1);
    last = now;
    uniforms.time.value = elapsed;
    renderer.render(scene, camera);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  sync();
  document.addEventListener("visibilitychange", sync);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
