import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import AtlasFooter from "@/components/atlas/AtlasFooter";
import AtlasDataProvider from "@/components/atlas/AtlasDataProvider";

const sans = localFont({ src: "./fonts/Geist.woff2", variable: "--font-sans", display: "swap", weight: "100 900" });
const mono = localFont({ src: "./fonts/GeistMono.woff2", variable: "--font-mono", display: "swap", weight: "100 900" });

export const metadata: Metadata = {
  title: "Sparsh Shandilya — Full-stack Developer",
  description: "Explore Sparsh Shandilya’s full-stack development work, from collaborative editors to API tooling, and get in touch.",
  icons: { icon: "/atlas-mark.svg" },
};

export const viewport: Viewport = { themeColor: "#101111" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body id="top"><AtlasDataProvider footer={<AtlasFooter />}>{children}</AtlasDataProvider></body>
    </html>
  );
}
