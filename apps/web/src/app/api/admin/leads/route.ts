import { NextResponse } from 'next/server';
import { createSupabaseAdmin } from '@/server/supabase-admin';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tipo = searchParams.get('tipo');
  const status = searchParams.get('status');
  const search = searchParams.get('search');

  const supabase = createSupabaseAdmin();

  let query = supabase
    .from('lp_leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (tipo && tipo !== 'all') {
    query = query.eq('tipo_lp', tipo);
  }
  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  if (search) {
    query = query.or(`nome.ilike.%${search}%,whatsapp.ilike.%${search}%`);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[API ADMIN LEADS] Erro ao buscar:', error);
    return NextResponse.json({ error: 'Erro ao buscar leads' }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const { id, status } = body;

  if (!id || !status) {
    return NextResponse.json(
      { error: 'ID e status são obrigatórios' },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdmin();

  const { error } = await supabase
    .from('lp_leads')
    .update({ status })
    .eq('id', id);

  if (error) {
    console.error('[API ADMIN LEADS] Erro ao atualizar:', error);
    return NextResponse.json({ error: 'Erro ao atualizar lead' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}