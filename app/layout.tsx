import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hemit Patel",
  description:
    "Hemit Patel is a Toronto-based engineer and AI consultant working at the intersection of artificial intelligence, automation, and software engineering.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={newsreader.variable} data-color-mode="light">
      <body>{children}</body>
    </html>
  );
}