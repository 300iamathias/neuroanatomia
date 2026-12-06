import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ServiceWorkerRegister } from "@/components/sw-register";

// Plus Jakarta Sans: humanista y redondeada → amigable y muy legible en pantalla
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafbfc" },
    { media: "(prefers-color-scheme: dark)", color: "#1b2433" },
  ],
};

// URL pública del sitio para las imágenes OG absolutas. Vercel NO define esta
// variable por sí solo: si quieres imágenes perfectas al compartir, añade en
// Vercel → Settings → Environment Variables:
//   NEXT_PUBLIC_SITE_URL = https://tu-dominio.vercel.app
// Sin ella se usa un placeholder y la app funciona igual.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://neuroatlas.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "NeuroAtlas · Sistema límbico, lóbulos y surcos",
  description:
    "Atlas interactivo para estudiar neuroanatomía: toca cada estructura del cerebro, gana XP, sube de nivel y practica con el simulador de práctica.",
  keywords: ["neuroanatomía", "sistema límbico", "lóbulos cerebrales", "surcos y giros", "estudio", "práctica", "repaso", "quiz", "flashcards"],
  authors: [{ name: "NeuroAtlas" }],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon-64.png", type: "image/png", sizes: "64x64" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "🧠 NeuroAtlas · Aprende neuroanatomía jugando",
    description:
      "Toca el cerebro, gana XP, desbloquea logros y practica neuroanatomía jugando. 71 estructuras, 123 preguntas y un simulador de práctica. ¡Gratis!",
    siteName: "NeuroAtlas",
    type: "website",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NeuroAtlas · Atlas interactivo de neuroanatomía" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "🧠 NeuroAtlas · Aprende neuroanatomía jugando",
    description: "Toca el cerebro, gana XP y practica neuroanatomía. ¡Gratis!",
    images: ["/og-image.jpg"],
  },
};

// Google Analytics 4 opcional: solo se carga si defines NEXT_PUBLIC_GA_ID
// (Vercel → Settings → Environment Variables). Sin ella, cero rastreo.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Aplica el tema guardado ANTES de pintar (evita el flash oscuro↔claro) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('neuroatlas-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}`,
          }}
        />
      </head>
      <body
        className={`${jakarta.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
        <ServiceWorkerRegister />
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}', { anonymize_ip: true });`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
