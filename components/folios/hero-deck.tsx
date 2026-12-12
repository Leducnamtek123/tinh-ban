"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { folios, artPath } from "./catalog";

export function FolioDeck() {
  const deck = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = deck.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tickets = el.querySelectorAll<HTMLAnchorElement>(".hero-ticket");
      gsap.from(tickets, {
        y: 24,
        rotation: -4,
        opacity: 0.3,
        stagger: 0.09,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
      const enter = (e: Event) =>
        gsap.to(e.currentTarget as HTMLAnchorElement, {
          y: -7,
          scale: 1.04,
          duration: 0.25,
          overwrite: "auto",
        });
      const leave = (e: Event) =>
        gsap.to(e.currentTarget as HTMLAnchorElement, {
          y: 0,
          scale: 1,
          duration: 0.28,
          overwrite: "auto",
        });
      tickets.forEach((t) => {
        t.addEventListener("pointerenter", enter);
        t.addEventListener("pointerleave", leave);
        t.addEventListener("focus", enter);
        t.addEventListener("blur", leave);
      });
      return () =>
        tickets.forEach((t) => {
          t.removeEventListener("pointerenter", enter);
          t.removeEventListener("pointerleave", leave);
          t.removeEventListener("focus", enter);
          t.removeEventListener("blur", leave);
          gsap.killTweensOf(t);
        });
    });
    return () => mm.revert();
  }, []);
  return (
    <div className="hero-deck" ref={deck}>
      <h2>Đọc thử ba phiến luận</h2>
      <div className="hero-fan">
        {folios.map((f) => (
          <div key={f.id} className={"sleeve sleeve-" + f.id}>
            <Link
              href={"/la-so/mau#phien-" + f.id}
              className="hero-ticket"
              aria-label={"Đọc luận giải " + f.name + " của lá số mẫu"}
            >
              <img draggable={false}
                src={artPath(f.id, "webp")}
                alt=""
                width={224}
                height={134}
              />
              <span>
                {f.name}
                <ArrowUpRight size={13} />
              </span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
