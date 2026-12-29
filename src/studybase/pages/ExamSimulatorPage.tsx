import React, { useState, useEffect } from 'react';
import { Award, Trophy, Play, Sparkles, CheckCircle2, XCircle, RotateCcw, Target, BookOpen, Layers, ShieldCheck, Flame, Loader2 } from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { askStudyBuddyAI } from '../config/geminiClient';

interface Question {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  rationale: string;
}

const DEFAULT_QUESTIONS: Question[] = [
  {
    id: 'eq_1',
    question: 'What is the standard first-line pharmacological management for Postpartum Hemorrhage (PPH) in Ghana health facilities?',
    options: ['Intravenous Oxytocin 10 IU infusion', 'Magnesium Sulfate IV', 'Ergometrine IM only without oxytocin', 'Normal Saline fluid challenge alone'],
    correctIndex: 0,
    rationale: 'Oxytocin 10 IU (slow IV or IM) is the gold standard uterotonic for preventing and treating postpartum hemorrhage according to WHO and Ghana Health Service (GHS) protocols.'
  },
  {
    id: 'eq_2',
    question: 'Which vector is primarily responsible for the transmission of Plasmodium parasites causing malaria in Ghana?',
    options: ['Aedes aegypti mosquito', 'Anopheles gambiae complex', 'Culex quinquefasciatus', 'Tsetse fly (Glossina)'],
    correctIndex: 1,
    rationale: 'Anopheles gambiae and Anopheles funestus are the principal vectors responsible for high malaria transmission across Sub-Saharan Africa including Ghana.'
  },
  {
    id: 'eq_3',
    question: 'Under the Ghana Nursing and Midwifery Council (NMC) code of ethics, patient autonomy primarily entails:',
    options: ['The healthcare provider making all clinical decisions for the patient', 'The right of the competent patient to accept or refuse recommended treatment after full disclosure', 'Prioritizing hospital administrative deadlines over patient comfort', 'Requiring family committee approval before administering analgesia'],
    correctIndex: 1,
    rationale: 'Patient autonomy respects the self-determination and informed consent of competent patients to make their own healthcare decisions.'
  }
];

