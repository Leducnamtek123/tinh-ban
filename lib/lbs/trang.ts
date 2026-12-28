export type LbsPage = readonly [href: string, name: string];

export const pages: readonly LbsPage[] = [
  ["/lap-la-so", "Lập lá số"],
  ["/tu-dien", "Từ điển"],
  ["/ngay-tot", "Ngày tốt"],
  ["/chuyen-de", "Chuyên đề"],
  ["/ca-nhan-hoa", "Cá nhân hóa"],
  ["/cong-dong", "Cộng đồng"],
  ["/ho-so", "Lá số"],
  ["/so-sanh", "So sánh"],
  ["/tu-soi", "Tự soi bẩm sinh"],
  ["/luan-giai", "Luận giải và in"],
  ["/ca-nhan", "Hồ sơ của tôi"],
  ["/tai-khoan", "Tài khoản"],
  ["/kien-thuc", "Thư viện kiến thức"],
  ["/quan-tri", "Quản trị"],
  ["/huong-dan", "Hướng dẫn"],
  ["/thu-vien", "Thư viện"],
  ["/ho-so?mau=1", "Lá số mẫu"],
];

const accountPages = new Set([
  "/ca-nhan",
  "/ca-nhan-hoa",
  "/kien-thuc",
  "/quan-tri",
]);

export function pageTitle(path: string, chartName?: string) {
  if (path === "/ho-so") return chartName || "Lá số";
  return pages.find(([href]) => href === path)?.[1] || "Tinh Bàn 360";
}

export function chartLink(
  path: "/ho-so" | "/luan-giai",
  system: string,
  sample: boolean,
  hidden: boolean,
) {
  const params = new URLSearchParams({ xem: system });
  if (sample) params.set("mau", "1");
  if (hidden) params.set("an", "1");
  return path + "?" + params;
}

export function pageParent(
  path: string,
  chart: string,
  comparing: boolean,
): LbsPage {
  if (path === "/luan-giai") return [chart, "Lá số"];
  if (path === "/so-sanh" && comparing)
    return ["/so-sanh", "Chọn hồ sơ"];
  if (accountPages.has(path)) return ["/tai-khoan", "Tài khoản"] as const;
  return ["/", "Trang chủ"] as const;
}
