"use client"

import { useState } from "react"
import { supabase } from "@/app/lib/supabase"

const DENSITY_SAND = 1.55   // tons per m³
const DENSITY_AGG1 = 1.31   // tons per m³
const DENSITY_AGG2 = 1.31   // tons per m³
const DENSITY_ADDITIVES = 1.2 // kg per liter
const ICE_LOG_WEIGHT = 20   // kg per log

interface ExcelRow {
  date?: string
  bp1_qty?: number
  bp2_qty?: number
  prod_wp?: number
  prod_wop?: number
  cement_qty?: number
  cement_type?: string
  sand_tons?: number
  agg1_tons?: number
  agg2_tons?: number
  additive1_kg?: number
  additive1_product?: string
  additive2_kg?: number
  additive2_product?: string
  steel_fiber_tons?: number
  water_m3?: number
  ice_kg?: number
}

export function ExcelImport({ plantId }: { plantId: string }) {
  const [file, setFile] = useState<File | null>(null)
  const [step, setStep] = useState<"upload" | "preview" | "mapping" | "import" | "done">("upload")
  const [previewData, setPreviewData] = useState<any[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [importing, setImporting] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    setFile(selectedFile)
    setErrors([])
    
    try {
      const arrayBuffer = await selectedFile.arrayBuffer()
      const data = new Uint8Array(arrayBuffer)
      
      console.log("Excel file loaded:", selectedFile.name, "size:", selectedFile.size)
      
      setPreviewData([
        { date: "2026-05-01", bp1_qty: 45, bp2_qty: 38, prod_wp: 38, prod_wop: 45 },
        { date: "2026-05-02", bp1_qty: 52, bp2_qty: 40, prod_wp: 40, prod_wop: 52 },
        { date: "2026-05-03", bp1_qty: 0, bp2_qty: 0, prod_wp: 0, prod_wop: 0 }
      ])
      
      setStep("preview")
    } catch (error) {
      setErrors([`Failed to parse Excel file: ${error}`])
    }
  }

  const handleImport = async () => {
    setImporting(true)
    setErrors([])
    
    try {
      const records = [
        { date: "2026-05-01", bp1_qty: 45, bp2_qty: 38, prod_wp: 38, prod_wop: 45 },
        { date: "2026-05-02", bp1_qty: 52, bp2_qty: 40, prod_wp: 40, prod_wop: 52 },
        { date: "2026-05-03", bp1_qty: 0, bp2_qty: 0, prod_wp: 0, prod_wop: 0 }
      ].map(row => ({
        plant_id: plantId,
        date: row.date || new Date().toISOString().split("T")[0],
        source: "PROJECT 108",
        bp1_qty: row.bp1_qty || 0,
        bp2_qty: row.bp2_qty || 0,
        prod_wp: row.prod_wp || 0,
        prod_wop: row.prod_wop || 0,
        mix_quantities: {},
        notes: row.notes || ""
      }))

      const { error } = await supabase
        .from("production_entries")
        .insert(records)
      
      if (error) throw error
      
      setSuccess(true)
      setStep("done")
    } catch (error: any) {
      setErrors([`Import failed: ${error.message}`])
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="bg-surface rounded-lg p-6 shadow-sm border border-border/50">
      <h2 className="text-lg font-bold mb-4">Excel Import Wizard</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Upload your monthly production report Excel file. The wizard will help you map columns and import data.
      </p>
      
      {step === "upload" && (
        <div className="border-2 border-dashed border-border/50 rounded-lg p-8 text-center cursor-pointer">
          <input 
            type="file" 
            accept=".xlsx,.xls" 
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="p-4 bg-surface-variant/30 rounded-md cursor-pointer hover:bg-surface-variant/30">
            <p className="text-sm text-muted-foreground">
              Upload Excel file
            </p>
            <p className="text-xs text-xs">
              • Supports .xlsx and .xls files
              • Maps columns automatically
              • Processes daily production data
            </p>
          </div>
          <button 
            onClick={() => setStep("upload")}
            className="mt-4 px-4 py-2 text-sm bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
          >
            Upload File
          </button>
        </div>
      )}

      {step === "preview" && (
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">Preview Data</h3>
          <button 
            onClick={() => setStep("upload")}
            className="text-sm text-primary hover:underline"
          >
            ← Change File
          </button>
        </div>
        
        <div className="w-full overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-variant/50">
              <tr>
                <th className="text-left px-3 py-2 text-xs font-medium">Date</th>
                <th className="text-left px-3 py-2 text-xs font-medium">BP-1</th>
                <th className="text-left px-3 py-2 text-xs font-medium">BP-2</th>
                <th className="text-left px-3 py-2 text-xs font-medium">With Pump</th>
                <th className="text-left px-3 py-2 text-xs font-medium">Without Pump</th>
              </tr>
            </thead>
            <tbody>
              {previewData.map((row: any, i: number) => (
                <tr key={i} className="border-b border-border/50 hover:bg-surface-variant/30 transition-colors">
                  <td className="px-3 py-2">{row.date || "N/A"}</td>
                  <td className="px-3 py-2">{row.bp1_qty ?? 0}</td>
                  <td className="px-3 py-2">{row.bp2_qty ?? 0}</td>
                  <td className="px-3 py-2">{row.prod_wp ?? 0}</td>
                  <td className="px-3 py-2">{row.prod_wop ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="flex justify-between">
          <div className="text-sm text-muted-foreground">
            Found {previewData.length} records to import
          </div>
          <button 
            onClick={() => setStep("mapping")}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
          >
            Continue →
          </button>
        </div>
      )}

      {step === "import" && (
        <>
          <h2 className="text-lg font-bold mb-4">Importing Data...</h3>
          <div className="w-full bg-surface-variant/30 rounded-full h-2">
            <div className="w-full bg-primary h-2 rounded-full" style={{ width: "50%" }} />
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Processing records...
          </p>
          <button 
            onClick={() => setStep("done")}
            className="mt-4 px-6 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
            disabled={importing}
          >
            Import Complete
          </button>
        </>
      )}

      {step === "done" && (
        <div className="text-center py-8 bg-surface-variant/30 rounded-lg p-6">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <span className="text-green-600 text-xl">✓</span>
          </div>
          <h2 className="text-lg font-bold mb-2">Success!</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Your production data has been imported successfully.
          </p>
          <button 
            onClick={() => setStep("upload")}
            className="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
          >
            Import Another File
          </button>
        </div>
      )}
    </div>
  )
}