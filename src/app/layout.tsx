import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Interior Design Assistant",
  description:
    "Upload a room and a style, and get a concept, color palette, furniture suggestions with dimensions, materials, and lighting — grounded in your actual photo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
