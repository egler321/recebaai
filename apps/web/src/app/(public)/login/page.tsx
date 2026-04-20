'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { pageVariants } from '@/lib/animations';
import posthog from 'posthog-js';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      posthog.identify(email, { email });
      posthog.capture('user_logged_in', { email, method: 'email_password' });
      window.location.href = '/dashboard';
    } catch (err) {
      posthog.captureException(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] flex">
      {/* Left: form */}
      <div className="flex-1 flex flex-col justify-center items-center p-8">
        <motion.div
          variants={pageVariants}
          initial="initial"
          animate="animate"
          className="w-full max-w-sm"
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mb-8">
            <div className="h-9 w-9 rounded-xl bg-brand-500 flex items-center justify-center text-white font-black shadow-[0_0_20px_rgba(108,71,255,0.5)]">
              R
            </div>
            <span className="font-bold text-lg">RecebeAI</span>
          </Link>

          <h1 className="text-2xl font-black mb-1">Bem-vindo de volta</h1>
          <p className="text-[var(--text-muted)] text-sm mb-8">
            Entre na sua conta para continuar
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="E-mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              leftIcon={<Mail size={14} />}
              required
            />
            <div className="relative">
              <Input
                label="Senha"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                leftIcon={<Lock size={14} />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                }
                required
              />
            </div>

            <div className="flex justify-end">
              <a href="#" className="text-xs text-brand-400 hover:underline">
                Esqueceu a senha?
              </a>
            </div>

            <Button
              type="submit"
              loading={loading}
              className="w-full"
              size="lg"
              rightIcon={<ArrowRight size={16} />}
            >
              Entrar
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--border)]" />
            </div>
            <div className="relative flex justify-center text-xs text-[var(--text-muted)] bg-[var(--bg)] px-3">
              ou continue com
            </div>
          </div>

          <Button variant="outline" className="w-full" size="lg">
            <svg viewBox="0 0 24 24" width="16" height="16" className="mr-2">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Entrar com Google
          </Button>

          <p className="text-center text-sm text-[var(--text-muted)] mt-6">
            Não tem conta?{' '}
            <Link href="/onboarding" className="text-brand-400 hover:underline font-medium">
              Criar conta grátis
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Right: decorative (desktop only) */}
      <div className="hidden lg:flex flex-1 bg-surface-900 border-l border-[var(--border)] items-center justify-center relative overflow-hidden particle-bg">
        <div className="absolute inset-0 bg-[var(--gradient-hero)]" />
        <div className="relative text-center px-12 space-y-6">
          <div className="text-6xl mb-4">⚡</div>
          <h2 className="text-3xl font-black leading-tight">
            Sua receita trabalhando{' '}
            <span className="gradient-text">enquanto você descansa</span>
          </h2>
          <p className="text-[var(--text-muted)] leading-relaxed">
            Orçamentos, cobranças e notas fiscais no automático — para você focar no que importa.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            {['WhatsApp', 'Pix', 'NF-e / NFS-e', 'Automações'].map((tag) => (
              <span key={tag} className="text-xs px-3 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-300">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
