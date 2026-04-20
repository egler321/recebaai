import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();

  console.log('[LP IMOBILIARIAS CADASTRO]', body);

  return NextResponse.json({
    success: true,
    message: 'Candidatura enviada com sucesso! Analisaremos e retornaremos em até 48h úteis.',
  });
}