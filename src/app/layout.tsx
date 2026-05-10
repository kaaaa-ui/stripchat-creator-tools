import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Creator Tools | ライブチャット配信者向け無料ツール",
  description:
    "プロフバナー作成・画像編集・モザイク加工。ブラウザだけで完結、登録不要、画像はサーバーに保存されません。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
