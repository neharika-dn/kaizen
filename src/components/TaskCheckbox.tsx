import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { THEMES } from '../themes/themes';

interface TaskCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  size?: 'sm' | 'md';
}

export function TaskCheckbox({ checked, onToggle, size = 'md' }: TaskCheckboxProps) {
  const { activeTheme, profile } = useWorkspace();
  const reduced = useReducedMotion();
  const [bursting, setBursting] = useState(false);

  const decorationsAllowed = profile?.decorative_effects_enabled !== false;
  const themeDef = THEMES[activeTheme] ?? THEMES['editorial-studio'];
  const glyphs = themeDef.completionGlyphs;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!checked && !reduced && decorationsAllowed) {
      setBursting(true);
      window.setTimeout(() => setBursting(false), 680);
    }
    onToggle();
  };

  const dim = size === 'sm' ? 'w-4.5 h-4.5' : 'w-5.5 h-5.5';
  const iconDim = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0">
      <button
        type="button"
        onClick={handleClick}
        aria-label={checked ? 'Mark task pending' : 'Complete task'}
        className={`${dim} rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
          checked
            ? 'bg-[var(--kz-accent)] border-[var(--kz-accent)] text-[var(--kz-accent-text)] scale-100'
            : 'border-[var(--kz-border-strong)] hover:border-[var(--kz-accent)] bg-transparent'
        }`}
      >
        <AnimatePresence mode="wait">
          {checked && (
            <motion.span
              key="check"
              initial={reduced ? false : { scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
            >
              <Check className={iconDim} strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {bursting && !reduced && decorationsAllowed && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const x = Math.cos(rad) * 22;
            const y = Math.sin(rad) * 22;
            return (
              <motion.span
                key={deg}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.7 }}
                animate={{ x, y, opacity: 0, scale: 1.3 }}
                transition={{ duration: 0.58, ease: 'easeOut' }}
                className="absolute text-[10px] text-[var(--kz-accent)] select-none"
              >
                {glyphs[idx % glyphs.length]}
              </motion.span>
            );
          })}
        </div>
      )}
    </div>
  );
}
