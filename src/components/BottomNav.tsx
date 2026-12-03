import { BookOpen, BarChart3, HelpCircle, User } from 'lucide-react';
import { NavTab } from './Header';

interface BottomNavProps {
  activeNav: NavTab;
  onSelectNav: (tab: NavTab) => void;
}

export function BottomNav({ activeNav, onSelectNav }: BottomNavProps) {
  const items: {
    id: NavTab;
    label: string;
    Icon: typeof BookOpen;
  }[] = [
    { id: 'estudo', label: 'Estudo', Icon: BookOpen },
    { id: 'telemetria', label: 'Telemetria', Icon: BarChart3 },
    { id: 'vunesp', label: 'VUNESP', Icon: HelpCircle },
    { id: 'perfil', label: 'Perfil', Icon: User },
  ];

  return (
    <nav
      aria-label="Navegação mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-sage-border px-2 py-1 grid grid-cols-4 gap-1"
    >
      {items.map(({ id, label, Icon }) => {
        const active = activeNav === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectNav(id)}
            aria-current={active ? 'page' : undefined}
            className={`flex flex-col items-center justify-center min-h-[44px] py-1 rounded transition-colors cursor-pointer ${
              active
                ? 'text-forest-deep font-bold'
                : 'text-light-on-surface-variant hover:text-forest-deep'
            }`}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-[11px] leading-[16px] tracking-[0.3px] font-bold mt-0.5">
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
