import { motion, useReducedMotion } from 'framer-motion';
import { useWorkspace } from '../contexts/WorkspaceContext';
import type { ThemeId } from '../types/kaizen';

interface ThemeProgressBarProps {
  percent: number;
  themeOverride?: ThemeId;
  height?: 'md' | 'lg';
  compact?: boolean;
  showPercentLabel?: boolean;
  label?: string;
}

/**
 * Custom-illustrated, theme-bedazzled progress bar used across Daily Glow,
 * Loaders, Goals, Habits, and Live Theme Preview.
 */
export function ThemeProgressBar({
  percent,
  themeOverride,
  height = 'md',
  compact = false,
  showPercentLabel = false,
  label,
}: ThemeProgressBarProps) {
  const { activeTheme, profile } = useWorkspace();
  const theme = themeOverride ?? activeTheme;
  const reduced = useReducedMotion();
  const clamped = Math.min(100, Math.max(0, percent));
  const decorationsOn = !compact && profile?.decorative_effects_enabled !== false;

  const isLg = height === 'lg';
  const trackHeight = isLg ? 'h-5' : compact ? 'h-2.5' : 'h-3.5';

  return (
    <div className="w-full space-y-2">
      {label && (
        <p className="kz-font-display text-center text-lg sm:text-xl italic text-[var(--kz-text)]">
          {label}
        </p>
      )}

      <div className={`relative ${decorationsOn ? 'pt-5 pb-1.5' : 'py-1.5'}`}>
        {/* Top / Wrapping Theme Ornaments */}
        {decorationsOn && theme === 'secret-garden' && (
          <svg
            className="pointer-events-none absolute -top-2 -left-2 w-[104%] h-14 z-10 overflow-visible"
            viewBox="0 0 420 56"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* Climbing vine tendrils wrapping the bar */}
            <path
              d="M8 38 C 42 18, 72 44, 112 26 C 148 10, 185 46, 232 28 C 272 12, 315 38, 365 24"
              stroke="#5E7A56"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M28 24 C 46 10, 62 12, 68 22 M122 36 C 138 48, 155 46, 162 34 M248 20 C 264 8, 282 12, 286 22"
              stroke="#748F6B"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Sage leaves */}
            <ellipse cx="38" cy="24" rx="7" ry="3.5" transform="rotate(-24 38 24)" fill="#7B9B72" />
            <ellipse cx="96" cy="34" rx="7" ry="3.5" transform="rotate(20 96 34)" fill="#6B8E6E" />
            <ellipse cx="164" cy="22" rx="7" ry="3.5" transform="rotate(-18 164 22)" fill="#7B9B72" />
            <ellipse cx="268" cy="32" rx="6" ry="3" transform="rotate(15 268 32)" fill="#6B8E6E" />
            <ellipse cx="348" cy="20" rx="6" ry="3" transform="rotate(-22 348 20)" fill="#7B9B72" />
            {/* Dusty English Roses */}
            <g transform="translate(56, 16)">
              <circle cx="0" cy="0" r="10" fill="#D47D82" />
              <circle cx="-2" cy="-1" r="6.5" fill="#E39CA0" />
              <path d="M-4 0c2-3 6-3 7 0-1 3-5 3-7 0Z" fill="#B55860" />
            </g>
            <g transform="translate(115, 40)">
              <circle cx="0" cy="0" r="8.5" fill="#C96B72" />
              <circle cx="-1.5" cy="-1" r="5" fill="#E39CA0" />
            </g>
            <g transform="translate(218, 16)">
              <circle cx="0" cy="0" r="10.5" fill="#CF7278" />
              <circle cx="-1.5" cy="-1.5" r="6.5" fill="#EAA8AC" />
              <path d="M-3 0c2-3 5-3 6 0-1 3-4 3-6 0Z" fill="#A94E55" />
            </g>
            {/* Small blossom */}
            <g transform="translate(296, 26)">
              <circle cx="0" cy="-4" r="3" fill="#F4C7CC" />
              <circle cx="4" cy="0" r="3" fill="#F4C7CC" />
              <circle cx="0" cy="4" r="3" fill="#F4C7CC" />
              <circle cx="-4" cy="0" r="3" fill="#F4C7CC" />
              <circle cx="0" cy="0" r="2" fill="#E6B87A" />
            </g>
          </svg>
        )}

        {decorationsOn && theme === 'mermaidcore' && (
          <svg
            className="pointer-events-none absolute -top-0.5 left-0 w-full h-11 z-10 overflow-visible"
            viewBox="0 0 420 44"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* String of lustrous pearls along top rim */}
            {[24, 52, 80, 108, 136, 164, 192, 220, 248, 276, 304, 332, 360, 388].map((x) => (
              <g key={x} transform={`translate(${x}, 10)`}>
                <circle cx="0" cy="0" r="3.6" fill="#F8FEFF" stroke="#7DD3FC" strokeWidth="0.9" />
                <circle cx="-1" cy="-1" r="1.2" fill="#FFFFFF" />
              </g>
            ))}
            {/* Left Scallop Shell */}
            <g transform="translate(10, 22)">
              <path d="M0 10C-8 4-9-6 0-8C9-6 8 4 0 10Z" fill="#D8B4FE" stroke="#0E7490" strokeWidth="1.2" />
              <path d="M0 10V-7M0 10L-4-5M0 10L4-5" stroke="#0E7490" strokeWidth="0.8" />
            </g>
            {/* Right Conch / Pearl Shell */}
            <g transform="translate(408, 22)">
              <path d="M0 10C-8 4-9-6 0-8C9-6 8 4 0 10Z" fill="#99F6E4" stroke="#0E7490" strokeWidth="1.2" />
              <circle cx="0" cy="1" r="2.8" fill="#FFFFFF" />
            </g>
          </svg>
        )}

        {decorationsOn && (theme === 'princess-diaries' || theme === 'coquette-diary') && (
          <svg
            className="pointer-events-none absolute -top-1 left-0 w-full h-12 z-10 overflow-visible"
            viewBox="0 0 420 48"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* Pearl chain */}
            {[36, 72, 108, 144, 180, 240, 276, 312, 348, 384].map((x) => (
              <circle key={x} cx={x} cy="11" r="2.8" fill="#FFFDFD" stroke="#E2B4BD" strokeWidth="0.9" />
            ))}
            {/* Center Crown (Princess) or Silk Bow (Coquette) */}
            {theme === 'princess-diaries' ? (
              <g transform="translate(210, 11)">
                <path d="M-11 6L-13-4L-6 1L0-8L6 1L13-4L11 6H-11Z" fill="#F2D0A9" stroke="#B7757C" strokeWidth="1.2" />
                <circle cx="0" cy="-9" r="2" fill="#FF9EBB" />
              </g>
            ) : (
              <g transform="translate(210, 12)">
                <path d="M0 0C-10-8-18-4-14 4C-11 10-4 6 0 0ZM0 0C10-8 18-4 14 4C11 10 4 6 0 0ZM0 0L-6 12M0 0L6 12" fill="#F9C5D1" stroke="#C97383" strokeWidth="1.3" strokeLinecap="round" />
              </g>
            )}
          </svg>
        )}

        {decorationsOn && (theme === 'sweet-treats' || theme === 'strawberry-girl') && (
          <svg
            className="pointer-events-none absolute -top-1 left-0 w-full h-12 z-10 overflow-visible"
            viewBox="0 0 420 48"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* Strawberry on left */}
            <g transform="translate(28, 16)">
              <path d="M0-5C6-5 9 0 7 7C5 12 2 15 0 15C-2 15-5 12-7 7C-9 0-6-5 0-5Z" fill="#F46B78" stroke="#9F2B38" strokeWidth="1.1" />
              <path d="M-5-5L0-8L5-5" stroke="#6EA378" strokeWidth="2" strokeLinecap="round" />
              <circle cx="-2" cy="2" r="0.8" fill="#FFFBEB" />
              <circle cx="2" cy="5" r="0.8" fill="#FFFBEB" />
            </g>
            {/* Blossom / Croissant accent on right */}
            {theme === 'sweet-treats' ? (
              <g transform="translate(388, 16)">
                <path d="M-11 3C-8-5 8-5 11 3C7 8-7 8-11 3Z" fill="#FDBA74" stroke="#B46528" strokeWidth="1.1" />
                <path d="M-5-2L-3 6M5-2L3 6" stroke="#B46528" strokeWidth="0.9" />
              </g>
            ) : (
              <g transform="translate(388, 16)">
                <circle cx="0" cy="-4" r="3" fill="#FFFFFF" stroke="#E63946" strokeWidth="0.8" />
                <circle cx="4" cy="0" r="3" fill="#FFFFFF" stroke="#E63946" strokeWidth="0.8" />
                <circle cx="0" cy="4" r="3" fill="#FFFFFF" stroke="#E63946" strokeWidth="0.8" />
                <circle cx="-4" cy="0" r="3" fill="#FFFFFF" stroke="#E63946" strokeWidth="0.8" />
                <circle cx="0" cy="0" r="2.2" fill="#FDE047" />
              </g>
            )}
          </svg>
        )}

        {decorationsOn && (theme === 'dark-mafia' || theme === 'old-money' || theme === 'dark-academia') && (
          <svg
            className="pointer-events-none absolute top-0 left-0 w-full h-10 z-10 overflow-visible"
            viewBox="0 0 420 40"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M2 12L10 6L18 12L10 18Z" fill="var(--kz-accent)" />
            <path d="M402 12L410 6L418 12L410 18Z" fill="var(--kz-accent)" />
          </svg>
        )}

        {decorationsOn && (theme === 'enchanted-realm' || theme === 'dreamscape') && (
          <svg
            className="pointer-events-none absolute -top-0.5 left-0 w-full h-11 z-10 overflow-visible"
            viewBox="0 0 420 44"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M18 14A7 7 0 1 0 24 24A5.5 5.5 0 0 1 18 14Z" fill="var(--kz-accent)" />
            <path d="M396 8L398 14L404 16L398 18L396 24L394 18L388 16L394 14Z" fill="var(--kz-accent-2)" />
          </svg>
        )}

        {/* Main Progress Track */}
        <div
          className={`relative w-full ${trackHeight} rounded-full overflow-hidden border p-0.5 ${
            theme === 'secret-garden'
              ? 'border-[#B8A58C] bg-[#F7F1E3] border-dashed'
              : theme === 'mermaidcore'
                ? 'border-[#67E8F9] bg-[#E8FAFC]'
                : theme === 'y2k-pop'
                  ? 'border-[#93C5FD] bg-gradient-to-b from-white to-[#DCE6F7]'
                  : theme === 'minimalist-monochrome'
                    ? 'rounded-none border-[var(--kz-border-strong)] bg-[var(--kz-bg-elevated)]'
                    : 'border-[var(--kz-border-strong)] bg-[var(--kz-accent-soft)]'
          }`}
        >
          <motion.div
            className={`h-full relative ${
              theme === 'minimalist-monochrome' ? 'rounded-none' : 'rounded-full'
            }`}
            style={{
              background:
                theme === 'mermaidcore'
                  ? 'linear-gradient(90deg, #5EEAD4, #38BDF8, #D8B4FE)'
                  : theme === 'y2k-pop'
                    ? 'linear-gradient(90deg, #FFB6D9, #2563EB, #C084FC)'
                    : theme === 'cyberpunk'
                      ? 'linear-gradient(90deg, #A855F7, #EC4899, #00F0FF)'
                      : theme === 'sunshine-club'
                        ? 'linear-gradient(90deg, #FDE047, #FB923C, #FB7185)'
                        : theme === 'princess-diaries' || theme === 'coquette-diary'
                          ? 'linear-gradient(90deg, #F9C5D1, #D99B9B, #EED7C5)'
                          : theme === 'secret-garden'
                            ? 'linear-gradient(90deg, #6B8E6E, #89A984, #D99B9B)'
                            : 'var(--kz-accent)',
            }}
            initial={false}
            animate={{ width: `${clamped}%` }}
            transition={reduced ? { duration: 0 } : { duration: 0.55, ease: 'easeOut' }}
          >
            {/* Specular gloss highlight & animated shimmer */}
            <div className="absolute inset-x-1 top-0.5 h-[35%] rounded-full bg-white/35 pointer-events-none" />
            {!reduced && clamped > 0 && (
              <div className="kz-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent pointer-events-none" />
            )}
          </motion.div>
        </div>
      </div>

      {showPercentLabel && (
        <div className="text-center text-sm font-medium text-[var(--kz-text-muted)] font-mono">
          {Math.round(clamped)}%
        </div>
      )}
    </div>
  );
}

