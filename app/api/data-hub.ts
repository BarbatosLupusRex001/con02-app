import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getUser } from '@/lib/auth'

// Get all data organized by type and date - central data hub
export async function GET(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    // Get all data from all tables
    const [mixDesigns, productionEntries, materialConsumption, inventoryTransactions, fileUploads, auditLogs] = await Promise.all([
      supabase.from('mix_designs').select('*').order('created_at', { ascending: false }),
      supabase.from('production_entries').select('*').order('created_at', { ascending: false }),
      supabase.from('material_consumption').select('*').order('created_at', { ascending: false }),
      supabase.from('inventory_transactions').select('*').order('created_at', { ascending: false }),
      supabase.from('file_uploads').select('*').order('uploaded_at', { ascending: false }),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false })
    ])

    // Organize data by type and date
    const dataHub = {
      mix_designs: mixDesigns.data || [],
      production_entries: productionEntries.data || [],
      material_consumption: materialConsumption.data || [],
      inventory_transactions: inventoryTransactions.data || [],
      file_uploads: fileUploads.data || [],
      audit_logs: auditLogs.data || []
    }

    // Create date index for easy navigation
    const dateIndex: Record<string, {
      mix_designs: any[],
      production_entries: any[],
      material_consumption: any[],
      inventory_transactions: any[],
      file_uploads: any[],
      audit_logs: any[]
    }> = {}

    // Group by date (YYYY-MM-DD)
    const allDates = new Set<string>()
    
    Object.values(dataHub).forEach(arr => {
      arr.forEach(item => {
        if (item.date) allDates.add(item.date)
        else if (item.related_date) allDates.add(item.related_date)
        else if (item.created_at) allDates.add(item.created_at.split('T')[0])
      })
    })

    allDates.forEach(date => {
      const grouped: typeof dateIndex[string] = {
        mix_designs: [],
        production_entries: [],
        material_consumption: [],
        inventory_transactions: [],
        file_uploads: [],
        audit_logs: []
      }
      Object.entries(dataHub).forEach(([type, items]) => {
        grouped[type] = (items as any[]).filter(item => {
          if (item.date) return item.date === date
          if (item.related_date) return item.related_date === date
          if (item.created_at) return item.created_at.split('T')[0] === date
          return false
        })
      })
      dateIndex[date] = grouped
    })

    return new NextResponse(JSON.stringify({ dataHub, dateIndex }), { status: 200 })
  } catch (error) {
    console.error('Data hub API error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}