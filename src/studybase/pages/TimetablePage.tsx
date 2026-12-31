import React, { useState, useEffect } from 'react';
import { Calendar, Plus, BookOpen, X, Grid, MapPin, User, ChevronUp, ChevronDown, Pencil, Clock } from 'lucide-react';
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

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];


const GRID_END_TIME = '10:00 PM';
const PX_PER_HOUR = 64;
const MIN_BANDS = 6;
const MAX_BANDS = 26;

const HIGH_CONTRAST_PALETTE = [
  { bg: 'bg-amber-500/15', border: 'border-amber-500/40', text: 'text-amber-300', textTint: 'text-amber-100', dot: 'bg-amber-400' },
  { bg: 'bg-emerald-500/15', border: 'border-emerald-500/40', text: 'text-emerald-300', textTint: 'text-emerald-100', dot: 'bg-emerald-400' },
  { bg: 'bg-sky-500/15', border: 'border-sky-500/40', text: 'text-sky-300', textTint: 'text-sky-100', dot: 'bg-sky-400' },
  { bg: 'bg-rose-500/15', border: 'border-rose-500/40', text: 'text-rose-300', textTint: 'text-rose-100', dot: 'bg-rose-400' },
  { bg: 'bg-purple-500/15', border: 'border-purple-500/40', text: 'text-purple-300', textTint: 'text-purple-100', dot: 'bg-purple-400' },
  { bg: 'bg-orange-500/15', border: 'border-orange-500/40', text: 'text-orange-300', textTint: 'text-orange-100', dot: 'bg-orange-400' },
  { bg: 'bg-indigo-500/15', border: 'border-indigo-500/40', text: 'text-indigo-300', textTint: 'text-indigo-100', dot: 'bg-indigo-400' },
  { bg: 'bg-teal-500/15', border: 'border-teal-500/40', text: 'text-teal-300', textTint: 'text-teal-100', dot: 'bg-teal-400' },
  { bg: 'bg-cyan-500/15', border: 'border-cyan-500/40', text: 'text-cyan-300', textTint: 'text-cyan-100', dot: 'bg-cyan-400' },
  { bg: 'bg-fuchsia-500/15', border: 'border-fuchsia-500/40', text: 'text-fuchsia-300', textTint: 'text-fuchsia-100', dot: 'bg-fuchsia-400' },
  { bg: 'bg-lime-500/15', border: 'border-lime-500/40', text: 'text-lime-300', textTint: 'text-lime-100', dot: 'bg-lime-400' },
  { bg: 'bg-yellow-500/15', border: 'border-yellow-500/40', text: 'text-yellow-300', textTint: 'text-yellow-100', dot: 'bg-yellow-400' },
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

const minutesToCompactTime = (totalMinutes: number) => {
  let h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  const period = h < 12 ? 'AM' : 'PM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
};

const addMinutes = (t: string, minutes: number) => minutesToCompactTime(timeToMinutes(t) + minutes);

const closestTimeOption = (t: string) => {
  const target = timeToMinutes(t);
  return ALL_DAYS.includes(t) ? t : (
    ['06:00 AM','06:30 AM','07:00 AM','07:30 AM','08:00 AM','08:30 AM','09:00 AM','09:30 AM',
     '10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','12:30 PM','01:00 PM','01:30 PM',
     '02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','04:30 PM','05:00 PM','05:30 PM',
     '06:00 PM','06:30 PM','07:00 PM','07:30 PM','08:00 PM','08:30 PM','09:00 PM','09:30 PM',
     '10:00 PM'] as string[]
  ).reduce((best, option) => {
    return Math.abs(timeToMinutes(option) - target) < Math.abs(timeToMinutes(best) - target) ? option : best;
  }, '06:00 AM');
};

type TimetableForm = {
  day: string;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseTitle: string;
  venue: string;
  lecturer: string;
};

const DEFAULT_FORM: TimetableForm = {
  day: 'Monday',
  startTime: '08:00 AM',
  endTime: '09:00 AM',
  courseCode: 'NUR 315',
  courseTitle: 'Medical Surgical Nursing II',
  venue: 'Lecture Hall 3',
  lecturer: 'Dr. Serwaa Akoto',
};

type BlockFormProps = {
  title: string;
  form: TimetableForm;
  setField: (key: keyof TimetableForm) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => void;
  onSave: () => void;
  onClose: () => void;
  onDelete?: () => void;
  isTimePickerOpen: boolean;
  setIsTimePickerOpen: (open: boolean) => void;
  editingTimeType: 'start' | 'end' | null;
  setEditingTimeType: (type: 'start' | 'end' | null) => void;
  onTimeChange: (type: 'start' | 'end', timeStr: string) => void;
};

export const TimeStepperModal: React.FC<{
  value: string;
  onChange: (timeStr: string) => void;
  onClose: () => void;
}> = ({ value, onChange, onClose }) => {
  const [hour, setHour] = useState<string>(String(parseInt(value.split(':')[0] || '8', 10)));
  const [minute, setMinute] = useState<string>(value.split(':')[1]?.split(' ')[0] || '00');
  const [period, setPeriod] = useState<string>(value.split(' ')[1] || 'AM');

  const incrementHour = () => {
    const h = parseInt(hour, 10);
    setHour(String(h < 12 ? h + 1 : 1));
  };
  const decrementHour = () => {
    const h = parseInt(hour, 10);
    setHour(String(h > 1 ? h - 1 : 12));
  };
  const incrementMinute = () => {
    const m = parseInt(minute, 10);
    setMinute(String(m < 55 ? m + 5 : 0).padStart(2, '0'));
  };
  const decrementMinute = () => {
    const m = parseInt(minute, 10);
    setMinute(String(m > 0 ? m - 5 : 55).padStart(2, '0'));
  };

  const getTimeStr = () => `${hour.padStart(2, '0')}:${minute} ${period}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#131C31] border border-white/10 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-fadeIn">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Clock className="text-[#EAB308]" size={20} /> Set time
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 bg-white/5 text-slate-400 hover:text-white rounded-xl">
            <X size={18} />
          </button>
        </div>

        <div className="text-center mb-4">
          <span className="text-2xl font-bold text-amber-400">{getTimeStr()}</span>
        </div>

        <div className="flex gap-4">
          <div className="flex-1 bg-[#0B1120] border border-white/10 rounded-xl p-3 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">HOUR</div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={decrementHour}
                className="w-8 h-8 rounded-full bg-white/5 text-slate-300 flex items-center justify-center text-xs font-bold hover:bg-white/10"
              >
                <X size={12} />
              </button>
              <span className="text-xl font-bold text-slate-100 font-mono">{hour.padStart(2, '0')}</span>
              <button
                type="button"
                onClick={incrementHour}
                className="w-8 h-8 rounded-full bg-white/5 text-slate-300 flex items-center justify-center text-xs font-bold hover:bg-white/10"
              >
                <Plus size={12} />
              </button>
            </div>
          </div>
          <div className="flex-1 bg-[#0B1120] border border-white/10 rounded-xl p-3 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">MINUTE</div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={decrementMinute}
                className="w-8 h-8 rounded-full bg-white/5 text-slate-300 flex items-center justify-center text-xs font-bold hover:bg-white/10"
              >
                <X size={12} />
              </button>
              <span className="text-xl font-bold text-slate-100 font-mono">{minute}</span>
              <button
                type="button"
                onClick={incrementMinute}
                className="w-8 h-8 rounded-full bg-white/5 text-slate-300 flex items-center justify-center text-xs font-bold hover:bg-white/10"
              >
                <Plus size={12} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPeriod('AM')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${period === 'AM' ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'}`}
          >
            AM
          </button>
          <button
            type="button"
            onClick={() => setPeriod('PM')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${period === 'PM' ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'}`}
          >
            PM
          </button>
        </div>

        <div className="pt-3 flex gap-2.5">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 bg-white/5 text-slate-300 hover:text-white text-xs rounded-xl transition border border-white/10">
            Cancel
          </button>
          <button type="button" onClick={() => { onChange(getTimeStr()); onClose(); }} className="flex-1 py-2.5 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs hover:bg-yellow-400 transition shadow-lg">
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

const BlockForm: React.FC<BlockFormProps> = ({ title, form, setField, onSave, onClose, onDelete, isTimePickerOpen, setIsTimePickerOpen, editingTimeType, setEditingTimeType, onTimeChange }) => (
  <>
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
              <div className="flex flex-wrap gap-1.5">
                {ALL_DAYS.map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setField('day')( { target: { value: d } } as any )}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${form.day === d ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'}`}
                  >
                    {d.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#0B1120] border border-white/10 rounded-xl px-3.5 py-2.5 flex items-center justify-between cursor-pointer group" onClick={() => { setEditingTimeType('start'); setIsTimePickerOpen(true); }}>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Start</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-100 font-mono">{form.startTime}</span>
                <span className="text-[10px] font-bold text-amber-400">EDIT</span>
              </div>
            </div>
            <div className="bg-[#0B1120] border border-white/10 rounded-xl px-3.5 py-2.5 flex items-center justify-between cursor-pointer group" onClick={() => { setEditingTimeType('end'); setIsTimePickerOpen(true); }}>
              <span className="text-[10px] font-bold text-slate-500 uppercase">End</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-100 font-mono">{form.endTime}</span>
                <span className="text-[10px] font-bold text-amber-400">EDIT</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Room or place</label>
            <input
              type="text"
              value={form.venue}
              onChange={setField('venue')}
              placeholder="e.g. Nursing Hall A"
              className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
            />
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
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Lecturer</label>
              <input
                type="text"
                value={form.lecturer}
                onChange={setField('lecturer')}
                placeholder="e.g. Dr. Akoto"
                className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-mono focus:border-[#EAB308] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Auto Color</label>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="w-2 h-2 rounded-full bg-[#EAB308]" /> Derived from course code
              </div>
            </div>
          </div>

          <div className="flex gap-2.5 pt-3 border-t border-white/10">
            <button type="submit" className="flex-1 py-3 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs hover:bg-yellow-400 transition shadow-lg">
              Save changes
            </button>
            {onDelete && (
              <button type="button" onClick={onDelete} className="px-5 py-3 bg-white/5 text-rose-400 hover:text-white text-xs rounded-xl transition">
                Delete
              </button>
            )}
            <button type="button" onClick={onClose} className="px-5 py-3 bg-white/5 text-slate-300 hover:text-white text-xs rounded-xl transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>

      {isTimePickerOpen && editingTimeType && (
        <TimeStepperModal
          value={editingTimeType === 'start' ? form.startTime : form.endTime}
          onChange={(timeStr) => onTimeChange(editingTimeType, timeStr)}
          onClose={() => setIsTimePickerOpen(false)}
        />
      )}
  </>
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
  const [gridStartTime, setGridStartTime] = useState<string>('06:00 AM');
  const [rowPopoverOpen, setRowPopoverOpen] = useState<boolean>(false);
  const [detailsBlock, setDetailsBlock] = useState<ClassBlock | null>(null);

  const [form, setForm] = useState<TimetableForm>(DEFAULT_FORM);
  const [draftBlock, setDraftBlock] = useState<ClassBlock | null>(null);
  const [isTimePickerOpen, setIsTimePickerOpen] = useState<boolean>(false);
  const [editingTimeType, setEditingTimeType] = useState<'start' | 'end' | null>(null);

  const gridStartMinutes = timeToMinutes(gridStartTime);

  const setField = (key: keyof TimetableForm) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [key]: e.target.value }));
  };

  const handleTimeChange = (type: 'start' | 'end', timeStr: string) => {
    setForm(prev => {
      const newForm = { ...prev, [type]: timeStr };
      if (type === 'start' && timeToMinutes(newForm.startTime) >= timeToMinutes(newForm.endTime)) {
        newForm.endTime = addMinutes(newForm.startTime, 60);
      }
      return newForm;
    });
  };

  const openAdd = (day: string, time: string) => {
    setDraftBlock(null);
    const start = closestTimeOption(time);
    const startMins = timeToMinutes(start);
    const endMins = startMins + 60;
    setForm({ ...DEFAULT_FORM, day, startTime: start, endTime: minutesToCompactTime(endMins) });
    setIsAddModalOpen(true);
  };

  const openEdit = (block: ClassBlock) => {
    setDraftBlock(block);
    setForm({
      day: block.day,
      startTime: block.startTime,
      endTime: block.endTime,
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
    setIsTimePickerOpen(false);
    setEditingTimeType(null);
  };

  const handleSaveBlock = () => {
    if (!form.courseCode.trim() || !form.courseTitle.trim()) return;
    if (timeToMinutes(form.startTime) >= timeToMinutes(form.endTime)) return;
    const startMinutes = timeToMinutes(form.startTime);
    const endMinutes = timeToMinutes(form.endTime);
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
      startTime: form.startTime,
      endTime: form.endTime,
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

  const handleAddEarliestRow = () => {
    setGridStartTime(prev => {
      const mins = timeToMinutes(prev) - 30;
      if (mins < timeToMinutes('04:00 AM')) return prev;
      return minutesToCompactTime(mins);
    });
    setRowPopoverOpen(false);
  };

  const handleDeleteEarliestRow = () => {
    setGridStartTime(prev => {
      const mins = timeToMinutes(prev) + 30;
      if (mins > timeToMinutes('10:00 AM')) return prev;
      return minutesToCompactTime(mins);
    });
    setRowPopoverOpen(false);
  };

  const handleAddLatestRow = () => {
    setVisibleBands(prev => Math.min(prev + 1, MAX_BANDS));
    setRowPopoverOpen(false);
  };

  const handleDeleteLatestRow = () => {
    setVisibleBands(prev => Math.max(prev - 1, MIN_BANDS));
    setRowPopoverOpen(false);
  };

  const topFor = (startTime: string) => ((timeToMinutes(startTime) - gridStartMinutes) / 60) * PX_PER_HOUR + 2;
  const heightFor = (startTime: string, endTime: string) => Math.max(((timeToMinutes(endTime) - timeToMinutes(startTime)) / 60) * PX_PER_HOUR - 4, 30);

  const formatTimeRange = (start: string, end: string) => {
    const sParts = start.trim().split(' ');
    const eParts = end.trim().split(' ');
    const sHm = sParts[0].split(':');
    const eHm = eParts[0].split(':');
    let sH = parseInt(sHm[0] || '0', 10);
    let eH = parseInt(eHm[0] || '0', 10);
    const sPeriod = sParts[1];
    const ePeriod = eParts[1];
    const sH12 = sH === 0 ? 12 : sH > 12 ? sH - 12 : sH;
    const eH12 = eH === 0 ? 12 : eH > 12 ? eH - 12 : eH;
    if (sPeriod === ePeriod) {
      return `${sH12}:${sHm[1]}–${eH12}:${eHm[1]} ${ePeriod}`;
    }
    return `${sH12}:${sHm[1]} ${sPeriod}–${eH12}:${eHm[1]} ${ePeriod}`;
  };

  const handleCellClick = (day: string, e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const minutes = gridStartMinutes + Math.round(((e.clientY - rect.top) / PX_PER_HOUR) * 60);
    const clamped = Math.min(Math.max(minutes, gridStartMinutes), timeToMinutes(GRID_END_TIME));
    openAdd(day, minutesToCompactTime(clamped));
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
      <div className="flex flex-col items-start gap-4 bg-gradient-to-r from-[#131C31] to-[#0B1120] p-6 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-[#EAB308] text-[#0B1120] rounded-2xl shadow-lg"><Calendar size={32} /></div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight">Timetable &amp; Deadlines</h1>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400 mt-1">WEEKLY SCHEDULE &amp; ACADEMIC PLANNER</p>
            <p className="text-xs sm:text-sm text-slate-400 mt-1.5">Map every lecture, lab, and deadline—stay ahead of your semester without missing a beat.</p>
          </div>
        </div>
      </div>

      <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Grid className="text-[#EAB308]" size={20} />
            <h2 className="text-lg font-extrabold text-slate-100">The Timetable Grid</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsEditMode(!isEditMode)}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs transition ${isEditMode ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'}`}
          >
            <Pencil size={16} /> {isEditMode ? 'Done' : 'Edit'}
          </button>
        </div>

        <div className="w-full overflow-x-auto overscroll-x-contain">
          <div className="min-w-max flex flex-col">
            <div className="flex flex-row border-b border-slate-800 shrink-0">
              <div className="sticky left-0 z-30 w-[62px] shrink-0 bg-[#131C31] border-r border-slate-800">
                {Array.from({ length: visibleBands }, (_, i) => {
                  const mins = gridStartMinutes + i * 60;
                  return (
                    <div key={i} className="h-16 border-b border-slate-800/60 flex items-start justify-end pr-2 pt-1">
                      <span className="text-[11px] font-medium text-slate-400">{minutesToCompactTime(mins)}</span>
                    </div>
                  );
                })}
              </div>
              {ALL_DAYS.map(day => (
                <div key={day} className="w-[102px] sm:w-36 shrink-0 border-r border-slate-800 px-3 py-3 text-xs font-bold text-slate-300 text-center">
                  {day}
                </div>
              ))}
              <div
                className="w-16 shrink-0 px-2 py-2 flex items-center justify-center relative"
                onClick={e => {
                  e.stopPropagation();
                  setRowPopoverOpen(!rowPopoverOpen);
                }}
              >
                <button
                  type="button"
                  className="flex flex-col items-center justify-center gap-0.5 leading-tight text-[10px] font-mono font-bold text-slate-100 hover:text-[#EAB308] transition"
                >
                  <ChevronUp size={14} className="mb-0.5" />
                  <span>ROW</span>
                  <ChevronDown size={14} className="mt-0.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-row relative" style={{ height: `${visibleBands * PX_PER_HOUR}px` }}>
              <div className="sticky left-0 z-20 w-[62px] shrink-0 bg-[#131C31] border-r border-slate-800 hidden" />
              {ALL_DAYS.map(day => (
                <div key={day} className="relative overflow-hidden w-[102px] sm:w-36 shrink-0 border-r border-slate-800" onClick={e => handleCellClick(day, e)}>
                  {Array.from({ length: visibleBands }).map((_, i) => (
                    <div key={i} className="h-16 border-b border-slate-800/60" />
                  ))}
                  {classes
                    .filter(c => c.day === day)
                    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
                    .map(block => {
                      const style = getColorForCourse(block.courseCode);
                      const durationMins = timeToMinutes(block.endTime) - timeToMinutes(block.startTime);
                      const isShort = durationMins <= 45;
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
                          <div className={`z-20 rounded-xl border flex flex-col items-center justify-center text-center overflow-hidden ${style.bg} ${style.border} shadow-sm group transition ${isShort ? 'px-1.5 py-0.5' : 'px-2 py-1'}`}>
                            <p className={`text-xs font-semibold leading-tight line-clamp-2 w-full ${style.textTint}/70 ${isShort ? 'text-[10px] leading-none' : ''}`}>{block.courseTitle}</p>
                            <p className={`text-[10px] font-medium ${style.textTint}/40 whitespace-nowrap ${isShort ? 'mt-0' : 'mt-0.5'}`}>{formatTimeRange(block.startTime, block.endTime)}</p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ))}
              <button
                type="button"
                onClick={() => { setDraftBlock(null); setIsAddModalOpen(true); }}
                className="absolute top-1/2 right-4 -translate-y-1/2 z-30 flex flex-col items-center gap-1"
              >
                <div className="w-8 h-8 rounded-full bg-[#EAB308] text-[#0B1120] font-black flex items-center justify-center text-xs shadow-lg">
                  <Plus size={14} />
                </div>
                <span className="text-[10px] font-bold text-slate-100">Add block</span>
              </button>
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
          isTimePickerOpen={isTimePickerOpen}
          setIsTimePickerOpen={setIsTimePickerOpen}
          editingTimeType={editingTimeType}
          setEditingTimeType={setEditingTimeType}
          onTimeChange={handleTimeChange}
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
          isTimePickerOpen={isTimePickerOpen}
          setIsTimePickerOpen={setIsTimePickerOpen}
          editingTimeType={editingTimeType}
          setEditingTimeType={setEditingTimeType}
          onTimeChange={handleTimeChange}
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
                  <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Day &amp; Time</div>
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

      {rowPopoverOpen && (
        <div className="fixed top-20 right-6 z-50">
          <div className="bg-[#131C31] border border-white/10 rounded-2xl shadow-2xl p-1 w-64">
            <button
              type="button"
              onClick={() => setRowPopoverOpen(false)}
              className="absolute top-2 right-2 p-1 rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition"
            >
              <X size={16} />
            </button>
            <button
              type="button"
              onClick={handleAddEarliestRow}
              className="w-full text-left text-xs text-emerald-400 font-bold py-2 px-3 hover:bg-emerald-500/10 rounded-lg transition"
            >
              <span className="mr-1">^</span> Add earliest row
            </button>
            <button
              type="button"
              onClick={handleDeleteEarliestRow}
              className="w-full text-left text-xs text-rose-400 font-bold py-2 px-3 hover:bg-rose-500/10 rounded-lg transition"
            >
              <span className="mr-1">v</span> Delete earliest row
            </button>
            <button
              type="button"
              onClick={handleAddLatestRow}
              className="w-full text-left text-xs text-emerald-400 font-bold py-2 px-3 hover:bg-emerald-500/10 rounded-lg transition"
            >
              <span className="mr-1">v</span> Add latest row
            </button>
            <button
              type="button"
              onClick={handleDeleteLatestRow}
              className="w-full text-left text-xs text-rose-400 font-bold py-2 px-3 hover:bg-rose-500/10 rounded-lg transition"
            >
              <span className="mr-1">^</span> Delete latest row
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
