import { motion, useReducedMotion } from 'framer-motion';
import type { ThemeId } from '../types/kaizen';

interface ThemeAmbientMotionProps {
  theme: ThemeId;
  disabled?: boolean;
  contained?: boolean;
}

/**
 * Lightweight, non-intrusive ambient motion elements positioned along safe
 * margins and foreground edges (z-[15], pointer-events-none) so cards never
 * bury the animations while clicks and readability remain unaffected.
 */
export function ThemeAmbientMotion({
  theme,
  disabled = false,
  contained = false,
}: ThemeAmbientMotionProps) {
  const reduced = useReducedMotion();
  if (disabled || reduced) return null;
  const posClass = contained ? 'absolute z-[5]' : 'fixed z-[15]';

  // Petals & butterfly flutter for botanical / floral themes
  if (theme === 'secret-garden' || theme === 'strawberry-girl') {
    return (
      <div className={`kz-decorative-layer pointer-events-none ${posClass} inset-0 overflow-hidden`} aria-hidden>
        {[
          { left: '4%', top: '20%', delay: 0, dur: 9 },
          { right: '3%', top: '30%', delay: 1.4, dur: 11 },
          { right: '4%', bottom: '14%', delay: 2.8, dur: 10 },
          { left: '16%', bottom: '6%', delay: 0.9, dur: 10.5 },
        ].map((p, i) => (
          <motion.svg
            key={i}
            style={{ left: p.left, right: p.right, top: p.top, bottom: p.bottom }}
            animate={{ y: [-10, 14, -10], x: [-6, 8, -6], rotate: [-16, 20, -16], opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-5 h-5 drop-shadow-sm"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M12 3C16 6 18 12 12 20C6 12 8 6 12 3Z"
              fill={theme === 'secret-garden' ? '#E39CA0' : '#FF8DA6'}
            />
          </motion.svg>
        ))}

        {/* Gentle swaying butterfly on Secret Garden */}
        {theme === 'secret-garden' && (
          <motion.svg
            style={{ right: '2.5%', top: '14%' }}
            animate={{ y: [-8, 10, -8], x: [-6, 6, -6], scaleX: [1, 0.72, 1] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-9 h-9 opacity-80 drop-shadow-sm"
            viewBox="0 0 40 40"
            fill="none"
          >
            <path d="M20 20C12 8 4 10 6 19c1 5 8 5 14 1Zm0 0c8-12 16-10 14-1-1 5-8 5-14 1Z" fill="#D47D82" fillOpacity="0.88" stroke="#5C4B43" strokeWidth="1" />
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
      <div className={`kz-decorative-layer pointer-events-none ${posClass} inset-0 overflow-hidden`} aria-hidden>
        {[
          { left: '2.5%', top: '24%', size: 12, delay: 0 },
          { right: '2.5%', top: '42%', size: 10, delay: 1.2 },
          { right: '3.5%', bottom: '14%', size: 12, delay: 2.1 },
          { left: '14%', bottom: '6%', size: 9, delay: 0.7 },
        ].map((item, idx) => (
          <motion.div
            key={idx}
            style={{
              left: item.left,
              right: item.right,
              top: item.top,
              bottom: item.bottom,
              width: item.size,
              height: item.size,
            }}
            animate={{ y: [-9, 9, -9], opacity: [0.45, 0.95, 0.45], scale: [0.92, 1.18, 0.92] }}
            transition={{ duration: 4.5 + idx * 0.6, delay: item.delay, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute rounded-full border border-white/80 shadow-[0_0_14px_rgba(255,255,255,0.75)]"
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
          { right: '3%', top: '16%', delay: 0.3 },
          { left: '18%', top: '9%', delay: 1.5 },
          { right: '18%', bottom: '5%', delay: 2.3 },
        ].map((st, idx) => (
          <motion.svg
            key={`star-${idx}`}
            style={{ left: st.left, right: st.right, top: st.top, bottom: st.bottom }}
            animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.25, 0.85], rotate: [0, 20, 0] }}
            transition={{ duration: 3.4, delay: st.delay, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-5 h-5 text-[var(--kz-accent-2)] drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10Z" />
          </motion.svg>
        ))}
      </div>
    );
  }

  // Royal sparkles, pearls & ribbons for Princess, Coquette, Diva, Dreamscape, Y2K, Sweet Treats, Sassy, Sunshine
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
    const showPearls = theme === 'princess-diaries' || theme === 'coquette-diary' || theme === 'dreamscape';
    return (
      <div className={`kz-decorative-layer pointer-events-none ${posClass} inset-0 overflow-hidden`} aria-hidden>
        {[
          { left: '2.5%', top: '22%', delay: 0.1, size: 'w-5 h-5' },
          { right: '2.5%', top: '28%', delay: 1.1, size: 'w-5 h-5' },
          { right: '3%', bottom: '12%', delay: 2.1, size: 'w-5 h-5' },
          { left: '16%', bottom: '5%', delay: 0.8, size: 'w-4 h-4' },
          { right: '22%', top: '11%', delay: 1.8, size: 'w-4 h-4' },
        ].map((pos, idx) => (
          <motion.svg
            key={idx}
            style={{ left: pos.left, right: pos.right, top: pos.top, bottom: pos.bottom }}
            animate={{
              opacity: [0.3, 0.95, 0.3],
              scale: [0.82, 1.25, 0.82],
              rotate: [0, 22, 0],
              y: [-5, 5, -5],
            }}
            transition={{ duration: 3.6 + idx * 0.5, delay: pos.delay, repeat: Infinity, ease: 'easeInOut' }}
            className={`absolute ${pos.size} ${idx % 2 === 0 ? 'text-[var(--kz-accent)]' : 'text-[var(--kz-accent-2)]'} drop-shadow-sm`}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8Z" />
          </motion.svg>
        ))}

        {/* Drifting lustrous pearls & soft motes on romantic/dreamy themes */}
        {showPearls &&
          [
            { left: '4%', bottom: '28%', delay: 0.4, size: 8 },
            { right: '4%', top: '56%', delay: 1.6, size: 9 },
            { left: '28%', top: '8.5%', delay: 2.4, size: 7 },
          ].map((orb, idx) => (
            <motion.span
              key={`orb-${idx}`}
              style={{
                left: orb.left,
                right: orb.right,
                top: orb.top,
                bottom: orb.bottom,
                width: orb.size,
                height: orb.size,
                background: 'radial-gradient(circle at 30% 30%, #FFFFFF, #FCE7F3, #E8C28B)',
              }}
              animate={{ y: [-7, 7, -7], opacity: [0.45, 0.9, 0.45], scale: [0.9, 1.15, 0.9] }}
              transition={{ duration: 4.8 + idx * 0.7, delay: orb.delay, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute rounded-full border border-white/80 shadow-[0_0_10px_rgba(232,194,139,0.55)]"
            />
          ))}
      </div>
    );
  }

  // Holographic & neon telemetry motes for futuristic tech themes
  if (theme === 'cyberpunk' || theme === 'cyber-grid') {
    return (
      <div className={`kz-decorative-layer pointer-events-none ${posClass} inset-0 overflow-hidden`} aria-hidden>
        {[
          { left: '3%', top: '26%', delay: 0 },
          { right: '3%', top: '34%', delay: 1.2 },
          { right: '4%', bottom: '12%', delay: 2.1 },
          { left: '18%', bottom: '6%', delay: 0.7 },
        ].map((dot, idx) => (
          <motion.span
            key={idx}
            style={{ left: dot.left, right: dot.right, top: dot.top, bottom: dot.bottom }}
            animate={{ opacity: [0.25, 0.95, 0.25], scale: [0.9, 1.35, 0.9], y: [-6, 6, -6] }}
            transition={{ duration: 3.4 + idx * 0.4, delay: dot.delay, repeat: Infinity, ease: 'easeInOut' }}
            className={`absolute w-2 h-2 rotate-45 ${
              idx % 2 === 0 ? 'bg-[var(--kz-accent)]' : 'bg-[var(--kz-accent-2)]'
            } shadow-[0_0_10px_currentColor]`}
          />
        ))}
      </div>
    );
  }

  // Gentle antique gold & serene dust for luxury dark, heritage & minimalist themes
  return (
    <div className={`kz-decorative-layer pointer-events-none ${posClass} inset-0 overflow-hidden`} aria-hidden>
      {[
        { left: '3%', top: '28%', delay: 0 },
        { right: '3%', top: '38%', delay: 1.2 },
        { right: '4%', bottom: '16%', delay: 2.2 },
        { left: '20%', bottom: '6%', delay: 0.9 },
      ].map((dot, idx) => (
        <motion.span
          key={idx}
          style={{ left: dot.left, right: dot.right, top: dot.top, bottom: dot.bottom }}
          animate={{ opacity: [0.25, 0.75, 0.25], y: [-6, 6, -6], scale: [0.9, 1.2, 0.9] }}
          transition={{ duration: 5 + idx * 0.6, delay: dot.delay, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute w-2 h-2 rounded-full bg-[var(--kz-accent)] shadow-[0_0_8px_var(--kz-accent-soft)]"
        />
      ))}
    </div>
  );
}
