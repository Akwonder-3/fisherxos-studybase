import React, { useState } from 'react';
import { Award, Trophy, Sparkles, Play } from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { askStudyBuddyAI } from '../config/geminiClient';

export const ExamSimulatorPage: React.FC = () => {
  const { userProfile, incrementAiQuota } = useStudyBase();
  const [examMode, setExamMode] = useState('curriculum');
  const [questions, setQuestions] = useState([
    { id: '1', question: 'What is the standard first-line management for PPH in Ghana?', options: ['Transfusion', 'Fundal massage', 'Iron tabs', 'Catheter'], correctIndex: 1, rationale: 'Fundal massage stimulates contraction.' }
  ]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-[#131C31] to-[#0B1120] p-6 rounded-3xl border border-white/10 shadow-2xl flex items-center gap-4">
        <div className="p-4 bg-[#EAB308] text-[#0B1120] rounded-2xl"><Award size={32} /></div>
        <div>
          <h1 className="text-2xl font-black">Exam Simulator & Ranked Arena</h1>
          <p className="text-slate-400 text-sm">Curriculum, Pasco & Governing Council Licensure modes.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                <button onClick={() => setExamMode('curriculum')} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${examMode === 'curriculum' ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-300'}`}>Curriculum</button>
                <button onClick={() => setExamMode('pasco')} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${examMode === 'pasco' ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-300'}`}>Pasco</button>
              </div>
            </div>

            {!isSubmitted ? (
              <div className="bg-[#0B1120] p-6 rounded-2xl border border-white/10 space-y-4">
                <div className="text-xs text-[#EAB308] font-bold">Question {currentIndex + 1} of {questions.length}</div>
                <h3 className="text-lg font-bold text-slate-100">{questions[currentIndex].question}</h3>
                <div className="space-y-2">
                  {questions[currentIndex].options.map((opt, idx) => (
                    <button key={idx} onClick={() => setSelectedAnswers({ ...selectedAnswers, [currentIndex]: idx })} className={`w-full text-left p-3 rounded-xl border text-sm ${selectedAnswers[currentIndex] === idx ? 'bg-[#EAB308]/20 border-[#EAB308] text-slate-100 font-bold' : 'bg-[#131C31] border-white/10 text-slate-300'}`}>
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between pt-2">
                  <button onClick={() => setCurrentIndex(p => Math.max(0, p - 1))} disabled={currentIndex === 0} className="px-3 py-1.5 bg-white/5 rounded-lg text-xs">Prev</button>
                  {currentIndex < questions.length - 1 ? (
                    <button onClick={() => setCurrentIndex(p => Math.min(questions.length - 1, p + 1))} className="px-3 py-1.5 bg-[#EAB308] text-[#0B1120] rounded-lg text-xs font-bold">Next</button>
                  ) : (
                    <button onClick={() => { setIsSubmitted(true); let c = 0; questions.forEach((q, i) => { if (selectedAnswers[i] === q.correctIndex) c++; }); setScore(Math.round((c / questions.length) * 100)); }} className="px-4 py-1.5 bg-emerald-500 text-white rounded-lg text-xs font-bold">Submit</button>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[#0B1120] p-6 rounded-2xl border border-white/10 text-center space-y-4">
                <Trophy size={40} className="mx-auto text-[#EAB308]" />
                <h3 className="text-xl font-bold">Exam Submitted! Score: {score}%</h3>
                <button onClick={() => { setIsSubmitted(false); setSelectedAnswers({}); setCurrentIndex(0); }} className="px-4 py-2 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs">Retake Exam</button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Trophy className="text-[#EAB308]" /> Leaderboard</h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 bg-[#0B1120] rounded-xl"><span className="font-bold">1. Abena Osei (UG)</span><span className="text-emerald-400 font-bold">1450 pts</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
