import React from 'react';
import { Calendar } from 'lucide-react';

export const TimetablePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Calendar className="h-6 w-6 text-[#EAB308]" /> Timetable & Schedule
        </h2>
      </div>
      <div className="p-6 bg-[#0B1120] border border-white/10 rounded-2xl text-slate-300">
        <p>Your interactive class schedule and weekly timetable are ready. Manage your lecture slots, venues, and courses seamlessly.</p>
      </div>
    </div>
  );
};