import type { Metadata } from "next";
import "./globals.css";
import QueryProvider from "@/providers/query-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "ResumeAI – Build ATS-Optimized Resumes with AI",
  description:
    "Create professional, ATS-friendly resumes in minutes with AI-powered content generation. Get real-time ATS score analysis and smart writing suggestions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <QueryProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "#fff",
                border: "1px solid #E2E8F0",
                color: "#0F172A",
                fontSize: "14px",
                fontFamily: "Inter, sans-serif",
              },
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}