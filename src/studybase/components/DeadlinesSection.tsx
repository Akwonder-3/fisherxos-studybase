import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, Plus, Trash2, X, Pencil, Calendar } from 'lucide-react';
import { format, differenceInDays, isToday, isPast, parseISO } from 'date-fns';

interface Deadline {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  dueTime: string;
  thingsToDo: string[];
  completed: boolean;
}

const DEFAULT_DEADLINES: Deadline[] = [
  { id: '1', title: 'Pathology Quiz', course: 'NUR 301', dueDate: new Date().toISOString().slice(0, 10), dueTime: '09:00', thingsToDo: ['Review chapters 5-8', 'Practice sample questions'], completed: false },
  { id: '2', title: 'Care Plan Report', course: 'NUR 305', dueDate: new Date(Date.now() + 86400000 * 4).toISOString().slice(0, 10), dueTime: '14:00', thingsToDo: ['Draft patient assessment', 'Insert care plan table'], completed: false },
  { id: '3', title: 'Pharmacology Case Study', course: 'NUR 303', dueDate: new Date(Date.now() - 86400000 * 1).toISOString().slice(0, 10), dueTime: '10:30', thingsToDo: ['Analyze drug interactions', 'Write summary'], completed: false },
];

const TIME_PICKER_HOURS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const TIME_PICKER_MINUTES = ['00', '15', '30', '45'];
const TIME_PICKER_PERIODS = ['AM', 'PM'];

type TimePickerProps = {
  value: string;
  onChange: (timeStr: string) => void;
  onClose: () => void;
};

