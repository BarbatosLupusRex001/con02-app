import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getUser } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

// File upload endpoint
export async function POST(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const fileName = formData.get('fileName') as string | undefined
    const fileType = formData.get('fileType') as string | undefined
    const folderPath = formData.get('folderPath') as string | undefined

    if (!file) {
      return new NextResponse('No file uploaded', { status: 400 })
    }

    // Generate UUID filename
    const fileId = uuidv4()
    const fileExtension = file.name.split('.').pop()
    const fileNameWithId = `${fileId}.${fileExtension}`
    const filePath = `${filePath || 'uploads/files'}/${fileNameWithId}`

    // Upload to Supabase storage
    const fileBuffer = await file.arrayBuffer()
    const fileBufferArray = new Uint8Array(fileBuffer)

    const { data, error } = await supabase.storage
      .from('files')
      .upload(filePath, fileBufferArray, {
        contentType: file.type || 'application/octet-stream',
        upsert: false
      })

    if (error) {
      return new NextResponse(`Upload failed: ${error.message}`, { status: 500 })
    }

    // Get file URL
    const fileUrl = data.path
      ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${data.path}`
      : ''

    // Insert file metadata into database
    const { error: dbError } = await supabase
      .from('files')
      .insert({
        user_id: user.id,
        file_name: fileName || fileNameWithId,
        file_path: filePath,
        file_type: fileType || 'other',
        file_size: file.size,
        mime_type: file.type || 'application/octet-stream',
        file_date: new Date().toISOString().split('T')[0],
        uploaded_by: user.id,
        tags: JSON.stringify([]),
        metadata: JSON.stringify({}),
        parent_folder: filePath ? filePath.split('/').pop() : null
      })

    if (dbError) {
      return new NextResponse(`Database error: ${dbError.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ fileId, fileName: fileName || fileNameWithId, fileUrl }), { status: 201 })
  } catch (error) {
    console.error('File upload error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Get files for user
export async function GET(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const fileType = searchParams.get('type')
    const dateRange = searchParams.get('dateRange')
    const fileId = searchParams.get('fileId')

    // Build query
    let query = supabase
      .from('files')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (fileType) {
      query = query.eq('file_type', fileType)
    }

    if (dateRange) {
      const [start, end] = dateRange.split('-')
      query = query.gte('file_date', start).lte('file_date', end)
    }

    if (fileId) {
      query = query.eq('id', fileId)
    }

    const { data, error } = await query

    if (error) {
      return new NextResponse(`Database error: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify(data), { status: 200 })
  } catch (error) {
    console.error('Files API error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Get file by ID
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { id } = params
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (error) {
      return new NextResponse(`File not found or access denied: ${error.message}`, { status: 404 })
    }

    return new NextResponse(JSON.stringify(data), { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Delete file
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { id } = params
    const { data, error } = await supabase
      .from('files')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      return new NextResponse(`Delete error: ${error.message}`, { status: 500 })
    }

    // Also delete from storage
    const { data: fileData, error: storageError } = await supabase
      .storage
      .from('files')
      .remove([id])

    if (storageError) {
      console.warn('Storage delete error:', storageError)
    }

    return new NextResponse('File deleted', { status: 200 })
  } catch (error) {
    return new NextResponse('Internal server error', { status: 500 })
  }
}