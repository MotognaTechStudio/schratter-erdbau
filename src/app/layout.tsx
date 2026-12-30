import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CallBar from "@/components/CallBar";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

// Solo para el lema «Ihr Partner am Bau»
const archivoKursiv = Archivo({
  subsets: ["latin"],
  weight: "700",
  style: "italic",
  variable: "--font-archivo-kursiv",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://schratter-erdbau.at"),
  title: {
    default: "Schratter Erdbau GmbH | Transport & Erdbau aus Kapfenberg",
    template: "%s | Schratter Erdbau GmbH",
  },
  description:
    "Baustellen-Transporte, Tieflader, Kran- und Baggerarbeiten, Kelleraushub, Schotter und Humus. Familienbetrieb aus Kapfenberg, seit 1983.",
  keywords: [
    "Transport",
    "Erdbau",
    "Kapfenberg",
    "Obersteiermark",
    "Baggerarbeiten",
    "Kranarbeiten",
    "Tieflader",
    "Schotter",
    "Humus",
  ],
  authors: [{ name: "Schratter Erdbau GmbH" }],
  creator: "Schratter Erdbau GmbH",
  icons: {
    icon: "/images/logo-icon/Schratter-icon.png",
    apple: "/images/logo-icon/Schratter-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "de_AT",
    url: "https://schratter-erdbau.at",
    siteName: "Schratter Erdbau GmbH",
    title: "Schratter Erdbau GmbH | Transport & Erdbau aus Kapfenberg",
    description:
      "Baustellen-Transporte, Tieflader, Kran- und Baggerarbeiten in der Obersteiermark. Familienbetrieb seit 1983.",
    images: [
      {
        url: "/images/og-schratter.jpg",
        width: 1200,
        height: 630,
        alt: "Schratter Tieflader mit verladenem Kettenbagger",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Schratter Erdbau GmbH | Transport & Erdbau",
    description:
      "Baustellen-Transporte, Tieflader, Kran- und Baggerarbeiten in der Obersteiermark.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className={`${archivo.variable} ${archivoKursiv.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CallBar />
      </body>
    </html>
  );
}
