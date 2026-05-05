import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "在线抽奖系统",
  description: "手机端大转盘抽奖应用",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${inter.variable} font-sans antialiased`}
      >
        <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400">
          {children}
        </div>
      </body>
    </html>
  );
}
