"use client"

import { useState } from "react"
import { supabase } from "@/app/lib/supabase"

interface MaterialConsumptionFormProps {
  plantId: string
  onSuccess?: () => void
  onCancel?: () => void
}

export function MaterialConsumptionForm({ plantId, onSuccess, onCancel }: MaterialConsumptionFormProps) {
  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0])
  const [cementQty, setCementQty] = useState<string>("")
  const [cementType, setCementType] = useState<string>("CEM III")
  const [sandTons, setSandTons] = useState<string>("")
  const [agg1Tons, setAgg1Tons] = useState<string>("")
  const [agg2Tons, setAgg2Tons] = useState<string>("")
  
  const [additive1Kg, setAdditive1Kg] = useState<string>("")
  const [additive1Product, setAdditive1Product] = useState<string>("HPS PLUS")
  const [additive2Kg, setAdditive2Kg] = useState<string>("")
  const [additive2Product, setAdditive2Product] = useState<string>("")
  
  const [steelFiberTons, setSteelFiberTons] = useState<string>("")
  const [waterM3, setWaterM3] = useState<string>("")
  const [iceKg, setIceKg] = useState<string>("")
  
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Densities for live conversion preview
  const sandM3 = sandTons ? (parseFloat(sandTons) / 1.55).toFixed(2) : "0.00"
  const agg1M3 = agg1Tons ? (parseFloat(agg1Tons) / 1.31).toFixed(2) : "0.00"
  const agg2M3 = agg2Tons ? (parseFloat(agg2Tons) / 1.31).toFixed(2) : "0.00"
  const additive1L = additive1Kg ? (parseFloat(additive1Kg) / 1.2).toFixed(2) : "0.00"
  const additive2L = additive2Kg ? (parseFloat(additive2Kg) / 1.2).toFixed(2) : "0.00"
  const iceLogs = iceKg ? (parseFloat(iceKg) / 20).toFixed(1) : "0.0"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)

    try {
      const payload = {
        plant_id: plantId,
        date,
        cement_qty: cementQty ? parseFloat(cementQty) : 0,
        cement_type: cementType,
        sand_tons: sandTons ? parseFloat(sandTons) : 0,
        sand_m3: parseFloat(sandM3),
        agg1_tons: agg1Tons ? parseFloat(agg1Tons) : 0,
        agg1_m3: parseFloat(agg1M3),
        agg2_tons: agg2Tons ? parseFloat(agg2Tons) : 0,
        agg2_m3: parseFloat(agg2M3),
        additive1_kg: additive1Kg ? parseFloat(additive1Kg) : 0,
        additive1_product: additive1Product || null,
        additive2_kg: additive2Kg ? parseFloat(additive2Kg) : 0,
        additive2_product: additive2Product || null,
        steel_fiber_tons: steelFiberTons ? parseFloat(steelFiberTons) : 0,
        water_m3: waterM3 ? parseFloat(waterM3) : 0,
        ice_kg: iceKg ? parseFloat(iceKg) : 0,
        created_at: new Date().toISOString(),
      }

      const { error: insertError } = await supabase
        .from("material_consumption")
        .insert([payload])

      if (insertError) throw insertError

      if (onSuccess) onSuccess()
    } catch (err: any) {
      setError(err.message || "Failed to record material consumption")
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    "w-full rounded-md border border-border/60 bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
  const labelClass = "mb-1 block text-xs font-medium text-muted-foreground"

  return (
    <form onSubmit={handleSubmit} className="bg-surface rounded-lg border border-border/50 p-6 shadow-sm">
      <h2 className="text-lg font-bold mb-4">Record Material Consumption</h2>

      {error && (
        <div className="mb-4 rounded-md bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="mb-4">
        <label className={labelClass}>Consumption Date *</label>
        <input
          type="date"
          className={inputClass}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <h3 className="text-sm font-semibold mb-3 text-foreground border-t border-border/40 pt-3">
        Cement & Aggregates
      </h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className={labelClass}>Cement (Tons)</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={cementQty}
            onChange={(e) => setCementQty(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Cement Type</label>
          <select
            className={inputClass}
            value={cementType}
            onChange={(e) => setCementType(e.target.value)}
          >
            <option value="CEM III">CEM III</option>
            <option value="CEM II">CEM II</option>
            <option value="OPC">OPC</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <div>
          <label className={labelClass}>Sand (Tons) → {sandM3} m³</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={sandTons}
            onChange={(e) => setSandTons(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Agg 1 (Tons) → {agg1M3} m³</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={agg1Tons}
            onChange={(e) => setAgg1Tons(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Agg 2 (Tons) → {agg2M3} m³</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={agg2Tons}
            onChange={(e) => setAgg2Tons(e.target.value)}
          />
        </div>
      </div>

      <h3 className="text-sm font-semibold mb-3 text-foreground border-t border-border/40 pt-3">
        Additives & Liquids
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className={labelClass}>Additive 1 (Kg) → {additive1L} Liters</label>
          <div className="flex gap-2">
            <input
              type="number"
              step="any"
              className={inputClass}
              placeholder="0.00"
              value={additive1Kg}
              onChange={(e) => setAdditive1Kg(e.target.value)}
            />
            <input
              type="text"
              className={inputClass}
              placeholder="Product Name"
              value={additive1Product}
              onChange={(e) => setAdditive1Product(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Additive 2 (Kg) → {additive2L} Liters</label>
          <div className="flex gap-2">
            <input
              type="number"
              step="any"
              className={inputClass}
              placeholder="0.00"
              value={additive2Kg}
              onChange={(e) => setAdditive2Kg(e.target.value)}
            />
            <input
              type="text"
              className={inputClass}
              placeholder="Product Name"
              value={additive2Product}
              onChange={(e) => setAdditive2Product(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div>
          <label className={labelClass}>Steel Fiber (Tons)</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={steelFiberTons}
            onChange={(e) => setSteelFiberTons(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Water (m³)</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={waterM3}
            onChange={(e) => setWaterM3(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Ice (Kg) → {iceLogs} Logs (~20kg/log)</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={iceKg}
            onChange={(e) => setIceKg(e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Consumption Record"}
        </button>
      </div>
    </form>
  )
}