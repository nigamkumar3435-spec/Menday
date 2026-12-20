import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { PwaProvider } from "@/components/pwa/pwa-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Menday — A calmer bench for repair cafés",
    template: "%s · Menday",
  },
  description:
    "Menday is the intake desk and bench journal for volunteer repair cafés. Log what arrives, note what you try, and hand every item back with a story.",
  applicationName: "Menday",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Menday",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  keywords: [
    "repair café",
    "repair tracker",
    "volunteer repair",
    "right to repair",
    "community workshop",
  ],
  openGraph: {
    title: "Menday — A calmer bench for repair cafés",
    description:
      "Intake tickets, bench notes, pickup-ready queues and fix-rate insights for volunteer repair cafés.",
    type: "website",
    siteName: "Menday",
  },
};

export const viewport: Viewport = {
  themeColor: "#f3eee4",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="h-full scroll-smooth antialiased"
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
