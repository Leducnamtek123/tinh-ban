"use client";
import { useRef, useState, type ComponentProps } from "react";
import { Popover } from "radix-ui";
import { cities } from "@/lib/lbs/systems";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

export function PlaceInput({
  value,
  choose,
  ...props
}: Omit<ComponentProps<typeof Input>, "value" | "onChange"> & {
  value: string;
  choose: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const matches = Object.keys(cities).filter((city) =>
    city.toLowerCase().includes(value.trim().toLowerCase()),
  );
  function suggest() {
    if (window.matchMedia("(min-width:821px)").matches) setOpen(true);
  }
  return (
    <Popover.Root open={open && matches.length > 0} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <Input
          {...props}
          ref={field}
          autoComplete="off"
          value={value}
          onFocus={suggest}
          onClick={(event) => {
            suggest();
            props.onClick?.(event);
          }}
          onChange={(e) => {
            choose(e.target.value);
            suggest();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              requestAnimationFrame(() =>
                panel.current?.querySelector("button")?.focus(),
              );
            }
          }}
        />
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          ref={panel}
          aria-label="Gợi ý nơi sinh"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className="z-[140] max-h-[min(14rem,var(--radix-popover-content-available-height))] w-[var(--radix-popover-trigger-width)] overflow-auto rounded-lg border border-[#c5a978] bg-[#fffdf5] p-1 text-[#132a23] shadow-lg"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (e.target === field.current) e.preventDefault();
          }}
          onKeyDown={(e) => {
            if (!(e.target instanceof HTMLButtonElement)) return;
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              const next =
                e.key === "ArrowUp"
                  ? e.target.previousElementSibling
                  : e.target.nextElementSibling;
              if (next instanceof HTMLElement) next.focus();
              else if (e.key === "ArrowUp") field.current?.focus();
            }
            if (e.key === "Escape") {
              field.current?.focus();
              setOpen(false);
            }
          }}
        >
          {matches.map((city) => (
            <Button
              type="button"
              key={city}
              variant="ghost"
              className="w-full justify-start"
              onClick={() => {
                choose(city);
                field.current?.focus();
                setOpen(false);
              }}
            >
              {city}
            </Button>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
