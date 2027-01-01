import type { Metadata } from "next";
import "./globals.css";
import "./folios.css";
import "./sky.css";
import "./ink.css";
import "./atlas.css";
import "./chrome.css";
import "@/components/lbs/shared.css";
import { MusicProvider } from "@/components/music/player";
import { SkyMotionProvider } from "@/components/sky/motion";
import { SkyBackdrop } from "@/components/sky/backdrop";
import { AccountProvider } from "@/components/account/google-login";
import { Header } from "@/components/header";
export const metadata: Metadata = {
  title: { default: "Tinh Bàn · Lập lá số Tử Vi", template: "%s · Tinh Bàn" },
  description:
    "Lập và đọc lá số Tử Vi theo lịch Việt Nam, khám phá 12 cung và thư viện Địa Chi.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <MusicProvider>
          <AccountProvider>
            <SkyMotionProvider>
              <SkyBackdrop />
              <a className="skip" href="#noi-dung">
                Đến nội dung chính
              </a>
              <Header />
              <main id="noi-dung">{children}</main>
              <footer className="site-foot">
                <span>Tinh Bàn</span>
                <small>Tử Vi Đẩu Số · Lịch Việt Nam, UTC+7</small>
              </footer>
            </SkyMotionProvider>
          </AccountProvider>
        </MusicProvider>
      </body>
    </html>
  );
}
