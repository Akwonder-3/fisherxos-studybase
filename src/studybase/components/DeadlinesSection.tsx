import React, { useState } from 'react';
import { Clock, CheckCircle2, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { format, differenceInDays, isToday, isPast } from 'date-fns';

interface Deadline {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
}

export const DeadlinesSection: React.FC = () => {
  const [deadlines, setDeadlines] = useState<Deadline[]>([
    { id: '1', title: 'Pathology Quiz', course: 'NURS 301', dueDate: new Date().toISOString(), priority: 'High', completed: false },
    { id: '2', title: 'Care Plan Report', course: 'NURS 305', dueDate: new Date(Date.now() + 86400000 * 2).toISOString(), priority: 'Medium', completed: false },
  ]);

  const toggleComplete = (id: string) => {
    setDeadlines(prev => prev.map(d => d.id === id ? { ...d, completed: !d.completed } : d));
  };

  const getStatusBadge = (date: string, completed: boolean) => {
    if (completed) return <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">Completed</span>;
    const d = new Date(date);
    if (isPast(d) && !isToday(d)) return <span className="text-xs bg-rose-500/20 text-rose-400 px-2 py-0.5 rounded-full flex items-center gap-1"><AlertCircle size={10}/> Overdue</span>;
    if (isToday(d)) return <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">Due Today</span>;
    const diff = differenceInDays(d, new Date());
    return <span className="text-xs bg-slate-500/20 text-slate-400 px-2 py-0.5 rounded-full">Due in {diff}d</span>;
  };

  return (
    <section className="bg-[#131C31] rounded-2xl border border-white/10 overflow-hidden shadow-xl">
      <div className="p-4 bg-[#0B1120]/50 border-b border-white/10 flex justify-between items-center">
        <h3 className="font-bold flex items-center gap-2">
          <Clock className="text-[#EAB308]" size={18} />
          Deadlines & Tasks
        </h3>
        <button className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-[#EAB308] transition">
          <Plus size={18} />
        </button>
      </div>

      <div className="p-4 space-y-3">
        {deadlines.length === 0 ? (
          <p className="text-center text-slate-500 text-sm py-4">No upcoming deadlines. Chill mode on! 🏖️</p>
        ) : (
          deadlines.map(deadline => (
            <div key={deadline.id} className={`group flex items-center gap-3 p-3 rounded-xl border transition ${deadline.completed ? 'bg-[#0B1120]/30 border-white/5 opacity-60' : 'bg-[#0B1120]/50 border-white/10 hover:border-[#EAB308]/30'}`}>
              <button 
                onClick={() => toggleComplete(deadline.id)}
                className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${deadline.completed ? 'bg-emerald-500 border-emerald-500 text-[#0B1120]' : 'border-slate-500 hover:border-[#EAB308]'}`}
              >
                {deadline.completed && <CheckCircle2 size={16} />}
              </button>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className={`font-bold text-sm truncate ${deadline.completed ? 'line-through' : ''}`}>{deadline.title}</h4>
                  {deadline.priority === 'High' && !deadline.completed && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>}
                </div>
                <div className="flex items-center gap-3 text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                  <span>{deadline.course}</span>
                  <span>•</span>
                  <span>{format(new Date(deadline.dueDate), 'MMM dd')}</span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5">
                {getStatusBadge(deadline.dueDate, deadline.completed)}
                <button className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-3 bg-[#0B1120]/30 text-center">
        <button className="text-xs font-bold text-[#EAB308] hover:underline uppercase tracking-widest">View All Calendar</button>
      </div>
    </section>
  );
};
