import { useMemo, useRef, useState } from 'react';
import {
  Grid,
  Image as ImageIcon,
  Layout,
  Link2,
  Plus,
  Quote,
  Sparkles,
  Target,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { ThemePageHeader } from '../components/ThemePageHeader';
import type { VisionItem } from '../types/kaizen';

export function VisionBoardPage() {
  const {
    visionBoards,
    visionItems,
    goals,
    tasks,
    upsertVisionBoard,
    deleteVisionBoard,
    upsertVisionItem,
    deleteVisionItem,
    uploadVisionImage,
    upsertTask,
    upsertGoal,
  } = useWorkspace();

  const [activeBoardId, setActiveBoardId] = useState<string>('');
  const [viewMode, setViewMode] = useState<'canvas' | 'grid'>('canvas');
  const [catFilter, setCatFilter] = useState('All');
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [showNewBoard, setShowNewBoard] = useState(false);

  // Add item state
  const [addingType, setAddingType] = useState<VisionItem['item_type']>('goal');
  const [itemTitle, setItemTitle] = useState('');
  const [itemContent, setItemContent] = useState('');
  const [itemImageUrl, setItemImageUrl] = useState('');
  const [itemCategory, setItemCategory] = useState('Personal growth');
  const [customCategory, setCustomCategory] = useState('');
  const [uploading, setUploading] = useState(false);

  // Inspect / Connect Goal modal
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [newQuickTask, setNewQuickTask] = useState('');

  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const activeBoard =
    visionBoards.find((b) => b.id === activeBoardId) || visionBoards[0];

  const boardItems = useMemo(() => {
    if (!activeBoard) return [];
    return visionItems
      .filter((i) => i.board_id === activeBoard.id)
      .filter((i) => catFilter === 'All' || i.category === catFilter);
  }, [visionItems, activeBoard, catFilter]);

  const selectedItem = selectedItemId
    ? visionItems.find((i) => i.id === selectedItemId) || null
    : null;

  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;
    const created = upsertVisionBoard({ title: newBoardTitle.trim() });
    setActiveBoardId(created.id);
    setNewBoardTitle('');
    setShowNewBoard(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = await uploadVisionImage(file);
    setUploading(false);
    if (url) {
      setItemImageUrl(url);
      setAddingType('image');
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBoard) return;
    const finalCat = customCategory.trim() || itemCategory;
    if (customCategory.trim() && !activeBoard.categories.includes(finalCat)) {
      upsertVisionBoard({
        id: activeBoard.id,
        categories: [...activeBoard.categories, finalCat],
      });
    }
    upsertVisionItem({
      board_id: activeBoard.id,
      item_type: addingType,
      title: itemTitle.trim() || (addingType === 'affirmation' ? 'Daily Affirmation' : 'Vision Card'),
      content: itemContent.trim(),
      image_url: itemImageUrl.trim() || null,
      category: finalCat,
    });
    setItemTitle('');
    setItemContent('');
    setItemImageUrl('');
    setCustomCategory('');
  };

  const onCanvasPointerDown = (e: React.PointerEvent, item: VisionItem) => {
    if (viewMode !== 'canvas') return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.pos_x,
      origY: item.pos_y,
    };
  };

  const onCanvasPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const id = dragRef.current.id;
    const nextX = Math.max(8, dragRef.current.origX + dx);
    const nextY = Math.max(8, dragRef.current.origY + dy);
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      upsertVisionItem(
        { id, board_id: activeBoard!.id, pos_x: Math.round(nextX), pos_y: Math.round(nextY) },
        true
      );
    }
  };

  const onCanvasPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="Vision Atelier"
        subtitle="Curate images, affirmations, quotes & aspirations — and connect them directly to real goals and tasks."
        eyebrow="Manifestation Mood Board"
        rightSlot={
          <div className="p-1 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-bg-elevated)] inline-flex">
            <button
              type="button"
              onClick={() => setViewMode('canvas')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                viewMode === 'canvas'
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'text-[var(--kz-text-muted)]'
              }`}
            >
              <Layout className="w-3.5 h-3.5" /> Free Canvas
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'text-[var(--kz-text-muted)]'
              }`}
            >
              <Grid className="w-3.5 h-3.5" /> Mood Grid
            </button>
          </div>
        }
      />

      {/* Board Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {visionBoards.map((b) => (
          <div key={b.id} className="inline-flex items-center">
            <button
              type="button"
              onClick={() => setActiveBoardId(b.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${
                activeBoard?.id === b.id
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'kz-card hover:bg-[var(--kz-surface-hover)]'
              }`}
            >
              {b.title}
            </button>
            {visionBoards.length > 1 && activeBoard?.id === b.id && (
              <button
                type="button"
                onClick={() => deleteVisionBoard(b.id)}
                className="ml-1 p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                title="Delete board"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setShowNewBoard((s) => !s)}
          className="px-3 py-2 rounded-xl border border-dashed border-[var(--kz-border-strong)] text-xs font-medium inline-flex items-center gap-1 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> New Board
        </button>
      </div>

      {showNewBoard && (
        <form onSubmit={handleCreateBoard} className="kz-card p-4 flex gap-2 max-w-md">
          <input
            type="text"
            required
            value={newBoardTitle}
            onChange={(e) => setNewBoardTitle(e.target.value)}
            placeholder="Board title (e.g. 2027 Dream Year)"
            className="kz-input flex-1 px-3 py-2 text-sm"
          />
          <button type="submit" className="kz-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer">
            Create
          </button>
        </form>
      )}

      {/* Add Element Form */}
      {activeBoard && (
        <form onSubmit={handleAddItem} className="kz-card p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'goal', label: 'Personal Goal', icon: Target },
                { id: 'affirmation', label: 'Affirmation', icon: Sparkles },
                { id: 'quote', label: 'Quote', icon: Quote },
                { id: 'image', label: 'Image Card', icon: ImageIcon },
                { id: 'text', label: 'Text Card', icon: Layout },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAddingType(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    addingType === t.id
                      ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                      : 'border border-[var(--kz-border)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={itemTitle}
              onChange={(e) => setItemTitle(e.target.value)}
              placeholder="Card title or headline..."
              className="kz-input px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={itemContent}
              onChange={(e) => setItemContent(e.target.value)}
              placeholder="Affirmation, quote or details..."
              className="kz-input px-3 py-2 text-sm"
            />
            <select
              value={itemCategory}
              onChange={(e) => setItemCategory(e.target.value)}
              className="kz-input px-3 py-2 text-sm"
            >
              {activeBoard.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="Or new custom category..."
              className="kz-input px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="url"
              value={itemImageUrl}
              onChange={(e) => setItemImageUrl(e.target.value)}
              placeholder="Paste image URL (optional)..."
              className="kz-input flex-1 min-w-[200px] px-3 py-2 text-sm"
            />
            <label className="px-3.5 py-2 rounded-xl border border-[var(--kz-border)] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--kz-surface-hover)] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading...' : 'Upload Image'}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <button
              type="submit"
              className="kz-btn-primary px-5 py-2 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add to Board
            </button>
          </div>
        </form>
      )}

      {/* Category Filter */}
      {activeBoard && (
        <div className="flex flex-wrap gap-1.5">
          {['All', ...activeBoard.categories].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1 rounded-full text-xs transition cursor-pointer ${
                catFilter === c
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)] font-semibold'
                  : 'border border-[var(--kz-border)] text-[var(--kz-text-muted)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* Board Area */}
      {viewMode === 'canvas' ? (
        <div
          onPointerMove={onCanvasPointerMove}
          onPointerUp={onCanvasPointerUp}
          className="kz-card relative min-h-[560px] overflow-auto p-4"
        >
          {boardItems.length === 0 ? (
            <div className="h-[460px] flex items-center justify-center text-sm text-[var(--kz-text-muted)]">
              Add images, goals, affirmations or quotes above — then drag them freely around your
              board.
            </div>
          ) : (
            boardItems.map((item) => {
              const linkedGoal = item.goal_id ? goals.find((g) => g.id === item.goal_id) : null;
              return (
                <div
                  key={item.id}
                  onPointerDown={(e) => onCanvasPointerDown(e, item)}
                  onDoubleClick={() => setSelectedItemId(item.id)}
                  style={{
                    left: `${item.pos_x}px`,
                    top: `${item.pos_y}px`,
                    width: `${item.width}px`,
                    zIndex: item.z_index,
                  }}
                  className="absolute kz-card p-3 cursor-grab active:cursor-grabbing select-none space-y-2 hover:ring-2 hover:ring-[var(--kz-accent)] transition-shadow"
                >
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-32 object-cover rounded-lg pointer-events-none"
                    />
                  )}
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] font-semibold">
                      {item.category}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedItemId(item.id);
                      }}
                      className="text-[11px] text-[var(--kz-accent)] hover:underline cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                  {item.title && (
                    <h4 className="kz-font-display text-base font-semibold leading-snug">
                      {item.title}
                    </h4>
                  )}
                  {item.content && (
                    <p
                      className={`text-xs text-[var(--kz-text-muted)] ${
                        item.item_type === 'quote' || item.item_type === 'affirmation'
                          ? 'italic kz-font-accent text-sm'
                          : ''
                      }`}
                    >
                      {item.content}
                    </p>
                  )}
                  {linkedGoal && (
                    <div className="pt-1">
                      <div className="flex justify-between text-[10px] text-[var(--kz-text-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Link2 className="w-3 h-3" /> {linkedGoal.title}
                        </span>
                        <span>{linkedGoal.progress}%</span>
                      </div>
                      <div className="h-1 rounded-full bg-[var(--kz-accent-soft)] mt-1">
                        <div
                          className="h-full rounded-full bg-[var(--kz-accent)]"
                          style={{ width: `${linkedGoal.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {boardItems.map((item) => {
            const linkedGoal = item.goal_id ? goals.find((g) => g.id === item.goal_id) : null;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedItemId(item.id)}
                className="break-inside-avoid kz-card p-4 space-y-2.5 cursor-pointer hover:-translate-y-0.5 transition"
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full rounded-xl object-cover max-h-64"
                  />
                )}
                <span className="inline-block text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] font-semibold">
                  {item.category} · {item.item_type}
                </span>
                {item.title && <h4 className="kz-font-display text-lg font-semibold">{item.title}</h4>}
                {item.content && (
                  <p className="text-xs text-[var(--kz-text-muted)]">{item.content}</p>
                )}
                {linkedGoal && (
                  <div className="text-xs text-[var(--kz-accent)]">
                    Linked Goal: {linkedGoal.title} ({linkedGoal.progress}%)
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Detail & Connect Goal Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="kz-card w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="kz-font-display text-xl font-semibold">Vision Element Details</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    deleteVisionItem(selectedItem.id);
                    setSelectedItemId(null);
                  }}
                  className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedItemId(null)}
                  className="p-1.5 rounded-lg hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {selectedItem.image_url && (
              <img
                src={selectedItem.image_url}
                alt={selectedItem.title}
                className="w-full max-h-52 object-cover rounded-xl"
              />
            )}

            <div className="space-y-3">
              <div>
                <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Title</label>
                <input
                  type="text"
                  value={selectedItem.title}
                  onChange={(e) =>
                    upsertVisionItem(
                      { id: selectedItem.id, board_id: selectedItem.board_id, title: e.target.value },
                      true
                    )
                  }
                  className="kz-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                  Description / Affirmation
                </label>
                <textarea
                  rows={2}
                  value={selectedItem.content}
                  onChange={(e) =>
                    upsertVisionItem(
                      { id: selectedItem.id, board_id: selectedItem.board_id, content: e.target.value },
                      true
                    )
                  }
                  className="kz-input w-full px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                  Connect to a Goal
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedItem.goal_id ?? ''}
                    onChange={(e) =>
                      upsertVisionItem(
                        {
                          id: selectedItem.id,
                          board_id: selectedItem.board_id,
                          goal_id: e.target.value || null,
                        },
                        false
                      )
                    }
                    className="kz-input flex-1 px-3 py-2 text-sm"
                  >
                    <option value="">Not linked to a goal</option>
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title} ({g.progress}%)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const g = upsertGoal({
                        title: selectedItem.title || 'Manifested Goal',
                        description: selectedItem.content,
                        category: selectedItem.category,
                      });
                      upsertVisionItem(
                        { id: selectedItem.id, board_id: selectedItem.board_id, goal_id: g.id },
                        false
                      );
                    }}
                    className="px-3 py-2 rounded-xl border border-[var(--kz-border)] text-xs font-medium cursor-pointer"
                  >
                    + Create Goal
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--kz-border)] space-y-2">
                <label className="text-xs font-semibold text-[var(--kz-text-muted)] block">
                  Add Actionable Task for This Vision
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newQuickTask}
                    onChange={(e) => setNewQuickTask(e.target.value)}
                    placeholder="Next real step toward this vision..."
                    className="kz-input flex-1 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newQuickTask.trim()) return;
                      upsertTask({
                        title: newQuickTask.trim(),
                        goal_id: selectedItem.goal_id,
                        category: selectedItem.category,
                      });
                      setNewQuickTask('');
                    }}
                    className="kz-btn-primary px-3 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Add Task
                  </button>
                </div>
                {selectedItem.goal_id && (
                  <p className="text-xs text-[var(--kz-text-muted)]">
                    Related tasks:{' '}
                    {tasks.filter((t) => t.goal_id === selectedItem.goal_id).length}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
