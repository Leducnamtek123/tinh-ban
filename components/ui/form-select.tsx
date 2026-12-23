"use client";

import type { ComponentProps } from "react";
import { Select, SelectContent, SelectTrigger, SelectValue } from "./select";
import { cn } from "@/lib/utils";

type Props = Omit<
  ComponentProps<typeof SelectTrigger>,
  "value" | "onChange"
> & {
  value: string | number;
  onValueChange: (value: string) => void;
  placeholder?: string;
};

export function FormSelect({
  value,
  onValueChange,
  placeholder,
  children,
  className,
  disabled,
  ...trigger
}: Props) {
  return (
    <Select
      value={String(value)}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <SelectTrigger
        {...trigger}
        className={cn("form-select w-full min-w-0", className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        position="popper"
        align="start"
        collisionPadding={8}
        className="form-options z-[140]"
      >
        {children}
      </SelectContent>
    </Select>
  );
}
