import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getUser } from '@/lib/auth'

// Get inventory transactions
export async function GET(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const plantId = searchParams.get('plantId')
    const materialType = searchParams.get('materialType')
    const transactionType = searchParams.get('transactionType')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const limit = parseInt(searchParams.get('limit') || '100', 10)
    const offset = parseInt(searchParams.get('offset') || '0', 10)

    let query = supabase
      .from('inventory_transactions')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(limit)
      .offset(offset)

    if (plantId) {
      query = query.eq('plant_id', plantId)
    }

    if (materialType) {
      query = query.eq('material_type', materialType)
    }

    if (transactionType) {
      query = query.eq('transaction_type', transactionType)
    }

    if (dateFrom) {
      query = query.gte('created_at', dateFrom)
    }

    if (dateTo) {
      query = query.lte('created_at', dateTo)
    }

    const { data, error, count } = await query

    if (error) {
      return new NextResponse(`Database error: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ data, count }), { status: 200 })
  } catch (error) {
    console.error('Inventory transactions API error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Create inventory transaction
export async function POST(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { 
      plant_id,
      material_type,
      material_name,
      transaction_type,
      quantity,
      unit,
      notes
    } = await request.json()

    const { error } = await supabase
      .from('inventory_transactions')
      .insert({
        plant_id: plant_id,
        material_type,
        material_name,
        transaction_type,
        quantity: quantity || 0,
        unit: unit || 'tons',
        user_id: user.id,
        notes: notes || null,
        created_at: new Date().toISOString()
      })

    if (error) {
      return new NextResponse(`Failed to create inventory transaction: ${error.message}`, { status: 500 })
    }

    // Also update inventory balances
    await updateInventoryBalance(supabase, plant_id, material_type, material_name, transaction_type, quantity)

    return new NextResponse(JSON.stringify({ success: true }), { status: 201 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Update inventory balance based on transaction
async function updateInventoryBalance(supabase: any, plantId: string, materialType: string, materialName: string, transactionType: string, quantity: number) {
  const { data: existing } = await supabase
    .from('inventory_balances')
    .select('*')
    .eq('plant_id', plantId)
    .eq('material_type', materialType)
    .eq('material_name', materialName)
    .single()

  let openingBalance = 0
  let received = 0
  let consumed = 0
  let supplied = 0

  if (existing) {
    openingBalance = existing.opening_balance || 0
    received = existing.received || 0
    consumed = existing.consumed || 0
    supplied = existing.supplied_to_site || 0
  }

  switch (transactionType) {
    case 'received':
      received += quantity
      break
    case 'consumed':
      consumed += quantity
      break
    case 'supplied_to_site':
      supplied += quantity
      break
    case 'opening':
      openingBalance = quantity
      break
    case 'adjustment':
      // Adjustment directly modifies closing balance
      break
  }

  const closingBalance = openingBalance + received - consumed - supplied

  await supabase
    .from('inventory_balances')
    .upsert({
      plant_id: plantId,
      material_type: materialType,
      material_name: materialName,
      opening_balance: openingBalance,
      received,
      consumed,
      supplied_to_site: supplied,
      closing_balance: closingBalance,
      unit: 'tons',
      last_updated: new Date().toISOString()
    }, {
      onConflict: 'plant_id,material_type,material_name'
    })
}