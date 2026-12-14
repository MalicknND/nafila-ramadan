import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource/amiri/latin-400.css";
import "@fontsource/amiri/latin-700.css";
import "@fontsource/amiri/arabic-400.css";
import "@fontsource/amiri/arabic-700.css";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { LanguageProvider, RamadanStartProvider } from "@/components/Providers";
import SuggestionsModal from "@/components/SuggestionsModal";

const SITE_URL = "https://www.nafila-ramadan.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Nafila Ramadan",
    template: "%s | Nafila Ramadan",
  },
  description:
    "Nafila du Ramadan - Les 30 Nafila extraits du livre de Serigne Souhaibou Mbacké",
  keywords: ["Nafila", "Ramadan", "prière", "Serigne Souhaibou Mbacké"],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: SITE_URL,
    siteName: "Nafila Ramadan",
    title: "Nafila Ramadan",
    description:
      "Nafila du Ramadan - Les 30 Nafila extraits du livre de Serigne Souhaibou Mbacké",
    images: [
      {
        url: "/nafila.png",
        width: 512,
        height: 512,
        alt: "Nafila Ramadan",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Nafila Ramadan",
    description:
      "Nafila du Ramadan - Les 30 Nafila extraits du livre de Serigne Souhaibou Mbacké",
  },
};

// Dans app/layout.tsx (ou app/viewport.ts)

export const viewport = {
  themeColor: "#1a3d2e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/uthmanic_warsh.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=document.documentElement,c=d.classList;try{var s=localStorage.getItem('nafila-dark');if(s==='false')c.remove('dark');else c.add('dark');}catch(e){c.add('dark');}})();`,
          }}
        />
      </head>
      <body className="font-sans">
<LanguageProvider>
        <RamadanStartProvider>
          {children}
          <SuggestionsModal />
          <Analytics />
        </RamadanStartProvider>
      </LanguageProvider>
      </body>
    </html>
  );
}
