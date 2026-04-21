'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, FileText, MessageCircle,
  RefreshCw, Settings2, BarChart3, X, Receipt,
  Zap, Clock, User, ChevronRight, Target,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { ProgressBar } from '@/components/ui/progress';
import { drawerVariants, overlayVariants } from '@/lib/animations';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
}

const navGroups = [
  {
    label: 'Geral',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/clientes', label: 'Clientes', icon: Users },
      { href: '/conversao/orcamentos', label: 'Orçamentos', icon: FileText },
      { href: '/leads', label: 'Leads LP', icon: Target },
    ] as NavItem[],
  },
  {
    label: 'Automações',
    items: [
      { href: '/conversao', label: 'Conversão', icon: Zap },
      { href: '/relacionamento', label: 'Relacionamento', icon: MessageCircle },
      { href: '/recompra', label: 'Recompra', icon: RefreshCw },
      { href: '/operacional', label: 'Operacional', icon: Clock, badge: 3 },
    ] as NavItem[],
  },
  {
    label: 'Financeiro',
    items: [
      { href: '/fiscal', label: 'Fiscal', icon: Receipt },
      { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    ] as NavItem[],
  },
];

function NavLink({ item, collapsed }: { item: NavItem; collapsed?: boolean }) {
  const pathname = usePathname();
  const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      className={cn(
        'sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
        'text-[var(--text-muted)]',
        isActive && 'sidebar-item-active text-[var(--text-primary)] !bg-surface-700',
      )}
    >
      <item.icon size={18} className="shrink-0" />
      {!collapsed && (
        <span className="flex-1 truncate">{item.label}</span>
      )}
      {!collapsed && item.badge && (
        <span className="h-5 min-w-5 px-1 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

function SidebarContent({ onClose }: { onClose?: () => void }) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-[var(--border)]">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-black text-sm shadow-[0_0_16px_rgba(108,71,255,0.5)]">
            R
          </div>
          <span className="font-bold text-base text-[var(--text-primary)] tracking-tight">
            RecebeAI
          </span>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-surface-700"
            aria-label="Fechar menu"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)] px-3 mb-1.5">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink key={item.href} item={item} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer: Configurações + Perfil */}
      <div className="border-t border-[var(--border)] px-3 py-3 space-y-0.5">
        <NavLink item={{ href: '/configuracoes', label: 'Configurações', icon: Settings2 }} />
        <NavLink item={{ href: '/perfil', label: 'Perfil', icon: User }} />
      </div>

      {/* XP / Nível do usuário */}
      <div className="border-t border-[var(--border)] px-4 py-4">
        <Link href="/perfil" className="flex items-center gap-3 group">
          <div className="h-9 w-9 rounded-full bg-brand-500/20 border border-brand-500/40 flex items-center justify-center text-sm font-bold text-brand-300 shrink-0">
            J
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                João Silva
              </span>
              <span className="text-[10px] text-brand-400 font-semibold ml-2 shrink-0">
                Nv.3
              </span>
            </div>
            <ProgressBar value={2800} max={4000} size="sm" variant="brand" />
            <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
              2.800 / 4.000 XP
            </p>
          </div>
          <ChevronRight
            size={14}
            className="text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors shrink-0"
          />
        </Link>
      </div>
    </div>
  );
}

/* Desktop sidebar (240px fixa) */
export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-[240px] shrink-0 h-screen sticky top-0 bg-surface-900 border-r border-[var(--border)]">
      <SidebarContent />
    </aside>
  );
}

/* Mobile sidebar (drawer) */
export function MobileSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            variants={overlayVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          />
          <motion.div
            variants={drawerVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed left-0 top-0 bottom-0 z-50 w-[280px] bg-surface-900 border-r border-[var(--border)] lg:hidden"
          >
            <SidebarContent onClose={onClose} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
