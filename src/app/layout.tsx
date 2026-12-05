import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { SralyaUserShell } from "@/components/sralya/SralyaUserShell";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "StudyCenter | TNPSC Civil Services Examination Preparation Platform",
  description: "Tamil Nadu's premier TNPSC examination preparation platform with 100-mark full mock tests, 50-mark speed drills, 10 subject syllabi, and 2026 worldwide current affairs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className={`${inter.className} antialiased min-h-screen bg-slate-50 selection:bg-blue-200 selection:text-blue-900`}>
        <StoreProvider>
          {children}
          <SralyaUserShell />
        </StoreProvider>
      </body>
    </html>
  );
}
