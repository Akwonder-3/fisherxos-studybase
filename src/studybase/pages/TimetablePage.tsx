import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, Edit3, BookOpen, X, Grid, MapPin, User } from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { DeadlinesSection } from '../components/DeadlinesSection';

interface ClassBlock {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseTitle: string;
  venue: string;
  lecturer?: string;
}

const ALL_TIME_OPTIONS = [
  '06:00 AM', '06:30 AM', '07:00 AM', '07:30 AM', '08:00 AM', '08:30 AM',
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
  '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
  '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM', '08:00 PM', '08:30 PM',
  '09:00 PM', '09:30 PM', '10:00 PM'
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const GRID_START_TIME = '06:00 AM';
const GRID_END_TIME = '10:00 PM';
const PX_PER_HOUR = 64;
const MIN_BANDS = 6;
const MAX_BANDS = 26;

const HIGH_CONTRAST_PALETTE = [
  { bg: 'bg-amber-500/15', border: 'border-amber-500/40', text: 'text-amber-300', dot: 'bg-amber-400' },
  { bg: 'bg-emerald-500/15', border: 'border-emerald-500/40', text: 'text-emerald-300', dot: 'bg-emerald-400' },
  { bg: 'bg-sky-500/15', border: 'border-sky-500/40', text: 'text-sky-300', dot: 'bg-sky-400' },
  { bg: 'bg-rose-500/15', border: 'border-rose-500/40', text: 'text-rose-300', dot: 'bg-rose-400' },
  { bg: 'bg-purple-500/15', border: 'border-purple-500/40', text: 'text-purple-300', dot: 'bg-purple-400' },
  { bg: 'bg-orange-500/15', border: 'border-orange-500/40', text: 'text-orange-300', dot: 'bg-orange-400' },
  { bg: 'bg-indigo-500/15', border: 'border-indigo-500/40', text: 'text-indigo-300', dot: 'bg-indigo-400' },
  { bg: 'bg-teal-500/15', border: 'border-teal-500/40', text: 'text-teal-300', dot: 'bg-teal-400' },
  { bg: 'bg-cyan-500/15', border: 'border-cyan-500/40', text: 'text-cyan-300', dot: 'bg-cyan-400' },
  { bg: 'bg-fuchsia-500/15', border: 'border-fuchsia-500/40', text: 'text-fuchsia-300', dot: 'bg-fuchsia-400' },
  { bg: 'bg-lime-500/15', border: 'border-lime-500/40', text: 'text-lime-300', dot: 'bg-lime-400' },
  { bg: 'bg-yellow-500/15', border: 'border-yellow-500/40', text: 'text-yellow-300', dot: 'bg-yellow-400' },
];

const getColorForCourse = (code: string) => {
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = code.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % HIGH_CONTRAST_PALETTE.length;
  return HIGH_CONTRAST_PALETTE[index];
};

const DEFAULT_CLASSES: ClassBlock[] = [
  { id: '1', day: 'Monday', startTime: '08:00 AM', endTime: '09:00 AM', courseCode: 'NUR 301', courseTitle: 'Pathophysiology & Adult Health', venue: 'Nursing Hall A', lecturer: 'Dr. Serwaa Akoto' },
  { id: '2', day: 'Monday', startTime: '10:00 AM', endTime: '11:00 AM', courseCode: 'NUR 303', courseTitle: 'Pharmacology in Nursing Care', venue: 'Lab 2', lecturer: 'Prof. Mensah' },
  { id: '3', day: 'Tuesday', startTime: '09:00 AM', endTime: '10:00 AM', courseCode: 'NUR 305', courseTitle: 'Obstetric & Midwifery Practice', venue: 'Skills Lab 1', lecturer: 'Dr. Akosua Puni' },
  { id: '4', day: 'Wednesday', startTime: '01:00 PM', endTime: '02:00 PM', courseCode: 'NUR 307', courseTitle: 'Biostatistics & Research', venue: 'IT Room 4', lecturer: 'Dr. Kwegyir' },
  { id: '5', day: 'Thursday', startTime: '08:00 AM', endTime: '09:00 AM', courseCode: 'NUR 309', courseTitle: 'Clinical Practicum & Ward', venue: 'Korle-Bu Hospital', lecturer: 'Matron Tetteh' },
  { id: '6', day: 'Friday', startTime: '10:00 AM', endTime: '11:00 AM', courseCode: 'NUR 311', courseTitle: 'Public Health & Epidemiology', venue: 'Auditorium B', lecturer: 'Dr. Odoom' },
];

const timeToMinutes = (t: string) => {
  const parts = t.trim().split(' ');
  if (parts.length < 2) return 0;
  const [hm, period] = parts;
  const hmParts = hm.split(':');
  let h = parseInt(hmParts[0] || '0', 10);
  const m = parseInt(hmParts[1] || '0', 10);
  if (period === 'PM' && h < 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h * 60 + m;
};

const minutesToTime = (totalMinutes: number) => {
  let h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  const period = h < 12 ? 'AM' : 'PM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
};

const addMinutes = (t: string, minutes: number) => minutesToTime(timeToMinutes(t) + minutes);

const closestTimeOption = (t: string) => {
  const target = timeToMinutes(t);
  return ALL_TIME_OPTIONS.reduce((best, option) => {
    return Math.abs(timeToMinutes(option) - target) < Math.abs(timeToMinutes(best) - target) ? option : best;
  }, ALL_TIME_OPTIONS[0]);
};

type TimetableForm = {
  day: string;
  time: string;
  duration: number;
  courseCode: string;
  courseTitle: string;
  venue: string;
  lecturer: string;
};

const DEFAULT_FORM: TimetableForm = {
  day: 'Monday',
  time: '08:00 AM',
  duration: 60,
  courseCode: 'NUR 315',
  courseTitle: 'Medical Surgical Nursing II',
  venue: 'Lecture Hall 3',
  lecturer: 'Dr. Serwaa Akoto',
};

const DURATION_OPTIONS = [
  { minutes: 60, label: '1 hour' },
  { minutes: 90, label: '1.5 hours' },
  { minutes: 120, label: '2 hours' },
];

type BlockFormProps = {
  title: string;
  form: TimetableForm;
  setField: (key: keyof TimetableForm) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => void;
  onSave: () => void;
  onClose: () => void;
  onDelete?: () => void;
};

const BlockForm: React.FC<BlockFormProps> = ({ title, form, setField, onSave, onClose, onDelete }) => (
  <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
    <div className="bg-[#131C31] border border-white/10 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-fadeIn">
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <BookOpen className="text-[#EAB308]" size={20} /> {title}
        </h3>
        <button type="button" onClick={onClose} className="p-1.5 bg-white/5 text-slate-400 hover:text-white rounded-xl">
          <X size={18} />
        </button>
      </div>

      <form onSubmit={onSave} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Day</label>
            <select
              value={form.day}
              onChange={setField('day')}
              className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
            >
              {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Start Time</label>
            <select
              value={form.time}
              onChange={setField('time')}
              className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-mono focus:border-[#EAB308] focus:outline-none"
            >
              {ALL_TIME_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Duration</label>
            <select
              value={String(form.duration)}
              onChange={setField('duration')}
              className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-mono focus:border-[#EAB308] focus:outline-none"
            >
              {DURATION_OPTIONS.map(o => <option key={o.minutes} value={String(o.minutes)}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Auto Color</label>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-[#EAB308]" /> Derived from course code
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Course Code</label>
            <input
              type="text"
              value={form.courseCode}
              onChange={setField('courseCode')}
              placeholder="e.g. NUR 301"
              required
              className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-mono focus:border-[#EAB308] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Course Title</label>
            <input
              type="text"
              value={form.courseTitle}
              onChange={setField('courseTitle')}
              placeholder="e.g. Adult Health"
              required
              className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-mono focus:border-[#EAB308] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Venue / Hall</label>
            <input
              type="text"
              value={form.venue}
              onChange={setField('venue')}
              placeholder="e.g. Nursing Hall A"
              className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Lecturer</label>
            <input
              type="text"
              value={form.lecturer}
              onChange={setField('lecturer')}
              placeholder="e.g. Dr. Akoto"
              className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex gap-2.5 pt-3">
          <button type="submit" className="flex-1 py-3 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs hover:bg-yellow-400 transition shadow-lg">
            Save Block
          </button>
          {onDelete && (
            <button type="button" onClick={onDelete} className="px-5 py-3 bg-white/5 text-rose-400 hover:text-white text-xs rounded-xl transition">
              Delete Block
            </button>
          )}
          <button type="button" onClick={onClose} className="px-5 py-3 bg-white/5 text-slate-300 hover:text-white text-xs rounded-xl transition">
            Cancel
          </button>
        </div>
      </form>
    </div>
  </div>
);

export const TimetablePage: React.FC = () => {
  useStudyBase();

  const [classes, setClasses] = useState<ClassBlock[]>(() => {
    const saved = localStorage.getItem('studybase_v1_timetable');
    if (saved) { try { return JSON.parse(saved); } catch { return DEFAULT_CLASSES; } }
    return DEFAULT_CLASSES;
  });

  useEffect(() => {
    localStorage.setItem('studybase_v1_timetable', JSON.stringify(classes));
  }, [classes]);

  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);
  const [visibleBands, setVisibleBands] = useState<number>(16);
  const [rowMenuOpen, setRowMenuOpen] = useState<boolean>(false);
  const [detailsBlock, setDetailsBlock] = useState<ClassBlock | null>(null);

  const [form, setForm] = useState<TimetableForm>(DEFAULT_FORM);
  const [draftBlock, setDraftBlock] = useState<ClassBlock | null>(null);

  const gridStartMinutes = timeToMinutes(GRID_START_TIME);

  const setField = (key: keyof TimetableForm) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [key]: e.target.value }));
  };

  const openAdd = (day: string, time: string) => {
    setDraftBlock(null);
    setForm({ ...DEFAULT_FORM, day, time: closestTimeOption(time) });
    setIsAddModalOpen(true);
  };

  const openEdit = (block: ClassBlock) => {
    setDraftBlock(block);
    setForm({
      day: block.day,
      time: block.startTime,
      duration: Math.max(30, timeToMinutes(block.endTime) - timeToMinutes(block.startTime)),
      courseCode: block.courseCode,
      courseTitle: block.courseTitle,
      venue: block.venue,
      lecturer: block.lecturer ?? '',
    });
    setIsEditModalOpen(true);
  };

  const closeModals = () => {
    setDraftBlock(null);
    setForm(DEFAULT_FORM);
    setIsAddModalOpen(false);
    setIsEditModalOpen(false);
    setIsDetailsModalOpen(false);
    setDetailsBlock(null);
  };

  const handleSaveBlock = () => {
    if (!form.courseCode.trim() || !form.courseTitle.trim()) return;
    const startMinutes = timeToMinutes(form.time);
    const endMinutes = startMinutes + form.duration;
    const conflict = classes.find(c => {
      if (c.day !== form.day) return false;
      if (draftBlock && c.id === draftBlock.id) return false;
      const cStart = timeToMinutes(c.startTime);
      const cEnd = timeToMinutes(c.endTime);
      return startMinutes < cEnd && cStart < endMinutes;
    });
    if (conflict) {
      alert(`Overlaps with ${conflict.courseCode} on ${conflict.day} — adjust time first`);
      return;
    }
    const block: ClassBlock = {
      id: draftBlock?.id || `cb_${Date.now()}`,
      day: form.day,
      startTime: form.time,
      endTime: addMinutes(form.time, form.duration),
      courseCode: form.courseCode,
      courseTitle: form.courseTitle,
      venue: form.venue,
      lecturer: form.lecturer.trim() || undefined,
    };
    setClasses(prev => (draftBlock ? prev.map(c => (c.id === draftBlock.id ? block : c)) : [...prev, block]));
    closeModals();
  };

  const handleDeleteBlock = (id: string) => {
    setClasses(prev => prev.filter(c => c.id !== id));
    setDraftBlock(null);
    setIsEditModalOpen(false);
    setIsDetailsModalOpen(false);
  };

  const handleAddRow = () => {
    setVisibleBands(prev => Math.min(prev + 1, MAX_BANDS));
    setRowMenuOpen(false);
  };

  const handleRemoveRow = () => {
    setVisibleBands(prev => Math.max(prev - 1, MIN_BANDS));
    setRowMenuOpen(false);
  };

  const topFor = (startTime: string) => ((timeToMinutes(startTime) - gridStartMinutes) / 60) * PX_PER_HOUR + 1;
  const heightFor = (startTime: string, endTime: string) => Math.max(((timeToMinutes(endTime) - timeToMinutes(startTime)) / 60) * PX_PER_HOUR - 2, 26);

  const handleCellClick = (day: string, e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const minutes = gridStartMinutes + Math.round(((e.clientY - rect.top) / PX_PER_HOUR) * 60);
    const clamped = Math.min(Math.max(minutes, timeToMinutes(GRID_START_TIME)), timeToMinutes(GRID_END_TIME));
    openAdd(day, minutesToTime(clamped));
  };

  const handleBubbleClick = (e: React.MouseEvent, block: ClassBlock) => {
    e.stopPropagation();
    if (isEditMode) {
      openEdit(block);
    } else {
      setDetailsBlock(block);
      setIsDetailsModalOpen(true);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-16">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-[#131C31] to-[#0B1120] p-6 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-[#EAB308] text-[#0B1120] rounded-2xl shadow-lg"><Calendar size={32} /></div>
          <div>
            <span className="text-[10px] font-extrabold text-[#EAB308] uppercase tracking-widest">CATEGORY 1 • DASHBOARD</span>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">Weekly Class Grid</h1>
            <p className="text-slate-400 text-sm mt-1">Sleek Base44 Nurser schedule & deadlines tracker tailored for Ghana tertiary students.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsEditMode(!isEditMode)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow-md ${isEditMode ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-200 border border-white/10 hover:bg-white/15'}`}
          >
            <Edit3 size={16} /> {isEditMode ? 'Done Editing' : 'EDIT'}
          </button>
          <button
            type="button"
            onClick={() => { setDraftBlock(null); setIsAddModalOpen(true); }}
            className="px-5 py-2.5 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl hover:bg-yellow-400 transition shadow-lg flex items-center gap-2 text-xs"
          >
            <Plus size={16} /> Add block
          </button>
        </div>
      </div>

      <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Grid className="text-[#EAB308]" size={20} />
            <h2 className="text-lg font-extrabold text-slate-100">Schedule Grid (Monday — Friday)</h2>
          </div>
          {isEditMode && (
            <div className="flex items-center gap-2">
              <button type="button" onClick={handleAddRow} className="px-3 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl font-bold text-xs hover:bg-emerald-500/35 transition">
                + Add Row
              </button>
              <button type="button" onClick={handleRemoveRow} className="px-3 py-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-xl font-bold text-xs hover:bg-rose-500/35 transition">
                - Remove Row
              </button>
            </div>
          )}
        </div>

        <div className="w-full overflow-x-auto overscroll-x-contain">
          <div className="min-w-max flex flex-col">
            <div className="flex flex-row border-b border-slate-800 shrink-0">
              <div className="sticky left-0 z-30 w-[62px] shrink-0 bg-[#131C31] border-r border-slate-800 px-2 py-3 text-xs font-bold text-amber-400">
                TIME
              </div>
              {DAYS.map(day => (
                <div key={day} className="w-[102px] sm:w-36 shrink-0 border-r border-slate-800 px-3 py-3 text-xs font-bold text-slate-300 text-center">
                  {day}
                </div>
              ))}
              <div className="w-16 shrink-0 px-2 py-2 flex items-center justify-center">
                <div className="relative inline-block">
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); setRowMenuOpen(!rowMenuOpen); }}
                    className="flex items-center justify-center gap-1 text-[10px] font-mono font-bold text-slate-100 hover:text-[#EAB308] transition"
                  >
                    <span>^</span> ROW <span>v</span>
                  </button>
                  {rowMenuOpen && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-32 bg-[#131C31] border border-white/10 rounded-xl shadow-2xl p-2">
                      <button
                        onClick={handleAddRow}
                        className="w-full text-left text-xs text-emerald-400 font-bold py-1.5 px-2 hover:bg-emerald-500/10 rounded-lg transition"
                      >
                        ▲ Add Row
                      </button>
                      <button
                        onClick={handleRemoveRow}
                        className="w-full text-left text-xs text-rose-400 font-bold py-1.5 px-2 hover:bg-rose-500/10 rounded-lg transition"
                      >
                        ▼ Remove Row
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-row relative" style={{ height: `${visibleBands * PX_PER_HOUR}px` }}>
              <div className="sticky left-0 z-20 w-[62px] shrink-0 bg-[#131C31] border-r border-slate-800">
                {Array.from({ length: visibleBands }, (_, i) => {
                  const mins = gridStartMinutes + i * 60;
                  return (
                    <div key={i} className="h-16 border-b border-slate-800/60 flex items-end pr-2 pt-1">
                      <span className="text-[11px] font-medium text-slate-400">{minutesToTime(mins)}</span>
                    </div>
                  );
                })}
              </div>
              {DAYS.map(day => (
                <div key={day} className="relative w-[102px] sm:w-36 shrink-0 border-r border-slate-800" onClick={e => handleCellClick(day, e)}>
                  {Array.from({ length: visibleBands }).map((_, i) => (
                    <div key={i} className="h-16 border-b border-slate-800/60" />
                  ))}
                  {classes
                    .filter(c => c.day === day)
                    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
                    .map(block => {
                      const style = getColorForCourse(block.courseCode);
                      return (
                        <div
                          key={block.id}
                          className="absolute left-1.5 right-1.5 overflow-hidden"
                          onClick={e => handleBubbleClick(e, block)}
                          style={{
                            top: `${topFor(block.startTime)}px`,
                            height: `${heightFor(block.startTime, block.endTime)}px`,
                          }}
                        >
                          <div className={`rounded-xl border p-1.5 overflow-hidden flex flex-col justify-between ${style.bg} ${style.border} shadow-sm group transition hover:scale-[1.01]`}>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className={`${style.dot} w-2 h-2 rounded-full`} />
                                <span className={`text-[10px] font-black uppercase tracking-wider ${style.text}`}>
                                  {block.courseCode}
                                </span>
                              </div>
                              {isEditMode && (
                                <button
                                  type="button"
                                  onClick={e => { e.stopPropagation(); handleDeleteBlock(block.id); }}
                                  className="p-1 bg-rose-500/20 text-rose-300 rounded-lg hover:bg-rose-500/40 transition"
                                  title="Remove block"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                            <p className="font-bold text-xs text-slate-100 line-clamp-2">{block.courseTitle}</p>
                            <div className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-400">
                              <MapPin size={12} className="shrink-0" />
                              <span className="truncate">{block.venue}</span>
                            </div>
                            {block.lecturer && (
                              <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                                <User size={12} className="shrink-0" />
                                <span className="truncate max-w-[90px]">{block.lecturer}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <DeadlinesSection />

      {isAddModalOpen && (
        <BlockForm
          title="Add Class Block"
          form={form}
          setField={setField}
          onSave={handleSaveBlock}
          onClose={closeModals}
        />
      )}

      {isEditModalOpen && (
        <BlockForm
          title="Edit Class Block"
          form={form}
          setField={setField}
          onSave={handleSaveBlock}
          onClose={closeModals}
          onDelete={() => { handleDeleteBlock(draftBlock?.id || ''); }}
        />
      )}

      {isDetailsModalOpen && detailsBlock && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <BookOpen className="text-[#EAB308]" size={20} /> Class Details
              </h3>
              <button type="button" onClick={() => { setIsDetailsModalOpen(false); setDetailsBlock(null); }} className="p-1.5 bg-white/5 text-slate-400 hover:text-white rounded-xl">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className={`${getColorForCourse(detailsBlock.courseCode).dot} w-3 h-3 rounded-full`} />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{detailsBlock.courseCode}</span>
                <span className="text-xs font-bold text-slate-100">{detailsBlock.courseTitle}</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs text-slate-400">
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Day & Time</div>
                  <div className="text-slate-100 font-mono">{detailsBlock.day} • {detailsBlock.startTime} — {detailsBlock.endTime}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Venue</div>
                  <div className="flex items-center gap-1.5 text-slate-100">
                    <MapPin size={14} className="shrink-0 text-slate-400" />
                    <span>{detailsBlock.venue}</span>
                  </div>
                </div>
                {detailsBlock.lecturer && (
                  <div className="col-span-2">
                    <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Lecturer</div>
                    <div className="flex items-center gap-1.5 text-slate-100">
                      <User size={14} className="shrink-0 text-slate-400" />
                      <span>{detailsBlock.lecturer}</span>
                    </div>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-slate-500">Lesson color is derived automatically from the course code.</p>
              <div className="pt-3 border-t border-white/10 flex justify-end">
                <button type="button" onClick={() => { setIsDetailsModalOpen(false); setDetailsBlock(null); }} className="px-5 py-2 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs hover:bg-yellow-400 transition shadow-lg">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
