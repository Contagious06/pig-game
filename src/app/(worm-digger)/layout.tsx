import type { Metadata, Viewport } from "next";
import "@fontsource/pixelify-sans/600.css";
import "@fontsource/pixelify-sans/700.css";
import "@/games/worm-digger/styles.css";

export const metadata: Metadata = { title: "Worm Digger", description: "Dig, swing, fly and solve puzzles to bring the lost baby worms home. For 1 to 4 players." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#24101f" };

export default function WormDiggerLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
