"use client";
import { useEffect, useRef, useState } from "react";
import { Box, Minus, Plus, Pause, Play, RotateCcw } from "lucide-react";
import { createMotion } from "./state";
import { createWorld } from "./world";
import { createCamera } from "./camera";
import { loadDragon, releaseDragon } from "./subject";
export default function Viewer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<{
    zoom: (x: number) => void;
    reset: () => void;
    rotate: (x: boolean) => void;
  } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [running, setRunning] = useState(true);
  useEffect(() => {
    const el = canvas.current!;
    const motion = createMotion();
    let world: ReturnType<typeof createWorld>;
    try {
      world = createWorld(el);
    } catch {
      setStatus("error");
      return;
    }
    const { camera, controls, zoom } = createCamera(el);
    api.current = {
      zoom,
      reset: () => controls.reset(),
      rotate: (v) => {
        motion.running = v;
      },
    };
    let dragon: Awaited<ReturnType<typeof loadDragon>> | undefined;
    let frame = 0,
      last = 0;
    function resize() {
      const w = el.clientWidth,
        h = el.clientHeight;
      world.renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    const io = new IntersectionObserver((e) => {
      motion.visible = e[0].isIntersecting;
    });
    io.observe(el);
    function animate(now: number) {
      if (motion.disposed) return;
      frame = requestAnimationFrame(animate);
      if (!motion.visible || document.hidden || now - last < 30) return;
      const dt = Math.min((now - last) / 1000, 0.06);
      last = now;
      controls.autoRotate = motion.running;
      controls.update(dt);
      world.renderer.render(world.scene, camera);
    }
    loadDragon()
      .then((group) => {
        if (motion.disposed) {
          releaseDragon(group);
          return;
        }
        dragon = group;
        world.scene.add(group);
        setStatus("ready");
        frame = requestAnimationFrame(animate);
      })
      .catch(() => {
        if (!motion.disposed) setStatus("error");
      });
    return () => {
      motion.disposed = true;
      api.current = null;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      controls.dispose();
      if (dragon) releaseDragon(dragon);
      world.dispose();
    };
  }, []);
  return (
    <figure className="viewer">
      <div className="viewer-stage">
        <canvas
          aria-label="Mô hình rồng 3D có thể xoay và phóng to"
          ref={canvas}
        />
        {status !== "ready" && (
          <div className="poster-overlay">
            <img draggable={false} src="/images/rong.webp" alt="Rồng cuộn ôm ngọc" />
            <span role="status">
              {status === "loading"
                ? "Đang mở mô hình 3D…"
                : "Trình duyệt đang hiển thị ảnh của mô hình."}
            </span>
          </div>
        )}
        <div className="viewer-label">
          <Box size={15} /> Rồng cuộn ôm ngọc
        </div>
        <div className="hud" aria-label="Điều khiển mô hình">
          <button
            disabled={status !== "ready"}
            onClick={() => {
              api.current?.rotate(!running);
              setRunning(!running);
            }}
            aria-pressed={running}
          >
            {running ? <Pause /> : <Play />}
            {running ? "Dừng xoay" : "Tự xoay"}
          </button>
          <button
            disabled={status !== "ready"}
            aria-label="Phóng to"
            onClick={() => api.current?.zoom(0.85)}
          >
            <Plus />
          </button>
          <button
            disabled={status !== "ready"}
            aria-label="Thu nhỏ"
            onClick={() => api.current?.zoom(1.18)}
          >
            <Minus />
          </button>
          <button
            disabled={status !== "ready"}
            aria-label="Đặt lại góc nhìn"
            onClick={() => api.current?.reset()}
          >
            <RotateCcw />
          </button>
        </div>
      </div>
      <figcaption>
        Kéo để xoay · Cuộn hoặc chụm hai ngón để thu phóng
      </figcaption>
    </figure>
  );
}
