import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Outfit, DM_Sans } from "next/font/google";
import { AppThemeProvider } from "@/components/providers/app-theme";
import "./globals.css";

const display = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const sans = DM_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "FitWithMe — Train, track, transform",
  description:
    "Mobile-first fitness companion: calories, meals, steps, workouts, BMI, and AI coaching powered by Gemini.",
  keywords: [
    "fitness",
    "calories",
    "BMI",
    "meal tracking",
    "Gemini",
    "FitWithMe",
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0a14" },
    { media: "(prefers-color-scheme: light)", color: "#0b0a14" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body
          className={`${sans.variable} ${display.variable} min-h-dvh font-sans`}
        >
          <AppThemeProvider>{children}</AppThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
