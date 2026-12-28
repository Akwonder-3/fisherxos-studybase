import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, Edit3, Clock, BookOpen, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { format, differenceInDays, isToday, isPast } from 'date-fns';
import { useStudyBase } from '../context/StudyBaseContext';

interface ClassBlock {
  id: string;
  day: string;
  timeSlot: string;
  courseCode: string;
  courseTitle: string;
  venue: string;
  lecturer?: string;
  color?: string;
}

const DEFAULT_CLASSES: ClassBlock[] = [
  { id: '1', day: 'Monday', timeSlot: '08:00', courseCode: 'NUR 301', courseTitle: 'Pathophysiology & Adult Health', venue: 'Nursing Hall A', color: 'gold' },
  { id: '2', day: 'Monday', timeSlot: '10:00', courseCode: 'NUR 303', courseTitle: 'Pharmacology in Nursing Care', venue: 'Lab 2', color: 'emerald' },
  { id: '3', day: 'Tuesday', timeSlot: '09:00', courseCode: 'NUR 305', courseTitle: 'Obstetric & Midwifery Practice', venue: 'Skills Lab 1', color: 'sky' },
  { id: '4', day: 'Wednesday', timeSlot: '13:00', courseCode: 'NUR 307', courseTitle: 'Biostatistics & Research', venue: 'IT Room 4', color: 'purple' },
  { id: '5', day: 'Thursday', timeSlot: '08:00', courseCode: 'NUR 309', courseTitle: 'Clinical Practicum & Ward', venue: 'Korle-Bu Hospital', color: 'rose' },
  { id: '6', day: 'Friday', timeSlot: '10:00', courseCode: 'NUR 311', courseTitle: 'Public Health & Epidemiology', venue: 'Auditorium B', color: 'amber' },
];

const DEFAULT_TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const COLOR_OPTIONS = [
  { id: 'gold', name: 'Gold', bg: 'bg-amber-500/20', border: 'border-amber-500/40', text: 'text-amber-300', dot: 'bg-amber-400' },
  { id: 'emerald', name: 'Emerald', bg: 'bg-emerald-500/20', border: 'border-emerald-500/40', text: 'text-emerald-300', dot: 'bg-emerald-400' },
  { id: 'sky', name: 'Sky Blue', bg: 'bg-sky-500/20', border: 'border-sky-500/40', text: 'text-sky-300', dot: 'bg-sky-400' },
  { id: 'rose', name: 'Rose', bg: 'bg-rose-500/20', border: 'border-rose-500/40', text: 'text-rose-300', dot: 'bg-rose-400' },
  { id: 'purple', name: 'Purple', bg: 'bg-purple-500/20', border: 'border-purple-500/40', text: 'text-purple-300', dot: 'bg-purple-400' },
  { id: 'amber', name: 'Amber', bg: 'bg-orange-500/20', border: 'border-orange-500/40', text: 'text-orange-300', dot: 'bg-orange-400' },
];

