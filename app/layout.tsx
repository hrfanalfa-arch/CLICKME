import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CLICKME — Capture Your Little Moments",
  description: "A little photobooth for your sweetest moments."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
