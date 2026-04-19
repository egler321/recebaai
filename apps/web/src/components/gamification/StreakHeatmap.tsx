'use client';

import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';

interface StreakHeatmapProps {
  data?: Record<string, number>;
  className?: string;
}

function generateSampleData(): Record<string, number> {
  const data: Record<string, number> = {};
  const today = new Date();
  for (let i = 51; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const rand = Math.random();
    if (rand < 0.2) data[key] = 0;
    else if (rand < 0.5) data[key] = 1;
    else if (rand < 0.75) data[key] = 2;
    else if (rand < 0.9) data[key] = 3;
    else data[key] = 4;
  }
  return data;
}

const intensityColors = [
  'bg-surface-600',       // 0 — sem atividade
  'bg-brand-800/80',      // 1 — pouca atividade
  'bg-brand-600',         // 2 — moderado
  'bg-receita-500/70',    // 3 — ativo
  'bg-receita-300',       // 4 — muito ativo
];

export function StreakHeatmap({ data, className }: StreakHeatmapProps) {
  const activityData = data ?? generateSampleData();
  const days = Object.entries(activityData);

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-wrap gap-1">
        {days.map(([date, level]) => (
          <div
            key={date}
            title={`${formatDate(date)} — ${level === 0 ? 'Sem atividade' : `Nível ${level}`}`}
            className={cn(
              'h-3 w-3 rounded-[3px] transition-opacity hover:opacity-80 cursor-default',
              intensityColors[Math.min(level, 4)],
            )}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 justify-end">
        <span className="text-[10px] text-[var(--text-muted)]">Menos</span>
        {intensityColors.map((c, i) => (
          <div key={i} className={cn('h-2.5 w-2.5 rounded-[2px]', c)} />
        ))}
        <span className="text-[10px] text-[var(--text-muted)]">Mais</span>
      </div>
    </div>
  );
}
