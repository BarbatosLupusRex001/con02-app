import "./globals.css"
import type { Metadata } from "next"
import { ThemeProvider } from "@/app/contexts/ThemeContext"
import { LanguageProvider } from "@/app/contexts/LanguageContext"
import { AuthProvider } from "@/app/contexts/AuthContext"

export const metadata: Metadata = {
  title: "CON-02 Concrete Analytics",
  description: "Concrete Batching Plant Data Analysis & Reporting",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background font-sans antialiased min-h-screen">
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>{children}</AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
