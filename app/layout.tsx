import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LegalOps Copilot",
  description: "Multi-Agent Legal Operations Platform",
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
