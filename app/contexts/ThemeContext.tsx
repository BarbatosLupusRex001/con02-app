"use client"

import React, { createContext, useContext, useState, useEffect } from "react"

type ThemeMode = "light" | "dark" | "amoled"

interface ThemeContextType {
  theme: ThemeMode
  setTheme: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    // Check for saved theme or system preference
    const saved = localStorage.getItem("theme") as ThemeMode | null
    if (saved) return saved
    
    // Check system preference
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    const prefersAmoled = navigator.userAgent.toLowerCase().includes("amoled") || 
                          navigator.userAgent.toLowerCase().includes("oled")
    return prefersAmoled ? "amoled" : (prefersDark ? "dark" : "light")
  })

  useEffect(() => {
    const root = document.documentElement
    
    // Remove all theme classes
    root.classList.remove("light-mode", "dark-mode", "amoled-mode")
    
    // Add the selected theme class
    root.classList.add(`${theme}-mode`)
    
    // Save preference
    localStorage.setItem("theme", theme)
  }, [theme])

  const setThemeMode = (mode: ThemeMode) => {
    setTheme(mode)
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme: setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}