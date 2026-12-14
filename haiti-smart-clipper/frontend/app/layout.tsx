import type { Metadata } from "next";
import { Toaster } from "sonner";
import { Sidebar } from "@/components/app/sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Haiti Smart Clipper",
  description: "AI news clipping for Haitian Creole video",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ht" className="dark">
      <body className="flex min-h-screen">
        <Sidebar />
        <main className="min-w-0 flex-1">{children}</main>
        <Toaster theme="dark" position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
