import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SMC Trade Assistant — AI Chart Analysis",
  description:
    "Drag-and-drop trading chart screenshots and receive structured Smart Money Concepts setups: bias, POI, execution, and risk.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-mono min-h-screen">{children}</body>
    </html>
  );
}
