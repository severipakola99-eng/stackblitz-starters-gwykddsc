import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tarjouslaskenta",
  description: "MVP – valmistavan teollisuuden tarjouslaskenta",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fi">
      <body className="antialiased">{children}</body>
    </html>
  );
}
