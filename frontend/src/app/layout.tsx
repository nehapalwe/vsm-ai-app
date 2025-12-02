import type { Metadata } from "next";
import "./globals.css";
 
export const metadata: Metadata = {
  title: "Value Stream Mapping",
  description: "Visualize and manage value streams for your apps",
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