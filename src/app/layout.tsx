import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gold Rate Poster",
  description: "Generate and publish a gold rate blog to WordPress",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
