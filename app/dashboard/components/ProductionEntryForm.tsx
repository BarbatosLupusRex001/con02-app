"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/app/lib/supabase"

interface ProductionEntryFormProps {
  plantId: string
  onSuccess?: () => void
  onCancel?: () => void
}

interface ApprovedMix {
  id: string
  name: string
  grade: string
}

export function ProductionEntryForm({ plantId, onSuccess, onCancel }: ProductionEntryFormProps) {
  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0])
  const [source, setSource] = useState<string>("PROJECT 108")
  const [bp1Qty, setBp1Qty] = useState<string>("")
  const [bp2Qty, setBp2Qty] = useState<string>("")
  const [prodWp, setProdWp] = useState<string>("")
  const [prodWop, setProdWop] = useState<string>("")
  const [notes, setNotes] = useState<string>("")
  
  const [approvedMixes, setApprovedMixes] = useState<ApprovedMix[]>([])
  const [mixQuantities, setMixQuantities] = useState<Record<string, string>>({})
  
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadApprovedMixes() {
      const { data, error } = await supabase
        .from("mix_designs")
        .select("id, name, grade")
        .eq("plant_id", plantId)
        .eq("status", "approved")
        .eq("is_deleted", false)

      if (error) {
        console.error("Failed to fetch mix designs:", error)
      } else if (data) {
        setApprovedMixes(data)
      }
    }

    loadApprovedMixes()
  }, [plantId])

  const handleMixQtyChange = (mixId: string, value: string) => {
    setMixQuantities((prev) => ({
      ...prev,
      [mixId]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)

    try {
      const parsedMixQuantities: Record<string, number> = {}
      Object.entries(mixQuantities).forEach(([mixId, val]) => {
        const numVal = parseFloat(val)
        if (!isNaN(numVal) && numVal > 0) {
          parsedMixQuantities[mixId] = numVal
        }
      })

      const payload = {
        plant_id: plantId,
        date,
        source,
        bp1_qty: bp1Qty ? parseFloat(bp1Qty) : 0,
        bp2_qty: bp2Qty ? parseFloat(bp2Qty) : 0,
        prod_wp: prodWp ? parseFloat(prodWp) : 0,
        prod_wop: prodWop ? parseFloat(prodWop) : 0,
        mix_quantities: parsedMixQuantities,
        notes: notes.trim() || null,
        created_at: new Date().toISOString(),
      }

      const { error: insertError } = await supabase
        .from("production_entries")
        .insert([payload])

      if (insertError) throw insertError

      if (onSuccess) onSuccess()
    } catch (err: any) {
      setError(err.message || "Failed to record production entry")
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    "w-full rounded-md border border-border/60 bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
  const labelClass = "mb-1 block text-xs font-medium text-muted-foreground"

  return (
    <form onSubmit={handleSubmit} className="bg-surface rounded-lg border border-border/50 p-6 shadow-sm">
      <h2 className="text-lg font-bold mb-4">Record Daily Production</h2>

      {error && (
        <div className="mb-4 rounded-md bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className={labelClass}>Production Date *</label>
          <input
            type="date"
            className={inputClass}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass}>Source *</label>
          <select
            className={inputClass}
            value={source}
            onChange={(e) => setSource(e.target.value)}
          >
            <option value="PROJECT 108">PROJECT 108</option>
            <option value="GENERAL">GENERAL</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div>
          <label className={labelClass}>BP-1 Volume (m³)</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={bp1Qty}
            onChange={(e) => setBp1Qty(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>BP-2 Volume (m³)</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={bp2Qty}
            onChange={(e) => setBp2Qty(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>With Pump (WP) (m³)</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={prodWp}
            onChange={(e) => setProdWp(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Without Pump (WOP) (m³)</label>
          <input
            type="number"
            step="any"
            className={inputClass}
            placeholder="0.00"
            value={prodWop}
            onChange={(e) => setProdWop(e.target.value)}
          />
        </div>
      </div>

      <h3 className="text-sm font-semibold mb-3 text-foreground border-t border-border/40 pt-4">
        Per-Mix Design Production (m³)
      </h3>

      {approvedMixes.length === 0 ? (
        <p className="text-xs text-muted-foreground mb-4">
          No approved mix designs found for this plant. Complete QC approval first.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
          {approvedMixes.map((mix) => (
            <div key={mix.id} className="rounded-md border border-border/40 p-2.5 bg-surface-variant/20">
              <label className="block text-xs font-semibold text-foreground mb-1">
                {mix.name} ({mix.grade})
              </label>
              <input
                type="number"
                step="any"
                className={inputClass}
                placeholder="Volume m³"
                value={mixQuantities[mix.id] || ""}
                onChange={(e) => handleMixQtyChange(mix.id, e.target.value)}
              />
            </div>
          ))}
        </div>
      )}

      <div className="mb-6">
        <label className={labelClass}>Notes / Elements</label>
        <textarea
          rows={3}
          className={inputClass}
          placeholder="Any element descriptions or operational comments..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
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
          {saving ? "Saving..." : "Save Production Record"}
        </button>
      </div>
    </form>
  )
}