import type { Metadata } from "next";
import { Sora, Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import ChatbotWidget from "@/components/ChatbotWidget";
import ProfileDrawer from "@/components/ProfileDrawer";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PrepZenith - Student Placement Hub",
  description: "A comprehensive AI-powered placement platform. Scan resumes, practice mock HR and Technical interviews, solve DSA coding challenges, and take timed aptitude tests.",
  keywords: ["PrepZenith", "Placement Prep", "AI Mock Interview", "Resume Analyzer", "DSA Coding Arena", "Aptitude Practice", "Interview AI", "Rishi Ojha"],
  authors: [{ name: "Rishi Ojha" }],
  creator: "Rishi Ojha",
  publisher: "PrepZenith",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "PrepZenith - Student Placement Hub",
    description: "Prepare for your dream placements with AI Mock Recruiter interviews, ATS checks, and coding arenas.",
    url: "https://prepzenith-m1ic.vercel.app",
    siteName: "PrepZenith",
    locale: "en_US",
    type: "website",
  },
  verification: {
    google: "5aqtJDf6wjXxwVZxKyDMWOPLYDRcqpgFoV6MRAORb0M",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${inter.variable} ${geistMono.variable} h-full antialiased light sidebar-collapsed`}
    >
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100 light">
        <AuthProvider>
          {children}
          <ChatbotWidget />
          <ProfileDrawer />
        </AuthProvider>
      </body>
    </html>
  );
}

