import { NextResponse } from 'next/server';
import { createSupabaseAdmin } from '@/server/supabase-admin';

export async function POST(request: Request) {
  const body = await request.json();

  const { nome, whatsapp, segmento, agendamentos, dor, lgpd } = body;

  if (!nome || !whatsapp || !lgpd) {
    return NextResponse.json(
      { success: false, message: 'Dados obrigatórios faltando' },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdmin();

  const { error } = await supabase.from('lp_leads').insert({
    tipo_lp: 'clinicas',
    nome,
    whatsapp,
    dados: {
      segmento,
      agendamentos,
      dor,
    },
    lgpd,
    status: 'novo',
  });

  if (error) {
    console.error('[LP CLINICAS CADASTRO] Erro ao salvar:', error);
    return NextResponse.json(
      { success: false, message: 'Erro ao salvar inscrição' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: 'Inscrição realizada com sucesso! Em breve entraremos em contato.',
  });
}