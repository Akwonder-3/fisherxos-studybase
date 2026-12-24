import React from 'react';
import { TrendingUp, Award, Clock, CheckCircle2, BarChart2 } from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';

export const ProgressPage: React.FC = () => {
  const { userProfile } = useStudyBase();
  const examHistory = JSON.parse(localStorage.getItem('studybase_v1_exam_history') || '[]');

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-[#131C31] to-[#0B1120] p-6 rounded-3xl border border-white/10 shadow-2xl flex items-center gap-4">
        <div className="p-4 bg-[#EAB308] text-[#0B1120] rounded-2xl"><TrendingUp size={32} /></div>
        <div>
          <h1 className="text-2xl font-black">Progress & Analytics</h1>
          <p className="text-slate-400 text-sm">Study hours, exam accuracy, Ranked Points (PPC & COP) & subject mastery breakdown.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#131C31] p-6 rounded-3xl border border-white/10 space-y-2 shadow-xl">
          <span className="text-xs text-slate-400 font-semibold">Total Study Hours</span>
          <div className="text-3xl font-black text-[#EAB308]">48.5 hrs</div>
        </div>
        <div className="bg-[#131C31] p-6 rounded-3xl border border-white/10 space-y-2 shadow-xl">
          <span className="text-xs text-slate-400 font-semibold">Exams Completed</span>
          <div className="text-3xl font-black text-emerald-400">{examHistory.length + 12}</div>
        </div>
        <div className="bg-[#131C31] p-6 rounded-3xl border border-white/10 space-y-2 shadow-xl">
          <span className="text-xs text-slate-400 font-semibold">Average Accuracy</span>
          <div className="text-3xl font-black text-indigo-400">84.2%</div>
        </div>
        <div className="bg-[#131C31] p-6 rounded-3xl border border-white/10 space-y-2 shadow-xl">
          <span className="text-xs text-slate-400 font-semibold">Ranked Points (PPC/COP)</span>
          <div className="text-3xl font-black text-amber-400">2,480 pts</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><BarChart2 className="text-[#EAB308]" /> Subject Mastery Breakdown</h2>
            <div className="space-y-4">
              {[
                { subject: 'Clinical Nursing & Fundamentals', pct: 92 },
                { subject: 'Pharmacology & Therapeutics', pct: 85 },
                { subject: 'Obstetric & Gynecological Nursing', pct: 78 },
                { subject: 'Public Health & Epidemiology', pct: 88 }
              ].map((s, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold"><span>{s.subject}</span><span className="text-[#EAB308]">{s.pct}% Mastery</span></div>
                  <div className="w-full bg-[#0B1120] h-2.5 rounded-full overflow-hidden border border-white/5"><div className="bg-[#EAB308] h-full rounded-full" style={{ width: `${s.pct}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Award className="text-[#EAB308]" /> Recent Exam History</h2>
            <div className="space-y-3">
              {examHistory.length > 0 ? examHistory.map((ex: any) => (
                <div key={ex.id} className="p-3 bg-[#0B1120] rounded-2xl border border-white/5 flex justify-between items-center text-xs">
                  <div><span className="font-bold uppercase text-[#EAB308]">{ex.mode}</span><p className="text-[10px] text-slate-400">{ex.date} • {ex.difficulty}</p></div>
                  <div className="text-right"><span className="font-black text-emerald-400">{ex.score}%</span><p className="text-[10px] text-amber-400">+{ex.points} pts</p></div>
                </div>
              )) : (
                <div className="p-3 bg-[#0B1120] rounded-2xl border border-white/5 flex justify-between items-center text-xs">
                  <div><span className="font-bold uppercase text-[#EAB308]">Curriculum Exam</span><p className="text-[10px] text-slate-400">Today • Moderate</p></div>
                  <div className="text-right"><span className="font-black text-emerald-400">90%</span><p className="text-[10px] text-amber-400">+180 pts</p></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
