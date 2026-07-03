import type { Metadata } from "next";
import { Inter, Limelight } from "next/font/google";
import "./globals.scss";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const limelight = Limelight({
  variable: "--font-limelight",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Ravelry Roulette",
  description: "Let chance decide your next cast on",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${limelight.variable}`}>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
