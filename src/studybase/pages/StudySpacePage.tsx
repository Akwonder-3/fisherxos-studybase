import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Shuffle, 
  RotateCw,  
  CheckCircle2, 
  Layers, 
  BrainCircuit,
  Volume2
} from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { askStudyBuddyAI } from '../config/geminiClient';

interface Flashcard {
  id: string;
  front: string;
  back: string;
  category: string;
}

const DEFAULT_DECKS: Record<string, Flashcard[]> = {
  nursing: [
    { id: '1', front: 'What are the cardinal signs of inflammation?', back: 'Redness (rubor), heat (calor), swelling (tumor), pain (dolor), and loss of function (functio laesa).', category: 'Clinical Fundamentals' },
    { id: '2', front: 'Normal adult blood pressure range according to WHO guidelines', back: 'Systolic < 120 mmHg and Diastolic < 80 mmHg.', category: 'Vital Signs' },
    { id: '3', front: 'What is the primary action of Beta-blockers in cardiac care?', back: 'They block adrenaline receptors, reducing heart rate and blood pressure, lowering myocardial oxygen demand.', category: 'Pharmacology' },
    { id: '4', front: 'Standard aseptic technique for IV cannulation in Ghanaian hospitals', back: 'Hand hygiene, sterile gloves, skin disinfection with 2% chlorhexidine in 70% alcohol, allowing proper drying time.', category: 'Procedures' }
  ],
  computing: [
    { id: 'c1', front: 'What is time complexity of Binary Search?', back: 'O(log n) where n is the number of sorted elements.', category: 'Algorithms' },
    { id: 'c2', front: 'Difference between SQL and NoSQL databases', back: 'SQL databases are relational and table-based with strict schemas; NoSQL databases are non-relational, document/key-value oriented with dynamic schemas.', category: 'Databases' },
    { id: 'c3', front: 'What is ACID in database transactions?', back: 'Atomicity, Consistency, Isolation, Durability.', category: 'System Design' }
  ]
};

