import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SnippetProvider } from "@/features/snippets/snippet-context";
import { AppShell } from "@/components/layout/app-shell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CodeVault — Personal Code Library & Developer Utilities",
  description:
    "Save, organize, search, and reuse code snippets with syntax highlighting, IndexedDB guest persistence, Supabase cloud sync, and a CSS compressor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <SnippetProvider>
          <AppShell>{children}</AppShell>
        </SnippetProvider>
      </body>
    </html>
  );
}
