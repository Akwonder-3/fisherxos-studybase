import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, Plus, Trash2, X, Pencil } from 'lucide-react';
import { format, differenceInDays, isToday, isPast, parseISO } from 'date-fns';

interface Deadline {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  dueTime: string;
  priority: 'High' | 'Medium' | 'Low';
  notes: string;
  completed: boolean;
}

const DEFAULT_DEADLINES: Deadline[] = [
  { id: '1', title: 'Pathology Quiz', course: 'NUR 301', dueDate: new Date().toISOString().slice(0, 10), dueTime: '09:00', priority: 'High', notes: '', completed: false },
  { id: '2', title: 'Care Plan Report', course: 'NUR 305', dueDate: new Date(Date.now() + 86400000 * 4).toISOString().slice(0, 10), dueTime: '14:00', priority: 'Medium', notes: '', completed: false },
  { id: '3', title: 'Pharmacology Case Study', course: 'NUR 303', dueDate: new Date(Date.now() - 86400000 * 1).toISOString().slice(0, 10), dueTime: '10:30', priority: 'High', notes: '', completed: false },
];

export const DeadlinesSection: React.FC = () => {
  const [deadlines, setDeadlines] = useState<Deadline[]>(() => {
    const saved = localStorage.getItem('studybase_v1_deadlines');
    if (saved) { try { return JSON.parse(saved); } catch { return DEFAULT_DEADLINES; } }
    return DEFAULT_DEADLINES;
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editingDeadline, setEditingDeadline] = useState<Deadline | null>(null);

  const [newTitle, setNewTitle] = useState<string>('Clinical Logbook Entry');
  const [newCourse, setNewCourse] = useState<string>('NUR 309');
  const [newDueDate, setNewDueDate] = useState<string>(new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10));
  const [newDueTime, setNewDueTime] = useState<string>('09:00');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [newNotes, setNewNotes] = useState<string>('');

  const [editTitle, setEditTitle] = useState<string>('');
  const [editCourse, setEditCourse] = useState<string>('');
  const [editDueDate, setEditDueDate] = useState<string>('');
  const [editDueTime, setEditDueTime] = useState<string>('');
  const [editPriority, setEditPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [editNotes, setEditNotes] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('studybase_v1_deadlines', JSON.stringify(deadlines));
  }, [deadlines]);

  const toggleComplete = (id: string) => {
    setDeadlines(prev => prev.map(d => d.id === id ? { ...d, completed: !d.completed } : d));
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeadlines(prev => prev.filter(d => d.id !== id));
    if (editingDeadline?.id === id) { setIsEditModalOpen(false); setEditingDeadline(null); }
  };

  const handleAddDeadline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCourse.trim()) return;
    const item: Deadline = {
      id: 'dl_' + Date.now(),
      title: newTitle,
      course: newCourse,
      dueDate: newDueDate,
      dueTime: newDueTime,
      priority: newPriority,
      notes: newNotes,
      completed: false,
    };
    setDeadlines([item, ...deadlines]);
    setIsAddModalOpen(false);
    setNewTitle('Clinical Logbook Entry');
    setNewCourse('NUR 309');
    setNewDueDate(new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10));
    setNewDueTime('09:00');
    setNewPriority('High');
    setNewNotes('');
  };

  const openEditDeadline = (deadline: Deadline) => {
    setEditingDeadline(deadline);
    setEditTitle(deadline.title);
    setEditCourse(deadline.course);
    setEditDueDate(deadline.dueDate);
    setEditDueTime(deadline.dueTime);
    setEditPriority(deadline.priority);
    setEditNotes(deadline.notes);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingDeadline(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDeadline) return;
    if (!editTitle.trim() || !editCourse.trim()) return;
    setDeadlines(prev => prev.map(d => d.id === editingDeadline!.id
      ? { ...d, title: editTitle, course: editCourse, dueDate: editDueDate, dueTime: editDueTime, priority: editPriority, notes: editNotes }
      : d));
    closeEditModal();
  };

  const handleDeleteEdit = () => {
    if (!editingDeadline) return;
    handleDelete(editingDeadline.id, {} as React.MouseEvent);
  };

  const getStatusDisplay = (dateStr: string, timeStr: string, completed: boolean) => {
    if (completed) return <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-[11px] border border-emerald-500/20">Completed</span>;
    const d = parseISO(`${dateStr}T${timeStr || '00:00'}`);
    if (isPast(d) && !isToday(d)) {
      return <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 font-bold text-[11px] border border-rose-500/30">Overdue</span>;
    }
    if (isToday(d)) {
      return <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[11px] border border-amber-500/30">Due Today</span>;
    }
    const diff = differenceInDays(d, new Date());
    return <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-bold text-[11px] border border-slate-700">Due in {diff}d</span>;
  };

  const getPriorityDot = (priority: 'High' | 'Medium' | 'Low') => {
    if (priority === 'High') return 'bg-rose-500 shadow-rose-500/50 shadow-sm';
    if (priority === 'Medium') return 'bg-amber-400 shadow-amber-400/50 shadow-sm';
    return 'bg-emerald-400 shadow-emerald-400/50 shadow-sm';
  };

  return (
    <div className="bg-[#131C31] border border-slate-800/80 rounded-2xl p-4 shadow-xl space-y-4 w-full max-w-full overflow-hidden box-border">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h2 className="font-bold text-slate-100 text-base flex items-center gap-2">
          <Clock className="text-[#EAB308]" size={18} /> Upcoming Deadlines
        </h2>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 bg-[#EAB308] text-[#0B1120] font-bold rounded-full hover:bg-yellow-400 transition shadow-md flex items-center gap-1.5 text-xs"
        >
          <Plus size={14} /> Add Deadline
        </button>
      </div>

      <div className="space-y-3">
        {deadlines.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs bg-slate-900/40 rounded-xl border border-slate-800">
            No upcoming deadlines. All clear!
          </div>
        ) : (
          deadlines.map(deadline => (
            <div
              key={deadline.id}
              className={`group flex items-center justify-between gap-3 p-3.5 rounded-xl border transition ${deadline.completed ? 'bg-slate-900/30 border-slate-800/60 opacity-60' : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'} min-w-0`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={() => toggleComplete(deadline.id)}
                  className={`w-6 h-6 rounded-full ${deadline.completed ? 'bg-[#EAB308]' : 'bg-[#EAB308]/40 border border-[#EAB308]/40'} shrink-0 transition flex items-center justify-center`}
                  title={deadline.completed ? 'Mark incomplete' : 'Mark complete'}
                >
                  {deadline.completed && <CheckCircle2 size={14} strokeWidth={3} fill="#0B1120" />}
                </button>

                <div className="space-y-1 min-w-0" onClick={(e) => { e.stopPropagation(); openEditDeadline(deadline); }} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') openEditDeadline(deadline); }}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${getPriorityDot(deadline.priority)}`}></span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/20">
                      {deadline.course}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {format(parseISO(`${deadline.dueDate}T${deadline.dueTime || '00:00'}`), 'MMM dd, yyyy')}
                    </span>
                  </div>
                  <h3 className={`font-semibold text-sm truncate text-slate-100 ${deadline.completed ? 'line-through text-slate-400' : ''}`} onClick={(e) => e.stopPropagation()}>
                    {deadline.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {getStatusDisplay(deadline.dueDate, deadline.dueTime, deadline.completed)}
                <button
                  onClick={(e) => { e.stopPropagation(); openEditDeadline(deadline); }}
                  className="p-1 text-[#EAB308] hover:text-yellow-400 transition rounded-lg hover:bg-[#EAB308]/10"
                  title="Edit deadline"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={(e) => handleDelete(deadline.id, e)}
                  className="p-1 text-slate-500 hover:text-rose-400 transition rounded-lg hover:bg-slate-800"
                  title="Delete deadline"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131C31] border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Clock className="text-[#EAB308]" size={18} /> Add Deadline
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-xl transition"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddDeadline} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Deadline Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Pathology Quiz 2"
                  required
                  className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Course Tag</label>
                  <input
                    type="text"
                    value={newCourse}
                    onChange={e => setNewCourse(e.target.value)}
                    placeholder="e.g. NUR 301"
                    required
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={e => setNewPriority(e.target.value as 'High' | 'Medium' | 'Low')}
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={e => setNewDueDate(e.target.value)}
                    required
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Due Time</label>
                  <input
                    type="time"
                    value={newDueTime}
                    onChange={e => setNewDueTime(e.target.value)}
                    required
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Notes</label>
                <textarea
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  placeholder="Additional details..."
                  rows={2}
                  className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-3">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs hover:bg-yellow-400 transition shadow-lg"
                >
                  Save Deadline
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-3 bg-slate-800 text-slate-300 hover:text-white text-xs rounded-xl transition border border-slate-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditModalOpen && editingDeadline && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131C31] border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Clock className="text-[#EAB308]" size={18} /> Edit Deadline
              </h3>
              <button
                onClick={closeEditModal}
                className="p-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-xl transition"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Deadline Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  placeholder="e.g. Pathology Quiz 2"
                  required
                  className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Course Tag</label>
                  <input
                    type="text"
                    value={editCourse}
                    onChange={e => setEditCourse(e.target.value)}
                    placeholder="e.g. NUR 301"
                    required
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Priority</label>
                  <select
                    value={editPriority}
                    onChange={e => setEditPriority(e.target.value as 'High' | 'Medium' | 'Low')}
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Due Date</label>
                  <input
                    type="date"
                    value={editDueDate}
                    onChange={e => setEditDueDate(e.target.value)}
                    required
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Due Time</label>
                  <input
                    type="time"
                    value={editDueTime}
                    onChange={e => setEditDueTime(e.target.value)}
                    required
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Notes</label>
                <textarea
                  value={editNotes}
                  onChange={e => setEditNotes(e.target.value)}
                  placeholder="Additional details..."
                  rows={2}
                  className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-3">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs hover:bg-yellow-400 transition shadow-lg"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={handleDeleteEdit}
                  className="flex-1 py-3 bg-slate-800 text-rose-400 border border-rose-500/40 rounded-xl text-xs hover:bg-rose-500/10 transition"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-5 py-3 bg-slate-800 text-slate-300 hover:text-white text-xs rounded-xl transition border border-slate-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
