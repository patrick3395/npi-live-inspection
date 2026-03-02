import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NPI Live Inspection Feed",
  description: "Real-time inspection reporting by Noble Property Inspections",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">{children}</body>
    </html>
  );
}
