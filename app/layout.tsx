import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Intro from "@/components/Intro";
import { INTRO_GATE } from "@/lib/introGate";
import "./globals.css";

const hubot = localFont({
  src: [
    { path: "../public/fonts/hubot-500.woff2", weight: "500" },
    { path: "../public/fonts/hubot-700.woff2", weight: "700" },
  ],
  variable: "--font-hubot",
  display: "swap",
});
const jakarta = localFont({ src: "../public/fonts/jakarta-var.woff2", weight: "200 800", variable: "--font-jakarta", display: "swap" });

// share images resolve against wherever the site is really served
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = host ? `https://${host}` : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Seniman Coffee: specialty coffee and design from Bali",
  description:
    "Seniman is an Indonesian specialty coffee roaster and design studio with five coffee studios in Bali and Surabaya. Visit, buy beans, join a workshop or work with our roastery.",
  openGraph: { title: "Seniman Coffee", description: "The culture of specialty coffee and design.", images: ["/og.jpg"], type: "website" },
};
export const viewport: Viewport = { themeColor: "#f1f3f2", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hubot.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: INTRO_GATE }} />
        <Intro />
        {children}
      </body>
    </html>
  );
}
