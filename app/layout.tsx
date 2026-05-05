import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "天黑请闭眼 - 在线狼人杀",
  description: "在线多人桌游 - 天黑请闭眼简化版",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head>
        <meta name="theme-color" content="#1a1a2e" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className="min-h-screen max-w-lg mx-auto bg-[#1a1a2e]">
        {children}
      </body>
    </html>
  );
}
