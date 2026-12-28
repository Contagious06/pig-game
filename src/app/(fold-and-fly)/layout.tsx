import type { Metadata, Viewport } from "next";
import "@fontsource/cabin-sketch/700.css";
import "@fontsource/patrick-hand/400.css";
import "@/games/fold-and-fly/styles.css";

export const metadata: Metadata = { title: "Fold & Fly", description: "Fold a paper plane, throw it and fly it as far as you can. For 1 to 4 players." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#a5e0f2" };

export default function FoldAndFlyLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