export const ExamSimulatorPage: React.FC = () => {
  const { userProfile } = useStudyBase();

  const [mode, setMode] = useState<'curriculum' | 'pasco' | 'council'>('curriculum');
  const [arenaType, setArenaType] = useState<'practice' | 'ranked'>('practice');
  const [selectedCourse, setSelectedCourse] = useState<string>('NUR 301 - Pathophysiology & Adult Health');
  const [customTopic, setCustomTopic] = useState<string>('');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Moderate' | 'Master'>('Moderate');
  const [formatType, setFormatType] = useState<'MCQ' | 'Fill-in' | 'Mixed'>('MCQ');

  const [questions, setQuestions] = useState<Question[]>(DEFAULT_QUESTIONS);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'simulator' | 'leaderboard'>('simulator');

  const handleGenerateQuestions = async () => {
    setIsGenerating(true);
    const prompt = `Generate exactly 10 multiple-choice exam questions for tertiary students in Ghana studying ${selectedCourse}${customTopic ? ' focusing on ' + customTopic : ''}.
Difficulty: ${difficulty}.
Format: ${formatType}.
Mode: ${mode.toUpperCase()}.
Return JSON format as an array of objects with keys: id, question, options (array of 4 options), correctIndex (0-3 number), rationale.`;

    const systemInstruction = "You are an expert exam question generator for Ghanaian tertiary universities and licensing councils (NMC, MDC, ICAG, GhIE, etc.). Return strictly valid JSON array or structured questions with rationales.";

    try {
      const response = await askStudyBuddyAI(prompt, {
        institution: userProfile.institution || 'University of Ghana',
        faculty: userProfile.faculty || 'Health & Nursing',
        department: userProfile.department || 'General Nursing',
        level: userProfile.level || 'Level 300',
        semester: userProfile.semester || 'Semester 1'
      });

      // Attempt parsing JSON from response
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const formatted: Question[] = parsed.map((q: any, i: number) => ({
            id: 'gen_' + i,
            question: q.question || `Question ${i + 1}`,
            options: q.options || ['Option A', 'Option B', 'Option C', 'Option D'],
            correctIndex: typeof q.correctIndex === 'number' ? q.correctIndex : 0,
            rationale: q.rationale || 'Detailed Ghanaian clinical and academic standard rationale.'
          }));
          setQuestions(formatted);
        }
      }
    } catch (err) {
      console.warn('AI generation fallback to default questions:', err);
    } finally {
      setIsGenerating(false);
      setIsStarted(true);
      setCurrentIndex(0);
      setSelectedAnswers({});
      setIsSubmitted(false);
    }
  };

  const handleSubmitExam = () => {
    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        correctCount++;
      }
    });
    const finalScore = Math.round((correctCount / questions.length) * 100);
    setScore(finalScore);
    setIsSubmitted(true);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-16">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-[#131C31] to-[#0B1120] p-6 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-[#EAB308] text-[#0B1120] rounded-2xl shadow-lg"><Award size={32} /></div>
          <div>
            <span className="text-[10px] font-extrabold text-[#EAB308] uppercase tracking-widest">CATEGORY 3 • RESEARCH & EXAMS</span>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">Exam Simulator & Ranked Arena</h1>
            <p className="text-slate-400 text-sm mt-1">Curriculum, Pasco & Governing Council Licensure exam prep with instant AI rationales.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-[#0B1120] p-1.5 rounded-2xl border border-white/10">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${activeTab === 'simulator' ? 'bg-[#EAB308] text-[#0B1120] shadow' : 'text-slate-300 hover:text-white'}`}
          >
            Exam Arena
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${activeTab === 'leaderboard' ? 'bg-[#EAB308] text-[#0B1120] shadow' : 'text-slate-300 hover:text-white'}`}
          >
            Ranked Leaderboard
          </button>
        </div>
      </div>

      {activeTab === 'leaderboard' ? (
        <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <Trophy className="text-[#EAB308]" size={28} />
              <div>
                <h2 className="text-xl font-black text-slate-100">Ghana Tertiary Ranked Leaderboard</h2>
                <p className="text-xs text-slate-400">Top scholars across Ghanaian universities and licensure arenas this week.</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold border border-emerald-500/30">Live Season 4</span>
          </div>

          <div className="space-y-3">
            {[
              { rank: 1, name: 'Abena Osei', school: 'University of Ghana (UG)', course: 'BSc Nursing (Level 300)', pts: '1,890 pts', badge: '🥇 VVIP Champion' },
              { rank: 2, name: 'Kofi Mensah', school: 'KNUST', course: 'Computer Engineering (Level 400)', pts: '1,750 pts', badge: '🥈 Master Elite' },
              { rank: 3, name: 'Yaw Boateng', school: 'UHAS', course: 'Midwifery (Level 300)', pts: '1,640 pts', badge: '🥉 Expert Scholar' },
              { rank: 4, name: 'Esi Addo', school: 'University of Cape Coast (UCC)', course: 'BSc Administration (Level 200)', pts: '1,520 pts', badge: '⭐ Pro' },
              { rank: 5, name: 'Kwame Owusu', school: 'Ashesi University', course: 'Management Information Systems', pts: '1,410 pts', badge: '⭐ Pro' },
            ].map(user => (
              <div key={user.rank} className="flex items-center justify-between p-4 bg-[#0B1120] border border-white/10 rounded-2xl hover:border-[#EAB308]/40 transition">
                <div className="flex items-center gap-4">
                  <div className={`w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center ${user.rank === 1 ? 'bg-[#EAB308] text-[#0B1120]' : user.rank === 2 ? 'bg-slate-300 text-[#0B1120]' : user.rank === 3 ? 'bg-amber-700 text-white' : 'bg-white/5 text-slate-300'}`}>
                    #{user.rank}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-100">{user.name}</h3>
                    <p className="text-xs text-slate-400">{user.school} • {user.course}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-[#EAB308]">{user.pts}</span>
                  <div className="text-[10px] text-slate-400 font-semibold">{user.badge}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Setup Panel / Questions List */}
          <div className="lg:col-span-2 space-y-6">
            {!isStarted ? (
              <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
                <div className="flex items-center gap-2 border-b border-white/10 pb-4">
                  <Target className="text-[#EAB308]" size={22} />
                  <h2 className="text-lg font-extrabold text-slate-100">Configure Exam Simulation</h2>
                </div>

                <div className="space-y-4">
                  {/* Mode selector */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-300 uppercase tracking-wider mb-2">1. Exam Mode</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setMode('curriculum')}
                        className={`p-3 rounded-2xl border text-xs font-bold transition flex flex-col items-center gap-1 ${mode === 'curriculum' ? 'bg-[#EAB308] text-[#0B1120] border-[#EAB308] shadow-lg' : 'bg-[#0B1120] border-white/10 text-slate-300'}`}
                      >
                        <BookOpen size={18} /> Curriculum
                      </button>
                      <button
                        onClick={() => setMode('pasco')}
                        className={`p-3 rounded-2xl border text-xs font-bold transition flex flex-col items-center gap-1 ${mode === 'pasco' ? 'bg-[#EAB308] text-[#0B1120] border-[#EAB308] shadow-lg' : 'bg-[#0B1120] border-white/10 text-slate-300'}`}
                      >
                        <Layers size={18} /> Pasco
                      </button>
                      <button
                        onClick={() => setMode('council')}
                        className={`p-3 rounded-2xl border text-xs font-bold transition flex flex-col items-center gap-1 ${mode === 'council' ? 'bg-[#EAB308] text-[#0B1120] border-[#EAB308] shadow-lg' : 'bg-[#0B1120] border-white/10 text-slate-300'}`}
                      >
                        <ShieldCheck size={18} /> Council Licensure
                      </button>
                    </div>
                  </div>

                  {/* Course Selector & Custom Topic */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-300 uppercase tracking-wider mb-1.5">Course Selector</label>
                      <select
                        value={selectedCourse}
                        onChange={e => setSelectedCourse(e.target.value)}
                        className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                      >
                        <option value="NUR 301 - Pathophysiology & Adult Health">NUR 301 - Pathophysiology & Adult Health</option>
                        <option value="NUR 303 - Pharmacology in Nursing Care">NUR 303 - Pharmacology in Nursing Care</option>
                        <option value="NUR 305 - Obstetric & Midwifery Practice">NUR 305 - Obstetric & Midwifery Practice</option>
                        <option value="COM 301 - Data Structures & Algorithms">COM 301 - Data Structures & Algorithms</option>
                        <option value="BUS 301 - Financial Accounting & Reporting">BUS 301 - Financial Accounting & Reporting</option>
                        <option value="LAW 301 - Constitutional Law of Ghana">LAW 301 - Constitutional Law of Ghana</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-300 uppercase tracking-wider mb-1.5">Custom Topic (Optional)</label>
                      <input
                        type="text"
                        value={customTopic}
                        onChange={e => setCustomTopic(e.target.value)}
                        placeholder="e.g. PPH & Maternal Complications"
                        className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:border-[#EAB308] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Difficulty & Format */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-300 uppercase tracking-wider mb-1.5">Difficulty</label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['Beginner', 'Moderate', 'Master'] as const).map(d => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setDifficulty(d)}
                            className={`py-2 rounded-xl text-xs font-bold border transition ${difficulty === d ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50' : 'bg-[#0B1120] border-white/10 text-slate-400'}`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-300 uppercase tracking-wider mb-1.5">Format</label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['MCQ', 'Fill-in', 'Mixed'] as const).map(f => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setFormatType(f)}
                            className={`py-2 rounded-xl text-xs font-bold border transition ${formatType === f ? 'bg-sky-500/20 text-sky-300 border-sky-500/50' : 'bg-[#0B1120] border-white/10 text-slate-400'}`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Practice vs Ranked Arena */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-300 uppercase tracking-wider mb-1.5">Arena Mode</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setArenaType('practice')}
                        className={`p-3 rounded-2xl border text-xs font-bold transition flex items-center justify-center gap-2 ${arenaType === 'practice' ? 'bg-white/10 border-white text-slate-100 shadow' : 'bg-[#0B1120] border-white/10 text-slate-400'}`}
                      >
                        <BookOpen size={16} /> Practice Mode
                      </button>
                      <button
                        type="button"
                        onClick={() => setArenaType('ranked')}
                        className={`p-3 rounded-2xl border text-xs font-bold transition flex items-center justify-center gap-2 ${arenaType === 'ranked' ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow' : 'bg-[#0B1120] border-white/10 text-slate-400'}`}
                      >
                        <Flame size={16} className="text-amber-400" /> Ranked Arena ⚡
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleGenerateQuestions}
                    disabled={isGenerating}
                    className="w-full py-4 bg-[#EAB308] text-[#0B1120] font-black rounded-2xl text-sm hover:bg-yellow-400 transition shadow-xl flex items-center justify-center gap-2 mt-4"
                  >
                    {isGenerating ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} />}
                    {isGenerating ? 'Generating 10-Question Batch via Gemini AI...' : 'Generate 10-Question Batch & Start Exam'}
                  </button>
                </div>
              </div>
            ) : !isSubmitted ? (
              <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-[#EAB308]/20 text-[#EAB308] rounded-xl font-extrabold text-xs">
                      Question {currentIndex + 1} of {questions.length}
                    </span>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{selectedCourse}</span>
                  </div>
                  <button onClick={() => setIsStarted(false)} className="text-xs text-slate-400 hover:text-white underline">
                    Change Setup
                  </button>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg md:text-xl font-black text-slate-100">{questions[currentIndex].question}</h3>

                  <div className="space-y-2.5 pt-2">
                    {questions[currentIndex].options.map((opt, optIdx) => {
                      const isSelected = selectedAnswers[currentIndex] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => setSelectedAnswers({ ...selectedAnswers, [currentIndex]: optIdx })}
                          className={`w-full text-left p-4 rounded-2xl border text-sm font-medium transition flex items-center justify-between ${isSelected ? 'bg-[#EAB308]/20 border-[#EAB308] text-slate-100 font-bold shadow-md' : 'bg-[#0B1120] border-white/10 text-slate-300 hover:bg-white/5'}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${isSelected ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-400'}`}>
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </div>
                          {isSelected && <CheckCircle2 size={18} className="text-[#EAB308]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Instant Rationales in Practice Mode */}
                {arenaType === 'practice' && selectedAnswers[currentIndex] !== undefined && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl space-y-1.5 animate-fadeIn">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                      <Sparkles size={16} /> Instant AI Rationale
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{questions[currentIndex].rationale}</p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <button
                    onClick={() => setCurrentIndex(p => Math.max(0, p - 1))}
                    disabled={currentIndex === 0}
                    className="px-5 py-2.5 bg-white/5 disabled:opacity-30 rounded-xl text-xs font-bold text-slate-300 hover:bg-white/10 transition"
                  >
                    Previous
                  </button>

                  {currentIndex < questions.length - 1 ? (
                    <button
                      onClick={() => setCurrentIndex(p => Math.min(questions.length - 1, p + 1))}
                      className="px-6 py-2.5 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs hover:bg-yellow-400 transition shadow"
                    >
                      Next Question
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmitExam}
                      className="px-6 py-2.5 bg-emerald-500 text-white font-bold rounded-xl text-xs hover:bg-emerald-600 transition shadow-lg"
                    >
                      Submit Exam Batch 🎯
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[#131C31] border border-white/10 rounded-3xl p-8 shadow-2xl text-center space-y-6 animate-fadeIn">
                <Trophy size={56} className="mx-auto text-[#EAB308] drop-shadow-lg animate-bounce" />
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-slate-100">Exam Batch Completed!</h2>
                  <p className="text-slate-400 text-xs">Your score has been computed against Ghanaian tertiary standards.</p>
                </div>

                <div className="inline-block p-6 bg-[#0B1120] border border-white/10 rounded-3xl shadow-inner">
                  <div className="text-4xl md:text-5xl font-black text-[#EAB308]">{score}%</div>
                  <div className="text-xs text-slate-400 font-bold mt-1">
                    {score >= 80 ? '🌟 Distinction / First Class' : score >= 60 ? '👍 Good Pass' : '📚 Needs Revision'}
                  </div>
                </div>

                <div className="flex justify-center gap-3 pt-4">
                  <button
                    onClick={() => { setIsStarted(false); setIsSubmitted(false); setSelectedAnswers({}); }}
                    className="px-6 py-3 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs hover:bg-yellow-400 transition shadow flex items-center gap-2"
                  >
                    <RotateCcw size={16} /> Retake / New Batch
                  </button>
                  <button
                    onClick={() => setActiveTab('leaderboard')}
                    className="px-6 py-3 bg-white/10 text-slate-200 font-bold rounded-xl text-xs hover:bg-white/15 transition border border-white/10 flex items-center gap-2"
                  >
                    <Trophy size={16} className="text-[#EAB308]" /> View Leaderboard
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar / Quick Tips */}
          <div className="space-y-6">
            <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Sparkles className="text-[#EAB308]" size={18} /> Exam Arena Guide
              </h2>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-[#EAB308] font-bold">•</span>
                  <span><strong>Curriculum Mode:</strong> Tailored to your specific university semester courses.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#EAB308] font-bold">•</span>
                  <span><strong>Pasco Mode:</strong> Past questions compiled from top Ghanaian institutions.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#EAB308] font-bold">•</span>
                  <span><strong>Council Licensure:</strong> Professional board exam standard (NMC, MDC, ICAG, etc.).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#EAB308] font-bold">•</span>
                  <span><strong>Ranked Arena:</strong> Compete with peers for top ranking on the Ghana leaderboard.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
