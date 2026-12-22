import React, { useState } from 'react';
import { Check, Minus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { StudyTask } from '../types';

interface TaskChecklistProps {
  tasks: StudyTask[];
  activeTaskId: string | null;
  expanded?: boolean;
  onSelectActive: (taskId: string) => void;
  onAddTask: (title: string, estimatedPomodoros: number, note?: string) => void;
  onToggleComplete: (taskId: string) => void;
  onUpdateTask: (
    taskId: string,
    updates: Partial<Pick<StudyTask, 'title' | 'estimatedPomodoros' | 'note'>>
  ) => void;
  onAdjustSpentPomodoro: (taskId: string, delta: number) => void;
  onDeleteTask: (taskId: string) => void;
  onClearCompleted: () => void;
}

type TaskFilter = 'all' | 'active' | 'done';

const QUICK_SUGGESTIONS = [
  'Read lecture notes',
  'Practice problem set',
  'Summarize key takeaways',
];

export function TaskChecklist({
  tasks,
  activeTaskId,
  expanded = false,
  onSelectActive,
  onAddTask,
  onToggleComplete,
  onUpdateTask,
  onAdjustSpentPomodoro,
  onDeleteTask,
  onClearCompleted,
}: TaskChecklistProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newEstimate, setNewEstimate] = useState(2);
  const [newNote, setNewNote] = useState('');
  const [filter, setFilter] = useState<TaskFilter>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editEstimate, setEditEstimate] = useState(1);
  const [editNote, setEditNote] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    onAddTask(trimmed, newEstimate, expanded ? newNote.trim() || undefined : undefined);
    setNewTitle('');
    setNewEstimate(2);
    setNewNote('');
  };

  const startEdit = (task: StudyTask) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditEstimate(task.estimatedPomodoros);
    setEditNote(task.note ?? '');
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    onUpdateTask(editingId, {
      title: trimmed,
      estimatedPomodoros: Math.max(1, Math.min(16, editEstimate)),
      note: editNote.trim() || undefined,
    });
    setEditingId(null);
  };

  const activeCount = tasks.filter((t) => !t.completed).length;
  const doneCount = tasks.length - activeCount;
  const totalSpent = tasks.reduce((acc, t) => acc + t.completedPomodoros, 0);
  const totalEstimated = tasks.reduce((acc, t) => acc + t.estimatedPomodoros, 0);

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'done') return task.completed;
    return true;
  });

  return (
    <section
      aria-label="Study task checklist"
      className={`flex flex-col rounded-2xl border border-[#DFE3DC] bg-[#FAFBF9] p-6 sm:p-7 dark:border-[#272F33] dark:bg-[#1A2023] ${
        expanded ? 'mx-auto max-w-3xl' : 'h-full'
      }`}
    >
      {/* Header row with unboxed metadata */}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-medium tracking-[-0.015em] text-[#1F2622] dark:text-[#F0F4F2]">
            {expanded ? 'Study checklist' : 'Tasks'}
          </h2>
          <div className="mt-1 flex items-center gap-2 text-xs text-[#5C655F] tabular-nums dark:text-[#98A3A0]">
            <span>{activeCount} remaining</span>
            <span aria-hidden="true">·</span>
            <span>
              {totalSpent}/{totalEstimated} pomodoros
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {expanded && (
            <div className="inline-flex items-center gap-1 rounded-lg bg-[#EEF1ED] p-1 dark:bg-[#14181A]">
              {(['all', 'active', 'done'] as TaskFilter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === f
                      ? 'bg-[#FAFBF9] text-[#1F2622] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#242C30] dark:text-[#F0F4F2]'
                      : 'text-[#5C655F] hover:text-[#1F2622] dark:text-[#98A3A0] dark:hover:text-[#E7ECE9]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          {doneCount > 0 && (
            <button
              type="button"
              onClick={onClearCompleted}
              className="text-xs font-medium text-[#5C655F] underline-offset-4 transition-colors hover:text-[#1F2622] hover:underline whitespace-nowrap shrink-0 cursor-pointer dark:text-[#98A3A0] dark:hover:text-[#F0F4F2]"
            >
              Clear done
            </button>
          )}
        </div>
      </div>

      {/* Inline add task form */}
      <form onSubmit={handleAdd} className="mt-5 pb-4 border-b border-[#E6EAE4] dark:border-[#252C2F]">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a focus task..."
            aria-label="New task title"
            className="min-w-0 flex-1 rounded-lg border border-[#DFE3DC] bg-[#F4F5F3] px-3.5 py-2.5 text-sm text-[#1F2622] placeholder:text-[#78827B] transition-colors focus:border-[#3B5E4E] focus:bg-[#FAFBF9] focus:outline-none dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9] dark:placeholder:text-[#6E7A77] dark:focus:border-[#7FA895] dark:focus:bg-[#1A2023]"
          />

          <div
            className="flex items-center rounded-lg border border-[#DFE3DC] bg-[#F4F5F3] px-1 dark:border-[#30393D] dark:bg-[#14181A]"
            title="Estimated pomodoros"
          >
            <button
              type="button"
              onClick={() => setNewEstimate((n) => Math.max(1, n - 1))}
              aria-label="Decrease estimated pomodoros"
              className="flex h-9 w-7 items-center justify-center text-[#5C655F] transition-colors hover:text-[#1F2622] cursor-pointer dark:text-[#98A3A0] dark:hover:text-[#F0F4F2]"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-6 text-center font-mono text-xs font-medium text-[#1F2622] tabular-nums dark:text-[#E7ECE9]">
              {newEstimate}
            </span>
            <button
              type="button"
              onClick={() => setNewEstimate((n) => Math.min(12, n + 1))}
              aria-label="Increase estimated pomodoros"
              className="flex h-9 w-7 items-center justify-center text-[#5C655F] transition-colors hover:text-[#1F2622] cursor-pointer dark:text-[#98A3A0] dark:hover:text-[#F0F4F2]"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="h-10 rounded-lg bg-[#3B5E4E] px-4 text-xs font-medium text-[#FAFBF9] transition-colors hover:bg-[#304D40] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer dark:bg-[#7FA895] dark:text-[#121916] dark:hover:bg-[#91B7A5]"
          >
            Add
          </button>
        </div>

        {expanded && (
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Optional note or page reference..."
            aria-label="Optional task note"
            className="mt-2.5 w-full rounded-lg border border-[#E6EAE4] bg-transparent px-3.5 py-2 text-xs text-[#1F2622] placeholder:text-[#78827B] focus:border-[#3B5E4E] focus:outline-none dark:border-[#272F33] dark:text-[#E7ECE9] dark:placeholder:text-[#6E7A77] dark:focus:border-[#7FA895]"
          />
        )}
      </form>

      {/* Task rows separated cleanly with hairlines */}
      <div className="mt-1 flex-1 overflow-y-auto divide-y divide-[#ECEFE9] dark:divide-[#242C30]">
        {visibleTasks.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-[#5C655F] dark:text-[#98A3A0]">
              {tasks.length === 0
                ? 'Your desk list is clear. Add a task to start tracking pomodoros.'
                : 'No tasks match this filter.'}
            </p>
            {tasks.length === 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {QUICK_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => onAddTask(suggestion, 2)}
                    className="rounded-md border border-[#DFE3DC] px-3 py-1.5 text-xs text-[#5C655F] transition-colors hover:bg-[#EEF1ED] hover:text-[#1F2622] cursor-pointer dark:border-[#30393D] dark:text-[#98A3A0] dark:hover:bg-[#242C30] dark:hover:text-[#F0F4F2]"
                  >
                    + {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          visibleTasks.map((task) => {
            const isActive = task.id === activeTaskId && !task.completed;
            const isEditing = editingId === task.id;
            const pipCount = Math.min(task.estimatedPomodoros, 6);

            if (isEditing) {
              return (
                <form
                  key={task.id}
                  onSubmit={saveEdit}
                  className="py-3.5 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      autoFocus
                      className="min-w-0 flex-1 rounded-md border border-[#3B5E4E] bg-[#F4F5F3] px-3 py-1.5 text-sm text-[#1F2622] focus:outline-none dark:border-[#7FA895] dark:bg-[#14181A] dark:text-[#E7ECE9]"
                    />
                    <div className="flex items-center rounded-md border border-[#DFE3DC] bg-[#F4F5F3] px-1 dark:border-[#30393D] dark:bg-[#14181A]">
                      <button
                        type="button"
                        onClick={() => setEditEstimate((n) => Math.max(1, n - 1))}
                        className="flex h-8 w-6 items-center justify-center text-[#5C655F] cursor-pointer dark:text-[#98A3A0]"
                        aria-label="Decrease estimate"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-mono text-xs tabular-nums">
                        {editEstimate}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditEstimate((n) => Math.min(16, n + 1))}
                        className="flex h-8 w-6 items-center justify-center text-[#5C655F] cursor-pointer dark:text-[#98A3A0]"
                        aria-label="Increase estimate"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  {expanded && (
                    <input
                      type="text"
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Optional note..."
                      className="w-full rounded-md border border-[#DFE3DC] bg-[#F4F5F3] px-3 py-1.5 text-xs text-[#1F2622] focus:outline-none dark:border-[#30393D] dark:bg-[#14181A] dark:text-[#E7ECE9]"
                    />
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs text-[#5C655F] hover:bg-[#EEF1ED] cursor-pointer dark:text-[#98A3A0] dark:hover:bg-[#242C30]"
                    >
                      <X className="h-3 w-3" />
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-md bg-[#3B5E4E] px-3 py-1 text-xs font-medium text-[#FAFBF9] hover:bg-[#304D40] cursor-pointer dark:bg-[#7FA895] dark:text-[#121916]"
                    >
                      Save
                    </button>
                  </div>
                </form>
              );
            }

            return (
              <div
                key={task.id}
                className={`group flex items-start gap-3 py-3.5 transition-colors -mx-2 px-2 rounded-lg ${
                  isActive
                    ? 'bg-[#EEF2EE] dark:bg-[#212A28]'
                    : 'hover:bg-[#F3F5F2] dark:hover:bg-[#1E2528]'
                }`}
              >
                {/* Complete toggle */}
                <button
                  type="button"
                  onClick={() => onToggleComplete(task.id)}
                  aria-label={task.completed ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" complete`}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5E4E] ${
                    task.completed
                      ? 'border-[#3B5E4E] bg-[#3B5E4E] text-[#FAFBF9] dark:border-[#7FA895] dark:bg-[#7FA895] dark:text-[#121916]'
                      : 'border-[#BCC4BA] bg-transparent hover:border-[#3B5E4E] dark:border-[#495559] dark:hover:border-[#7FA895]'
                  }`}
                >
                  {task.completed && <Check className="h-3 w-3" strokeWidth={2.5} />}
                </button>

                {/* Title & optional note (clickable to focus) */}
                <div
                  className="min-w-0 flex-1 cursor-pointer"
                  onClick={() => {
                    if (!task.completed) onSelectActive(task.id);
                  }}
                >
                  <p
                    className={`text-sm leading-snug ${
                      task.completed
                        ? 'text-[#7A847D] line-through dark:text-[#6C7774]'
                        : isActive
                        ? 'font-medium text-[#1F2622] dark:text-[#F0F4F2]'
                        : 'text-[#1F2622] dark:text-[#E7ECE9]'
                    }`}
                  >
                    {task.title}
                  </p>
                  {task.note && (
                    <p className="mt-0.5 text-xs text-[#5C655F] dark:text-[#8E9A96]">
                      {task.note}
                    </p>
                  )}

                  {/* Inline pomodoro pips + unboxed active label */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#5C655F] dark:text-[#8E9A96]">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {Array.from({ length: pipCount }).map((_, idx) => {
                        const filled = idx < task.completedPomodoros;
                        return (
                          <span
                            key={idx}
                            className={`h-2 w-2 rounded-[2px] transition-colors ${
                              filled
                                ? 'bg-[#3B5E4E] dark:bg-[#7FA895]'
                                : 'border border-[#C4CBC2] dark:border-[#404B4F]'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <span
                      className="font-mono text-[11px] tabular-nums"
                      title={`${task.completedPomodoros} completed out of ${task.estimatedPomodoros} estimated focus sessions`}
                    >
                      {task.completedPomodoros}/{task.estimatedPomodoros}
                    </span>
                    {isActive && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#3B5E4E] dark:text-[#7FA895]">
                          Current focus
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Inline pomodoro spent +/- and edit/delete actions */}
                <div className="flex items-center gap-0.5 shrink-0 opacity-85 sm:opacity-60 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => onAdjustSpentPomodoro(task.id, -1)}
                    disabled={task.completedPomodoros <= 0}
                    title="Remove one logged pomodoro"
                    aria-label="Decrease pomodoros spent"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#5C655F] transition-colors hover:bg-[#DFE4DD] hover:text-[#1F2622] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer dark:text-[#98A3A0] dark:hover:bg-[#2C3539] dark:hover:text-[#F0F4F2]"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustSpentPomodoro(task.id, 1)}
                    title="Log one completed pomodoro"
                    aria-label="Increase pomodoros spent"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#5C655F] transition-colors hover:bg-[#DFE4DD] hover:text-[#1F2622] cursor-pointer dark:text-[#98A3A0] dark:hover:bg-[#2C3539] dark:hover:text-[#F0F4F2]"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(task)}
                    title="Edit task"
                    aria-label={`Edit "${task.title}"`}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#5C655F] transition-colors hover:bg-[#DFE4DD] hover:text-[#1F2622] cursor-pointer dark:text-[#98A3A0] dark:hover:bg-[#2C3539] dark:hover:text-[#F0F4F2]"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    title="Delete task"
                    aria-label={`Delete "${task.title}"`}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#5C655F] transition-colors hover:bg-[#EFE2DF] hover:text-[#8E3C32] cursor-pointer dark:text-[#98A3A0] dark:hover:bg-[#3A2827] dark:hover:text-[#E29A91]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Subtle footer helper */}
      <p className="mt-4 pt-3 border-t border-[#ECEFE9] text-[11px] text-[#6B746E] dark:border-[#242C30] dark:text-[#7E8A87]">
        Numbers like 0/2 show completed / estimated focus sessions. Click a task to focus on it, or use − / + to adjust.
      </p>
    </section>
  );
}
