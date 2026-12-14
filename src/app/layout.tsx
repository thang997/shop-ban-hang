import type { Metadata } from "next";
import { Baloo_2, Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const font = Be_Vietnam_Pro({
  variable: "--font-sans-vn",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

// Chữ tiêu đề tròn, đậm, có dấu tiếng Việt — hợp hàng trẻ em
const display = Baloo_2({
  variable: "--font-display-vn",
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_SHOP_NAME || "Cửa hàng",
  description: "Đặt hàng nhanh – nhận hàng mới trả tiền (COD)",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${font.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
