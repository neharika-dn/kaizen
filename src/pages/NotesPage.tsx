import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { CheckCircle2, Mic, MicOff, Pin, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { ThemePageHeader } from '../components/ThemePageHeader';
import type { Note } from '../types/kaizen';

const NOTE_CATEGORIES = [
  { id: 'quick', label: 'Quick Notes' },
  { id: 'thought', label: 'Random Thoughts' },
  { id: 'journal', label: 'Personal Journal' },
  { id: 'college', label: 'College Notes' },
  { id: 'study', label: 'Study Notes' },
  { id: 'content', label: 'Content Ideas' },
  { id: 'todo', label: 'To-Do Ideas' },
];

export function NotesPage() {
  const { notes, upsertNote, deleteNote, upsertTask } = useWorkspace();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [dumpText, setDumpText] = useState('');
  const [dumpTitle, setDumpTitle] = useState('');
  const [dumpCategory, setDumpCategory] = useState('thought');
  const [listening, setListening] = useState(false);

  const [convertNote, setConvertNote] = useState<Note | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const filtered = useMemo(() => {
    return notes.filter((n) => {
      if (catFilter !== 'all' && n.category !== catFilter) return false;
      if (
        search.trim() &&
        !n.title.toLowerCase().includes(search.toLowerCase()) &&
        !n.content.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [notes, catFilter, search]);

  const handleVoiceInput = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      alert('Voice-to-text is not supported in this browser.');
      return;
    }

    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onend: () => void;
      start: () => void;
    };
    rec.lang = 'en-US';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setDumpText((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dumpText.trim() && !dumpTitle.trim()) return;
    upsertNote({
      title: dumpTitle.trim() || 'Brain Dump',
      content: dumpText.trim(),
      category: dumpCategory,
      is_brain_dump: true,
    });
    setDumpTitle('');
    setDumpText('');
  };

  const openConvertModal = (note: Note) => {
    setConvertNote(note);
    setTaskTitle(note.content.split('\n')[0] || note.title);
    setTaskDate(format(new Date(), 'yyyy-MM-dd'));
  };

  const confirmConvertToTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertNote || !taskTitle.trim()) return;
    const created = upsertTask({
      title: taskTitle.trim(),
      description: convertNote.content,
      due_date: taskDate || null,
      category: convertNote.category === 'college' || convertNote.category === 'study' ? 'College' : 'Personal',
    });
    upsertNote({ id: convertNote.id, converted_task_id: created.id }, false);
    setConvertNote(null);
  };

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="Stationery & Brain Dump"
        subtitle="Capture thoughts effortlessly, pin important notes, or convert any idea into an actionable task."
        eyebrow="Notebook & Ideas"
      />

      {/* Quick Brain Dump Capture */}
      <form onSubmit={handleAddNote} className="kz-card p-5 space-y-3">
        <div className="flex flex-wrap gap-2.5">
          <input
            type="text"
            value={dumpTitle}
            onChange={(e) => setDumpTitle(e.target.value)}
            placeholder="Title (optional)..."
            className="kz-input flex-1 min-w-[200px] px-3.5 py-2 text-sm font-medium"
          />
          <select
            value={dumpCategory}
            onChange={(e) => setDumpCategory(e.target.value)}
            className="kz-input px-3 py-2 text-sm"
          >
            {NOTE_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleVoiceInput}
            className={`px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              listening
                ? 'border-rose-400 bg-rose-500/15 text-rose-400'
                : 'border-[var(--kz-border)] hover:bg-[var(--kz-surface-hover)]'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {listening ? 'Listening...' : 'Voice Input'}
          </button>
        </div>

        <textarea
          rows={3}
          value={dumpText}
          onChange={(e) => setDumpText(e.target.value)}
          placeholder="Unload whatever is on your mind... e.g. 'Finish Python assignment by Friday'"
          className="kz-input w-full px-3.5 py-2.5 text-sm resize-y"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            className="kz-btn-primary px-5 py-2 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Capture Note
          </button>
        </div>
      </form>

      {/* Search & Filter */}
      <div className="flex flex-wrap gap-2.5 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--kz-text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes & thoughts..."
            className="kz-input w-full pl-9 pr-3.5 py-2 text-sm"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="kz-input px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          {NOTE_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Notes Grid */}
      {filtered.length === 0 ? (
        <div className="kz-card p-10 text-center text-sm text-[var(--kz-text-muted)]">
          Your mind space is clear. Capture a thought above!
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`kz-card p-4 flex flex-col justify-between gap-3 ${
                n.is_pinned ? 'ring-1 ring-[var(--kz-accent)]' : ''
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] font-semibold">
                    {NOTE_CATEGORIES.find((c) => c.id === n.category)?.label || n.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => upsertNote({ id: n.id, is_pinned: !n.is_pinned }, false)}
                      title={n.is_pinned ? 'Unpin' : 'Pin note'}
                      className={`p-1 rounded cursor-pointer ${
                        n.is_pinned ? 'text-[var(--kz-accent)]' : 'text-[var(--kz-text-muted)]'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNote(n.id)}
                      className="p-1 rounded text-[var(--kz-text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={n.title}
                  onChange={(e) => upsertNote({ id: n.id, title: e.target.value }, true)}
                  placeholder="Untitled"
                  className="w-full bg-transparent font-semibold text-sm focus:outline-none"
                />

                <textarea
                  rows={4}
                  value={n.content}
                  onChange={(e) => upsertNote({ id: n.id, content: e.target.value }, true)}
                  className="w-full bg-transparent text-xs text-[var(--kz-text-muted)] leading-relaxed resize-none focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--kz-border)] text-xs">
                {n.converted_task_id ? (
                  <span className="inline-flex items-center gap-1 text-[var(--kz-success)]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Converted to Task
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => openConvertModal(n)}
                    className="inline-flex items-center gap-1 text-[var(--kz-accent)] font-medium hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Turn into Task
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Convert Note to Task Modal */}
      {convertNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <form onSubmit={confirmConvertToTask} className="kz-card w-full max-w-md p-6 space-y-4">
            <h3 className="kz-font-display text-xl font-semibold">Convert Note to Task</h3>
            <div>
              <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Task Title</label>
              <input
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="kz-input w-full px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Deadline</label>
              <input
                type="date"
                value={taskDate}
                onChange={(e) => setTaskDate(e.target.value)}
                className="kz-input w-full px-3.5 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConvertNote(null)}
                className="px-4 py-2 rounded-lg border border-[var(--kz-border)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="kz-btn-primary px-4 py-2 text-sm font-semibold cursor-pointer"
              >
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
