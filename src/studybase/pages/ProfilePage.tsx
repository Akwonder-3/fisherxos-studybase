import React, { useState } from 'react';
import { UserCircle, Building2, ShieldCheck, Download, Upload, Zap, CreditCard } from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { GHANA_INSTITUTIONS, GHANA_GOVERNING_COUNCILS, GHS_TIERS } from '../config/ghanaAcademics';

export const ProfilePage: React.FC = () => {
  const { userProfile, updateUserProfile, aiQuotaUsed, aiQuotaMax, exportBackupJson, importBackupJson } = useStudyBase();
  const [selectedCouncil, setSelectedCouncil] = useState(localStorage.getItem('studybase_v1_council') || 'nmc');
  const [currentTier, setCurrentTier] = useState(localStorage.getItem('studybase_v1_ghs_tier') || 'free');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState('monthly_30');

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-[#131C31] to-[#0B1120] p-6 rounded-3xl border border-white/10 shadow-2xl flex items-center gap-4">
        <div className="p-4 bg-[#EAB308] text-[#0B1120] rounded-2xl"><UserCircle size={32} /></div>
        <div>
          <h1 className="text-2xl font-black">Student Profile & Governing Council Hub</h1>
          <p className="text-slate-400 text-sm">Configure institution, professional licensure, offline backup & GHS micro-tiers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Building2 className="text-[#EAB308]" /> Tertiary Institution</h2>
            <input type="text" value={userProfile.name} onChange={e => updateUserProfile({ name: e.target.value })} className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-100 outline-none" />
          </div>

          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><ShieldCheck className="text-[#EAB308]" /> Governing Council Licensure</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {GHANA_GOVERNING_COUNCILS.slice(0, 4).map(c => (
                <div key={c.id} onClick={() => { setSelectedCouncil(c.id); localStorage.setItem('studybase_v1_council', c.id); }} className={`p-2.5 rounded-xl border cursor-pointer ${selectedCouncil === c.id ? 'bg-[#EAB308]/10 border-[#EAB308]' : 'bg-[#0B1120] border-white/10'}`}>
                  <span className="text-xs font-bold text-[#EAB308]">{c.shortName}</span>
                </div>
              ))}
            </div>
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
            <button onClick={exportBackupJson} className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-xs font-bold rounded-xl border border-white/10">Export JSON Backup</button>
          </div>
        </div>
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
