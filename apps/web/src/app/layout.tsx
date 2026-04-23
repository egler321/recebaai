import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: {
    default: 'RecebeAI — Máquina de Receita Automatizada',
    template: '%s | RecebeAI',
  },
  description:
    'Automatize orçamentos, cobranças via Pix, follow-ups no WhatsApp e emissão de notas fiscais. Tudo em um lugar para MEI e PME.',
  keywords: ['MEI', 'PME', 'automação', 'WhatsApp', 'Pix', 'nota fiscal', 'cobrança'],
  authors: [{ name: 'RecebeAI' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#09090f',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-theme="dark" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