export const TimetablePage: React.FC = () => {
  const [classes, setClasses] = useState<ClassBlock[]>(() => {
    const saved = localStorage.getItem('studybase_v1_timetable');
    if (saved) { try { return JSON.parse(saved); } catch { return DEFAULT_CLASSES; } }
    return DEFAULT_CLASSES;
  });

  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [selectedDayTab, setSelectedDayTab] = useState<string>('Monday');

  const [newDay, setNewDay] = useState<string>('Monday');
  const [newTimeSlot, setNewTimeSlot] = useState<string>('08:00 AM - 10:00 AM');
  const [newCourseCode, setNewCourseCode] = useState<string>('NUR 315');
  const [newCourseTitle, setNewCourseTitle] = useState<string>('Medical Surgical Nursing');
  const [newVenue, setNewVenue] = useState<string>('Lecture Hall 3');
  const [newLecturer, setNewLecturer] = useState<string>('Dr. Serwaa Akoto');

  useEffect(() => {
    localStorage.setItem('studybase_v1_timetable', JSON.stringify(classes));
  }, [classes]);

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseCode.trim() || !newCourseTitle.trim()) return;
    setClasses([...classes, { id: 'c_' + Date.now(), day: newDay, timeSlot: newTimeSlot, courseCode: newCourseCode, courseTitle: newCourseTitle, venue: newVenue, lecturer: newLecturer }]);
    setIsAddModalOpen(false);
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-16">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-[#131C31] to-[#0B1120] p-6 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-[#EAB308] text-[#0B1120] rounded-2xl shadow-lg"><Calendar size={32} /></div>
          <div>
            <span className="text-[10px] font-extrabold text-[#EAB308] uppercase tracking-widest">CATEGORY 1 • DASHBOARD</span>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">Timetable & Deadlines</h1>
            <p className="text-slate-400 text-sm mt-1">Interactive Monday–Friday hourly class grid and deadline tracker.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsEditMode(!isEditMode)} className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition ${isEditMode ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-200 border border-white/10'}`}>
            <Edit3 size={16} /> {isEditMode ? 'Done Editing' : 'Edit Grid'}
          </button>
          <button onClick={() => setIsAddModalOpen(true)} className="px-5 py-2.5 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl hover:bg-yellow-400 transition shadow-lg flex items-center gap-2 text-xs">
            <Plus size={16} /> Add Class Block
          </button>
        </div>
      </div>

      <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10">
          {daysOfWeek.map(day => (
            <button key={day} onClick={() => setSelectedDayTab(day)} className={`px-5 py-2.5 rounded-2xl font-bold text-xs transition ${selectedDayTab === day ? 'bg-[#EAB308] text-[#0B1120] shadow-md' : 'bg-[#0B1120] text-slate-400 border border-white/5'}`}>
              {day}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Clock className="text-[#EAB308]" size={18} /> {selectedDayTab} Schedule
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classes.filter(c => c.day === selectedDayTab).length === 0 ? (
              <div className="col-span-full py-12 text-center text-slate-500 text-xs bg-[#0B1120] rounded-2xl">No classes on {selectedDayTab}.</div>
            ) : (
              classes.filter(c => c.day === selectedDayTab).map(block => (
                <div key={block.id} className="bg-[#0B1120] border border-white/10 p-5 rounded-2xl space-y-3 relative group shadow-lg">
                  <div className="flex items-start justify-between">
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 bg-[#EAB308]/10 text-[#EAB308] rounded-lg">{block.timeSlot}</span>
                    {isEditMode && (
                      <button onClick={() => setClasses(classes.filter(c => c.id !== block.id))} className="p-1 bg-rose-500/20 text-rose-300 rounded-lg"><Trash2 size={14} /></button>
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-400">{block.courseCode}</span>
                    <h3 className="font-black text-base text-slate-100">{block.courseTitle}</h3>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/5">
                    <span>🏛️ {block.venue}</span>
                    <span className="text-slate-300 font-medium">👨‍🏫 {block.lecturer}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <DeadlinesSection />

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2"><BookOpen className="text-[#EAB308]" size={20} /> Add Class Block</h3>
            <form onSubmit={handleAddClass} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Day</label>
                  <select value={newDay} onChange={e => setNewDay(e.target.value)} className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100">
                    {daysOfWeek.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Time Slot</label>
                  <select
                    value={formTimeSlot}
                    onChange={e => setFormTimeSlot(e.target.value)}
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none font-mono"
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
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Course Title</label>
                  <input
                    type="text"
                    value={formCourseTitle}
                    onChange={e => setFormCourseTitle(e.target.value)}
                    placeholder="e.g. Pathophysiology"
                    required
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">Venue</label>
                  <input
                    type="text"
                    value={formVenue}
                    onChange={e => setFormVenue(e.target.value)}
                    placeholder="e.g. Lecture Hall 3"
                    className="w-full bg-[#0B1120] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Lecturer</label>
                  <input type="text" value={newLecturer} onChange={e => setNewLecturer(e.target.value)} className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100" />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-3 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs">Save Block</button>
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-5 py-3 bg-white/5 text-slate-300 text-xs rounded-xl">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
