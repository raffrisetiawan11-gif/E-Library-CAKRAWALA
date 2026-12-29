import React from 'react';
import { BookOpen, Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../types/library';

interface ThemeSwitcherProps {
  theme: ThemeMode;
  onChange: (mode: ThemeMode) => void;
  compact?: boolean;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  theme,
  onChange,
  compact = false,
}) => {
  const options: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: 'Terang', icon: <Sun className="h-3.5 w-3.5" /> },
    { id: 'sepia', label: 'Sepia', icon: <BookOpen className="h-3.5 w-3.5" /> },
    { id: 'dark', label: 'Malam', icon: <Moon className="h-3.5 w-3.5" /> },
  ];

  return (
    <div
      role="group"
      aria-label="Pilih mode baca"
      className="inline-flex items-center rounded-xl p-1 border"
      style={{
        backgroundColor: 'var(--bg-subtle)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {options.map((opt) => {
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            title={`Mode ${opt.label}`}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
              compact ? 'min-h-[34px] min-w-[34px] px-2' : 'min-h-[36px] px-3'
            }`}
            style={{
              backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
              color: active ? 'var(--text-primary)' : 'var(--text-muted)',
              boxShadow: active ? '0 1px 3px rgba(15, 23, 42, 0.12)' : 'none',
            }}
          >
            {opt.icon}
            {!compact && <span>{opt.label}</span>}
          </button>
        );
      })}
    </div>
  );
};
