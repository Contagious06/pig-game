import type { Metadata, Viewport } from "next";
import "@fontsource/baloo-2/500.css";
import "@fontsource/baloo-2/700.css";
import "@fontsource/baloo-2/800.css";
import "./hub.css";

export const metadata: Metadata = { title: "Pick a game", description: "Games to play in the browser." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffd95a" };

export default function HubLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
