import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";

export const metadata: Metadata = {
  title: "BallisticLens",
  description: "Firearm Ballistics Encyclopedia"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans text-foreground">
        <Navbar />
        <DisclaimerBanner />
        <main className="mx-auto max-w-7xl px-4 md:px-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
