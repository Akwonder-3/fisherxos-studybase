import {} from 'react';
import { Calendar, Plus } from 'lucide-react';

const StudySpace = () => {
  const schedule = [
    { time: "08:00 AM", task: "Anatomy & Physiology", category: "Core" },
    { time: "10:30 AM", task: "Pharmacology Quiz", category: "Exam Prep" },
    { time: "02:00 PM", task: "Clinical Practice", category: "Lab" },
    { time: "04:30 PM", task: "Research Review", category: "Research" },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Study Space</h1>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-indigo-700 transition shadow-md">
          <Plus size={20} />
          <span>Add Session</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center space-x-2 text-slate-500 bg-slate-50">
           <Calendar size={20} />
           <span className="font-bold text-slate-700 uppercase tracking-wide text-sm">Today's Timetable</span>
        </div>
        <div className="divide-y divide-slate-50">
          {schedule.map((item, index) => (
            <div key={index} className="p-6 flex items-center justify-between hover:bg-indigo-50/30 transition group">
              <div className="flex items-center space-x-8">
                <span className="text-slate-400 font-mono w-24">{item.time}</span>
                <div>
                   <h4 className="font-bold text-slate-800 group-hover:text-indigo-700 transition">{item.task}</h4>
                   <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">{item.category}</span>
                </div>
              </div>
              <button className="text-slate-400 hover:text-indigo-600 font-medium text-sm">Edit Details</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudySpace;
