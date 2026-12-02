import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "SKCK Digital – Layanan Kepolisian Digital (Prototipe)",
  description: "Prototipe pembelajaran layanan SKCK online. Seluruh data adalah data dummy.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:wght@600;700&display=swap"
        />
      </head>
      <body>
        <div className="topbar no-print">
          <div className="wrap">
            <span>Prototipe pembelajaran · Bukan layanan resmi Polri</span>
            <span>Gunakan data dummy</span>
          </div>
        </div>
        <SiteHeader />
        <main className="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}