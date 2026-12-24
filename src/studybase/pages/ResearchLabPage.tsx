import React, { useState } from 'react';
import { FlaskConical, Sparkles, Layers, Loader2 } from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { askStudyBuddyAI } from '../config/geminiClient';

interface LectureBrief {
  title: string;
  brief: {
    executiveSummary: string;
  };
}

export const ResearchLabPage: React.FC = () => {
  const { theme, userProfile, aiQuotaUsed, aiQuotaMax, incrementAiQuota } = useStudyBase();
  const [notesText, setNotesText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab] = useState<'compiler'>('compiler');
  const [currentBrief, setCurrentBrief] = useState<LectureBrief | null>(null);

  const handleCompileBrief = async () => {
    if (aiQuotaUsed >= aiQuotaMax) { alert("Quota reached."); return; }
    if (!notesText.trim()) return;
    setIsGenerating(true);
    const aiResponse = await askStudyBuddyAI(`Analyze: "${notesText}". Generate a Lecture Brief in pure JSON: {"title":"Title","brief":{"executiveSummary":"Summary"}}`, userProfile, { thinkingLevel: "MEDIUM" });
    incrementAiQuota();
    setIsGenerating(false);
    try {
      let cleaned = aiResponse.trim();
      if (cleaned.startsWith('```json')) cleaned = cleaned.slice(7);
      if (cleaned.startsWith('```')) cleaned = cleaned.slice(3);
      if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3);
      setCurrentBrief(JSON.parse(cleaned.trim()));
    } catch {
      setCurrentBrief({ title: 'Lecture Brief', brief: { executiveSummary: aiResponse } });
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className={`p-6 rounded-2xl border ${theme === 'dark' ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'} shadow-xl flex items-center justify-between`}>
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-[#EAB308] text-[#0B1120] rounded-xl font-bold"><FlaskConical size={26} /></div>
          <div>
            <span className="text-xs uppercase font-extrabold text-[#10B981]">Phase 5 • Research Lab</span>
            <h1 className="text-2xl font-extrabold">AI Lecture Brief Compiler</h1>
          </div>
        </div>
      </div>

      {activeTab === 'compiler' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className={`lg:col-span-5 p-6 rounded-2xl border ${theme === 'dark' ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'} space-y-4`}>
            <h2 className="text-lg font-bold flex items-center gap-2"><Layers size={20} className="text-[#EAB308]" /> Input Notes</h2>
            <textarea rows={6} value={notesText} onChange={e => setNotesText(e.target.value)} placeholder="Paste notes..." className={`w-full p-3 rounded-xl border text-sm ${theme === 'dark' ? 'bg-[#0B1120] border-white/10 text-white' : 'bg-slate-50 border-slate-200'}`} />
            <button onClick={handleCompileBrief} disabled={isGenerating} className="w-full py-3 bg-[#EAB308] text-[#0B1120] rounded-xl font-extrabold flex items-center justify-center gap-2">
              {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {isGenerating ? 'Compiling...' : 'Compile Brief'}
            </button>
          </div>
          <div className={`lg:col-span-7 p-6 rounded-2xl border ${theme === 'dark' ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'} space-y-4`}>
            {currentBrief ? (
              <div className="space-y-4">
                <h2 className="text-xl font-bold">{currentBrief.title}</h2>
                <div className="p-3 rounded-xl bg-black/20">
                  <h3 className="text-xs font-bold text-[#EAB308] mb-1">Executive Summary</h3>
                  <p className="text-sm">{currentBrief.brief.executiveSummary}</p>
                </div>
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-slate-400 text-center">
                <FlaskConical size={36} className="text-[#EAB308] mb-2" />
                <p className="text-sm font-bold">No Brief Compiled Yet</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
