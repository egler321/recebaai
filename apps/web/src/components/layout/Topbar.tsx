'use client';

import { useState } from 'react';
import { Bell, Menu, Search, Sun, Moon, Plus } from 'lucide-react';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/cn';

interface TopbarProps {
  onMenuClick: () => void;
  title?: string;
}

const mockNotifications = [
  { id: 1, text: 'Pix de R$ 850 recebido de Carlos M.', time: 'agora', read: false },
  { id: 2, text: 'NF-e #000124 autorizada pela SEFAZ', time: '5min', read: false },
  { id: 3, text: 'Orçamento aceito por Ana Paula', time: '12min', read: false },
  { id: 4, text: 'Follow-up enviado para 8 clientes', time: '1h', read: true },
];

export function Topbar({ onMenuClick, title }: TopbarProps) {
  const { theme, toggle } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = mockNotifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-md flex items-center px-4 gap-3">
      {/* Hamburger (mobile) */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-surface-700 transition-colors"
        aria-label="Abrir menu"
      >
        <Menu size={20} />
      </button>

      {/* Título da página */}
      {title && (
        <h1 className="hidden sm:block text-base font-semibold text-[var(--text-primary)] truncate">
          {title}
        </h1>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Busca ⌘K */}
      <button
        className={cn(
          'hidden sm:flex items-center gap-2 h-9 px-3 rounded-lg text-sm',
          'bg-surface-700 border border-[var(--border)] text-[var(--text-muted)]',
          'hover:border-brand-500/50 transition-colors cursor-pointer',
        )}
        aria-label="Busca global"
      >
        <Search size={14} />
        <span>Buscar...</span>
        <span className="ml-4 text-[10px] bg-surface-600 px-1.5 py-0.5 rounded border border-[var(--border)]">
          ⌘K
        </span>
      </button>

      {/* Botão novo orçamento (desktop) */}
      <button
        className="hidden md:flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-medium text-white bg-brand-500 hover:bg-brand-400 transition-colors"
        aria-label="Novo orçamento"
      >
        <Plus size={16} />
        <span>Novo</span>
      </button>

      {/* Toggle tema */}
      <button
        onClick={toggle}
        className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-surface-700 transition-colors"
        aria-label="Alternar tema"
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* Notificações */}
      <div className="relative">
        <button
          onClick={() => setNotifOpen((v) => !v)}
          className="relative p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-surface-700 transition-colors"
          aria-label={`${unreadCount} notificações`}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 h-4 min-w-4 px-0.5 rounded-full bg-danger-500 text-white text-[9px] font-bold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>

        {notifOpen && (
          <>
            <div
              className="fixed inset-0 z-20"
              onClick={() => setNotifOpen(false)}
            />
            <div className="absolute right-0 top-full mt-2 z-30 w-80 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Notificações
                </span>
                <span className="text-xs text-brand-400 cursor-pointer hover:underline">
                  Marcar tudo como lido
                </span>
              </div>
              <div className="divide-y divide-[var(--border)] max-h-80 overflow-y-auto">
                {mockNotifications.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      'flex gap-3 px-4 py-3 hover:bg-surface-700 transition-colors cursor-pointer',
                      !n.read && 'bg-brand-500/5',
                    )}
                  >
                    {!n.read && (
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-brand-400 shrink-0" />
                    )}
                    {n.read && <span className="mt-1.5 h-2 w-2 shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[var(--text-primary)] leading-snug">{n.text}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2.5 border-t border-[var(--border)] text-center">
                <span className="text-xs text-brand-400 cursor-pointer hover:underline">
                  Ver todas as notificações
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Avatar */}
      <a
        href="/perfil"
        className="h-9 w-9 rounded-full bg-brand-500/20 border-2 border-brand-500/40 flex items-center justify-center text-sm font-bold text-brand-300 hover:border-brand-500 transition-colors"
        aria-label="Ir para perfil"
      >
        J
      </a>
    </header>
  );
}
