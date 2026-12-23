"use client";
import { AlertDialog as Primitive } from "radix-ui";
import { Button } from "./button";

export type Confirmation = {
  title: string;
  description: string;
  action?: string;
  destructive?: boolean;
};

export function AlertDialog({
  title,
  description,
  action,
  destructive,
  finish,
  restoreFocus,
}: Confirmation & {
  finish: (accepted: boolean) => void;
  restoreFocus: () => void;
}) {
  return (
    <Primitive.Root
      open
      onOpenChange={(open) => {
        if (!open) finish(false);
      }}
    >
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-[2px]" />
        <Primitive.Content
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            restoreFocus();
          }}
          data-slot="alert-dialog-content"
          className="fixed top-1/2 left-1/2 z-[121] grid max-h-[90dvh] w-[min(26rem,92vw)] -translate-x-1/2 -translate-y-1/2 gap-3 overflow-auto rounded-2xl border border-[#c5a978] bg-[#faf6e9] p-5 text-[#132a23] shadow-xl"
        >
          <Primitive.Title className="text-lg leading-snug font-semibold">
            {title}
          </Primitive.Title>
          <Primitive.Description className="text-sm leading-relaxed text-[#45574d]">
            {description}
          </Primitive.Description>
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <Primitive.Cancel asChild>
              <Button variant="outline" className="rounded-full">
                {action ? "Hủy" : "Đóng"}
              </Button>
            </Primitive.Cancel>
            {action && (
              <Button
                type="button"
                variant={destructive ? "destructive" : "default"}
                className="rounded-full"
                onClick={() => finish(true)}
              >
                {action}
              </Button>
            )}
          </div>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
