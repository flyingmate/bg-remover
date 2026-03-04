import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI 이미지 배경 제거 - 무료로 시작하기",
  description: "AI로 이미지 배경을 자동으로 제거합니다. 무료 5회 제공",
  keywords: ["AI 배경 제거", "배경 지우기", "이미지 편집", "무료 배경 제거", "BG Magic"],
  openGraph: {
    title: "AI 이미지 배경 제거 - 무료로 시작하기",
    description: "AI로 이미지 배경을 자동으로 제거합니다. 무료 5회 제공",
    url: "https://bg-magic.vercel.app", // 실제 배포 주소로 변경 필요
    siteName: "AI BG Magic",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AI BG Magic - AI 이미지 배경 제거",
      },
    ],
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI 이미지 배경 제거 - 무료로 시작하기",
    description: "AI로 이미지 배경을 자동으로 제거합니다. 무료 5회 제공",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
