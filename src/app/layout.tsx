import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ABC Institute of Technology — Academic ERP",
  description: "Academic registry, attendance, examinations, fees, and library records",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col font-sans bg-[#F4F2ED] text-[#141B24] antialiased selection:bg-[#1B365D] selection:text-white">
        {children}
      </body>
    </html>
  );
}
