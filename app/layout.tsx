/**
 * 根布局组件
 * 
 * 该文件定义了整个应用程序的根布局
 * 包括全局的 HTML 结构、样式和元数据设置
 */

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// 导入 Geist 字体
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * 元数据配置
 * 包括页面标题、描述、图标等信息
 */
export const metadata: Metadata = {
  title: "应用程序生命周期管理系统",
  description: "一个完整的 Next.js 应用程序生命周期管理系统演示",
  keywords: ["生命周期", "Next.js", "应用管理", "初始化"],
  authors: [{ name: "应用团队" }],
};

/**
 * 根布局组件
 * 
 * @param children React 子组件
 * @returns 根布局元素
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#ffffff" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white dark:bg-black`}
      >
        {/* 应用根容器 */}
        <div id="root">
          {children}
        </div>
      </body>
    </html>
  );
}
