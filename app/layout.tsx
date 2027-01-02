import type { Metadata } from "next";
import "./globals.css";
import TutorMount from "@/components/tutor/TutorMount";
import NavTracker from "@/components/ui/NavTracker";
import SyncRunner from "@/components/auth/SyncRunner";

export const metadata: Metadata = {
  title: "VibePath — Build it. Learn it. Master it.",
  description: "Generate any app with AI, then master the code behind it through an interactive learning journey.",
  openGraph: {
    title: "VibePath — Build it. Learn it. Master it.",
    description: "Generate any app with AI, then master the code behind it through an interactive learning journey.",
    images: [{ url: "/brand/vibepath-social-1200x630.png", width: 1200, height: 630, alt: "VibePath" }],
  },
  twitter: { card: "summary_large_image", images: ["/brand/vibepath-social-1200x630.png"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var t=localStorage.getItem('vp-theme');if(t!=='light')document.documentElement.classList.add('dark');})()`,
          }}
        />
      </head>
      <body className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white antialiased" suppressHydrationWarning>
        {children}
        <NavTracker />
        <TutorMount />
        <SyncRunner />
      </body>
    </html>
  );
}
