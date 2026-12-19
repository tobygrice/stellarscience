import { ViewTransition } from "react";
import type { Metadata } from "next";
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ObservatoryProvider } from "@/components/observatory-context";
import { ConstellationCanvas } from "@/components/constellation-canvas";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Stellar Science | Stargazing and Science",
  description:
    "Stellar Science offers an amazing experience observing the night sky and science experiences on camps across South Australia and the Flinders Ranges.",
  icons: {
    icon: [
      { url: "/images/logo.svg", type: "image/svg+xml" },
      { url: "/images/favicon.png", type: "image/png" },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <body className="min-h-screen font-sans">
        <ObservatoryProvider>
          <ConstellationCanvas />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <ViewTransition>{children}</ViewTransition>
            </main>
            <Footer />
          </div>
        </ObservatoryProvider>
      </body>
    </html>
  );
}
