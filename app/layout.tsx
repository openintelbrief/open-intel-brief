import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Open Intel Brief | Monitor. Understand. Anticipate.",
  description: "A global open-source intelligence briefing platform tracking geopolitical, military, economic and infrastructure developments."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}