import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { THEMES } from '../themes/themes';
import { ThemeProgressBar } from './ThemeOrnaments';
import type { ThemeId } from '../types/kaizen';

export function ThemeBackdrop({
  theme,
  disabled = false,
  contained = false,
}: {
  theme: ThemeId;
  disabled?: boolean;
  contained?: boolean;
}) {
  const reduced = useReducedMotion();
  if (disabled) return null;

  return (
    <div
      className={`kz-decorative-layer pointer-events-none ${
        contained ? 'absolute' : 'fixed'
      } inset-0 overflow-hidden z-0`}
      aria-hidden
    >
      {theme === 'princess-diaries' && (
        <>
          <svg className={`absolute right-6 top-16 w-44 h-36 opacity-55 ${reduced ? '' : 'kz-float'}`} viewBox="0 0 160 120" fill="none">
            <path d="M24 84L14 38l32 22 34-40 34 40 32-22-10 46H24Z" fill="#F6D5DF" stroke="#C97B84" strokeWidth="2.2" />
            <circle cx="80" cy="16" r="5" fill="#E8C28B" />
            <circle cx="14" cy="32" r="3.5" fill="#E8C28B" />
            <circle cx="146" cy="32" r="3.5" fill="#E8C28B" />
            <circle cx="48" cy="96" r="3.5" fill="#FFFDFD" stroke="#D9A7B0" strokeWidth="1.2" />
            <circle cx="64" cy="100" r="3.5" fill="#FFFDFD" stroke="#D9A7B0" strokeWidth="1.2" />
            <circle cx="80" cy="102" r="4" fill="#FFFDFD" stroke="#D9A7B0" strokeWidth="1.2" />
            <circle cx="96" cy="100" r="3.5" fill="#FFFDFD" stroke="#D9A7B0" strokeWidth="1.2" />
            <circle cx="112" cy="96" r="3.5" fill="#FFFDFD" stroke="#D9A7B0" strokeWidth="1.2" />
          </svg>
          <svg className={`absolute left-6 bottom-8 w-32 h-32 opacity-40 ${reduced ? '' : 'kz-pulse-glow'}`} viewBox="0 0 100 100" fill="none">
            <path d="M50 50C32 28 10 32 14 52c4 14 24 8 36-2Zm0 0c18-20 40-16 36 2-4 14-24 8-36-2Zm0 0L38 86m12-36 12 36" fill="#F9C5D1" stroke="#C97B84" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </>
      )}

      {theme === 'dark-mafia' && (
        <>
          <svg className="absolute right-6 top-6 w-36 h-36 opacity-45 text-[var(--kz-accent)]" viewBox="0 0 120 120" fill="none">
            <path d="M110 10H36M110 10v74M96 24H52M96 24v44" stroke="currentColor" strokeWidth="1.6" />
            <rect x="92" y="20" width="8" height="8" transform="rotate(45 96 24)" fill="currentColor" />
          </svg>
          <svg className="absolute left-6 bottom-6 w-32 h-32 opacity-35 text-[var(--kz-accent)]" viewBox="0 0 120 120" fill="none">
            <path d="M10 110H84M10 110V36M24 96H68M24 96V52" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </>
      )}

      {theme === 'diva-mode' && (
        <div className="absolute right-10 top-16 text-5xl opacity-35 text-[var(--kz-accent)] select-none">
          ★ ✦ ♦
        </div>
      )}

      {theme === 'sassy-unbothered' && (
        <>
          <div className="absolute right-10 top-20 rotate-6 px-3.5 py-1.5 rounded-full border-2 border-[var(--kz-accent)] bg-white/80 text-xs font-bold opacity-75 text-[var(--kz-accent)] shadow-sm">
            ★ UNBOTHERED ENERGY
          </div>
          <div className="absolute left-8 bottom-8 -rotate-6 px-3 py-1 rounded-full bg-[#EAD8FF] border border-[#E11D48] text-xs font-bold opacity-70 text-[#9F1239]">
            ♥ MAIN CHARACTER
          </div>
        </>
      )}

      {theme === 'sweet-treats' && (
        <>
          {/* Illustrated Strawberry + Matcha Swirl */}
          <svg className="absolute right-8 top-20 w-36 h-36 opacity-55" viewBox="0 0 120 120" fill="none">
            <path d="M60 30c18 0 30 14 24 38-4 16-14 28-24 28S40 84 36 68c-6-24 6-38 24-38Z" fill="#F9A8B8" stroke="#9F2B38" strokeWidth="2" />
            <path d="M44 30l16-11 16 11" stroke="#6EA378" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="52" cy="52" r="2" fill="#FFFBEB" />
            <circle cx="68" cy="60" r="2" fill="#FFFBEB" />
            <circle cx="58" cy="74" r="2" fill="#FFFBEB" />
          </svg>
          {/* Croissant bottom-left */}
          <svg className="absolute left-8 bottom-8 w-36 h-24 opacity-50" viewBox="0 0 140 80" fill="none">
            <path d="M22 52C36 20 104 20 118 52C98 68 42 68 22 52Z" fill="#FDBA74" stroke="#B46528" strokeWidth="2" />
            <path d="M48 32L56 58M70 28V62M92 32L84 58" stroke="#B46528" strokeWidth="1.5" />
          </svg>
        </>
      )}

      {theme === 'secret-garden' && (
        <>
          {/* Top-Right Climbing Rose & Sage Ivy Vine */}
          <svg className="absolute -right-2 top-12 w-64 h-64 opacity-55" viewBox="0 0 220 220" fill="none">
            <path d="M210 12C155 30 120 75 95 145C82 182 54 198 28 206" stroke="#5E7A56" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M168 32C140 24 128 40 138 56M126 78C100 78 90 98 106 112M142 94C164 106 160 132 138 136" stroke="#748F6B" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="182" cy="48" rx="9" ry="4.5" transform="rotate(-25 182 48)" fill="#7B9B72" />
            <ellipse cx="122" cy="112" rx="9" ry="4.5" transform="rotate(18 122 112)" fill="#6B8E6E" />
            <ellipse cx="86" cy="158" rx="8" ry="4" transform="rotate(-30 86 158)" fill="#7B9B72" />
            {/* Dusty Roses */}
            <g transform="translate(152, 62)">
              <circle cx="0" cy="0" r="16" fill="#D47D82" />
              <circle cx="-3" cy="-2" r="10.5" fill="#E39CA0" />
              <path d="M-6 0c3-4 8-4 11 0-2 4-7 4-11 0Z" fill="#B55860" />
            </g>
            <g transform="translate(104, 108)">
              <circle cx="0" cy="0" r="12" fill="#CF7278" />
              <circle cx="-2" cy="-2" r="7.5" fill="#EAA8AC" />
            </g>
            {/* Blossom */}
            <g transform="translate(72, 166)">
              <circle cx="0" cy="-6" r="4.5" fill="#F4C7CC" />
              <circle cx="6" cy="0" r="4.5" fill="#F4C7CC" />
              <circle cx="0" cy="6" r="4.5" fill="#F4C7CC" />
              <circle cx="-6" cy="0" r="4.5" fill="#F4C7CC" />
              <circle cx="0" cy="0" r="2.8" fill="#E6B87A" />
            </g>
          </svg>
          {/* Bottom-Left Delicate Ivy */}
          <svg className="absolute -left-4 -bottom-4 w-52 h-52 opacity-45" viewBox="0 0 180 180" fill="none">
            <path d="M8 172C45 142 75 110 112 48" stroke="#6B8E6E" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="48" cy="134" rx="9" ry="4.5" transform="rotate(-35 48 134)" fill="#7B9B72" />
            <ellipse cx="82" cy="94" rx="9" ry="4.5" transform="rotate(20 82 94)" fill="#6B8E6E" />
            <circle cx="96" cy="68" r="11" fill="#D47D82" />
            <circle cx="94" cy="66" r="6.5" fill="#EAA8AC" />
          </svg>
        </>
      )}

      {theme === 'enchanted-realm' && (
        <>
          <svg className="absolute right-10 top-14 w-40 h-40 opacity-45 text-[var(--kz-accent)]" viewBox="0 0 120 120" fill="none">
            <path d="M72 18a42 42 0 1 0 32 69.5A34 34 0 0 1 72 18Z" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.22" />
            <path d="M26 24l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z" fill="#7DD3FC" />
            <circle cx="96" cy="24" r="2.2" fill="#7DD3FC" />
          </svg>
          {!reduced && (
            <div className="absolute left-12 bottom-16 w-2.5 h-2.5 rounded-full bg-[var(--kz-accent-2)] kz-pulse-glow" />
          )}
        </>
      )}

      {theme === 'old-money' && (
        <div className="absolute right-8 top-20 border-2 border-double border-[var(--kz-border-strong)] px-3.5 py-1.5 text-[10px] tracking-[0.28em] uppercase opacity-55 kz-font-display">
          KAIZEN · HERITAGE ARCHIVE
        </div>
      )}

      {theme === 'y2k-pop' && (
        <>
          <svg className={`absolute right-10 top-20 w-28 h-28 opacity-55 text-[var(--kz-accent-2)] ${reduced ? '' : 'kz-float'}`} viewBox="0 0 100 100" fill="none">
            <path d="M50 6L58 42L94 50L58 58L50 94L42 58L6 50L42 42Z" stroke="#2563EB" strokeWidth="2" fill="currentColor" fillOpacity="0.35" />
          </svg>
          <svg className="absolute left-10 bottom-10 w-20 h-20 opacity-45 text-[#2563EB]" viewBox="0 0 100 100" fill="none">
            <path d="M50 10L57 43L90 50L57 57L50 90L43 57L10 50L43 43Z" fill="currentColor" fillOpacity="0.25" />
          </svg>
        </>
      )}

      {theme === 'mermaidcore' && (
        <>
          {/* Luminous Scallop Shell & Pearls Top-Right */}
          <svg className="absolute right-8 top-20 w-44 h-44 opacity-60" viewBox="0 0 140 140" fill="none">
            <path d="M70 112c-34 0-54-26-50-56 4-24 24-38 50-38s46 14 50 38c4 30-16 56-50 56Z" fill="#CCFBF1" stroke="#0E7490" strokeWidth="1.8" />
            <path d="M70 18v94M44 26l26 86M96 26L70 112M28 46l42 66M112 46L70 112" stroke="#0E7490" strokeWidth="1" />
            <circle cx="70" cy="80" r="8" fill="#FFFFFF" stroke="#D8B4FE" strokeWidth="1.6" />
            <circle cx="67" cy="77" r="2.5" fill="#F4FBFC" />
            <circle cx="24" cy="112" r="5" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1.2" />
            <circle cx="38" cy="122" r="3.5" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1.2" />
            <circle cx="116" cy="108" r="4.5" fill="#FFFFFF" stroke="#D8B4FE" strokeWidth="1.2" />
          </svg>
          {/* Floating Pearls & Conch Bottom-Left */}
          <svg className={`absolute left-8 bottom-8 w-36 h-36 opacity-50 ${reduced ? '' : 'kz-float'}`} viewBox="0 0 120 120" fill="none">
            <circle cx="34" cy="82" r="8" fill="#FFFFFF" stroke="#5EEAD4" strokeWidth="1.6" />
            <circle cx="56" cy="92" r="6" fill="#FFFFFF" stroke="#D8B4FE" strokeWidth="1.4" />
            <circle cx="76" cy="78" r="5" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1.4" />
            <circle cx="42" cy="54" r="3.5" fill="#FFFFFF" stroke="#5EEAD4" strokeWidth="1.2" />
          </svg>
        </>
      )}

      {theme === 'strawberry-girl' && (
        <>
          <svg className="absolute right-8 top-20 w-36 h-36 opacity-55" viewBox="0 0 120 120" fill="none">
            <path d="M60 32c16 0 26 12 22 32-3 16-12 28-22 28S41 80 38 64c-4-20 6-32 22-32Z" fill="#FFD6DF" stroke="#E63946" strokeWidth="2" />
            <path d="M46 32l14-10 14 10" stroke="#6A9973" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="53" cy="52" r="1.6" fill="#E63946" />
            <circle cx="67" cy="58" r="1.6" fill="#E63946" />
            <circle cx="59" cy="72" r="1.6" fill="#E63946" />
          </svg>
        </>
      )}

      {theme === 'dark-academia' && (
        <svg className="absolute right-10 bottom-10 w-40 h-40 opacity-35 text-[var(--kz-accent)]" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="44" stroke="currentColor" strokeWidth="1.6" strokeDasharray="4 4" />
          <circle cx="60" cy="60" r="32" stroke="currentColor" strokeWidth="1" />
          <path d="M60 16v88M16 60h88" stroke="currentColor" strokeWidth="1" />
        </svg>
      )}

      {theme === 'sunshine-club' && (
        <svg className={`absolute right-8 top-16 w-40 h-40 opacity-55 text-amber-400 ${reduced ? '' : 'kz-float'}`} viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="24" fill="#FDE047" stroke="#FB923C" strokeWidth="2.2" />
          <path d="M60 14v14M60 92v14M14 60h14M92 60h14M27 27l10 10M83 83l10 10M93 27L83 37M37 83L27 93" stroke="#FB923C" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      )}

      {theme === 'cyberpunk' && (
        <div className="absolute top-20 right-6 text-[10px] font-mono tracking-[0.28em] uppercase opacity-55 text-[var(--kz-accent-2)] border border-[var(--kz-border-strong)] px-2.5 py-1">
          NIGHT.DECK // OVERDRIVE
        </div>
      )}

      {theme === 'minimalist-monochrome' && (
        <div className="absolute bottom-6 right-6 text-[10px] font-mono tracking-[0.3em] uppercase opacity-45">
          ARCH // 016
        </div>
      )}

      {theme === 'editorial-studio' && (
        <div className="absolute top-20 right-8 text-[10px] tracking-[0.28em] uppercase opacity-45 kz-font-display border-b border-[var(--kz-border-strong)] pb-1">
          ISSUE NO. 17 · STUDIO EDITION
        </div>
      )}

      {theme === 'cyber-grid' && (
        <div className="absolute top-20 right-6 text-[10px] font-mono tracking-[0.28em] uppercase opacity-45 text-[var(--kz-accent)]">
          SYS.KAIZEN // TELEMETRY ACTIVE
        </div>
      )}

      {theme === 'zen-sanctuary' && (
        <svg className="absolute right-8 bottom-8 w-56 h-56 opacity-20 text-[var(--kz-accent)]" viewBox="0 0 160 160" fill="none">
          <path d="M128 52A54 54 0 1 0 132 96" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
        </svg>
      )}

      {theme === 'dreamscape' && (
        <svg className={`absolute right-12 top-20 w-52 h-32 opacity-65 text-white ${reduced ? '' : 'kz-float'}`} viewBox="0 0 200 100" fill="currentColor">
          <path d="M45 78h110a22 22 0 0 0 4-43.6A32 32 0 0 0 98 20a28 28 0 0 0-52 14A22 22 0 0 0 45 78Z" />
        </svg>
      )}

      {theme === 'coquette-diary' && (
        <>
          <svg className={`absolute right-10 top-20 w-28 h-28 opacity-55 ${reduced ? '' : 'kz-float'}`} viewBox="0 0 100 100" fill="none">
            <path d="M50 50C35 30 14 34 18 50c3 12 22 8 32 0Zm0 0c15-20 36-16 32 0-3 12-22 8-32 0Zm0 0L38 82m12-32 12 32" fill="#FDE2E8" stroke="#C97383" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg className="absolute left-8 bottom-8 w-24 h-24 opacity-40" viewBox="0 0 100 100" fill="none">
            <circle cx="30" cy="70" r="4" fill="#FFFDFB" stroke="#C98A8B" strokeWidth="1.2" />
            <circle cx="46" cy="74" r="4" fill="#FFFDFB" stroke="#C98A8B" strokeWidth="1.2" />
            <circle cx="62" cy="70" r="4" fill="#FFFDFB" stroke="#C98A8B" strokeWidth="1.2" />
          </svg>
        </>
      )}
    </div>
  );
}

