import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Plus, Trash2, Edit3, BookOpen, X, Grid, MapPin, User, ChevronDown } from 'lucide-react';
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
  color?: string;
}

const DEFAULT_TIME_SLOTS = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'
];

const ALL_TIME_OPTIONS = [
  '06:00 AM', '06:30 AM', '07:00 AM', '07:30 AM', '08:00 AM', '08:30 AM',
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
  '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
  '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM', '08:00 PM', '08:30 PM',
  '09:00 PM', '09:30 PM', '10:00 PM'
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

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


export const TimetablePage: React.FC = () => {
  useStudyBase();
  const [classes, setClasses] = useState<ClassBlock[]>(() => {
    const saved = localStorage.getItem('studybase_v1_timetable');
    if (saved) { try { return JSON.parse(saved); } catch { return DEFAULT_CLASSES; } }
    return DEFAULT_CLASSES;
  });

  const [timeSlots, setTimeSlots] = useState<string[]>(() => {
    const saved = localStorage.getItem('studybase_v1_timeslots');
    if (saved) { try { return JSON.parse(saved); } catch { return DEFAULT_TIME_SLOTS; } }
    return DEFAULT_TIME_SLOTS;
  });

  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  const [formDay, setFormDay] = useState<string>('Monday');
  const [formTimeSlot, setFormTimeSlot] = useState<string>('08:00 AM');
  const [formCourseCode, setFormCourseCode] = useState<string>('NUR 315');
  const [formCourseTitle, setFormCourseTitle] = useState<string>('Medical Surgical Nursing II');
  const [formVenue, setFormVenue] = useState<string>('Lecture Hall 3');
  const [formLecturer, setFormLecturer] = useState<string>('Dr. Serwaa Akoto');
  const [formColor, setFormColor] = useState<string>('gold');

  useEffect(() => {
    localStorage.setItem('studybase_v1_timetable', JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem('studybase_v1_timeslots', JSON.stringify(timeSlots));
  }, [timeSlots]);

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCourseCode.trim() || !formCourseTitle.trim()) return;
    const newBlock: ClassBlock = {
      id: 'cb_' + Date.now(),
      day: formDay,
      timeSlot: formTimeSlot,
      courseCode: formCourseCode,
      courseTitle: formCourseTitle,
      venue: formVenue,
      lecturer: formLecturer,
      color: formColor
    };
    setClasses([...classes, newBlock]);
    setIsAddModalOpen(false);
  };

  const handleDeleteBlock = (id: string) => {
    setClasses(classes.filter(c => c.id !== id));
  };

  const handleAddRow = () => {
    const nextHourNum = timeSlots.length + 8;
    const timeStr = nextHourNum < 12 ? `${String(nextHourNum).padStart(2, '0')}:00 AM` : `${String(nextHourNum === 12 ? 12 : nextHourNum - 12).padStart(2, '0')}:00 PM`;
    if (!timeSlots.includes(timeStr)) {
      setTimeSlots([...timeSlots, timeStr]);
    }
  };

  const handleRemoveRow = () => {
    if (timeSlots.length > 3) {
      const last = timeSlots[timeSlots.length - 1];
      setTimeSlots(timeSlots.slice(0, -1));
      setClasses(classes.filter(c => c.timeSlot !== last));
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
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl hover:bg-yellow-400 transition shadow-lg flex items-center gap-2 text-xs"
          >
            <Plus size={16} /> + Add block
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

        <div className="overflow-x-auto pb-4">
          <table className="w-full border-collapse min-w-[750px]">
            <thead>
              <tr className="border-b border-white/10 text-left">
                <th className="p-3 text-[11px] font-extrabold text-[#EAB308] uppercase tracking-wider w-24">TIME</th>
                {DAYS.map(day => (
                  <th key={day} className="p-3 text-[11px] font-extrabold text-slate-300 uppercase tracking-wider">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {timeSlots.map(time => (
                <tr key={time} className="hover:bg-white/[0.02] transition">
                  <td className="p-3 font-mono text-xs font-bold text-slate-400 align-top">{time}</td>
                  {DAYS.map(day => {
                    const matchingClasses = classes.filter(c => c.day === day && c.timeSlot === time);
                    return (
                      <td key={day} className="p-2.5 align-top">
                        {matchingClasses.map(block => {
                          const style = COLOR_MAP[block.color || 'gold'] || COLOR_MAP['gold'];
                          return (
                            <div
                              key={block.id}
                              className={`p-3 rounded-2xl border ${style.bg} ${style.border} space-y-1.5 relative group shadow-sm transition hover:scale-[1.01]`}
                            >
                              <div className="flex items-center justify-between">
                                <span className={`text-[10px] font-black uppercase tracking-wider ${style.text}`}>
                                  {block.courseCode}
                                </span>
                                {isEditMode && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteBlock(block.id)}
                                    className="p-1 bg-rose-500/20 text-rose-300 rounded-lg hover:bg-rose-500/40 transition"
                                    title="Remove block"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                )}
                              </div>
                              <p className="font-bold text-xs text-slate-100 line-clamp-2">{block.courseTitle}</p>
                              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/5">
                                <span>🏛️ {block.venue}</span>
                                {block.lecturer && <span className="truncate max-w-[90px]">👨‍🏫 {block.lecturer}</span>}
                              </div>
                            </div>
                          );
                        })}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DeadlinesSection />

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <BookOpen className="text-[#EAB308]" size={20} /> Add Class Block
              </h3>
              <button type="button" onClick={() => setIsAddModalOpen(false)} className="p-1.5 bg-white/5 text-slate-400 hover:text-white rounded-xl">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddBlock} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Day</label>
                  <select
                    value={formDay}
                    onChange={e => setFormDay(e.target.value)}
                    className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                  >
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Time Slot</label>
                  <select
                    value={formTimeSlot}
                    onChange={e => setFormTimeSlot(e.target.value)}
                    className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-mono focus:border-[#EAB308] focus:outline-none"
                  >
                    {timeSlots.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Course Code</label>
                  <input
                    type="text"
                    value={formCourseCode}
                    onChange={e => setFormCourseCode(e.target.value)}
                    placeholder="e.g. NUR 301"
                    required
                    className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 font-mono focus:border-[#EAB308] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Course Title</label>
                  <input
                    type="text"
                    value={formCourseTitle}
                    onChange={e => setFormCourseTitle(e.target.value)}
                    placeholder="e.g. Adult Health"
                    required
                    className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Venue / Hall</label>
                  <input
                    type="text"
                    value={formVenue}
                    onChange={e => setFormVenue(e.target.value)}
                    placeholder="e.g. Nursing Hall A"
                    className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Lecturer</label>
                  <input
                    type="text"
                    value={formLecturer}
                    onChange={e => setFormLecturer(e.target.value)}
                    placeholder="e.g. Dr. Akoto"
                    className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Color Pill Theme</label>
                <div className="flex gap-2">
                  {Object.keys(COLOR_MAP).map(colorKey => (
                    <button
                      key={colorKey}
                      type="button"
                      onClick={() => setFormColor(colorKey)}
                      className={`w-8 h-8 rounded-full ${COLOR_MAP[colorKey].dot} border-2 transition ${formColor === colorKey ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5 pt-3">
                <button type="submit" className="flex-1 py-3 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs hover:bg-yellow-400 transition shadow-lg">
                  Save Block
                </button>
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-5 py-3 bg-white/5 text-slate-300 hover:text-white text-xs rounded-xl transition">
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
