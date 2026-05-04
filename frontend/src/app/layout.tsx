import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Random Image API",
  description: "Lightweight, stable, cross-domain random image API service",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {children}
      </body>
    </html>
  );
}
