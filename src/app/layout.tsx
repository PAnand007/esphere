import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ABC Institute of Technology — Academic Registry",
  description: "Academic attendance, marks, examinations, fees, and library records",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col font-sans bg-canvas text-ink antialiased selection:bg-accent selection:text-white">
        {children}
      </body>
    </html>
  );
}
