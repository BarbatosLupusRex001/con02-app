"use client"

import { useState, useEffect } from "react"

interface Plant {
  id: string
  code: string
  name: string
  is_default: boolean
  display_name: string
}

interface PlantSelectorProps {
  onSelect: (plant: Plant) => void
  defaultPlant?: Plant
}

export function PlantSelector({ onSelect, defaultPlant }: PlantSelectorProps) {
  const [selectedPlant, setSelectedPlant] = useState<Plant>(defaultPlant || { 
    id: "CON-02", 
    code: "CON-02", 
    name: "Batching Plant CON-02", 
    is_default: true, 
    display_name: "CON-02 - Yards 108" 
  })

  useEffect(() => {
    const loadPlants = async () => {
      const plants: Plant[] = [
        {
          id: "CON-02",
          code: "CON-02", 
          name: "Batching Plant CON-02", 
          is_default: true, 
          display_name: "CON-02 - Yards 108"
        }
      ]
      setSelectedPlant(plants.find(p => p.is_default) || plants[0])
    }

    loadPlants()
  }, [])

  const handleSelect = (plant: Plant) => {
    setSelectedPlant(plant)
    onSelect(plant)
  }

  return (
    <div className="bg-surface-variant rounded-lg p-4 shadow-sm border border-border/50">
      <div className="flex justify-between items-center">
        <h2 className="text-sm font-medium text-foreground">
          Select Plant
        </h2>
        <button
          onClick={() => handleSelect({ 
            id: "CON-02", 
            code: "CON-02", 
            name: "Batching Plant CON-02", 
            is_default: true, 
            display_name: "CON-02 - Yards 108" 
          })}
          className="px-3 py-1 text-xs bg-primary text-white rounded hover:bg-primary/90 transition-colors"
        >
          CON-02
        </button>
      </div>
    </div>
  )
}
