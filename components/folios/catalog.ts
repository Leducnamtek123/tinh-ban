import type { ThemeId } from "@/lib/types";

export const folios = [
  {
    id: "cong-viec",
    name: "Công việc",
    palace: "Quan Lộc",
    object: "Ấn ngọc và thư quyển",
    color: "#234939",
    floor: "#41624c",
  },
  {
    id: "tai-loc",
    name: "Tài lộc",
    palace: "Tài Bạch",
    object: "Tiền đồng và dây son",
    color: "#69502e",
    floor: "#886240",
  },
  {
    id: "tinh-duyen",
    name: "Tình duyên",
    palace: "Phu Thê",
    object: "Ngọc bội song đôi",
    color: "#68404b",
    floor: "#78525b",
  },
] as const satisfies readonly {
  id: ThemeId;
  name: string;
  palace: string;
  object: string;
  color: string;
  floor: string;
}[];
export type Folio = (typeof folios)[number];
export const artPath = (id: ThemeId, extension: "webp" | "glb") =>
  "/phien/" + id + "." + extension;
