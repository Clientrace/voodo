import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

/* ---------------------------------------------------------------- types */

interface RootLayoutProps {
  children: ReactNode;
}

/* ------------------------------------------------------------ constants */

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Voodo",
  description: "A simple todo app",
};

/* ------------------------------------------------------------ components */

const RootLayout = ({ children }: Readonly<RootLayoutProps>) => (
  <html
    lang="en"
    className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
  >
    <body className="min-h-full flex flex-col">{children}</body>
  </html>
);

export default RootLayout;
