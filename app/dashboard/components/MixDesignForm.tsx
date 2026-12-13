"use client"

import { useState } from "react"
import { supabase } from "@/app/lib/supabase"

type OptionalType = "admixture" | "fiber" | "fly_ash" | "microsilica" | "silica_slurry" | ""

interface MixDesignFormNeedFields {
  plantId: string
  designId?: string
  isEdit?: boolean
  onSubmit?: () => void
}

const CEMENT_TYPES = ["CEM III", "CEM II", "OPC", "Other"]

const OPTIONAL_TYPES: { value: OptionalType; label: string }[] = [
  { value: "admixture", label: "Admixture" },
  { value: "fiber", label: "Fiber" },
  { value: "fly_ash", label: "Fly Ash" },
  { value: "microsilica", label: "Microsilica Powder" },
  { value: "silica_slurry", label: "Silica Slurry Liquid" },
]

export function MixDesignForm({ plantId, designId, isEdit = false, onSubmit }: MixDesignFormNeedFields) {
  const [form, setForm] = useState({
    name: "",
    grade: "",
    cement_kg_m3: "",
    cement_type: "CEM III",
    sand_kg_m3: "",
    agg1_kg_m3: "",
    agg2_kg_m3: "",
    water_cement_ratio: "",
    additive1_name: "",
    additive1_type: "",
    additive1_manufacturer: "",
    additive1_density: "",
    additive2_name: "",
    additive2_type: "",
    additive2_manufacturer: "",
    additive2_density: "",
    additive3_name: "",
    additive3_type: "",
    additive3_manufacturer: "",
    additive3_density: "",
    optional1_type: "" as OptionalType,
    optional1_name: "",
    optional1_qty: "",
    optional2_type: "" as OptionalType,
    optional2_name: "",
    optional2_qty: "",
    optional3_type: "" as OptionalType,
    optional3_name: "",
    optional3_qty: "",
  })

  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null)

  const num = (v: string) => (v === "" ? null : Number(v))

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleAdditive = (index: 1 | 2 | 3, field: string, value: string) => {
    setForm((prev) => ({ ...prev, [`additive${index}_${field}`]: value }))
  }

  const handleOptional = (index: 1 | 2 | 3, field: string, value: string) => {
    setForm((prev) => ({ ...prev, [`optional${index}_${field}`]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    if (!form.name.trim() || !form.grade.trim()) {
      setMessage({ type: "error", text: "Mix name and grade are required." })
      return
    }

    setSaving(true)
    try {
      const payload: Record<string, unknown> = {
        plant_id: plantId,
        name: form.name.trim(),
        grade: form.grade.trim(),
        cement_kg_m3: num(form.cement_kg_m3) ?? 0,
        cement_type: form.cement_type,
        sand_kg_m3: num(form.sand_kg_m3) ?? 0,
        agg1_kg_m3: num(form.agg1_kg_m3) ?? 0,
        agg2_kg_m3: num(form.agg2_kg_m3) ?? 0,
        water_cement_ratio: num(form.water_cement_ratio),
        status: "pending_approval",
        updated_at: new Date().toISOString(),
      }

      for (const i of [1, 2, 3] as const) {
        const idx = i as 1 | 2 | 3
        payload[`additive${i}_name`] = form[`additive${i}_name` as keyof typeof form] || null
        payload[`additive${i}_type`] = form[`additive${i}_type` as keyof typeof form] || null
        payload[`additive${i}_manufacturer`] = form[`additive${i}_manufacturer` as keyof typeof form] || null
        payload[`additive${i}_density`] = num(form[`additive${i}_density` as keyof typeof form] as string)
        payload[`optional${i}_type`] = form[`optional${i}_type` as keyof typeof form] || null
        payload[`optional${i}_name`] = form[`optional${i}_name` as keyof typeof form] || null
        payload[`optional${i}_qty`] = num(form[`optional${i}_qty` as keyof typeof form] as string)
        void idx
      }

      if (isEdit && designId) {
        const { error } = await supabase
          .from("mix_designs")
          .update(payload)
          .eq("id", designId)
        if (error) throw error
      } else {
        const { error } = await supabase.from("mix_designs").insert(payload)
        if (error) throw error
      }

      setMessage({ type: "success", text: isEdit ? "Mix design updated." : "Mix design submitted for approval." })
      onSubmit?.()
    } catch (error: any) {
      setMessage({ type: "error", text: error?.message || "Failed to save mix design." })
    } finally {
      setSaving(false)
    }
  }

  const input = "w-full rounded-md border border-border/60 bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
  const label = "mb-1 block text-xs font-medium text-muted-foreground"

  return (
    <form onSubmit={handleSubmit} className="bg-surface rounded-lg border border-border/50 p-6 shadow-sm">
      <h2 className="text-lg font-bold mb-6">{isEdit ? "Edit Mix Design" : "New Mix Design"}</h2>

      {message && (
        <div
          className={`mb-4 rounded-md px-3 py-2 text-sm ${
            message.type === "error"
              ? "bg-red-500/10 text-red-400"
              : "bg-green-500/10 text-green-400"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Identity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label className={label}>Mix Name *</label>
          <input
            className={input}
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="e.g. C40/400 WPL"
          />
        </div>
        <div>
          <label className={label}>Grade *</label>
          <input
            className={input}
            value={form.grade}
            onChange={(e) => handleChange("grade", e.target.value)}
            placeholder="e.g. C40/400"
          />
        </div>
      </div>

      {/* Cement */}
      <h3 className="mb-3 text-sm font-semibold text-foreground">Cement</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label className={label}>Cement content (kg/m³)</label>
          <input
            type="number"
            step="any"
            className={input}
            value={form.cement_kg_m3}
            onChange={(e) => handleChange("cement_kg_m3", e.target.value)}
          />
        </div>
        <div>
          <label className={label}>Cement type</label>
          <select
            className={input}
            value={form.cement_type}
            onChange={(e) => handleChange("cement_type", e.target.value)}
          >
            {CEMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Aggregates */}
      <h3 className="mb-3 text-sm font-semibold text-foreground">Aggregates (weights per m³)</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div>
          <label className={label}>Sand (kg/m³)</label>
          <input
            type="number"
            step="any"
            className={input}
            value={form.sand_kg_m3}
            onChange={(e) => handleChange("sand_kg_m3", e.target.value)}
          />
        </div>
        <div>
          <label className={label}>Aggregate 1 (kg/m³)</label>
          <input
            type="number"
            step="any"
            className={input}
            value={form.agg1_kg_m3}
            onChange={(e) => handleChange("agg1_kg_m3", e.target.value)}
          />
        </div>
        <div>
          <label className={label}>Aggregate 2 (kg/m³)</label>
          <input
            type="number"
            step="any"
            className={input}
            value={form.agg2_kg_m3}
            onChange={(e) => handleChange("agg2_kg_m3", e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label className={label}>Water / Cement ratio</label>
          <input
            type="number"
            step="any"
            className={input}
            value={form.water_cement_ratio}
            onChange={(e) => handleChange("water_cement_ratio", e.target.value)}
            placeholder="e.g. 0.45"
          />
        </div>
      </div>

      {/* Admixtures */}
      <h3 className="mb-3 text-sm font-semibold text-foreground">Admixtures (up to 3)</h3>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-md border border-border/40 p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Admixture {i}</p>
            <div className="space-y-2">
              <input
                className={input}
                placeholder="Name (e.g. HPS PLUS)"
                value={form[`additive${i}_name` as keyof typeof form] as string}
                onChange={(e) => handleAdditive(i as 1 | 2 | 3, "name", e.target.value)}
              />
              <input
                className={input}
                placeholder="Type"
                value={form[`additive${i}_type` as keyof typeof form] as string}
                onChange={(e) => handleAdditive(i as 1 | 2 | 3, "type", e.target.value)}
              />
              <input
                className={input}
                placeholder="Manufacturer"
                value={form[`additive${i}_manufacturer` as keyof typeof form] as string}
                onChange={(e) => handleAdditive(i as 1 | 2 | 3, "manufacturer", e.target.value)}
              />
              <input
                type="number"
                step="any"
                className={input}
                placeholder="Density (kg/L)"
                value={form[`additive${i}_density` as keyof typeof form] as string}
                onChange={(e) => handleAdditive(i as 1 | 2 | 3, "density", e.target.value)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Optional 3 slots */}
      <h3 className="mb-3 text-sm font-semibold text-foreground">Optional additives (3 slots)</h3>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-md border border-border/40 p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Optional {i}</p>
            <div className="space-y-2">
              <select
                className={input}
                value={form[`optional${i}_type` as keyof typeof form] as string}
                onChange={(e) => handleOptional(i as 1 | 2 | 3, "type", e.target.value)}
              >
                <option value="">— None —</option>
                {OPTIONAL_TYPES.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <input
                className={input}
                placeholder="Name"
                value={form[`optional${i}_name` as keyof typeof form] as string}
                onChange={(e) => handleOptional(i as 1 | 2 | 3, "name", e.target.value)}
              />
              <input
                type="number"
                step="any"
                className={input}
                placeholder="Qty (kg/m³)"
                value={form[`optional${i}_qty` as keyof typeof form] as string}
                onChange={(e) => handleOptional(i as 1 | 2 | 3, "qty", e.target.value)}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? "Saving..." : isEdit ? "Save changes" : "Submit for approval"}
        </button>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Submitted mix designs require Production Manager approval before they can be used in production.
      </p>
    </form>
  )
}