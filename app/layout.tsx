import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Analytics } from "@vercel/analytics/react";

export const viewport: Viewport = {
  themeColor: "#fbf7f0",
};

export const metadata: Metadata = {
  title: "CLICKME — Capture Your Little Moments",
  description: "A little photobooth for your sweetest moments. Take cute photos, make photo strips, and keep the memory close.",
  applicationName: "CLICKME",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "CLICKME", statusBarStyle: "default" },
  openGraph: {
    title: "CLICKME — Capture Your Little Moments",
    description: "A little photobooth for your sweetest moments.",
    type: "website",
    locale: "id_ID",
    siteName: "CLICKME",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
