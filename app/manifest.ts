import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tinh Bàn 360",
    short_name: "Tinh Bàn",
    lang: "vi",
    start_url: "/ho-so",
    display: "standalone",
    background_color: "#f7f8f3",
    theme_color: "#164c3c",
    icons: [{ src: "/icon.svg", type: "image/svg+xml", sizes: "any" }],
  };
}
