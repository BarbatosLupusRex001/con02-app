import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getUser } from '@/lib/auth'

// Log user action (audit_logs)
export async function POST(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { 
      action, 
      table_name, 
      record_id, 
      old_value, 
      new_value, 
      ip_address, 
      user_agent 
    } = await request.json()

    // Validate required fields
    if (!action || !table_name || !record_id) {
      return new NextResponse('Missing required fields', { status: 400 })
    }

    // Insert audit log
    const { error } = await supabase
      .from('audit_logs')
      .insert({
        user_id: user.id,
        action,
        table_name,
        record_id,
        old_value,
        new_value,
        ip_address: process.env.IP_ADDRESS || '127.0.0.1',
        user_agent: navigator.userAgent || ''
      })

    if (error) {
      console.error('Audit log error:', error)
      return new NextResponse('Failed to log audit', { status: 500 })
    }

    return new NextResponse('Audit log recorded', { status: 201 })
  } catch (error) {
    console.error('Audit API error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Get audit logs for a specific resource
export async function GET(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const table_name = searchParams.get('table_name')
    const record_id = searchParams.get('record_id')
    const action = searchParams.get('action')
    const limit = parseInt(searchParams.get('limit') || '100', 10)
    const offset = parseInt(searchParams.get('offset') || '0', 10)

    let query = supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)
      .offset(offset)

    if (table_name) {
      query = query.eq('table_name', table_name)
    }

    if (record_id) {
      query = query.eq('record_id', record_id)
    }

    if (action) {
      query = query.eq('action', action)
    }

    const { data, error } = await query

    if (error) {
      return new NextResponse(`Database error: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify(data), { status: 200 })
  } catch (error) {
    console.error('Audit API error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}