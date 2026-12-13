"use client"

import { useState, useEffect } from "react"
import { ExcelImport } from "./components/ExcelImport"
import { MixDesignForm } from "./components/MixDesignForm"
import { PlantSelector } from "@/app/components/PlantSelector"
import { supabase } from "@/app/lib/supabase"

export default function Dashboard() {
  const [plantId, setPlantId] = useState<string>("CON-02")
  const [showExcelImport, setShowExcelImport] = useState(false)
  const [showMixDesignForm, setShowMixDesignForm] = useState(false)
  const [success, setSuccess] = useState(false)

  // Load plants from Supabase
  useEffect(() => {
    const loadPlants = async () => {
      const { data, error } = await supabase
        .from("plants")
        .select("id, code, name")
        .eq("code", "CON-02")
        .single()
      
      if (error) console.error("Error loading plant data:", error)
      else if (data) {
        console.log("Plant data loaded:", data)
      }
    }
    loadPlants()
  }, [])

  const handlePlantSelect = (plant: { id: string; code: string; name: string }) => {
    setPlantId(plant.id)
  }

  const handleExcelClose = () => {
    setShowExcelImport(false)
  }

  const handleMixDesignClose = () => {
    setShowMixDesignForm(false)
    setSuccess(false)
  }

  const handleMixDesignSubmit = () => {
    setSuccess(true)
  }

  return (
    <div className="min-h-screen bg-amoled-dark text-foreground">
      {/* Header */}
      <header className="bg-surface-variant/50 backdrop-blur-sm border-b border-border/50 px-6 py-3">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-foreground">
            CON-02 Concrete Analytics Dashboard
          </h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setExcelImport(true)}
              className="text-sm text-primary hover:underline"
            >
              Import Excel
            </button>
            <button
              onClick={() => setShowMixDesignForm(true)}
              className="text-sm text-primary hover:underline"
            >
              Mix Design
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        {/* Plant Selector */}
        <PlantSelector onSelect={handlePlantSelect} />

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {/* Daily Production Card */}
          <div className="bg-surface rounded-lg p-4 shadow-sm border border-border/50">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Daily Production</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total:</span>
                <span className="font-medium text-primary">0 m³</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">With Pump:</span>
                <span className="font-medium">0 m³</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Without Pump:</span>
                <span className="font-medium">0 m³</span>
              </div>
            </div>
          </div>

          {/* Monthly Production Card */}
          <div className="bg-surface rounded-lg p-4 shadow-sm border border-border/50">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Monthly Production</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total:</span>
                <span className="font-medium text-primary">0 m³</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">With Pump:</span>
                <span className="font-medium">0 m³</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Without Pump:</span>
                <span className="font-medium">0 m³</span>
              </div>
            </div>
          </div>

          {/* Project Total Card */}
          <div className="bg-surface rounded-lg p-4 shadow-sm border border-border/50">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Project Total</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total:</span>
                <span className="font-medium text-primary">0 m³</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">With Pump:</span>
                <span className="font-medium">0 m³</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Without Pump:</span>
                <span className="font-medium">0 m³</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Production Entries */}
        <div className="bg-surface rounded-lg p-4 shadow-sm mt-6 border border-border/50">
          <h3 className="text-sm font-medium text-muted-foreground mb-4">Recent Production Entries</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface-variant/50">
                <tr>
                  <th className="text-left text-xs text-muted-foreground border-b px-3 py-2">Date</th>
                  <th className="text-left text-xs text-muted-foreground border-b px-3 py-2">BP-1</th>
                  <th className="text-left text-xs text-muted-foreground border-b px-3 py-2">BP-2</th>
                  <th className="text-left text-xs text-muted-foreground border-b px-3 py-2">With Pump</th>
                  <th className="text-left text-xs text-muted-foreground border-b px-3 py-2">Without Pump</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/50 hover:bg-surface-variant/30 transition-colors">
                  <td className="px-3 py-2">2026-05-01</td>
                  <td className="px-3 py-2">45</td>
                  <td className="px-3 py-2">38</td>
                  <td className="px-3 py-2">38</td>
                  <td className="px-3 py-2">45</td>
                </tr>
                <tr className="border-b border-border/50 hover:bg-surface-variant/30 transition-colors">
                  <td className="px-3 py-2">2026-05-02</td>
                  <td className="px-3 py-2">52</td>
                  <td className="px-3 py-2">40</td>
                  <td className="px-3 py-2">40</td>
                  <td className="px-3 py-2">52</td>
                </tr>
                <tr className="hover:bg-surface-variant/30 transition-colors">
                  <td className="px-3 py-2">2026-05-03</td>
                  <td className="px-3 py-2">0</td>
                  <td className="px-3 py-2">0</td>
                  <td className="px-3 py-2">0</td>
                  <td className="px-3 py-2">0</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Excel Import Wizard */}
        {showExcelImport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-surface rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <ExcelImport 
                plantId={plantId} 
                onClose={handleExcelClose} 
              />
            </div>
          </div>
        )}

        {/* Mix Design Form */}
        {showMixDesignForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-surface rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <MixDesignForm 
                plantId={plantId}
                onSubmit={handleMixDesignSubmit}
              />
              <div className="p-4 border-t border-border/50 flex justify-end">
                <button 
                  onClick={handleMixDesignClose}
                  className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Back to Dashboard
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success Modal */}
        {success && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-surface rounded-lg shadow-xl max-w-md w-full p-8 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 text-xl">✓</span>
              </div>
              <h2 className="text-lg font-bold mb-2">Success!</h2>
              <p className="text-sm text-muted-foreground mb-6">
                Your mix design has been submitted for approval.
              </p>
              <button 
                onClick={handleMixDesignClose}
                className="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}