export function ThemeLoader({
  theme,
  subtitle,
  fullScreen = true,
  initialPercent = 65,
}: {
  theme: ThemeId;
  subtitle?: string;
  fullScreen?: boolean;
  initialPercent?: number;
}) {
  const def = THEMES[theme] ?? THEMES['editorial-studio'];
  const reduced = useReducedMotion();
  const [pct, setPct] = useState(initialPercent);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => {
      setPct((p) => (p >= 96 ? 38 : p + 7));
    }, 650);
    return () => window.clearInterval(timer);
  }, [reduced]);

  return (
    <div
      data-theme={theme}
      className={`kz-theme-root ${
        fullScreen ? 'min-h-screen' : 'min-h-[340px] rounded-2xl'
      } flex flex-col items-center justify-center p-6 text-center relative overflow-hidden`}
    >
      <ThemeBackdrop theme={theme} contained={!fullScreen} />
      <div className="relative z-10 w-full max-w-md space-y-5 px-4">
        <div className="text-xs uppercase tracking-[0.22em] text-[var(--kz-accent)] font-semibold">
          KaiZen · {def.name}
        </div>
        <ThemeProgressBar
          percent={pct}
          themeOverride={theme}
          height="lg"
          label="Loading..."
          showPercentLabel
        />
        <p className="text-xs text-[var(--kz-text-muted)]">{subtitle ?? def.loaderLabel}</p>
      </div>
    </div>
  );
}

