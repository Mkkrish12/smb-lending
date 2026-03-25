import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import AppShell from "@/components/layout/AppShell";
import "./globals.css";

const fontDisplay = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const fontBody = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Fundwell Recovery",
  description: "Turn declined applicants into future customers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontDisplay.variable} ${fontBody.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--brand-cream)] text-[var(--brand-navy)]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
