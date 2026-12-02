import type { Metadata, Viewport } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "AgriMarket — African harvests, verified trade",
  description: "Verified agricultural lots, intelligent market guidance, and protected settlement for African trade.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#161a12",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
