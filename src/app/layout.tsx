import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Backable",
  description: "Is your idea backable? An investment committee for your idea: checked against 136,444 real launches, sharpened with real strategy. By Sooraj Ram.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600;6..72,700&family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&family=Caveat:wght@600;700&display=swap"
        />
        {/* Loaded in order with defer: motion (GSAP), hand-drawn marks (rough-notation), Brayden's 3D portrait (Zdog), then the app. */}
        <script defer src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
        <script defer src="https://unpkg.com/rough-notation@0.5.1/lib/rough-notation.iife.js"></script>
        <script defer src="https://unpkg.com/zdog@1.1.3/dist/zdog.dist.min.js"></script>
        <script defer src="/backable.js"></script>
      </head>
      <body>{children}</body>
    </html>
  );
}
