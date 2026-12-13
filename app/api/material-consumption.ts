import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getUser } from '@/lib/auth'

// Get material consumption records
export async function GET(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const plantId = searchParams.get('plantId')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const material = searchParams.get('material')
    const limit = parseInt(searchParams.get('limit') || '100', 10)
    const offset = parseInt(searchParams.get('offset') || '0', 10)

    let query = supabase
      .from('material_consumption')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(limit)
      .offset(offset)

    if (plantId) {
      query = query.eq('plant_id', plantId)
    }

    if (dateFrom) {
      query = query.gte('date', dateFrom)
    }

    if (dateTo) {
      query = query.lte('date', dateTo)
    }

    if (material) {
      // Check additive fields by name/type/manufacturer/density
      query = query.or(`additive1_name.ilike.%${material}%,additive2_name.ilike.%${material}%`)
    }

    const { data, error, count } = await query

    if (error) {
      return new NextResponse(`Database error: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ data, count }), { status: 200 })
  } catch (error) {
    console.error('Material consumption API error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { 
      plant_id,
      date,
      cement_qty,
      cement_type,
      sand_tons,
      sand_m3,
      agg1_tons,
      agg1_m3,
      agg2_tons,
      agg2_m3,
      additive1_kg,
      additive1_product,
      additive2_kg,
      additive2_product,
      steel_fiber_tons,
      water_m3,
      ice_kg
    } = await request.json()

    const { error } = await supabase
      .from('material_consumption')
      .insert({
        plant_id: plant_id,
        date,
        cement_qty: cement_qty || 0,
        cement_type: cement_type || 'CEM III',
        sand_tons: sand_tons || 0,
        sand_m3: sand_m3 || 0,
        agg1_tons: agg1_tons || 0,
        agg1_m3: agg1_m3 || 0,
        agg2_tons: agg2_tons || 0,
        agg2_m3: agg2_m3 || 0,
        additive1_kg: additive1_kg || 0,
        additive1_product: additive1_product || null,
        additive2_kg: additive2_kg || 0,
        additive2_product: additive2_product || null,
        steel_fiber_tons: steel_fiber_tons || 0,
        water_m3: water_m3 || 0,
        ice_kg: ice_kg || 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })

    if (error) {
      return new NextResponse(`Failed to create material consumption record: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ success: true }), { status: 201 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return new NextResponse('Material consumption record ID required', { status: 400 })
    }

    const { 
      plant_id,
      date,
      cement_qty,
      cement_type,
      sand_tons,
      sand_m3,
      agg1_tons,
      agg1_m3,
      agg2_tons,
      agg2_m3,
      additive1_kg,
      additive1_product,
      additive2_kg,
      additive2_product,
      steel_fiber_tons,
      water_m3,
      ice_kg
    } = await request.json()

    // Check ownership or admin access
    const { data: entry } = await supabase
      .from('material_consumption')
      .select('user_id')
      .eq('id', id)
      .single()

    const hasAccess = entry.user_id === user.id || user.role === 'admin'

    if (!hasAccess) {
      return new NextResponse('Access denied', { status: 403 })
    }

    const { error } = await supabase
      .from('material_consumption')
      .update({
        plant_id,
        date,
        cement_qty,
        cement_type,
        sand_tons,
        sand_m3,
        agg1_tons,
        agg1_m3,
        agg2_tons,
        agg2_m3,
        additive1_kg,
        additive1_product,
        additive2_kg,
        additive2_product,
        steel_fiber_tons,
        water_m3,
        ice_kg,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) {
      return new NextResponse(`Failed to update material consumption record: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ success: true }), { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return new NextResponse('Material consumption record ID required', { status: 400 })
    }

    // Check ownership or admin access
    const { data: entry } = await supabase
      .from('material_consumption')
      .select('user_id')
      .eq('id', id)
      .single()

    const hasAccess = entry.user_id === user.id || user.role === 'admin'

    if (!hasAccess) {
      return new NextResponse('Access denied', { status: 403 })
    }

    const { error } = await supabase
      .from('material_consumption')
      .delete()
      .eq('id', id)

    if (error) {
      return new NextResponse(`Failed to delete material consumption record: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ success: true }), { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}