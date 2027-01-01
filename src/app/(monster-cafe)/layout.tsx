import type { Metadata, Viewport } from "next";
import "@fontsource/baloo-2/600.css";
import "@fontsource/baloo-2/800.css";
import "@fontsource/patrick-hand/400.css";
import "@/games/monster-cafe/styles.css";

export const metadata: Metadata = { title: "Monster Café", description: "Spell words to cook silly food for hungry monsters. For children learning to read." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#3a2358" };

export default function MonsterCafeLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
