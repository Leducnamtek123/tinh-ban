"use client";

import { createContext, useContext, useState } from "react";
import { createPortal } from "react-dom";
import { Ellipsis, Menu, MessageCircle, type LucideIcon } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import Link from "next/link";

export const DockContext = createContext<{
  slot: HTMLDivElement | null;
  open: (name: string) => void;
}>({ slot: null, open: () => {} });

type Item = { name: string; icon: LucideIcon; select: () => void };
export function MobileDock({
  items,
  active,
}: {
  items: Item[];
  active?: number;
}) {
  const { slot, open } = useContext(DockContext);
  const [more, expand] = useState(false);
  if (!slot) return null;
  const extra =
    active !== undefined && active >= 4 ? items[active]?.name : undefined;
  function choose(action: () => void) {
    expand(false);
    action();
  }
  return createPortal(
    <>
      <nav className="lbs-dock lbs-context" aria-label="Điều hướng trang">
        {items.slice(0, 4).map(({ name, icon: Icon, select }, i) => (
          <button
            key={name}
            aria-current={active === i ? "page" : undefined}
            onClick={select}
          >
            <Icon />
            {name}
          </button>
        ))}
        <button
          aria-haspopup="dialog"
          aria-current={extra ? "page" : undefined}
          onClick={() => expand(true)}
        >
          <Ellipsis />
          {extra || "Thêm"}
        </button>
      </nav>
      <Dialog open={more} onOpenChange={expand}>
        <DialogContent className="lbs-popup" aria-describedby={undefined}>
          <DialogTitle>Thêm</DialogTitle>
          <div className="lbs-list">
            {items.slice(4).map(({ name, icon: Icon, select }) => (
              <Button key={name} variant="ghost" onClick={() => choose(select)}>
                <Icon />
                {name}
              </Button>
            ))}
            <Link href="/lap-la-so">Lập lá số mới</Link>
            <Link href="/ho-so" onClick={() => expand(false)}>
              Tinh Bàn 360
            </Link>
            <Button
              variant="ghost"
              onClick={() => choose(() => open("Trợ lý"))}
            >
              <MessageCircle />
              Hỏi trợ lý
            </Button>
            <Link href="/so-sanh">So sánh</Link>
            <Link href="/tai-khoan" onClick={() => expand(false)}>
              Tài khoản
            </Link>
            <Button variant="ghost" onClick={() => choose(() => open("Menu"))}>
              <Menu />
              Tất cả mục
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>,
    slot,
  );
}
