"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { useState } from "react";
import { GoogleLogin } from "./account/google-login";
import { MusicLibrary } from "./music/player";
import { ArmillaryMark, MenuGlyph } from "./ui/navigation-icons";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog";
const links = [
  { href: "/", label: "Lập lá số" },
  { href: "/ho-so", label: "Tinh Bàn 360" },
  { href: "/huong-dan", label: "Hướng dẫn" },
  { href: "/thu-vien", label: "Thư viện" },
];
export function SiteBar({ home = false }: { home?: boolean }) {
  const path = usePathname(),
    [open, setOpen] = useState(false);
  function navigation(mobile: boolean) {
    return (
      <nav
        aria-label={mobile ? "Menu di động" : "Điều hướng chính"}
        className={mobile ? "mast-menu-links" : "mast-links"}
      >
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href === "/" && home ? "#nhap-lieu" : href}
            aria-current={
              (
                href === "/"
                  ? path === "/" || path === "/la-so"
                  : path.startsWith(href)
              )
                ? "page"
                : undefined
            }
            onClick={() => setOpen(false)}
          >
            {label}
            {mobile && <ChevronRight size={16} />}
          </Link>
        ))}
        {mobile && (
          <Link href="/la-so/mau" onClick={() => setOpen(false)}>
            Lá số mẫu <ChevronRight size={16} />
          </Link>
        )}
      </nav>
    );
  }
  return (
    <header className={home ? "site-mast mast-over-scene" : "site-mast"}>
      <div className="mast-row">
        <Link className="mast-brand" href="/" aria-label="Tinh Bàn, trang chủ">
          <i>
            <ArmillaryMark size={28} />
          </i>
          <span>Tinh Bàn</span>
        </Link>
        {navigation(false)}
        <div className="mast-tools">
          <MusicLibrary />
          <GoogleLogin />
          <Button asChild className="mast-cta" size="sm">
            <Link href={home ? "#nhap-lieu" : "/la-so/mau"}>
              {home ? "Xem nhanh" : "Lá số mẫu"} <ArrowUpRight size={15} />
            </Link>
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                className="mast-menu-trigger"
                variant="ghost"
                size="icon"
                aria-label="Mở menu"
              >
                <MenuGlyph />
              </Button>
            </DialogTrigger>
            <DialogContent
              aria-describedby={undefined}
              className="mast-menu-dialog"
            >
              <DialogTitle>Điều hướng</DialogTitle>
              {navigation(true)}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
export function Header() {
  return usePathname() === "/" ? null : <SiteBar />;
}
