import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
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
  title: "Paper Drift — A Slow-Internet Digital Letterbox",
  description:
    "An aesthetic, calm digital letterbox where people read and share anonymous letters, short stories, and inspiring thoughts from around the world.",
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
      <body className="min-h-full flex flex-col paper-grain">{children}</body>
    </html>
  );
}
