import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hemit Patel",
  description:
    "Hemit Patel is an engineer in Toronto. He writes about AI and work, and built DailySAT and Talem.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
