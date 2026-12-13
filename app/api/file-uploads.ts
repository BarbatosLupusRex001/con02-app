import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { getUser } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

// Upload file with organization by type and date
export async function POST(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const fileType = formData.get('fileType') as string
    const plantId = formData.get('plantId') as string
    const relatedDate = formData.get('relatedDate') as string
    const description = formData.get('description') as string

    if (!file || !fileType || !plantId) {
      return new NextResponse('File, fileType and plantId required', { status: 400 })
    }

    // Generate unique filename
    const fileId = uuidv4()
    const fileExt = file.name.split('.').pop()
    const originalName = file.name
    const storagePath = `uploads/${plantId}/${fileType}/${relatedDate || new Date().toISOString().split('T')[0]}/${fileId}.${fileExt}`

    // Upload to Supabase storage
    const fileBuffer = await file.arrayBuffer()
    const fileBufferArray = new Uint8Array(fileBuffer)

    // Ensure storage bucket exists
    const { data: bucket } = await supabase.storage.from('files').getBucket('files')
    if (!bucket) {
      return new NextResponse('Storage bucket "files" not found', { status: 500 })
    }

    const { error } = await supabase.storage
      .from('files')
      .upload(storagePath, fileBufferArray, {
        contentType: file.type || 'application/octet-stream'
      })

    if (error) {
      return new NextResponse(`Upload failed: ${error.message}`, { status: 500 })
    }

    // Get public URL
    const publicUrl = `https://waawuwbxsmermczwyxpq.supabase.co/storage/v1/object/public/files/${storagePath}`

    // Insert file metadata into database
    const { error: dbError } = await supabase
      .from('file_uploads')
      .insert({
        plant_id: plantId,
        user_id: user.id,
        file_type: fileType,
        file_url: publicUrl,
        related_date: relatedDate || new Date().toISOString().split('T')[0]
      })

    if (dbError) {
      return new NextResponse(`Database error: ${dbError.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify({ success: true, fileUrl: publicUrl }), { status: 201 })
  } catch (error) {
    console.error('File upload error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}

// Get all file uploads for a plant
export async function GET(request: Request) {
  try {
    const { user } = await getUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const plantId = searchParams.get('plantId')
    const fileType = searchParams.get('fileType')
    const date = searchParams.get('date')

    let query = supabase
      .from('file_uploads')
      .select('*')
      .order('uploaded_at', { ascending: false })

    if (plantId) {
      query = query.eq('plant_id', plantId)
    }

    if (fileType) {
      query = query.eq('file_type', fileType)
    }

    if (date) {
      query = query.eq('related_date', date)
    }

    const { data, error } = await query

    if (error) {
      return new NextResponse(`Database error: ${error.message}`, { status: 500 })
    }

    return new NextResponse(JSON.stringify(data), { status: 200 })
  } catch (error) {
    console.error('File uploads API error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}