/**
 * Corner / header card ornaments that bedazzle primary workspace cards
 * without obscuring text or breaking contrast.
 */
export function CardOrnament({
  theme,
  disabled = false,
}: {
  theme: ThemeId;
  disabled?: boolean;
}) {
  const reduced = useReducedMotion();
  if (disabled) return null;
  const floatCls = reduced ? '' : 'kz-float';
  const glowCls = reduced ? '' : 'kz-pulse-glow';

  if (theme === 'secret-garden') {
    return (
      <svg
        className={`pointer-events-none absolute -right-2 -bottom-2 w-28 h-28 opacity-45 ${floatCls}`}
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden
      >
        <path d="M10 110C48 92 78 60 105 16" stroke="#6B8E6E" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="48" cy="86" rx="8" ry="4" transform="rotate(-30 48 86)" fill="#7B9B72" />
        <ellipse cx="82" cy="52" rx="8" ry="4" transform="rotate(20 82 52)" fill="#7B9B72" />
        <circle cx="88" cy="36" r="10" fill="#D47D82" />
        <circle cx="86" cy="34" r="6" fill="#E8A9AD" />
        <circle cx="64" cy="70" r="7" fill="#CF7278" />
      </svg>
    );
  }

  if (theme === 'mermaidcore') {
    return (
      <svg
        className={`pointer-events-none absolute right-2 bottom-2 w-24 h-24 opacity-50 ${floatCls}`}
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden
      >
        <path d="M62 84C36 84 22 64 26 42C30 22 46 14 62 14C78 14 90 26 90 46C90 68 78 84 62 84Z" fill="#CCFBF1" stroke="#0E7490" strokeWidth="1.5" />
        <path d="M62 14V84M44 20L62 84M80 22L62 84" stroke="#0E7490" strokeWidth="0.9" />
        <circle cx="62" cy="58" r="6.5" fill="#FFFFFF" stroke="#D8B4FE" strokeWidth="1.4" />
        <circle cx="20" cy="78" r="4" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1" />
        <circle cx="14" cy="64" r="2.5" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1" />
      </svg>
    );
  }

  if (theme === 'princess-diaries' || theme === 'coquette-diary') {
    return (
      <svg
        className={`pointer-events-none absolute right-3 bottom-2 w-20 h-20 opacity-45 ${floatCls}`}
        viewBox="0 0 90 90"
        fill="none"
        aria-hidden
      >
        {theme === 'princess-diaries' ? (
          <path d="M18 62L14 34L32 48L45 24L58 48L76 34L72 62H18Z" fill="#F2D0A9" stroke="#C97B84" strokeWidth="1.6" />
        ) : (
          <path d="M45 45C28 24 10 30 16 48C20 58 34 54 45 45ZM45 45C62 24 80 30 74 48C70 58 56 54 45 45ZM45 45L34 74M45 45L56 74" fill="#F9C5D1" stroke="#C97383" strokeWidth="1.8" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  if (theme === 'sweet-treats' || theme === 'strawberry-girl') {
    return (
      <svg
        className={`pointer-events-none absolute right-3 bottom-2 w-20 h-20 opacity-45 ${floatCls}`}
        viewBox="0 0 90 90"
        fill="none"
        aria-hidden
      >
        <path d="M45 26C57 26 64 36 60 52C57 65 50 74 45 74C40 74 33 65 30 52C26 36 33 26 45 26Z" fill="#F46B78" stroke="#9F2B38" strokeWidth="1.5" />
        <path d="M34 26L45 18L56 26" stroke="#6EA378" strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="44" r="1.4" fill="#FFFBEB" />
        <circle cx="50" cy="50" r="1.4" fill="#FFFBEB" />
        <circle cx="44" cy="60" r="1.4" fill="#FFFBEB" />
      </svg>
    );
  }

  if (theme === 'enchanted-realm') {
    return (
      <svg
        className={`pointer-events-none absolute right-2 bottom-2 w-24 h-24 opacity-50 ${glowCls}`}
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden
      >
        <path d="M58 18A22 22 0 1 0 76 54A17 17 0 0 1 58 18Z" fill="#C4B5FD" />
        {/* Translucent Crystal */}
        <path d="M28 82L20 56L30 40L40 56L32 82Z" fill="#7DD3FC" fillOpacity="0.45" stroke="#E2E8F0" strokeWidth="1.1" />
        <path d="M40 82L36 62L44 48L50 62L44 82Z" fill="#C4B5FD" fillOpacity="0.55" stroke="#E2E8F0" strokeWidth="1" />
        <path d="M22 24L24 30L30 32L24 34L22 40L20 34L14 32L20 30Z" fill="#7DD3FC" />
      </svg>
    );
  }

  if (theme === 'dark-mafia' || theme === 'old-money' || theme === 'beige-luxury') {
    return (
      <svg
        className="pointer-events-none absolute right-3 bottom-3 w-20 h-20 opacity-40 text-[var(--kz-accent)]"
        viewBox="0 0 90 90"
        fill="none"
        aria-hidden
      >
        <path d="M78 18V78H18M68 28V68H28" stroke="currentColor" strokeWidth="1.4" />
        <rect x="64" y="64" width="8" height="8" transform="rotate(45 68 68)" fill="currentColor" />
      </svg>
    );
  }

  if (theme === 'dark-academia') {
    return (
      <svg
        className="pointer-events-none absolute right-3 bottom-2 w-24 h-20 opacity-40 text-[var(--kz-accent)]"
        viewBox="0 0 100 80"
        fill="none"
        aria-hidden
      >
        <path d="M16 62C28 54 40 54 50 60C60 54 72 54 84 62V26C72 20 60 20 50 28C40 20 28 20 16 26V62Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.12" />
        <path d="M50 28V60" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }

  if (theme === 'diva-mode') {
    return (
      <svg
        className={`pointer-events-none absolute right-3 bottom-2 w-20 h-20 opacity-50 ${glowCls}`}
        viewBox="0 0 90 90"
        fill="none"
        aria-hidden
      >
        <path d="M24 38L36 24H54L66 38L45 68L24 38Z" fill="#FF2E8B" fillOpacity="0.24" stroke="#E2E8F0" strokeWidth="1.4" />
        <path d="M24 38H66M36 24L45 68L54 24" stroke="#E2E8F0" strokeWidth="1" />
      </svg>
    );
  }

  if (theme === 'sassy-unbothered') {
    return (
      <svg
        className={`pointer-events-none absolute right-3 bottom-2 w-20 h-20 opacity-50 ${floatCls}`}
        viewBox="0 0 90 90"
        fill="none"
        aria-hidden
      >
        <path d="M45 68C45 68 20 52 20 35C20 26 28 20 36 23C40 24 43 27 45 31C47 27 50 24 54 23C62 20 70 26 70 35C70 52 45 68 45 68Z" fill="#FF85B3" stroke="#E11D48" strokeWidth="1.6" />
        <path d="M47 34L40 46H48L42 57" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (theme === 'y2k-pop') {
    return (
      <svg
        className={`pointer-events-none absolute right-3 bottom-2 w-20 h-20 opacity-50 ${glowCls}`}
        viewBox="0 0 90 90"
        fill="none"
        aria-hidden
      >
        <path d="M45 12L52 38L78 45L52 52L45 78L38 52L12 45L38 38Z" fill="#FFB6D9" stroke="#2563EB" strokeWidth="1.5" />
      </svg>
    );
  }

  if (theme === 'sunshine-club') {
    return (
      <svg
        className={`pointer-events-none absolute right-2 bottom-2 w-20 h-20 opacity-55 ${glowCls}`}
        viewBox="0 0 90 90"
        fill="none"
        aria-hidden
      >
        <circle cx="52" cy="52" r="16" fill="#FDE047" stroke="#FB923C" strokeWidth="1.8" />
        <path d="M52 24V30M52 74V80M24 52H30M74 52H80M32 32L37 37M67 67L72 72M72 32L67 37M37 67L32 72" stroke="#FB923C" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (theme === 'cyberpunk' || theme === 'cyber-grid') {
    return (
      <svg
        className="pointer-events-none absolute right-3 bottom-3 w-20 h-20 opacity-45 text-[var(--kz-accent-2)]"
        viewBox="0 0 90 90"
        fill="none"
        aria-hidden
      >
        <path d="M78 34V78H34" stroke="currentColor" strokeWidth="2" />
        <path d="M68 48V68H48" stroke="var(--kz-accent)" strokeWidth="1.4" />
      </svg>
    );
  }

  if (theme === 'zen-sanctuary') {
    return (
      <svg
        className="pointer-events-none absolute right-3 bottom-2 w-20 h-20 opacity-25 text-[var(--kz-accent)]"
        viewBox="0 0 90 90"
        fill="none"
        aria-hidden
      >
        <path d="M70 30A26 26 0 1 0 72 56" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (theme === 'dreamscape') {
    return (
      <svg
        className={`pointer-events-none absolute right-2 bottom-2 w-24 h-16 opacity-60 text-white ${floatCls}`}
        viewBox="0 0 120 70"
        fill="currentColor"
        aria-hidden
      >
        <path d="M28 56H92A14 14 0 0 0 95 28A20 20 0 0 0 57 18A18 18 0 0 0 24 27A14 14 0 0 0 28 56Z" />
      </svg>
    );
  }

  if (theme === 'editorial-studio' || theme === 'minimalist-monochrome') {
    return (
      <svg
        className="pointer-events-none absolute right-3 bottom-3 w-16 h-16 opacity-30 text-[var(--kz-accent)]"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden
      >
        <path d="M48 16V48H16" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="48" cy="48" r="3" fill="currentColor" />
      </svg>
    );
  }

  return null;
}
