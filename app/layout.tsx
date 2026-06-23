import "./globals.css";
import type { Metadata } from "next";
import ClientLayout from "@/components/ClientLayout";
import ChatWidget from "@/components/ChatWidget";
import { FontProvider } from "@/context/FontContext";
import DesertDust from "@/components/DesertDust";

export const metadata: Metadata = {
  title: "Thiên Hà Group",
  description: "Nền tảng quản lý bất động sản",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className="antialiased font-sans">
        <FontProvider>
          <ClientLayout><DesertDust />{children}</ClientLayout>
        </FontProvider>
        <ChatWidget />
      </body>
    </html>
  );
}