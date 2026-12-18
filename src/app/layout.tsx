import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TraceBack — Build Beyond the Right Answer",
  description:
    "A diagnostic learning engine that traces misconceptions back to their root prerequisite using Bayesian Prerequisite Knowledge Graphs and interactive visual repair labs.",
  openGraph: {
    title: "TraceBack — Build Beyond the Right Answer",
    description:
      "Pinpoint hidden upstream prerequisite misconceptions behind right answers with Bayesian DAG bisection and interactive visual repair micro-labs.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TraceBack — Build Beyond the Right Answer",
    description:
      "Bayesian Prerequisite Knowledge Graphs + Interactive Visual Repair Labs for ConstructEd 2026.",
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = window.localStorage.getItem('traceback_theme_v1');
    var theme = (stored === 'dark' || stored === 'light') ? stored : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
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
      data-theme="light"
      suppressHydrationWarning
      className={`${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
