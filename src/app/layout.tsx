import type { Metadata, Viewport } from "next";
import { Nunito, Young_Serif } from "next/font/google";

import "./globals.css";
import { Header } from "../components/shared/header/Header";
import { Content } from "../components/shared/content/Content"
import { Footer } from "../components/shared/footer/Footer";
import { RefreshOnFocus } from "../components/shared/RefreshOnFocus";
import { themeInitScript } from "../utils/theme";

// Nunito para o texto (formas redondas como as letras do logo) e Young Serif para os títulos
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
});

const youngSerif = Young_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-young-serif",
});

export const metadata: Metadata = {
  title: "MUSE Jidow · Menu",
  description: "Menu do MUSE Jidow, cozinha halal no Kilamba, Luanda.",
};

// Barra do browser no telemóvel com o azul da marca (nos dois temas, como o monograma)
export const viewport: Viewport = {
  themeColor: "#0D1430",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt"
      className={`${nunito.variable} ${youngSerif.variable}`}
      // data-theme é definido pelo script antes da hidratação
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Header />
        <Content className="w-full">{children}</Content>
        <Footer/>
        <RefreshOnFocus />
      </body>
    </html>
  );
}