export const StudySpacePage: React.FC = () => {
  const { userProfile, incrementAiQuota } = useStudyBase();
  
  const [selectedDeckKey, setSelectedDeckKey] = useState<string>('nursing');
  const [decks, setDecks] = useState<Record<string, Flashcard[]>>(DEFAULT_DECKS);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [isSlideshowPlaying, setIsSlideshowPlaying] = useState<boolean>(false);
  const [slideshowIntervalSec, setSlideshowIntervalSec] = useState<number>(5);
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiTopicInput, setAiTopicInput] = useState<string>('');
  const [aiPromptError, setAiPromptError] = useState<string>('');

  const [pomoMode, setPomoMode] = useState<'study' | 'shortBreak' | 'longBreak'>('study');
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isPomoRunning, setIsPomoRunning] = useState<boolean>(false);
  const [completedSessions, setCompletedSessions] = useState<number>(0);
  const [customStudyMins, setCustomStudyMins] = useState<number>(25);

  const currentCards = decks[selectedDeckKey] || decks['nursing'] || [];
  const slideshowTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pomoTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isSlideshowPlaying && currentCards.length > 0) {
      slideshowTimerRef.current = setInterval(() => {
        setIsFlipped(false);
        setTimeout(() => {
          setCurrentIndex((prev) => (prev + 1) % currentCards.length);
        }, 300);
      }, slideshowIntervalSec * 1000);
    } else {
      if (slideshowTimerRef.current) clearInterval(slideshowTimerRef.current);
    }
    return () => {
      if (slideshowTimerRef.current) clearInterval(slideshowTimerRef.current);
    };
  }, [isSlideshowPlaying, slideshowIntervalSec, currentCards.length]);

  useEffect(() => {
    if (isPomoRunning) {
      pomoTimerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsPomoRunning(false);
            if (pomoMode === 'study') {
              setCompletedSessions((c) => c + 1);
              alert('Pomodoro study session completed! Take a well-deserved break.');
            } else {
              alert('Break ended! Ready to resume studying?');
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (pomoTimerRef.current) clearInterval(pomoTimerRef.current);
    }
    return () => {
      if (pomoTimerRef.current) clearInterval(pomoTimerRef.current);
    };
  }, [isPomoRunning, pomoMode]);

  const handleNextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % currentCards.length);
    }, 200);
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + currentCards.length) % currentCards.length);
    }, 200);
  };

  const handleShuffleDeck = () => {
    const shuffled = [...currentCards].sort(() => Math.random() - 0.5);
    setDecks({ ...decks, [selectedDeckKey]: shuffled });
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleGenerateAiDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopicInput.trim()) return;

    if (!incrementAiQuota()) {
      setAiPromptError('Daily AI quota reached (50/50). Resets at midnight GMT.');
      return;
    }

    setIsGeneratingAi(true);
    setAiPromptError('');

    try {
      const prompt = `Generate a high-yield flashcard deck for Ghanaian tertiary students on the topic: "${aiTopicInput}". 
Provide 5 to 6 flashcards in strict JSON array format without any markdown wrapper around the JSON or with clear JSON formatting like:
[
  {"front": "Question 1", "back": "Answer 1", "category": "Core Concept"},
  {"front": "Question 2", "back": "Answer 2", "category": "Clinical/Practical"}
]`;

      const aiResponse = await askStudyBuddyAI(prompt, {
        institution: userProfile.institution,
        faculty: userProfile.faculty,
        department: userProfile.department,
        level: userProfile.level,
        semester: userProfile.semester
      });

      let parsedCards: Flashcard[] = [];
      try {
        const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const rawParsed = JSON.parse(jsonMatch[0]);
          parsedCards = rawParsed.map((item: any, idx: number) => ({
            id: `ai_${Date.now()}_${idx}`,
            front: item.front || item.question || 'Question',
            back: item.back || item.answer || 'Answer',
            category: aiTopicInput.slice(0, 20)
          }));
        }
      } catch (parseErr) {
        console.warn("JSON parse fallback used", parseErr);
      }

      if (parsedCards.length === 0) {
        parsedCards = [
          { id: `ai_${Date.now()}_0`, front: `What are core principles of ${aiTopicInput}?`, back: aiResponse.slice(0, 250), category: aiTopicInput },
          { id: `ai_${Date.now()}_1`, front: `Key clinical/practical application of ${aiTopicInput} in Ghana`, back: `Applied in standard institutional practice adhering to local regulatory guidelines.`, category: aiTopicInput }
        ];
      }

      const newKey = `ai_deck_${Date.now()}`;
      setDecks(prev => ({ ...prev, [newKey]: parsedCards }));
      setSelectedDeckKey(newKey);
      setCurrentIndex(0);
      setAiTopicInput('');
    } catch (err) {
      console.error("AI deck generation failed", err);
      setAiPromptError('Failed to generate AI deck. Please try again.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const switchPomoMode = (mode: 'study' | 'shortBreak' | 'longBreak') => {
    setIsPomoRunning(false);
    setPomoMode(mode);
    if (mode === 'study') setTimeLeft(customStudyMins * 60);
    else if (mode === 'shortBreak') setTimeLeft(5 * 60);
    else setTimeLeft(15 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-[#131C31] to-[#0B1120] p-6 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-[#EAB308] text-[#0B1120] rounded-2xl shadow-lg">
            <BookOpen size={32} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-2">
              Study Space <span className="text-xs px-3 py-1 bg-[#EAB308]/20 text-[#EAB308] rounded-full uppercase tracking-widest border border-[#EAB308]/30">Interactive Studio</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Automated flashcard slideshows, AI deck generator, and Pomodoro lesson/break timing for rigorous academic mastery.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
            Active Deck: <strong className="text-[#EAB308] uppercase">{selectedDeckKey}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Layers className="text-[#EAB308]" size={22} /> Flashcard Slideshow & Review
                </h2>
                <p className="text-xs text-slate-400">Card {currentIndex + 1} of {currentCards.length} • Click card to flip</p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <select 
                  value={selectedDeckKey} 
                  onChange={(e) => { setSelectedDeckKey(e.target.value); setCurrentIndex(0); setIsFlipped(false); }}
                  className="bg-[#0B1120] border border-white/10 text-xs font-semibold rounded-xl px-3 py-2 text-slate-200 outline-none focus:border-[#EAB308]"
                >
                  <option value="nursing">Nursing & Clinical (Default)</option>
                  <option value="computing">Computing & Algorithms</option>
                  {Object.keys(decks).filter(k => k.startsWith('ai_deck_')).map((k, idx) => (
                    <option key={k} value={k}>AI Generated Deck #{idx + 1}</option>
                  ))}
                </select>

                <button 
                  onClick={handleShuffleDeck}
                  title="Shuffle Deck"
                  className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 transition"
                >
                  <Shuffle size={18} />
                </button>
              </div>
            </div>

            <div 
              onClick={() => setIsFlipped(!isFlipped)}
              className={`min-h-[260px] w-full bg-[#0B1120] border ${isFlipped ? 'border-[#EAB308]' : 'border-white/10'} rounded-2xl p-8 cursor-pointer flex flex-col justify-between shadow-inner transition-all duration-300 relative group`}
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="px-2.5 py-1 bg-white/5 rounded-lg text-[#EAB308] font-bold uppercase tracking-wider">
                  {currentCards[currentIndex]?.category || 'General'}
                </span>
                <span className="flex items-center gap-1 text-slate-400 group-hover:text-[#EAB308] transition">
                  <RotateCw size={14} /> {isFlipped ? 'Showing Answer (Back)' : 'Showing Question (Front)'}
                </span>
              </div>

              <div className="my-8 text-center">
                <h3 className="text-xl md:text-2xl font-bold tracking-tight text-slate-100">
                  {isFlipped ? currentCards[currentIndex]?.back : currentCards[currentIndex]?.front}
                </h3>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 border-t border-white/5 pt-3">
                <span>Card ID: {currentCards[currentIndex]?.id}</span>
                <span className="text-[#EAB308] font-medium">Click anywhere on card to flip</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsSlideshowPlaying(!isSlideshowPlaying)}
                  className={`px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 text-xs shadow-lg transition ${isSlideshowPlaying ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-[#EAB308] text-[#0B1120] hover:bg-yellow-400'}`}
                >
                  {isSlideshowPlaying ? <Pause size={16} /> : <Play size={16} />}
                  {isSlideshowPlaying ? 'Pause Slideshow' : 'Auto Slideshow'}
                </button>

                <div className="flex items-center gap-2 text-xs text-slate-400 bg-white/5 px-3 py-2 rounded-xl border border-white/5">
                  <span>Speed:</span>
                  <select 
                    value={slideshowIntervalSec} 
                    onChange={(e) => setSlideshowIntervalSec(Number(e.target.value))}
                    className="bg-[#0B1120] text-slate-200 rounded-lg px-2 py-1 outline-none border border-white/10"
                  >
                    <option value={3}>3s</option>
                    <option value={5}>5s</option>
                    <option value={8}>8s</option>
                    <option value={12}>12s</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={handlePrevCard}
                  className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-200 transition"
                  title="Previous Card"
                >
                  <ChevronLeft size={20} />
                </button>
                <span className="text-xs font-bold px-3 py-2 bg-white/5 rounded-xl text-slate-300">
                  {currentIndex + 1} / {currentCards.length}
                </span>
                <button 
                  onClick={handleNextCard}
                  className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-200 transition"
                  title="Next Card"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-xl shadow-md">
                <BrainCircuit size={22} />
              </div>
              <div>
                <h3 className="font-bold text-lg">AI Flashcard Deck Generator</h3>
                <p className="text-xs text-slate-400">Powered by Gemini AI (generateWithFallback)</p>
              </div>
            </div>

            <form onSubmit={handleGenerateAiDeck} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Enter topic, course unit, or medical condition</label>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={aiTopicInput}
                    onChange={(e) => setAiTopicInput(e.target.value)}
                    placeholder="e.g. Cardiovascular Pharmacology, Data Structures, Obstetric Nursing..."
                    className="flex-1 bg-[#0B1120] border border-white/10 rounded-2xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-[#EAB308]"
                  />
                  <button 
                    type="submit"
                    disabled={isGeneratingAi || !aiTopicInput.trim()}
                    className="px-6 py-3 bg-[#EAB308] text-[#0B1120] font-bold rounded-2xl hover:bg-yellow-400 transition shadow-lg disabled:opacity-50 flex items-center gap-2 whitespace-nowrap text-sm"
                  >
                    {isGeneratingAi ? (
                      <>Generating...</>
                    ) : (
                      <>
                        <Sparkles size={18} /> Generate Deck
                      </>
                    )}
                  </button>
                </div>
              </div>
              {aiPromptError && <p className="text-xs text-rose-400 font-medium">{aiPromptError}</p>}
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Clock className="text-[#EAB308]" size={22} /> Pomodoro Clock
              </h2>
              <span className="text-xs font-bold px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20">
                {completedSessions} Sessions Done
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-[#0B1120] p-1.5 rounded-2xl border border-white/5">
              <button 
                onClick={() => switchPomoMode('study')}
                className={`py-2 rounded-xl text-xs font-bold transition ${pomoMode === 'study' ? 'bg-[#EAB308] text-[#0B1120] shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Study
              </button>
              <button 
                onClick={() => switchPomoMode('shortBreak')}
                className={`py-2 rounded-xl text-xs font-bold transition ${pomoMode === 'shortBreak' ? 'bg-[#EAB308] text-[#0B1120] shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Short Break
              </button>
              <button 
                onClick={() => switchPomoMode('longBreak')}
                className={`py-2 rounded-xl text-xs font-bold transition ${pomoMode === 'longBreak' ? 'bg-[#EAB308] text-[#0B1120] shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Long Break
              </button>
            </div>

            <div className="bg-[#0B1120] border border-white/10 rounded-3xl p-8 text-center space-y-4 shadow-inner relative overflow-hidden">
              <div className="absolute top-3 right-3 text-slate-600"><Volume2 size={18} /></div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#EAB308]">
                {pomoMode === 'study' ? 'Focus Study Session' : pomoMode === 'shortBreak' ? 'Short Break' : 'Long Relaxation Break'}
              </div>
              <div className="text-5xl md:text-6xl font-black tracking-tighter text-slate-100 font-mono">
                {formatTime(timeLeft)}
              </div>
              <div className="text-xs text-slate-400">
                {isPomoRunning ? 'Timer running...' : 'Timer paused'}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsPomoRunning(!isPomoRunning)}
                className={`flex-1 py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg transition ${isPomoRunning ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30' : 'bg-[#EAB308] text-[#0B1120] hover:bg-yellow-400'}`}
              >
                {isPomoRunning ? <Pause size={18} /> : <Play size={18} />}
                {isPomoRunning ? 'Pause Timer' : 'Start Focus'}
              </button>

              <button 
                onClick={() => { setIsPomoRunning(false); switchPomoMode(pomoMode); }}
                className="p-3.5 bg-white/5 hover:bg-white/10 rounded-2xl text-slate-300 transition border border-white/5"
                title="Reset Timer"
              >
                <RotateCcw size={20} />
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="text-xs font-semibold text-slate-400">Custom Study Duration (Minutes)</label>
              <div className="flex gap-2">
                {[15, 25, 45, 60].map((mins) => (
                  <button 
                    key={mins}
                    onClick={() => {
                      setCustomStudyMins(mins);
                      if (pomoMode === 'study') {
                        setIsPomoRunning(false);
                        setTimeLeft(mins * 60);
                      }
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition border ${customStudyMins === mins && pomoMode === 'study' ? 'bg-[#EAB308]/20 border-[#EAB308] text-[#EAB308]' : 'bg-[#0B1120] border-white/10 text-slate-300 hover:bg-white/5'}`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#131C31] to-[#0B1120] border border-white/10 p-6 rounded-3xl space-y-3 shadow-xl">
            <h3 className="font-bold text-sm text-[#EAB308] uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 size={16} /> Study Space Best Practices
            </h3>
            <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4">
              <li>Use flashcards for active recall rather than passive reading.</li>
              <li>Pair every 25 minutes of intense focus with a 5-minute break.</li>
              <li>Generate custom AI decks for specific lecture slides or difficult medical/technical concepts.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
