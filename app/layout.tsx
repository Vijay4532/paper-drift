import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Paper Drift — A Slow-Internet Digital Letterbox",
    template: "%s — Paper Drift",
  },
  description:
    "A calm, slow-internet digital letterbox where strangers read and share anonymous letters, short stories, soft quotes, and late-night thoughts from around the world.",
  openGraph: {
    title: "Paper Drift — A Slow-Internet Digital Letterbox",
    description:
      "Pull up a chair. Someone left a letter open for you. Read anonymous letters, short stories, and echoes from around the world.",
    type: "website",
    siteName: "Paper Drift",
  },
  twitter: {
    card: "summary",
    title: "Paper Drift — A Slow-Internet Digital Letterbox",
    description:
      "A calm, slow-internet digital letterbox for anonymous letters, short stories, and late-night thoughts from around the world.",
  },
  verification: {
    google: "xQHV4qNUlvWzw6TGeF2vR2BYgAHldWV73IpOmGNfuz4",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('paper-drift-theme');
    if (saved === 'midnight') {
      document.documentElement.setAttribute('data-theme', 'midnight');
    } else {
      document.documentElement.setAttribute('data-theme', 'warm');
    }
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'warm');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="warm"
      suppressHydrationWarning
      className={`${newsreader.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col paper-grain">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
