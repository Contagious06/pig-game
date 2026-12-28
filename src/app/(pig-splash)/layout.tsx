import type { Metadata, Viewport } from "next";
import "@fontsource/baloo-2/500.css";
import "@fontsource/baloo-2/700.css";
import "@fontsource/baloo-2/800.css";
import "@/games/pig-splash/styles.css";

export const metadata: Metadata = {
  title: "Pig Splash: Jump in a Muddle Puddle",
  description: "A cheerful, splashy platform game for children aged 5 and up.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#6fcbff" };

export default function PigSplashLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
