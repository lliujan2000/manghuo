import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "忙活 - 每日忙碌记录",
  description: "记录每天的忙碌，复盘成长",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50">
        {children}
      </body>
    </html>
  );
}
