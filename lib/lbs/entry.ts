import type { Profile } from "./systems";
import type { Birth } from "../types";

export type Entry = { edit: Profile } | { text: string } | { birth: Birth };
let next: Entry | undefined;
export function prepare(entry: Entry) {
  next = entry;
}
export function consume() {
  const value = next;
  next = undefined;
  return value;
}
