import { motion, useReducedMotion } from 'framer-motion';
import type { ThemeId } from '../types/kaizen';

interface ThemeAmbientMotionProps {
  theme: ThemeId;
  disabled?: boolean;
  contained?: boolean;
}

/**
 * Lightweight, non-intrusive ambient motion elements positioned along the
 * periphery so the workspace feels alive while keeping content legible.
 */
export function ThemeAmbientMotion({
  theme,
  disabled = false,
  contained = false,
}: ThemeAmbientMotionProps) {
  const reduced = useReducedMotion();
  if (disabled || reduced) return null;
  const posClass = contained ? 'absolute' : 'fixed';

  // Petals & butterfly flutter for botanical / floral themes
  if (theme === 'secret-garden' || theme === 'strawberry-girl') {
    return (
      <div className={`kz-decorative-layer pointer-events-none ${posClass} inset-0 overflow-hidden z-0`} aria-hidden>
        {[
          { left: '8%', top: '22%', delay: 0, dur: 9 },
          { left: '88%', top: '34%', delay: 1.8, dur: 11 },
          { left: '76%', top: '76%', delay: 3.1, dur: 10 },
        ].map((p, i) => (
          <motion.svg
            key={i}
            style={{ left: p.left, top: p.top }}
            animate={{ y: [-8, 12, -8], x: [-5, 7, -5], rotate: [-12, 16, -12] }}
            transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-5 h-5 opacity-55"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M12 3C16 6 18 12 12 20C6 12 8 6 12 3Z"
              fill={theme === 'secret-garden' ? '#E39CA0' : '#FFB6C6'}
            />
          </motion.svg>
        ))}

        {/* Gentle swaying butterfly on Secret Garden */}
        {theme === 'secret-garden' && (
          <motion.svg
            style={{ right: '11%', top: '18%' }}
            animate={{ y: [-6, 8, -6], x: [-4, 6, -4], scale: [1, 0.92, 1] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-9 h-9 opacity-65"
            viewBox="0 0 40 40"
            fill="none"
          >
            <path d="M20 20C12 8 4 10 6 19c1 5 8 5 14 1Zm0 0c8-12 16-10 14-1-1 5-8 5-14 1Z" fill="#D47D82" fillOpacity="0.8" stroke="#5C4B43" strokeWidth="1" />
            <path d="M20 20c-6 4-10 11-5 14 4 2 6-4 5-14Zm0 0c6 4 10 11 5 14-4 2-6-4-5-14Z" fill="#E8B4B8" stroke="#5C4B43" strokeWidth="0.9" />
            <path d="M20 12v18" stroke="#5C4B43" strokeWidth="1.4" strokeLinecap="round" />
          </motion.svg>
        )}
      </div>
    );
  }

  // Shimmering pearls & crystals for Mermaidcore & Enchanted Realm
  if (theme === 'mermaidcore' || theme === 'enchanted-realm') {
    return (
      <div className={`kz-decorative-layer pointer-events-none ${posClass} inset-0 overflow-hidden z-0`} aria-hidden>
        {[
          { left: '6%', top: '28%', size: 10, delay: 0 },
          { left: '91%', top: '44%', size: 8, delay: 1.4 },
          { left: '84%', top: '82%', size: 11, delay: 2.2 },
          { left: '14%', top: '80%', size: 7, delay: 0.8 },
        ].map((item, idx) => (
          <motion.div
            key={idx}
            style={{ left: item.left, top: item.top, width: item.size, height: item.size }}
            animate={{ y: [-7, 7, -7], opacity: [0.35, 0.85, 0.35], scale: [0.95, 1.12, 0.95] }}
            transition={{ duration: 4.8 + idx, delay: item.delay, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute rounded-full border border-white/70 shadow-[0_0_12px_rgba(255,255,255,0.65)]"
          >
            <div
              className="w-full h-full rounded-full"
              style={{
                background:
                  theme === 'mermaidcore'
                    ? 'radial-gradient(circle at 30% 30%, #FFFFFF, #A7F3D0, #D8B4FE)'
                    : 'radial-gradient(circle at 30% 30%, #FFFFFF, #C4B5FD, #7DD3FC)',
              }}
            />
          </motion.div>
        ))}

        {/* Twinkling crystal stars */}
        {[
          { right: '14%', top: '26%', delay: 0.3 },
          { left: '22%', top: '14%', delay: 1.7 },
        ].map((st, idx) => (
          <motion.svg
            key={`star-${idx}`}
            style={st}
            animate={{ opacity: [0.25, 0.9, 0.25], scale: [0.85, 1.2, 0.85] }}
            transition={{ duration: 3.6, delay: st.delay, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-4 h-4 text-[var(--kz-accent-2)]"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10Z" />
          </motion.svg>
        ))}
      </div>
    );
  }

  // Twinkling sparkles for Princess, Coquette, Diva, Dreamscape, Y2K, Sweet Treats
  if (
    theme === 'princess-diaries' ||
    theme === 'coquette-diary' ||
    theme === 'diva-mode' ||
    theme === 'dreamscape' ||
    theme === 'y2k-pop' ||
    theme === 'sweet-treats' ||
    theme === 'sassy-unbothered' ||
    theme === 'sunshine-club'
  ) {
    return (
      <div className={`kz-decorative-layer pointer-events-none ${posClass} inset-0 overflow-hidden z-0`} aria-hidden>
        {[
          { left: '9%', top: '26%', delay: 0.2 },
          { right: '12%', top: '36%', delay: 1.5 },
          { right: '16%', bottom: '18%', delay: 2.6 },
        ].map((pos, idx) => (
          <motion.svg
            key={idx}
            style={pos}
            animate={{
              opacity: [0.25, 0.85, 0.25],
              scale: [0.8, 1.18, 0.8],
              rotate: [0, 15, 0],
            }}
            transition={{ duration: 4.2 + idx * 0.7, delay: pos.delay, repeat: Infinity }}
            className="absolute w-4 h-4 text-[var(--kz-accent)]"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8Z" />
          </motion.svg>
        ))}
      </div>
    );
  }

  // Subtle gold / ambient dust for luxury dark & heritage themes
  return (
    <div className={`kz-decorative-layer pointer-events-none ${posClass} inset-0 overflow-hidden z-0`} aria-hidden>
      {[
        { left: '10%', top: '30%', delay: 0 },
        { right: '14%', bottom: '22%', delay: 1.8 },
      ].map((dot, idx) => (
        <motion.span
          key={idx}
          style={dot}
          animate={{ opacity: [0.18, 0.55, 0.18], y: [-4, 4, -4] }}
          transition={{ duration: 5.5, delay: dot.delay, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute w-1.5 h-1.5 rounded-full bg-[var(--kz-accent)]"
        />
      ))}
    </div>
  );
}
