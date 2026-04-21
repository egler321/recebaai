import { NextResponse } from 'next/server';
import { createSupabaseAdmin } from '@/server/supabase-admin';

export async function POST(request: Request) {
  const body = await request.json();

  const { nome, whatsapp, imobiliaria, corretores, faturamento, problema, cidade, lgpd } = body;

  if (!nome || !whatsapp || !lgpd) {
    return NextResponse.json(
      { success: false, message: 'Dados obrigatórios faltando' },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdmin();

  const { error } = await supabase.from('lp_leads').insert({
    tipo_lp: 'imobiliarias',
    nome,
    whatsapp,
    dados: {
      imobiliaria,
      corretores,
      faturamento,
      problema,
      cidade,
    },
    lgpd,
    status: 'novo',
  });

  if (error) {
    console.error('[LP IMOBILIARIAS CADASTRO] Erro ao salvar:', error);
    return NextResponse.json(
      { success: false, message: 'Erro ao salvar candidatura' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: 'Candidatura enviada com sucesso! Analisaremos e retornaremos em até 48h úteis.',
  });
}