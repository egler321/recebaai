import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Barbearia cheia, sem drama | RecebeAI',
  description:
    'Menos faltas, mais Pix no bolso. Confirmação, lembrete e cobrança automáticos no WhatsApp para sua barbearia. Teste grátis.',
  openGraph: {
    title: 'RecebeAI para barbearias',
    description:
      'Automatize agenda, confirmações e cobrança via Pix no WhatsApp. Feito para dono de barbearia que quer lotar a cadeira.',
    type: 'website',
  },
};

export default function BarbeariasLpLayout({ children }: { children: React.ReactNode }) {
  return children;
}
