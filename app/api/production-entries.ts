import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getUser } from '@/lib/auth'

// Get production entries with filters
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
    const mixId = searchParams.get('mixId')
    const withPump = searchParams.get('withPump')
    const withoutPump = searchParams.get('withoutPump')
    const limit = parseInt(searchParams.get('limit') || '100', 10)
    const offset = parseInt(searchParams.get('offset') || '0', 10)

    let query = supabase
      .from('production_entries')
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

    if (mixId) {
      query = query.contains('mix_quantities', { [mixId]: true })
    }

    if (withPump === 'true') {
      query = query.eq('prod_wp', 0).neq('prod_wop', 0)
    }

    if (withoutPump === 'true') {
      query = query.eq('prod_wop', 0).neq('prod_wp', 0)
    }

    const { data, error, count } = await query

    if (error) {
      return new NextResponse(`Database error: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ data, count }), { status: 200 })
  } catch (error) {
    console.error('Production entries API error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Create production entry
export async function POST(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { 
      plant_id,
      date,
      source,
      bp1_qty,
      bp2_qty,
      prod_wp,
      prod_wop,
      mix_quantities,
      notes
    } = await request.json()

    const { error } = await supabase
      .from('production_entries')
      .insert({
        plant_id: plant_id,
        date,
        source: source || 'PROJECT 108',
        bp1_qty: bp1_qty || 0,
        bp2_qty: bp2_qty || 0,
        prod_wp: prod_wp || 0,
        prod_wop: prod_wop || 0,
        mix_quantities,
        notes: notes || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: user.id
      })

    if (error) {
      return new NextResponse(`Failed to create production entry: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ success: true }), { status: 201 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Update production entry
export async function PUT(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return new NextResponse('Production entry ID required', { status: 400 })
    }

    const { 
      bp1_qty,
      bp2_qty,
      prod_wp,
      prod_wop,
      mix_quantities,
      notes
    } = await request.json()

    // Check ownership or admin access
    const { data: entry } = await supabase
      .from('production_entries')
      .select('created_by')
      .eq('id', id)
      .single()

    const hasAccess = entry.created_by === user.id || user.role === 'admin'

    if (!hasAccess) {
      return new NextResponse('Access denied', { status: 403 })
    }

    const { error } = await supabase
      .from('production_entries')
      .update({
        bp1_qty,
        bp2_qty,
        prod_wp,
        prod_wop,
        mix_quantities,
        notes,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) {
      return new NextResponse(`Failed to update production entry: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ success: true }), { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Delete production entry
export async function DELETE(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return new NextResponse('Production entry ID required', { status: 400 })
    }

    // Check ownership or admin access
    const { data: entry } = await supabase
      .from('production_entries')
      .select('created_by')
      .eq('id', id)
      .single()

    const hasAccess = entry.created_by === user.id || user.role === 'admin'

    if (!hasAccess) {
      return new NextResponse('Access denied', { status: 403 })
    }

    const { error } = await supabase
      .from('production_entries')
      .delete()
      .eq('id', id)

    if (error) {
      return new NextResponse(`Failed to delete production entry: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ success: true }), { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}