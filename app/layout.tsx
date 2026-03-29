import type { Metadata } from "next";
import { Press_Start_2P } from "next/font/google";
import "./globals.css";

const pixelFont = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-press-start",
});

export const metadata: Metadata = {
  title: "REDDIT.EXE",
  description: "8-bit subreddit monitor",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${pixelFont.variable} h-full`}
    >
      <body className="bg-[#070a07] text-[#39ff14] min-h-screen relative">
        <div className="scanlines" />
        <div className="scanline-highlight" />
        {children}
      </body>
    </html>
  );
}
