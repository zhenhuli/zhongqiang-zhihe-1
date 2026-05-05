import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "在线白板协作系统",
  description: "支持图形绘制、文字备注、历史回放的在线白板",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
