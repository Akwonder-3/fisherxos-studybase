import React, { useState, useEffect } from 'react';
import { UserCircle, Building2, ShieldCheck, Zap, CreditCard, Wifi, Smartphone, RefreshCw, Users, GraduationCap } from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import {
  GHANA_GOVERNING_COUNCILS,
  GHANA_INSTITUTIONS,
  GHANA_FACULTIES,
  ACADEMIC_LEVELS,
  ACADEMIC_SEMESTERS,
  GHS_TIERS
} from '../config/ghanaAcademics';

const NURSER_AUTO_KEY = 'studybase_v1_nurser_automation';
const NURSER_SOUND_KEY = 'studybase_v1_nurser_sound';
const NURSER_DEADLINE_KEY = 'studybase_v1_nurser_deadline';

type ApiStatus = 'idle' | 'online' | 'offline';


export const ProfilePage: React.FC = () => {
  const { userProfile, updateUserProfile, aiQuotaUsed, aiQuotaMax } = useStudyBase();

  const [selectedCouncil, setSelectedCouncil] = useState(localStorage.getItem('studybase_v1_council') || 'nmc');
  const [currentTier, setCurrentTier] = useState(localStorage.getItem('studybase_v1_ghs_tier') || 'free');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState('monthly_30');

  const [nurserAutomation, setNurserAutomation] = useState(localStorage.getItem(NURSER_AUTO_KEY) === 'true');
  const [nurserSound, setNurserSound] = useState(localStorage.getItem(NURSER_SOUND_KEY) === 'true');
  const [nurserDeadline, setNurserDeadline] = useState(localStorage.getItem(NURSER_DEADLINE_KEY) === 'true');

  const [customInstitution, setCustomInstitution] = useState('');
  const [customDepartment, setCustomDepartment] = useState('');
  const [selectedInstitution, setSelectedInstitution] = useState(userProfile.institution ? 'custom' : 'ug');
  const [selectedFaculty, setSelectedFaculty] = useState(userProfile.faculty ? 'custom' : 'health');
  const [selectedLevel, setSelectedLevel] = useState(userProfile.level || '300');
  const [selectedSemester, setSelectedSemester] = useState(userProfile.semester === 'Semester 1' ? 'sem1' : 'sem2');

  const [geminiStatus, setGeminiStatus] = useState<ApiStatus>('idle');
  const [youtubeStatus, setYoutubeStatus] = useState<ApiStatus>('idle');
  const [lastPing, setLastPing] = useState<string>('');
  const [isPinging, setIsPinging] = useState(false);

  useEffect(() => {
    const inst = GHANA_INSTITUTIONS.find(i => i.name === userProfile.institution);
    if (inst) setSelectedInstitution(inst.id);
    const fac = GHANA_FACULTIES.find(f => f.name === userProfile.faculty);
    if (fac) setSelectedFaculty(fac.id);
    if (userProfile.level) setSelectedLevel(userProfile.level.replace('Level ', ''));
  }, [userProfile.institution, userProfile.faculty, userProfile.level]);




  const saveNurserToggle = (key: string, value: boolean) => {
    localStorage.setItem(key, String(value));
  };

  const statusColor = (status: ApiStatus) => {
    if (status === 'online') return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
    if (status === 'offline') return 'bg-rose-500/10 text-rose-300 border-rose-500/30';
    return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
  };

  const statusLabel = (status: ApiStatus) => {
    if (status === 'online') return 'Online';
    if (status === 'offline') return 'Offline';
    return 'Idle';
  };

  const pingApi = async (key: string | undefined, testUrl: string, setter: (s: ApiStatus) => void) => {
    if (!key || key === 'your_gemini_key_here') {
      setter('offline');
      return;
    }
    setter('idle');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch(testUrl, { signal: controller.signal, cache: 'no-store' });
      setter(res.ok ? 'online' : 'offline');
    } catch {
      setter('offline');
    } finally {
      clearTimeout(timeout);
    }
  };

  const handlePingAll = async () => {
    setIsPinging(true);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastPing(`Last ping: ${now}`);
    await pingApi(import.meta.env.VITE_GEMINI_API_KEY, `https://generativelanguage.googleapis.com/v1beta/models?key=${import.meta.env.VITE_GEMINI_API_KEY}`, setGeminiStatus);
    await pingApi(import.meta.env.VITE_YOUTUBE_API_KEY, `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=1&q=studybase&key=${import.meta.env.VITE_YOUTUBE_API_KEY}`, setYoutubeStatus);
    setIsPinging(false);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-[#131C31] to-[#0B1120] p-6 rounded-3xl border border-white/10 shadow-2xl flex items-center gap-4">
        <div className="p-4 bg-[#EAB308] text-[#0B1120] rounded-2xl"><UserCircle size={32} /></div>
        <div>
          <h1 className="text-2xl font-black">Student Profile & Governing Council Hub</h1>
          <p className="text-slate-400 text-sm">Configure institution, academic program, licensure, automation & API status.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><UserCircle className="text-[#EAB308]" /> Full Name</h2>
            <input
              type="text"
              value={userProfile.name}
              onChange={e => updateUserProfile({ name: e.target.value })}
              className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-100 outline-none"
              placeholder="Enter full name"
            />
          </div>

          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Building2 className="text-[#EAB308]" /> Tertiary Institution</h2>
            <div className="space-y-3">
              <select
                value={selectedInstitution}
                onChange={e => { setSelectedInstitution(e.target.value); if (e.target.value !== 'custom') setCustomInstitution(''); }}
                className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
              >
                {GHANA_INSTITUTIONS.map(i => (
                  <option key={i.id} value={i.id}>{i.name}</option>
                ))}
                <option value="custom">Custom / Other Institution</option>
              </select>
              {selectedInstitution === 'custom' && (
                <input
                  type="text"
                  value={customInstitution}
                  onChange={e => setCustomInstitution(e.target.value)}
                  placeholder="Enter custom institution name"
                  className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><GraduationCap className="text-[#EAB308]" /> Faculty / Program</h2>
            <div className="space-y-3">
              <select
                value={selectedFaculty}
                onChange={e => { setSelectedFaculty(e.target.value); if (e.target.value !== 'custom') setCustomDepartment(''); }}
                className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
              >
                {GHANA_FACULTIES.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
                <option value="custom">Custom Faculty / Program</option>
              </select>
              {selectedFaculty === 'custom' && (
                <input
                  type="text"
                  value={customDepartment}
                  onChange={e => setCustomDepartment(e.target.value)}
                  placeholder="Enter custom faculty or department"
                  className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2"><Users className="text-[#EAB308]" /> Academic Level</h2>
              <div className="grid grid-cols-2 gap-2">
                {ACADEMIC_LEVELS.map(l => (
                  <button
                    key={l.id}
                    onClick={() => { setSelectedLevel(l.id); updateUserProfile({ level: l.name }); }}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition ${selectedLevel === l.id ? 'bg-[#EAB308] text-[#0B1120] border-[#EAB308]' : 'bg-[#0B1120] border-white/10 text-slate-300'}`}
                  >
                    {l.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2"><CreditCard className="text-[#EAB308]" /> Semester</h2>
              <div className="grid grid-cols-2 gap-2">
                {ACADEMIC_SEMESTERS.map(s => (
                  <button
                    key={s.id}
                    onClick={() => { setSelectedSemester(s.id); updateUserProfile({ semester: s.name }); }}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition ${selectedSemester === s.id ? 'bg-[#EAB308] text-[#0B1120] border-[#EAB308]' : 'bg-[#0B1120] border-white/10 text-slate-300'}`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><ShieldCheck className="text-[#EAB308]" /> Governing Council Licensure</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
              {GHANA_GOVERNING_COUNCILS.map(c => (
                <div key={c.id} onClick={() => { setSelectedCouncil(c.id); localStorage.setItem('studybase_v1_council', c.id); }} className={`p-2.5 rounded-xl border cursor-pointer ${selectedCouncil === c.id ? 'bg-[#EAB308]/10 border-[#EAB308]' : 'bg-[#0B1120] border-white/10'}`}>
                  <span className="text-xs font-bold text-[#EAB308] block">{c.shortName}</span>
                  <span className="text-[9px] text-slate-500 block truncate">{c.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Smartphone className="text-[#EAB308]" /> Nurser Automation</h2>
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 bg-[#0B1120] border border-white/10 rounded-xl cursor-pointer">
                <span className="text-sm text-slate-200 font-medium">Nurser Automation</span>
                <button
                  role="switch"
                  aria-checked={nurserAutomation}
                  onChange={() => { const v = !nurserAutomation; setNurserAutomation(v); saveNurserToggle(NURSER_AUTO_KEY, v); }}
                  onClick={e => e.preventDefault()}
                  className={`relative inline-flex w-11 h-6 shrink-0 rounded-full p-1 transition-colors ${nurserAutomation ? 'bg-[#EAB308]' : 'bg-[#0B1120] border border-white/10'}`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-white transition-transform transform ${nurserAutomation ? 'translate-x-6' : 'translate-x-1'} shadow`}
                  />
                </button>
              </label>
              <label className="flex items-center justify-between p-3 bg-[#0B1120] border border-white/10 rounded-xl cursor-pointer">
                <span className="text-sm text-slate-200 font-medium">Sound Alerts</span>
                <button
                  role="switch"
                  aria-checked={nurserSound}
                  onChange={() => { const v = !nurserSound; setNurserSound(v); saveNurserToggle(NURSER_SOUND_KEY, v); }}
                  onClick={e => e.preventDefault()}
                  className={`relative inline-flex w-11 h-6 shrink-0 rounded-full p-1 transition-colors ${nurserSound ? 'bg-[#EAB308]' : 'bg-[#0B1120] border border-white/10'}`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-white transition-transform transform ${nurserSound ? 'translate-x-6' : 'translate-x-1'} shadow`}
                  />
                </button>
              </label>
              <label className="flex items-center justify-between p-3 bg-[#0B1120] border border-white/10 rounded-xl cursor-pointer">
                <span className="text-sm text-slate-200 font-medium">Deadline Reminders</span>
                <button
                  role="switch"
                  aria-checked={nurserDeadline}
                  onChange={() => { const v = !nurserDeadline; setNurserDeadline(v); saveNurserToggle(NURSER_DEADLINE_KEY, v); }}
                  onClick={e => e.preventDefault()}
                  className={`relative inline-flex w-11 h-6 shrink-0 rounded-full p-1 transition-colors ${nurserDeadline ? 'bg-[#EAB308]' : 'bg-[#0B1120] border border-white/10'}`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-white transition-transform transform ${nurserDeadline ? 'translate-x-6' : 'translate-x-1'} shadow`}
                  />
                </button>
              </label>
              <p className="text-[10px] text-slate-500">Nurser toggles persist to localStorage and drive reminder/notification behavior across the app.</p>
            </div>
          </div>

          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Wifi className="text-[#EAB308]" /> Live API Status</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3 rounded-xl border ${statusColor(geminiStatus)}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-200">Gemini AI</span>
                  <span className={`text-[10px] font-bold capitalize ${geminiStatus === 'online' ? 'text-emerald-400' : geminiStatus === 'offline' ? 'text-rose-400' : 'text-slate-400'}`}>{statusLabel(geminiStatus)}</span>
                </div>
                <div className="text-[10px] text-slate-400">{import.meta.env.VITE_GEMINI_API_KEY ? 'Configured' : 'Not configured'}</div>
              </div>
              <div className={`p-3 rounded-xl border ${statusColor(youtubeStatus)}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-200">YouTube Data</span>
                  <span className={`text-[10px] font-bold capitalize ${youtubeStatus === 'online' ? 'text-emerald-400' : youtubeStatus === 'offline' ? 'text-rose-400' : 'text-slate-400'}`}>{statusLabel(youtubeStatus)}</span>
                </div>
                <div className="text-[10px] text-slate-400">{import.meta.env.VITE_YOUTUBE_API_KEY ? 'Configured' : 'Not configured'}</div>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <button
                onClick={handlePingAll}
                disabled={isPinging}
                className="flex items-center gap-2 px-3 py-2 bg-[#0B1120] border border-white/10 rounded-xl text-xs font-bold text-slate-200 hover:bg-white/10 transition disabled:opacity-50"
              >
                <RefreshCw size={14} className={isPinging ? 'animate-spin' : ''} />
                {isPinging ? 'Pinging…' : 'Ping APIs'}
              </button>
              <span className="text-[10px] text-slate-500">{lastPing}</span>
            </div>
            <p className="text-[10px] text-slate-500">Pings hit the public Google APIs directly from your browser. CORS/network restrictions may report Offline even when keys are valid.</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Zap className="text-[#EAB308]" /> AI Quota</h2>
            <div className="bg-[#0B1120] p-4 rounded-2xl border border-white/10 text-xs">
              <span className="text-slate-400">Used Today:</span> <strong className="text-slate-100">{aiQuotaUsed} / {aiQuotaMax}</strong>
            </div>
          </div>

          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold">Backup & Sync</h2>
            <button onClick={() => {}} className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-xs font-bold rounded-xl border border-white/10">Export JSON Backup</button>
          </div>

          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><CreditCard className="text-[#EAB308]" /> GHS Micro-Tiers</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {GHS_TIERS.map(t => (
                <div key={t.id} className="bg-[#0B1120] border border-white/10 rounded-2xl p-4 flex flex-col justify-between">
                  <div><span className={`text-[10px] px-2 py-0.5 rounded font-bold ${t.badgeColor}`}>{t.priceTag}</span><h4 className="font-bold text-sm mt-2">{t.name}</h4></div>
                  <button onClick={() => { setSelectedTier(t.id); setIsModalOpen(true); }} className="mt-4 py-2 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs">{currentTier === t.id ? 'Active' : 'Upgrade'}</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl max-w-sm w-full p-6 space-y-4">
            <h3 className="font-bold text-lg">Paystack / MoMo Checkout</h3>
            <button onClick={() => { setCurrentTier(selectedTier); localStorage.setItem('studybase_v1_ghs_tier', selectedTier); setIsModalOpen(false); alert('Tier upgraded!'); }} className="w-full py-2.5 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs">Authorize Payment</button>
            <button onClick={() => setIsModalOpen(false)} className="w-full py-2 bg-white/5 text-xs rounded-xl">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};
