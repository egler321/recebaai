import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();

  console.log('[LP CLINICAS CADASTRO]', body);

  return NextResponse.json({
    success: true,
    message: 'Inscrição realizada com sucesso! Em breve entraremos em contato.',
  });
}