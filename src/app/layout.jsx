"use client";

import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { TestProvider } from "@/contexts/TestContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { usePathname } from "next/navigation";

export default function RootLayout({ children }) {
  const pathname = usePathname();
  
  // Don't show Header and Footer on admin pages
  const isAdminPage = pathname?.startsWith("/admin");

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"} />
      </head>
      <body className="flex flex-col min-h-screen bg-gray-50 text-gray-900">
        <AuthProvider>
          <TestProvider>

            {/* Header (client component) - Hide on admin pages */}
            {!isAdminPage && <Header />}

            {/* Main content */}
            <main className="flex-1">
              {children}
            </main>

            {/* Footer (client component) - Hide on admin pages */}
            {!isAdminPage && <Footer />}

          </TestProvider>
        </AuthProvider>
        
      </body>
    </html>
  );
}
