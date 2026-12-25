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
  title: {
    default: "Saif Hossain — AI Automation Specialist & Workflow Engineer",
    template: "%s | Saif Hossain",
  },
  description:
    "Official portfolio of Saif Hossain — AI Automation Specialist, AI Workflow Engineer, and AI Content Systems Developer. Explore n8n systems, voice AI, web apps, and video production.",
  metadataBase: new URL("https://saifportfoliome.vercel.app"),
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Saif Hossain",
    "Saif Hossain portfolio",
    "Saif Hossain Chattogram",
    "AI Automation Specialist",
    "AI Workflow Engineer",
    "AI Content Systems Developer",
    "n8n workflow engineer",
    "Vapi voice AI",
    "Next.js portfolio",
    "rig_and_code",
  ],
  authors: [{ name: "Saif Hossain", url: "https://saifportfoliome.vercel.app" }],
  creator: "Saif Hossain",
  publisher: "Saif Hossain",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Saif Hossain — AI Automation Specialist & Workflow Engineer",
    description:
      "Official portfolio of Saif Hossain — AI automation systems, workflow engineering, voice AI, websites, and creative video production.",
    url: "https://saifportfoliome.vercel.app/",
    siteName: "Saif Hossain",
    type: "profile",
    firstName: "Saif",
    lastName: "Hossain",
    locale: "en_US",
    images: [
      {
        url: "/images/saif-portrait.jpg",
        width: 771,
        height: 1024,
        alt: "Portrait of Saif Hossain — AI Automation Specialist & Workflow Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saif Hossain — AI Automation Specialist & Workflow Engineer",
    description:
      "I build AI-powered workflows, automation systems, and digital experiences.",
    images: ["/images/saif-portrait.jpg"],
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
