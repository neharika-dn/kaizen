import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Briefcase,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  Plus,
  Settings2,
  Target,
  Trash2,
  Video,
  Wallet,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { ThemePageHeader } from '../components/ThemePageHeader';
import type { CustomFieldDef, LifeModule } from '../types/kaizen';

const MODULE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'graduation-cap': GraduationCap,
  video: Video,
  briefcase: Briefcase,
  wallet: Wallet,
  'book-open': BookOpen,
  target: Target,
  layers: Layers,
};

export function ModulesPage() {
  const {
    lifeModules,
    moduleItems,
    financeRecords,
    tasks,
    upsertModule,
    deleteModule,
    upsertModuleItem,
    deleteModuleItem,
    upsertFinanceRecord,
    deleteFinanceRecord,
    upsertTask,
  } = useWorkspace();

  const sortedModules = useMemo(
    () => [...lifeModules].sort((a, b) => a.sort_order - b.sort_order),
    [lifeModules]
  );

  const [activeId, setActiveId] = useState<string>('');
  const [managing, setManaging] = useState(false);

  // New Custom Module form
  const [newModName, setNewModName] = useState('');
  const [newModDesc, setNewModDesc] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [customDraftFields, setCustomDraftFields] = useState<CustomFieldDef[]>([]);

  // Module item form state
  const [itemTitle, setItemTitle] = useState('');
  const [itemType, setItemType] = useState('assignment');
  const [itemDate, setItemDate] = useState('');
  const [itemExtra, setItemExtra] = useState<Record<string, string>>({});

  // Finance form state
  const [finType, setFinType] = useState<'expense' | 'income' | 'budget' | 'savings_goal'>('expense');
  const [finTitle, setFinTitle] = useState('');
  const [finAmount, setFinAmount] = useState('');
  const [finTarget, setFinTarget] = useState('');
  const [finCategory, setFinCategory] = useState('Food & Coffee');

  const activeModule: LifeModule | undefined =
    sortedModules.find((m) => m.id === activeId) ||
    sortedModules.find((m) => m.enabled) ||
    sortedModules[0];

  const activeItems = useMemo(
    () => (activeModule ? moduleItems.filter((i) => i.module_id === activeModule.id) : []),
    [moduleItems, activeModule]
  );

  const handleCreateCustomModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModName.trim()) return;
    const created = upsertModule({
      name: newModName.trim(),
      description: newModDesc.trim() || 'Custom life tracking module',
      module_type: 'custom',
      icon: 'layers',
      custom_fields: customDraftFields,
    });
    setActiveId(created.id);
    setNewModName('');
    setNewModDesc('');
    setCustomDraftFields([]);
  };

  const moveModule = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sortedModules.length) return;
    const copy = [...sortedModules];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    copy.forEach((m, order) => upsertModule({ id: m.id, sort_order: order }, false));
  };

  const handleAddModuleItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModule || !itemTitle.trim()) return;
    upsertModuleItem({
      module_id: activeModule.id,
      item_type: itemType,
      title: itemTitle.trim(),
      due_date: itemDate || null,
      status: 'active',
      data: { ...itemExtra },
    });
    setItemTitle('');
    setItemDate('');
    setItemExtra({});
  };

  const handleAddFinance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!finTitle.trim() || !finAmount) return;
    upsertFinanceRecord({
      record_type: finType,
      title: finTitle.trim(),
      amount: Number(finAmount),
      target_amount: finTarget ? Number(finTarget) : null,
      category: finCategory,
      record_date: format(new Date(), 'yyyy-MM-dd'),
    });
    setFinTitle('');
    setFinAmount('');
    setFinTarget('');
  };

  const financeSummary = useMemo(() => {
    const income = financeRecords
      .filter((r) => r.record_type === 'income')
      .reduce((s, r) => s + r.amount, 0);
    const expenses = financeRecords
      .filter((r) => r.record_type === 'expense')
      .reduce((s, r) => s + r.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [financeRecords]);

  const itemTypeOptions = useMemo(() => {
    switch (activeModule?.module_type) {
      case 'college':
        return ['timetable', 'attendance', 'assignment', 'exam', 'project', 'study_session'];
      case 'social':
        return ['reel_idea', 'content_post', 'filming', 'editing', 'collaboration'];
      case 'career':
        return ['skill', 'course', 'certification', 'coding_practice', 'portfolio_project'];
      case 'reading':
        return ['book', 'article', 'learning_goal', 'takeaway'];
      default:
        return ['item', 'milestone', 'tracker'];
    }
  }, [activeModule]);

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="My Life Modules"
        subtitle="Organise College, Content, Career, Finance, Reading — or build your own custom systems."
        eyebrow="Customisable Life Systems"
        rightSlot={
          <button
            type="button"
            onClick={() => setManaging((m) => !m)}
            className="px-4 py-2 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-bg-elevated)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Settings2 className="w-4 h-4" />
            {managing ? 'Close Module Manager' : 'Manage & Create Modules'}
          </button>
        }
      />

      {/* Module Manager (Rename, Reorder, Enable/Disable, Delete, Create Custom) */}
      {managing && (
        <div className="kz-card p-5 space-y-5">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h2 className="font-semibold text-sm">Configure Existing Modules</h2>
              <div className="space-y-2">
                {sortedModules.map((m, idx) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--kz-bg-elevated)] border border-[var(--kz-border)]"
                  >
                    <input
                      type="text"
                      value={m.name}
                      onChange={(e) => upsertModule({ id: m.id, name: e.target.value }, true)}
                      className="kz-input flex-1 px-2.5 py-1 text-xs font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => moveModule(idx, -1)}
                      className="p-1 rounded hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveModule(idx, 1)}
                      className="p-1 rounded hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => upsertModule({ id: m.id, enabled: !m.enabled }, false)}
                      className="p-1 rounded hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                      title={m.enabled ? 'Disable module' : 'Enable module'}
                    >
                      {m.enabled ? (
                        <Eye className="w-3.5 h-3.5 text-[var(--kz-accent)]" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 opacity-50" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteModule(m.id)}
                      className="p-1 rounded text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleCreateCustomModule} className="space-y-3">
              <h2 className="font-semibold text-sm">Create Custom Life Module</h2>
              <input
                type="text"
                required
                value={newModName}
                onChange={(e) => setNewModName(e.target.value)}
                placeholder="Module name (e.g. Skincare, Side Hustle, Music Practice)"
                className="kz-input w-full px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newModDesc}
                onChange={(e) => setNewModDesc(e.target.value)}
                placeholder="Short description..."
                className="kz-input w-full px-3 py-2 text-sm"
              />
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFieldLabel}
                    onChange={(e) => setNewFieldLabel(e.target.value)}
                    placeholder="Add tracking field (e.g. Duration, Status, Link)"
                    className="kz-input flex-1 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newFieldLabel.trim()) return;
                      setCustomDraftFields((prev) => [
                        ...prev,
                        { id: crypto.randomUUID(), label: newFieldLabel.trim(), type: 'text' },
                      ]);
                      setNewFieldLabel('');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[var(--kz-border)] text-xs cursor-pointer"
                  >
                    + Field
                  </button>
                </div>
                {customDraftFields.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {customDraftFields.map((f) => (
                      <span
                        key={f.id}
                        className="px-2 py-0.5 rounded-full text-[11px] bg-[var(--kz-accent-soft)] text-[var(--kz-accent)]"
                      >
                        {f.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="kz-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Create Module
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Module Tabs */}
      <div className="flex flex-wrap gap-2">
        {sortedModules
          .filter((m) => m.enabled)
          .map((m) => {
            const Icon = MODULE_ICONS[m.icon] || Layers;
            const selected = activeModule?.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setActiveId(m.id);
                  setItemType(
                    m.module_type === 'college'
                      ? 'assignment'
                      : m.module_type === 'social'
                        ? 'reel_idea'
                        : m.module_type === 'career'
                          ? 'skill'
                          : m.module_type === 'reading'
                            ? 'book'
                            : 'item'
                  );
                }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition cursor-pointer ${
                  selected
                    ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                    : 'kz-card hover:bg-[var(--kz-surface-hover)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {m.name}
              </button>
            );
          })}
      </div>

      {/* Active Module Workspace */}
      {activeModule && (
        <div className="space-y-5">
          <div className="kz-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="kz-font-display text-2xl font-semibold">{activeModule.name}</h2>
              <p className="text-xs text-[var(--kz-text-muted)]">{activeModule.description}</p>
            </div>
            <div className="text-xs text-[var(--kz-text-muted)]">
              Linked Tasks:{' '}
              <strong>{tasks.filter((t) => t.module_id === activeModule.id).length}</strong>
            </div>
          </div>

          {activeModule.module_type === 'finance' ? (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="kz-card p-4">
                  <span className="text-xs text-[var(--kz-text-muted)]">Total Income</span>
                  <div className="kz-font-display text-2xl font-bold text-emerald-400 mt-1">
                    {financeSummary.income.toFixed(2)}
                  </div>
                </div>
                <div className="kz-card p-4">
                  <span className="text-xs text-[var(--kz-text-muted)]">Total Expenses</span>
                  <div className="kz-font-display text-2xl font-bold text-rose-400 mt-1">
                    {financeSummary.expenses.toFixed(2)}
                  </div>
                </div>
                <div className="kz-card p-4">
                  <span className="text-xs text-[var(--kz-text-muted)]">Net Balance</span>
                  <div className="kz-font-display text-2xl font-bold mt-1">
                    {financeSummary.balance.toFixed(2)}
                  </div>
                </div>
              </div>

              <form onSubmit={handleAddFinance} className="kz-card p-4 flex flex-wrap gap-2.5">
                <select
                  value={finType}
                  onChange={(e) =>
                    setFinType(
                      e.target.value as 'expense' | 'income' | 'budget' | 'savings_goal'
                    )
                  }
                  className="kz-input px-3 py-2 text-sm"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                  <option value="budget">Monthly Budget</option>
                  <option value="savings_goal">Savings Goal</option>
                </select>
                <input
                  type="text"
                  required
                  value={finTitle}
                  onChange={(e) => setFinTitle(e.target.value)}
                  placeholder="Title (e.g. Textbooks, Freelance Payout, Emergency Fund)"
                  className="kz-input flex-1 min-w-[200px] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.01"
                  required
                  value={finAmount}
                  onChange={(e) => setFinAmount(e.target.value)}
                  placeholder="Amount"
                  className="kz-input w-28 px-3 py-2 text-sm"
                />
                {finType === 'savings_goal' && (
                  <input
                    type="number"
                    step="0.01"
                    value={finTarget}
                    onChange={(e) => setFinTarget(e.target.value)}
                    placeholder="Target"
                    className="kz-input w-28 px-3 py-2 text-sm"
                  />
                )}
                <input
                  type="text"
                  value={finCategory}
                  onChange={(e) => setFinCategory(e.target.value)}
                  placeholder="Category"
                  className="kz-input w-36 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="kz-btn-primary px-4 py-2 text-sm font-semibold cursor-pointer"
                >
                  Save Entry
                </button>
              </form>

              <div className="space-y-2">
                {financeRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="kz-card p-3.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <span className="font-semibold">{rec.title}</span>
                      <p className="text-xs text-[var(--kz-text-muted)]">
                        {rec.record_type.replace('_', ' ')} · {rec.category} · {rec.record_date}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-semibold">
                        {rec.record_type === 'expense' ? '-' : ''}
                        {rec.amount.toFixed(2)}
                        {rec.target_amount ? ` / ${rec.target_amount.toFixed(2)}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteFinanceRecord(rec.id)}
                        className="text-[var(--kz-text-muted)] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeModule.module_type === 'goals' ? (
            <div className="kz-card p-6 text-center space-y-3">
              <p className="text-sm text-[var(--kz-text-muted)]">
                Your Goals &amp; Projects workspace has a dedicated tracker with milestones and
                progress sliders.
              </p>
              <Link
                to="/goals"
                className="kz-btn-primary px-5 py-2 text-sm font-semibold inline-block"
              >
                Open Goals &amp; Projects →
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Add Item Form */}
              <form onSubmit={handleAddModuleItem} className="kz-card p-4 space-y-3">
                <div className="flex flex-wrap gap-2.5">
                  <select
                    value={itemType}
                    onChange={(e) => setItemType(e.target.value)}
                    className="kz-input px-3 py-2 text-sm capitalize"
                  >
                    {itemTypeOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={itemTitle}
                    onChange={(e) => setItemTitle(e.target.value)}
                    placeholder={`Add ${itemType.replace('_', ' ')} to ${activeModule.name}...`}
                    className="kz-input flex-1 min-w-[200px] px-3 py-2 text-sm"
                  />
                  <input
                    type="date"
                    value={itemDate}
                    onChange={(e) => setItemDate(e.target.value)}
                    className="kz-input px-3 py-2 text-sm"
                  />
                </div>

                {activeModule.custom_fields?.length > 0 && (
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    {activeModule.custom_fields.map((f) =>
                      f.type === 'select' && f.options ? (
                        <select
                          key={f.id}
                          value={itemExtra[f.id] || ''}
                          onChange={(e) =>
                            setItemExtra((prev) => ({ ...prev, [f.id]: e.target.value }))
                          }
                          className="kz-input px-3 py-1.5 text-xs"
                        >
                          <option value="">{f.label}...</option>
                          {f.options.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          key={f.id}
                          type={f.type === 'number' ? 'number' : 'text'}
                          value={itemExtra[f.id] || ''}
                          onChange={(e) =>
                            setItemExtra((prev) => ({ ...prev, [f.id]: e.target.value }))
                          }
                          placeholder={f.label}
                          className="kz-input px-3 py-1.5 text-xs"
                        />
                      )
                    )}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="kz-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Entry
                  </button>
                </div>
              </form>

              {/* Items List */}
              {activeItems.length === 0 ? (
                <div className="kz-card p-8 text-center text-sm text-[var(--kz-text-muted)]">
                  No entries in {activeModule.name} yet. Add your first one above!
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-3.5">
                  {activeItems.map((item) => (
                    <div key={item.id} className="kz-card p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] font-semibold">
                            {item.item_type.replace('_', ' ')}
                          </span>
                          <h3 className="font-semibold text-sm mt-1">{item.title}</h3>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              upsertModuleItem(
                                { id: item.id, module_id: item.module_id, status: e.target.value },
                                false
                              )
                            }
                            className="kz-input px-2 py-1 text-[11px]"
                          >
                            <option value="active">Active</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => deleteModuleItem(item.id)}
                            className="p-1 text-[var(--kz-text-muted)] hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {item.due_date && (
                        <p className="text-xs text-[var(--kz-text-muted)]">Due: {item.due_date}</p>
                      )}

                      {Object.keys(item.data || {}).length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {Object.entries(item.data).map(([k, v]) => {
                            if (!v) return null;
                            const label =
                              activeModule.custom_fields?.find((f) => f.id === k)?.label || k;
                            return (
                              <span
                                key={k}
                                className="text-[11px] px-2 py-0.5 rounded-lg bg-[var(--kz-bg-elevated)] border border-[var(--kz-border)]"
                              >
                                {label}: {String(v)}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            upsertTask({
                              title: `[${activeModule.name}] ${item.title}`,
                              module_id: activeModule.id,
                              due_date: item.due_date,
                              category: activeModule.name,
                            })
                          }
                          className="text-[11px] text-[var(--kz-accent)] hover:underline cursor-pointer"
                        >
                          + Schedule as Task
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