const TimePicker: React.FC<TimePickerProps> = ({ value, onChange, onClose }) => {
  const [hour, setHour] = useState<string>('');
  const [minute, setMinute] = useState<string>('');
  const [period, setPeriod] = useState<string>('');

  useEffect(() => {
    const parts = value.trim().split(' ');
    if (parts.length >= 2) {
      const hm = parts[0].split(':');
      const hVal = hm[0] ? String(parseInt(hm[0], 10)) : '8';
      setHour(hVal);
      setMinute(hm[1] || '00');
      setPeriod(parts[1]);
    }
  }, [value]);

  const getTimeStr = () => {
    const h = String(hour).padStart(2, '0');
    return `${h}:${minute} ${period}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#131C31] border border-white/10 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-fadeIn">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Calendar className="text-[#EAB308]" size={20} /> Set Time
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 bg-white/5 text-slate-400 hover:text-white rounded-xl">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Hour</div>
              <div className="grid grid-cols-3 gap-1">
                {TIME_PICKER_HOURS.map(h => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHour(h)}
                    className={`py-1.5 rounded-lg text-xs font-bold transition ${hour === h ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Minute</div>
              <div className="grid grid-cols-2 gap-1">
                {TIME_PICKER_MINUTES.map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMinute(m)}
                    className={`py-1.5 rounded-lg text-xs font-bold transition ${minute === m ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Period</div>
              <div className="flex gap-1">
                {TIME_PICKER_PERIODS.map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition ${period === p ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 flex gap-2.5">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 bg-white/5 text-slate-300 hover:text-white text-xs rounded-xl transition border border-white/10">
              Cancel
            </button>
            <button type="button" onClick={() => { onChange(getTimeStr()); onClose(); }} className="flex-1 py-2.5 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs hover:bg-yellow-400 transition shadow-lg">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DeadlinesSection: React.FC = () => {
  const [deadlines, setDeadlines] = useState<Deadline[]>(() => {
    const saved = localStorage.getItem('studybase_v1_deadlines');
    if (saved) { try { return JSON.parse(saved); } catch { return DEFAULT_DEADLINES; } }
    return DEFAULT_DEADLINES;
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editingDeadline, setEditingDeadline] = useState<Deadline | null>(null);
  const [isTimePickerOpen, setIsTimePickerOpen] = useState<boolean>(false);

  const [newTitle, setNewTitle] = useState<string>('Clinical Logbook Entry');
  const [newCourse, setNewCourse] = useState<string>('NUR 309');
  const [newDueDate, setNewDueDate] = useState<string>(new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10));
  const [newDueTime, setNewDueTime] = useState<string>('09:00');
  const [newThingsToDo, setNewThingsToDo] = useState<string[]>([]);
  const [newThingInput, setNewThingInput] = useState<string>('');

  const [editTitle, setEditTitle] = useState<string>('');
  const [editCourse, setEditCourse] = useState<string>('');
  const [editDueDate, setEditDueDate] = useState<string>('');
  const [editDueTime, setEditDueTime] = useState<string>('');
  const [editThingsToDo, setEditThingsToDo] = useState<string[]>([]);
  const [editThingInput, setEditThingInput] = useState<string>('');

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
      thingsToDo: newThingsToDo,
      completed: false,
    };
    setDeadlines([item, ...deadlines]);
    setIsAddModalOpen(false);
    setNewTitle('Clinical Logbook Entry');
    setNewCourse('NUR 309');
    setNewDueDate(new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10));
    setNewDueTime('09:00');
    setNewThingsToDo([]);
    setNewThingInput('');
  };

  const addThing = (setThings: React.Dispatch<React.SetStateAction<string[]>>, setInput: React.Dispatch<React.SetStateAction<string>>, input: string, things: string[]) => {
    if (!input.trim()) return;
    setThings([...things, input.trim()]);
    setInput('');
  };

  const toggleThingCompletion = (deadlineId: string, thingText: string) => {
    setDeadlines(prev => prev.map(d => {
      if (d.id !== deadlineId) return d;
      return {
        ...d,
        thingsToDo: d.thingsToDo.map(t => t === thingText ? `~~${thingText}~~` : t)
      };
    }));
  };

  const openEditDeadline = (deadline: Deadline) => {
    setEditingDeadline(deadline);
    setEditTitle(deadline.title);
    setEditCourse(deadline.course);
    setEditDueDate(deadline.dueDate);
    setEditDueTime(deadline.dueTime);
    setEditThingsToDo([...deadline.thingsToDo]);
    setEditThingInput('');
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
      ? { ...d, title: editTitle, course: editCourse, dueDate: editDueDate, dueTime: editDueTime, thingsToDo: editThingsToDo }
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
              className={`group flex flex-col gap-3 p-3.5 rounded-xl border transition ${deadline.completed ? 'bg-slate-900/30 border-slate-800/60 opacity-60' : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'} min-w-0 cursor-pointer`}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                openEditDeadline(deadline);
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  onClick={(e) => { e.stopPropagation(); toggleComplete(deadline.id); }}
                  className={`w-6 h-6 rounded-full shrink-0 transition flex items-center justify-center mt-0.5 ${deadline.completed ? 'bg-[#EAB308]' : 'bg-[#EAB308]/40 border border-[#EAB308]/40'}`}
                  title={deadline.completed ? 'Mark incomplete' : 'Mark complete'}
                >
                  {deadline.completed && <CheckCircle2 size={14} strokeWidth={3} fill="#0B1120" />}
                </button>

                <div className="min-w-0 flex-1" onClick={(e) => e.stopPropagation()}>
                  <h3 className={`text-base font-bold text-white ${deadline.completed ? 'line-through text-slate-400' : ''}`}>
                    {deadline.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/20">
                      {deadline.course}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {format(parseISO(`${deadline.dueDate}T${deadline.dueTime || '00:00'}`), 'MMM dd, yyyy')}
                    </span>
                    {getStatusDisplay(deadline.dueDate, deadline.dueTime, deadline.completed)}
                  </div>
                </div>

                <div className="flex items-start gap-1 shrink-0">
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

              {deadline.thingsToDo.length > 0 && (
                <div className="mt-2 space-y-1">
                  {deadline.thingsToDo.map((thing, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleThingCompletion(deadline.id, thing.replace(/^~~|~~$/g, ''));
                      }}
                    >
                      <span className={`w-[8px] h-[8px] rounded-full shrink-0 ${deadline.completed ? 'text-slate-400' : 'text-slate-300'} mt-0.5`}>
                        {deadline.completed ? '' : '•'}
                      </span>
                      <span className={`text-xs ${deadline.completed ? 'text-slate-400 line-through' : 'text-slate-300'}`}>
                        {thing.replace(/^~~|~~$/g, '')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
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
                    value="High"
                    onChange={() => {}}
                    disabled
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none text-slate-500"
                  >
                    <option value="High">Standard</option>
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
                  <button
                    type="button"
                    onClick={() => setIsTimePickerOpen(true)}
                    className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-mono focus:border-[#EAB308] focus:outline-none flex items-center justify-between"
                  >
                    <span>{newDueTime}</span>
                    <Calendar size={14} className="text-slate-400" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Things to be done</label>
                <div className="space-y-1">
                  {newThingsToDo.map((thing, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-[8px] h-[8px] rounded-full bg-slate-300 shrink-0 mt-0.5" />
                      <span className="text-xs text-slate-300 truncate">{thing}</span>
                      <button
                        type="button"
                        onClick={() => { setNewThingsToDo(newThingsToDo.filter((_, i) => i !== idx)); }}
                        className="p-0.5 text-slate-500 hover:text-rose-400"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-1.5 mt-1">
                    <input
                      type="text"
                      value={newThingInput}
                      onChange={e => setNewThingInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addThing(setNewThingsToDo, setNewThingInput, newThingInput, newThingsToDo); } }}
                      placeholder="Add a task point…"
                      className="flex-1 bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => addThing(setNewThingsToDo, setNewThingInput, newThingInput, newThingsToDo)}
                      className="px-2 py-2 bg-[#EAB308] text-[#0B1120] font-bold rounded-lg text-xs hover:bg-yellow-400 transition"
                    >
                      +
                    </button>
                  </div>
                </div>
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

      {isTimePickerOpen && (
        <TimePicker value={newDueTime} onChange={setNewDueTime} onClose={() => setIsTimePickerOpen(false)} />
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
                    value="High"
                    onChange={() => {}}
                    disabled
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none text-slate-500"
                  >
                    <option value="High">Standard</option>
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
                  <button
                    type="button"
                    onClick={() => setIsTimePickerOpen(true)}
                    className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-mono focus:border-[#EAB308] focus:outline-none flex items-center justify-between"
                  >
                    <span>{editDueTime}</span>
                    <Calendar size={14} className="text-slate-400" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Things to be done</label>
                <div className="space-y-1">
                  {editThingsToDo.map((thing, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-[8px] h-[8px] rounded-full bg-slate-300 shrink-0 mt-0.5" />
                      <span className="text-xs text-slate-300 truncate">{thing}</span>
                      <button
                        type="button"
                        onClick={() => { setEditThingsToDo(editThingsToDo.filter((_, i) => i !== idx)); }}
                        className="p-0.5 text-slate-500 hover:text-rose-400"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-1.5 mt-1">
                    <input
                      type="text"
                      value={editThingInput}
                      onChange={e => setEditThingInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addThing(setEditThingsToDo, setEditThingInput, editThingInput, editThingsToDo); } }}
                      placeholder="Add a task point…"
                      className="flex-1 bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => addThing(setEditThingsToDo, setEditThingInput, editThingInput, editThingsToDo)}
                      className="px-2 py-2 bg-[#EAB308] text-[#0B1120] font-bold rounded-lg text-xs hover:bg-yellow-400 transition"
                    >
                      +
                    </button>
                  </div>
                </div>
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

      {isEditModalOpen && isTimePickerOpen && (
        <TimePicker value={editDueTime} onChange={setEditDueTime} onClose={() => setIsTimePickerOpen(false)} />
      )}
    </div>
  );
};
