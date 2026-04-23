import { NextResponse } from 'next/server';
import { createSupabaseAdmin } from '@/server/supabase-admin';

export async function POST(request: Request) {
  const body = await request.json();

  const { nome, whatsapp, barbearia, cadeiras, agendamentos, dor, cidade, lgpd } = body;

  if (!nome || !whatsapp || !lgpd) {
    return NextResponse.json(
      { success: false, message: 'Dados obrigatórios faltando' },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdmin();

  const { error } = await supabase.from('lp_leads').insert({
    tipo_lp: 'barbearias',
    nome,
    whatsapp,
    dados: {
      barbearia,
      cadeiras,
      agendamentos,
      dor,
      cidade,
    },
    lgpd,
    status: 'novo',
  });

  if (error) {
    console.error('[LP BARBEARIAS CADASTRO] Erro ao salvar:', error);
    return NextResponse.json(
      { success: false, message: 'Erro ao salvar cadastro' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: 'Cadastro recebido! Falamos no seu WhatsApp em breve.',
  });
}
