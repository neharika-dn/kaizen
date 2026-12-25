import { useMemo, useState } from 'react';
import { Check, Eye, Sparkles } from 'lucide-react';
import { THEME_CATEGORIES, THEME_LIST } from '../themes/themes';
import { ThemeMiniPreview } from './ThemeDecorations';
import { LiveThemePreviewModal } from './LiveThemePreviewModal';
import type { ThemeCategory, ThemeId } from '../types/kaizen';

interface ThemeGalleryProps {
  selectedThemeId: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
  confirmationText?: string | null;
}

export function ThemeGallery({
  selectedThemeId,
  onSelectTheme,
  confirmationText,
}: ThemeGalleryProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | ThemeCategory>('all');
  const [previewModalThemeId, setPreviewModalThemeId] = useState<ThemeId | null>(null);

  const visibleCategories = useMemo(
    () =>
      categoryFilter === 'all'
        ? THEME_CATEGORIES
        : THEME_CATEGORIES.filter((c) => c.id === categoryFilter),
    [categoryFilter]
  );

  return (
    <div className="space-y-6">
      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                : 'border border-[var(--kz-border)] bg-[var(--kz-surface)] hover:bg-[var(--kz-surface-hover)]'
            }`}
          >
            All 21 Worlds
          </button>
          {THEME_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                categoryFilter === cat.id
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'border border-[var(--kz-border)] bg-[var(--kz-surface)] hover:bg-[var(--kz-surface-hover)]'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {confirmationText && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            {confirmationText}
          </div>
        )}
      </div>

      {/* Categorised Theme Cards */}
      {visibleCategories.map((cat) => {
        const themesInCat = THEME_LIST.filter((t) => t.category === cat.id);
        return (
          <section key={cat.id} className="space-y-4">
            <div className="border-b border-[var(--kz-border)] pb-2">
              <h3 className="kz-font-display text-xl font-semibold">{cat.title}</h3>
              <p className="text-xs text-[var(--kz-text-muted)]">{cat.subtitle}</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {themesInCat.map((theme) => {
                const isSelected = selectedThemeId === theme.id;
                return (
                  <div
                    key={theme.id}
                    className={`kz-card p-4 flex flex-col justify-between gap-3.5 transition-all ${
                      isSelected ? 'ring-2 ring-[var(--kz-accent)]' : ''
                    }`}
                  >
                    <div
                      onClick={() => setPreviewModalThemeId(theme.id)}
                      className="cursor-pointer"
                    >
                      <ThemeMiniPreview themeId={theme.id} />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-semibold text-base">
                          <span className="text-xs font-mono opacity-55 mr-1.5">
                            {theme.number}
                          </span>
                          {theme.name}
                        </h4>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--kz-accent)] text-[var(--kz-accent-text)]">
                            <Check className="w-3 h-3" /> Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--kz-accent)] font-medium">
                        {theme.tagline}
                      </p>
                      <p className="text-xs text-[var(--kz-text-muted)] leading-relaxed">
                        {theme.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setPreviewModalThemeId(theme.id)}
                        className="flex-1 py-2 px-3 rounded-xl border border-[var(--kz-border)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectTheme(theme.id)}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] border border-[var(--kz-accent)]'
                            : 'kz-btn-primary'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {isSelected ? 'Selected' : 'Select'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Full-Screen Live Interactive Theme Preview Modal */}
      <LiveThemePreviewModal
        themeId={previewModalThemeId}
        activeThemeId={selectedThemeId}
        onChangePreviewTheme={(id) => setPreviewModalThemeId(id)}
        onSelectTheme={(id) => {
          onSelectTheme(id);
          setPreviewModalThemeId(null);
        }}
        onClose={() => setPreviewModalThemeId(null)}
      />
    </div>
  );
}
