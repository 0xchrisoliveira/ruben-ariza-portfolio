import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ruben Ariza — Fotografia",
  description: "Portfólio de Ruben Ariza — fotografia gastronômica, moda e retratos profissionais com direção de luz, textura e presença.",
  metadataBase: new URL("https://ruben-ariza-portfolio.vercel.app"),
  openGraph: {
    title: "Ruben Ariza — Fotografia",
    description: "Fotografia gastronômica, moda e retratos profissionais.",
    type: "website",
    locale: "pt_BR",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}