import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { getSiteUrl } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Aurane",
    template: "%s · Aurane",
  },
  description: "Giving you compliments in a bottle. Original perfumes delivered across Nigeria.",
  alternates: { canonical: getSiteUrl() },
  openGraph: {
    type: "website",
    siteName: "Aurane",
    locale: "en_NG",
    title: "Aurane",
    description: "Giving you compliments in a bottle. Original perfumes delivered across Nigeria.",
  },
  icons: {
    icon: "https://dodptt9f4zk9h.cloudfront.net/stores/294798/favicon.jpeg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${inter.variable} ${cormorant.variable} ${inter.className} antialiased`}>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#141210",
              color: "#f4efe6",
              border: "1px solid #2c2822",
              borderRadius: "2px",
            },
          }}
        />
      </body>
    </html>
  );
}
