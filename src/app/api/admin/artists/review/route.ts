import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('admin_profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()
  const artistId = typeof body.artistId === 'string' ? body.artistId : ''
  const action = body.action === 'reject' ? 'rejected' : body.action === 'approve' ? 'approved' : null
  if (!artistId || !action) {
    return NextResponse.json({ error: 'artistId and action are required' }, { status: 400 })
  }

  const admin = await createAdminClient()
  const { error } = await admin.from('artists').update({ approval_status: action }).eq('id', artistId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, approval_status: action })
}
