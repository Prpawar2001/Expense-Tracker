import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tabby — Split bills & trips, free forever",
  description: "Track group expenses, split fairly, settle up. Unlimited expenses, no ads in the flow.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased text-gray-900">{children}</body>
    </html>
  );
}
