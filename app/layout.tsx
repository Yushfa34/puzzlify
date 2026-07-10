import type { Metadata, Viewport } from "next";
import { Space_Grotesk, DM_Sans, Space_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { AppProviders } from "@/components/ui/AppProviders";

/** Display: headlines. */
const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

/** Body: paragraphs, buttons. */
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

/** Utility: numbers, labels, readouts. */
const mono = Space_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Puzzlify — Your hands are the shutter",
  description:
    "Frame a shot with both hands. AI hand tracking fires the shutter, cuts you into tiles, and shuffles. Runs entirely in your browser.",
  keywords: ["puzzle", "hand tracking", "webcam game", "MediaPipe"],
};

export const viewport: Viewport = { themeColor: "#F5F5F6" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <body>
        <AppProviders>{children}</AppProviders>
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}