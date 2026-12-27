import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const anton = localFont({ src: "./fonts/anton.woff2", variable: "--font-anton", weight: "400", display: "swap" });
const inter = localFont({ src: "./fonts/inter.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });
const mono = localFont({ src: "./fonts/jetbrains.woff2", variable: "--font-jet", weight: "100 800", display: "swap" });

export const metadata: Metadata = {
  title: "GYM64 | CrossFit and fitness training",
  description: "GYM64 is a fitness community built around strength, performance, movement and consistency.",
};

export const viewport: Viewport = { themeColor: "#0B1026" };

/* Runs before first paint so repeat visits get the short preloader. */
const visitScript = `try{var k="gym64-visited";if(sessionStorage.getItem(k))document.documentElement.dataset.visited="1";sessionStorage.setItem(k,"1")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: visitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
