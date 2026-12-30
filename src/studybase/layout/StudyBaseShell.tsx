import React, { useState } from 'react';
import { LayoutDashboard, Calendar, BookOpen, Video, FileText, FlaskConical, Award, TrendingUp, UserCircle, Menu, X, Sun, Moon, Wifi, Radio, Download, Upload, GraduationCap } from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { StudyBuddyWidget } from '../components/StudyBuddyWidget';

export type ViewTab = 'overview' | 'timetable' | 'study-space' | 'video-library' | 'note-pad' | 'research' | 'exam-simulator' | 'progress' | 'profile';

export const StudyBaseShell: React.FC<{ children: React.ReactNode; currentTab: ViewTab; onSelectTab: (tab: ViewTab) => void }> = ({ children, currentTab, onSelectTab }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { theme, setTheme, cellularSync, setCellularSync, wifiSync, setWifiSync, userProfile, exportBackupJson, importBackupJson } = useStudyBase();

  const navItems: { id: ViewTab; label: string; icon: React.ReactNode; category: string }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={20} />, category: 'CATEGORY 1 • DASHBOARD' },
    { id: 'timetable', label: 'Timetable', icon: <Calendar size={20} />, category: 'CATEGORY 1 • DASHBOARD' },
    { id: 'study-space', label: 'Study Space', icon: <BookOpen size={20} />, category: 'CATEGORY 2 • NOTE PAD' },
    { id: 'video-library', label: 'Video Library', icon: <Video size={20} />, category: 'CATEGORY 2 • NOTE PAD' },
    { id: 'note-pad', label: 'Note Pad', icon: <FileText size={20} />, category: 'CATEGORY 2 • NOTE PAD' },
    { id: 'research', label: 'Research Lab', icon: <FlaskConical size={20} />, category: 'CATEGORY 3 • RESEARCH & EXAMS' },
    { id: 'exam-simulator', label: 'Exam Simulator', icon: <Award size={20} />, category: 'CATEGORY 3 • RESEARCH & EXAMS' },
    { id: 'progress', label: 'Progress & Analytics', icon: <TrendingUp size={20} />, category: 'CATEGORY 3 • RESEARCH & EXAMS' },
    { id: 'profile', label: 'Student Profile', icon: <UserCircle size={20} />, category: 'CATEGORY 4 • SETTINGS' },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => { if (event.target?.result) importBackupJson(event.target.result as string); };
    reader.readAsText(file);
  };

  return (
    <div className={`min-h-screen flex max-w-[100vw] overflow-x-hidden box-border ${theme === 'dark' ? 'bg-[#0B1120] text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      {isSidebarOpen && <div onClick={() => setIsSidebarOpen(false)} className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden" />}
      
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 ${theme === 'dark' ? 'bg-[#131C31] border-r border-white/10' : 'bg-white border-r border-slate-200'} transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-200 ease-in-out flex flex-col`}>
        <div className="p-6 border-b border-inherit flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#EAB308] text-[#0B1120] rounded-xl font-bold"><GraduationCap size={24} /></div>
            <div><h1 className="font-extrabold text-lg tracking-tight">StudyBase</h1><p className="text-xs text-slate-400">Study Studio • Ghana</p></div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-inherit p-1"><X size={20} /></button>
        </div>

        <div className="p-4 m-4 rounded-xl bg-[#0B1120]/40 border border-white/5">
          <p className="text-xs font-semibold text-[#EAB308]">{userProfile.institution}</p>
          <p className="text-sm font-bold truncate">{userProfile.name}</p>
          <p className="text-xs text-slate-400">{userProfile.level} • {userProfile.semester}</p>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item, idx) => {
            const showCategory = idx === 0 || navItems[idx - 1].category !== item.category;
            return (
              <React.Fragment key={item.id}>
                {showCategory && (
                  <div className="pt-4 pb-1.5 px-3 text-[10px] font-extrabold tracking-widest text-[#EAB308] uppercase opacity-90">
                    {item.category}
                  </div>
                )}
                <button 
                  onClick={() => { onSelectTab(item.id); setIsSidebarOpen(false); }} 
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition ${currentTab === item.id ? 'bg-[#EAB308] text-[#0B1120] shadow-lg font-bold' : theme === 'dark' ? 'text-slate-300 hover:bg-white/5' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                  {item.icon}<span>{item.label}</span>
                </button>
              </React.Fragment>
            );
          })}
        </nav>

        <header className={`h-16 sticky top-0 z-30 flex items-center justify-between px-6 border-b ${theme === 'dark' ? 'bg-[#0B1120]/90 border-white/10 backdrop-blur-md' : 'bg-white/90 border-slate-200 backdrop-blur-md'}`}>
          <div className="flex items-center space-x-4">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10"><Menu size={22} /></button>
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-[#EAB308] text-[#0B1120] rounded-lg font-bold"><GraduationCap size={18} /></div>
              <div>
                <h2 className="text-sm md:text-base font-extrabold tracking-tight">StudyBase</h2>
                <p className="text-[10px] text-[#EAB308] font-bold tracking-widest uppercase">STUDY STUDIO</p>
              </div>
            </div>
          </div>
          <button 
            onClick={() => onSelectTab('profile')}
            className="flex items-center gap-2 bg-[#131C31] hover:bg-[#1f2c4d] border border-white/10 px-3 py-1.5 rounded-full shadow-md transition"
          >
            <div className="w-7 h-7 rounded-full bg-[#EAB308] text-[#0B1120] font-black text-xs flex items-center justify-center shadow">
              {(userProfile.name ? userProfile.name.split(' ')[0] : 'S').slice(0, 2).toUpperCase()}
            </div>
            <span className="text-xs font-bold text-slate-200 hidden sm:inline">Hi, {userProfile.name ? userProfile.name.split(' ')[0] : 'Scholar'}</span>
          </button>
        </header>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <button key={item.id} onClick={() => { onSelectTab(item.id); setIsSidebarOpen(false); }} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition ${currentTab === item.id ? 'bg-[#EAB308] text-[#0B1120] shadow-lg font-bold' : theme === 'dark' ? 'text-slate-300 hover:bg-white/5' : 'text-slate-600 hover:bg-slate-100'}`}>
              {item.icon}<span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-inherit space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 px-2">
            <span>Theme</span>
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 flex items-center gap-1">
              {theme === 'dark' ? <Sun size={16} className="text-[#EAB308]" /> : <Moon size={16} className="text-indigo-900" />}
              {theme === 'dark' ? 'Midnight' : 'Light'}
            </button>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 px-2">
            <span className="flex items-center gap-1"><Radio size={14} /> Cellular</span>
            <button onClick={() => setCellularSync(!cellularSync)} className={`w-9 h-5 flex items-center rounded-full p-1 transition ${cellularSync ? 'bg-[#10B981]' : 'bg-slate-600'}`}><div className={`bg-white w-3.5 h-3.5 rounded-full shadow-md transform transition ${cellularSync ? 'translate-x-4' : 'translate-x-0'}`} /></button>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 px-2">
            <span className="flex items-center gap-1"><Wifi size={14} /> Wi-Fi Sync</span>
            <button onClick={() => setWifiSync(!wifiSync)} className={`w-9 h-5 flex items-center rounded-full p-1 transition ${wifiSync ? 'bg-[#10B981]' : 'bg-slate-600'}`}><div className={`bg-white w-3.5 h-3.5 rounded-full shadow-md transform transition ${wifiSync ? 'translate-x-4' : 'translate-x-0'}`} /></button>
          </div>
          <div className="pt-2 flex gap-2">
            <button onClick={exportBackupJson} className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold flex items-center justify-center gap-1"><Download size={14} /> Backup</button>
            <label className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"><Upload size={14} /> Restore<input type="file" accept=".json" onChange={handleFileUpload} className="hidden" /></label>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col md:pl-72">
        <header className={`h-16 sticky top-0 z-30 flex items-center justify-between px-6 border-b ${theme === 'dark' ? 'bg-[#0B1120]/80 border-white/10 backdrop-blur-md' : 'bg-white/80 border-slate-200 backdrop-blur-md'}`}>
          <div className="flex items-center space-x-4">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10"><Menu size={22} /></button>
            <h2 className="text-lg font-bold">StudyBase — Study Studio</h2>
          </div>
          <div className="w-9 h-9 rounded-full bg-[#EAB308] text-[#0B1120] font-bold flex items-center justify-center shadow-md">{userProfile.name.slice(0, 2).toUpperCase()}</div>
        </header>
        <main className="flex-1 min-w-0 w-full max-w-[100vw] overflow-x-hidden px-3 sm:px-6 py-4 box-border">{children}</main>
        <StudyBuddyWidget />
      </div>
    </div>
  );
};
