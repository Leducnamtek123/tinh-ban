"use client";
import dynamic from "next/dynamic";
const Dragon = dynamic(() => import("./viewer"), {
  ssr: false,
  loading: () => (
    <div className="viewer-stage placeholder-view">
      <img draggable={false} src="/images/rong.webp" alt="Mô hình rồng đang tải" />
    </div>
  ),
});
export default function DragonStage() {
  return <Dragon />;
}
