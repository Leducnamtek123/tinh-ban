"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
const Motion = createContext({ enabled: false });
export const useSkyMotion = () => useContext(Motion);
export function SkyMotionProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const protectMedia = (event: DragEvent) => {
      if (
        event.target instanceof Element &&
        (event.target.closest("img,picture,video") ||
          event.target.closest("a")?.querySelector("img,picture"))
      )
        event.preventDefault();
    };
    document.addEventListener("dragstart", protectMedia, true);
    return () => document.removeEventListener("dragstart", protectMedia, true);
  }, []);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return <Motion.Provider value={{ enabled }}>{children}</Motion.Provider>;
}