export function ThemeMiniPreview({ themeId }: { themeId: ThemeId }) {
  const def = THEMES[themeId] ?? THEMES['editorial-studio'];
  return (
    <div
      data-theme={themeId}
      className="kz-theme-root rounded-xl p-3.5 border border-[var(--kz-border)] overflow-hidden select-none relative"
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-[10px] uppercase tracking-widest opacity-65">
            {def.number} · {def.completionGlyphs[0]}
          </p>
          <p className="kz-font-display text-sm font-semibold">{def.name}</p>
        </div>
        <span
          className="px-2 py-0.5 text-[10px] font-medium rounded-full"
          style={{
            background: 'var(--kz-accent-soft)',
            color: 'var(--kz-accent)',
          }}
        >
          68% Glow
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-2.5">
        <div className="col-span-2 kz-card p-2.5 space-y-1.5">
          <div className="flex items-center gap-2 text-[11px]">
            <span className="w-3 h-3 rounded-full bg-[var(--kz-accent)] inline-block" />
            <span className="line-through opacity-60 truncate">Morning focus block</span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="w-3 h-3 rounded-full border border-[var(--kz-accent)] inline-block" />
            <span className="truncate font-medium">Deep work sprint</span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="w-3 h-3 rounded-full border border-[var(--kz-border-strong)] inline-block" />
            <span className="truncate opacity-80">Evening reset</span>
          </div>
        </div>

        <div className="kz-card p-2.5 flex flex-col justify-between items-center text-center">
          <span className="text-[9px] uppercase tracking-wider opacity-70">Habits</span>
          <span className="kz-font-display text-base font-bold text-[var(--kz-accent)]">4/5</span>
          <div className="w-full h-1.5 rounded-full bg-[var(--kz-accent-soft)] overflow-hidden">
            <div className="h-full w-4/5 rounded-full bg-[var(--kz-accent)]" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1">
          {def.palette.map((hex) => (
            <span
              key={hex}
              className="w-3.5 h-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: hex }}
              title={hex}
            />
          ))}
        </div>
        <span className="text-[10px] opacity-75 kz-font-accent">{def.badgeStyleLabel}</span>
      </div>
    </div>
  );
}
