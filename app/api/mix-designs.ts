import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getUser } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

// Get mix designs with filters
export async function GET(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const plantId = searchParams.get('plantId')
    const status = searchParams.get('status') // draft, pending_approval, approved, rejected
    const cementType = searchParams.get('cementType')
    const limit = parseInt(searchParams.get('limit') || '100', 10)
    const offset = parseInt(searchParams.get('offset') || '0', 10)

    let query = supabase
      .from('mix_designs')
      .select('*', { count: 'exact' })
      .order('updated_at', { ascending: false })
      .limit(limit)
      .offset(offset)

    if (plantId) {
      query = query.eq('plant_id', plantId)
    }

    if (status) {
      query = query.eq('status', status)
    }

    if (cementType) {
      query = query.eq('cement_type', cementType)
    }

    const { data, error, count } = await query

    if (error) {
      return new NextResponse(`Database error: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ data, count }), { status: 200 })
  } catch (error) {
    console.error('Mix designs API error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Create new mix design (QC draft)
export async function POST(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { 
      plant_id,
      name,
      grade,
      cement_kg_m3,
      cement_type,
      sand_kg_m3,
      agg1_kg_m3,
      agg2_kg_m3,
      water_cement_ratio,
      additives,
      optional,
      status
    } = await request.json()

    const mixId = uuidv4()
    const statusValue = status || 'pending_approval'

    const { error } = await supabase
      .from('mix_designs')
      .insert({
        id: mixId,
        plant_id: plant_id,
        name,
        grade,
        cement_kg_m3: cement_kg_m3 || 0,
        cement_type: cement_type || 'CEM III',
        sand_kg_m3: sand_kg_m3 || 0,
        agg1_kg_m3: agg1_kg_m3 || 0,
        agg2_kg_m3: agg2_kg_m3 || 0,
        water_cement_ratio: water_cement_ratio || 0.5,
        status: statusValue,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: user.id,
        approved_by: null,
        approved_at: null,
        version: 1,
        is_deleted: false
      })

    if (error) {
      return new NextResponse(`Failed to create mix design: ${error.message}`, { status: 500 })
    }

    // Log audit action
    await supabase
      .from('audit_logs')
      .insert({
        user_id: user.id,
        action: 'create',
        table_name: 'mix_designs',
        record_id: mixId,
        new_value: {
          name, grade, cement_kg_m3, cement_type, sand_kg_m3, agg1_kg_m3, agg2_kg_m3, water_cement_ratio, status
        }
      })

    return new NextResponse(JSON.stringify({ success: true, mixId }), { status: 201 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Update mix design status (PM approval)
export async function PUT(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    // Check if user has approval permission
    const { data: role } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (role?.role !== 'admin' && role?.role !== 'manager') {
      return new NextResponse('Insufficient permissions for approval', { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const { status } = await request.json()

    if (!id || !status) {
      return new NextResponse('Mix design ID and status required', { status: 400 })
    }

    // Valid statuses
    const validStatuses = ['draft', 'pending_approval', 'approved', 'rejected']
    if (!validStatuses.includes(status)) {
      return new NextResponse('Invalid status', { status: 400 })
    }

    const { error } = await supabase
      .from('mix_designs')
      .update({
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) {
      return new NextResponse(`Failed to update mix design: ${error.message}`, { status: 500 })
    }

    // Log audit action
    await supabase
      .from('audit_logs')
      .insert({
        user_id: user.id,
        action: 'update',
        table_name: 'mix_designs',
        record_id: id,
        old_value: { status: await getPreviousStatus(id) },  // Would need a helper function
        new_value: { status }
      })

    return new NextResponse(JSON.stringify({ success: true, status }), { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Get single mix design
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { id } = params
    const { data, error } = await supabase
      .from('mix_designs')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      return new NextResponse(`Mix design not found: ${error.message}`, { status: 404 })
    }

    return new NextResponse(JSON.stringify(data), { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Delete mix design
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    // Only admins can delete mix designs
    const { data: role } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (role?.role !== 'admin') {
      return new NextResponse('Only admins can delete mix designs', { status: 403 })
    }

    const { id } = params
    const { error } = await supabase
      .from('mix_designs')
      .delete()
      .eq('id', id)

    if (error) {
      return new NextResponse(`Failed to delete mix design: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ success: true }), { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Helper function to get previous status for audit log
async function getPreviousStatus(mixId: string): Promise<any> {
  const { data, error } = await supabase
    .from('mix_designs')
    .select('status')
    .eq('id', mixId)
    .single()
  
  if (error) return { status: 'unknown' }
  return data
}