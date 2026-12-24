import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const dmSans = localFont({
  src: "./fonts/dm-sans-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-dm-sans",
  display: "swap",
});

const instrumentSerif = localFont({
  src: [
    { path: "./fonts/instrument-serif-regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "100 800",
  style: "normal",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Saif Hossain — AI Automation Specialist & Workflow Engineer",
  description:
    "Personal portfolio of Saif Hossain — AI Automation Specialist, AI Workflow Engineer, and AI Content Systems Developer. Selected work across AI automation systems, web experiences, and creative video production.",
  metadataBase: new URL("https://saifportfoliome.vercel.app"),
  openGraph: {
    title: "Saif Hossain — AI Automation Specialist & Workflow Engineer",
    description:
      "I build AI-powered workflows, automation systems, and digital experiences.",
    type: "website",
    locale: "en_US",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-canvas text-ink antialiased selection:bg-accent selection:text-white">
        {children}
      </body>
    </html>
  );
}
