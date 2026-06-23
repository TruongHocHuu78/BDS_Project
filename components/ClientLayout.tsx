"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Toaster } from "react-hot-toast";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const pathname = usePathname();

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register";

  return (
    <>
      {!isAuthPage && <Header />}

      <main className={!isAuthPage ? "pt-20" : ""}>
        {children}
        <Toaster position="top-right" />
      </main>

      {!isAuthPage && <Footer />}
    </>
  );
}