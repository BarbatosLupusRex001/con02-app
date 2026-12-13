import { createClient } from "@supabase/supabase-js"

const supabaseUrl = "https://waawuwbxsmermczwyxpq.supabase.co"
const supabaseAnonKey = "sb_publishable_H0eFehJo3-FExFtAtb8lyA_DprxE7iH"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Tables = {
  plants: {
    id: string
    code: string
    name: string | null
  }
  profiles: {
    id: string
    full_name: string | null
    role: string
    language: string
    active: boolean
    created_at: string
  }
  projects: {
    id: string
    code: string
    name: string | null
    plant_id: string | null
  }
  loads: {
    id: string
    project_id: string
    prod_date: string
    qty_m3: number
    mix_code: string
    delivery_method: string
    entered_by: string
    created_at: string
    driver_name: string | null
    element_note: string | null
    load_time: string | null
    ticket_no: number | null
    truck_no: string | null
  }
  delivery_methods: {
    code: string
    name_en: string
    name_ar: string
    is_pump: boolean
    sort: number
  }
}