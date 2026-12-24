import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  BookOpen, 
  FileText, 
  FlaskConical, 
  Award,
  ArrowRight,
  TrendingUp,
  MessageSquare,
  Clock
} from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { DeadlinesSection } from '../components/DeadlinesSection';
import { ViewTab } from '../layout/StudyBaseShell';

export const OverviewPage: React.FC<{ onNavigate: (tab: ViewTab) => void }> = ({ onNavigate }) => {
  const { userProfile, aiQuotaUsed, aiQuotaMax } = useStudyBase();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const stats = [
    { label: 'Study Hours', value: '12.5h', icon: <Clock size={16}/>, color: 'text-indigo-400' },
    { label: 'Deadlines', value: '3', icon: <TrendingUp size={16}/>, color: 'text-rose-400' },
    { label: 'AI Messages', value: `${aiQuotaUsed}/${aiQuotaMax}`, icon: <MessageSquare size={16}/>, color: 'text-emerald-400' },
  ];

  const quickLaunch = [
    { id: 'timetable', label: 'Timetable', icon: <Calendar size={24}/>, desc: 'Your weekly class schedule' },
    { id: 'study-space', label: 'Study Space', icon: <BookOpen size={24}/>, desc: 'Resources & materials' },
    { id: 'note-pad', label: 'Note Pad', icon: <FileText size={24}/>, desc: 'Organize your thoughts' },
    { id: 'research', label: 'Research', icon: <FlaskConical size={24}/>, desc: 'Scientific inquiry' },
    { id: 'exam-simulator', label: 'Exam Sim', icon: <Award size={24}/>, desc: 'Practice and excel' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">
            {getGreeting()}, <span className="text-[#EAB308]">{userProfile.name.split(' ')[0]}</span>!
          </h1>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#EAB308]/10 text-[#EAB308] text-xs font-bold uppercase tracking-widest border border-[#EAB308]/20">
              {userProfile.level}
            </span>
            <span className="text-slate-400 text-sm font-medium">
              {userProfile.faculty} • {userProfile.semester}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {stats.map((stat, i) => (
            <div key={i} className="bg-[#131C31] border border-white/10 p-3 rounded-2xl min-w-[100px] shadow-lg">
              <div className={`flex items-center gap-2 text-xs font-bold mb-1 ${stat.color} opacity-80 uppercase tracking-tighter`}>
                {stat.icon} {stat.label}
              </div>
              <div className="text-xl font-black">{stat.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Launch Cards */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <LayoutDashboard className="text-[#EAB308]" size={20} />
              Quick Launch
            </h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickLaunch.map((card) => (
              <button
                key={card.id}
                onClick={() => onNavigate(card.id as ViewTab)}
                className="group p-5 bg-[#131C31] border border-white/10 rounded-2xl text-left hover:border-[#EAB308]/50 transition-all duration-300 shadow-xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all">
                  <ArrowRight size={20} className="text-[#EAB308]" />
                </div>
                <div className="p-3 bg-[#0B1120] text-[#EAB308] w-fit rounded-xl mb-4 group-hover:scale-110 transition-transform">
                  {card.icon}
                </div>
                <h3 className="font-bold text-lg mb-1">{card.label}</h3>
                <p className="text-slate-400 text-sm">{card.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Deadlines Sidebar */}
        <div className="space-y-6">
          <DeadlinesSection />
          
          {/* Daily Tip Card */}
          <div className="bg-gradient-to-br from-[#EAB308] to-yellow-600 p-5 rounded-2xl text-[#0B1120] shadow-2xl">
            <h3 className="font-black text-sm uppercase tracking-widest mb-2 opacity-80">Daily Study Tip</h3>
            <p className="font-bold italic">"Active recall is better than re-reading. Test yourself frequently to strengthen memory!"</p>
          </div>
        </div>
      </div>
    </div>
  );
};
