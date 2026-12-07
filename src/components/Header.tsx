import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import {
  BRAND_LOGO_URL,
  ROUTINE_BLOCKS,
  RoutineBlockId,
} from '../data/catalog';

export type NavTab = 'inicio' | 'estudo' | 'telemetria' | 'vunesp' | 'perfil';

interface HeaderProps {
  activeNav: NavTab;
  onSelectNav: (tab: NavTab) => void;
  activeBlock: RoutineBlockId;
  onSelectBlock: (block: RoutineBlockId) => void;
  elapsedSeconds: number;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  userName: string;
  userJurisdiction: string;
  blockMinutes: Record<RoutineBlockId, number>;
}

export function formatTimer(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export function Header({
  activeNav,
  onSelectNav,
  activeBlock,
  onSelectBlock,
  elapsedSeconds,
  isTimerRunning,
  onToggleTimer,
  userName,
  userJurisdiction,
  blockMinutes,
}: HeaderProps) {
  const [logoError, setLogoError] = useState(false);

  const navItems: { id: NavTab; label: string }[] = [
    { id: 'inicio', label: 'Início' },
    { id: 'estudo', label: 'Estudo' },
    { id: 'telemetria', label: 'Telemetria' },
    { id: 'vunesp', label: 'VUNESP' },
    { id: 'perfil', label: 'Perfil' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-forest-deep text-on-forest-deep border-b border-sage-border">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-2.5 flex items-center justify-between gap-3">
        {/* Brand & User Identity */}
        <button
          type="button"
          onClick={() => onSelectNav('inicio')}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
        >
          <div className="bg-light-surface-container-lowest rounded-sm px-2 py-1 shrink-0 flex items-center justify-center">
            {!logoError ? (
              <img
                src={BRAND_LOGO_URL}
                alt="AMARO | PARACA"
                className="h-4 w-auto object-contain"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="font-display font-bold text-[11px] tracking-tight text-forest-deep leading-none">
                A|P
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-title font-bold text-[13px] leading-tight tracking-[0.2px] text-on-forest-deep truncate">
              ΛMΛRO | PΛRΛCΛ • NORMA
            </p>
            <p className="font-label text-[11px] leading-[16px] tracking-[0.3px] font-bold text-light-primary-container truncate">
              {userName} • {userJurisdiction}
            </p>
          </div>
        </button>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-5 text-[13px] font-bold"
        >
          {navItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`py-1.5 px-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-on-forest-deep text-on-forest-deep'
                    : 'border-transparent text-light-primary-container hover:text-on-forest-deep'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Timer & Desktop Routine Summary */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-1.5 font-label text-[11px] font-bold tabular-nums">
            {ROUTINE_BLOCKS.map((block) => {
              const isSelected = activeBlock === block.id;
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => onSelectBlock(block.id)}
                  title={block.title}
                  className={`px-2.5 py-1 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-light-surface-container-lowest text-forest-deep'
                      : 'bg-on-forest-deep/10 text-light-primary-container hover:bg-on-forest-deep/20'
                  }`}
                >
                  {block.id}: {blockMinutes[block.id]}m
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleTimer}
            aria-label={
              isTimerRunning
                ? 'Pausar cronômetro de estudo'
                : 'Retomar cronômetro de estudo'
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-full bg-emerald-action hover:bg-emerald-action/90 text-on-emerald-action font-mono text-[12px] font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isTimerRunning ? (
              <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{formatTimer(elapsedSeconds)}</span>
          </button>
        </div>
      </div>

      {/* Mobile Routine 3h/dia Strip */}
      <div className="lg:hidden px-4 py-1.5 bg-light-on-primary-container/25 border-t border-on-forest-deep/15 flex items-center justify-between gap-1.5 font-label text-[11px] font-bold tabular-nums">
        {ROUTINE_BLOCKS.map((block) => {
          const isSelected = activeBlock === block.id;
          return (
            <button
              key={block.id}
              type="button"
              onClick={() => onSelectBlock(block.id)}
              className={`px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-light-surface-container-lowest text-forest-deep'
                  : block.id === 'I'
                  ? 'bg-emerald-action text-on-emerald-action'
                  : 'bg-on-forest-deep/10 text-light-primary-container'
              }`}
            >
              {block.id}: {blockMinutes[block.id]}m
            </button>
          );
        })}
      </div>
    </header>
  );
}
