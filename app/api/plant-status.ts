import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getUser } from '@/lib/auth'

// Get plant status
export async function GET(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const plantId = searchParams.get('plantId')

    let query = supabase
      .from('plant_status')
      .select('*')
      .order('updated_at', { ascending: false })

    if (plantId) {
      query = query.eq('plant_id', plantId)
    }

    const { data, error } = await query

    if (error) {
      return new NextResponse(`Database error: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify(data), { status: 200 })
  } catch (error) {
    console.error('Plant status API error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Update plant status
export async function POST(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { 
      plant_id,
      status,
      comment,
      comment_ar
    } = await request.json()

    if (!plant_id || !status) {
      return new NextResponse('Plant ID and status required', { status: 400 })
    }

    const validStatuses = ['ready', 'maintenance', 'breakdown']
    if (!validStatuses.includes(status)) {
      return new NextResponse('Invalid status', { status: 400 })
    }

    // Only maintenance and admin can update plant status
    const { data: role } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (role?.role !== 'admin' && role?.role !== 'maintenance') {
      return new NextResponse('Only maintenance and admin can update plant status', { status: 403 })
    }

    const { error } = await supabase
      .from('plant_status')
      .upsert({
        plant_id,
        status,
        comment: comment || null,
        comment_ar: comment_ar || null,
        updated_by: user.id,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'plant_id'
      })

    if (error) {
      return new NextResponse(`Failed to update plant status: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ success: true }), { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Get current plant status for a specific plant
export async function GET(request: Request, { params }: { params: { plantId: string } }) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { plantId } = params
    const { data, error } = await supabase
      .from('plant_status')
      .select('*')
      .eq('plant_id', plantId)
      .single()

    if (error) {
      return new NextResponse(`Plant status not found: ${error.message}`, { status: 404 })
    }

    return new NextResponse(JSON.stringify(data), { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}