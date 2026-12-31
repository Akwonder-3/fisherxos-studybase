import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  FlaskConical,
  Plus, 
  Search, 
  Sparkles, 
  Mic, 
  MicOff, 
  Download, 
  Trash2, 
  Pin, 
  BookOpen, 
  Calculator, 
  BookMarked, 
  Copy, 
  Check, 
  AlertCircle,
  Stethoscope,
  Cpu,
  TrendingUp,
  Wrench,
  HelpCircle
} from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { askStudyBuddyAI } from '../config/geminiClient';

interface Note {
  id: string;
  title: string;
  content: string;
  course: string;
  tags: string[];
  updatedAt: string;
  isPinned: boolean;
}

const DEFAULT_NOTES: Note[] = [
  {
    id: 'note_1',
    title: 'Cardiovascular Pharmacology & Beta-Blockers',
    content: 'Beta-blockers competitively block beta-adrenergic receptors (beta-1 in heart, beta-2 in bronchi and blood vessels). \n\nKey therapeutic uses in Ghanaian clinical practice: Hypertension, heart failure, angina pectoris, and tachyarrhythmias.\n\nNursing considerations: Monitor apical pulse and blood pressure before administration. Hold medication if HR < 60 bpm or Systolic BP < 90 mmHg.',
    course: 'NUR 301 - Pharmacology',
    tags: ['Clinical', 'Pharmacology', 'Cardiology'],
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    isPinned: true
  },
  {
    id: 'note_2',
    title: 'Data Structures: Balanced BSTs & AVL Trees',
    content: 'An AVL tree is a self-balancing binary search tree where the heights of left and right subtrees of any node differ by at most one.\n\nBalance Factor = Height(Left Subtree) - Height(Right Subtree).\n\nRotations: Left-Left (Right Rotation), Right-Right (Left Rotation), Left-Right (Double Rotation), Right-Left (Double Rotation).',
    course: 'COMP 302 - Algorithms',
    tags: ['Computing', 'DSA', 'Exams'],
    updatedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    isPinned: false
  }
];

export const NotePadPage: React.FC = () => {
  const { userProfile, incrementAiQuota } = useStudyBase();

  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('studybase_v1_notes');
    if (saved) {
      try { return JSON.parse(saved); } catch { return DEFAULT_NOTES; }
    }
    return DEFAULT_NOTES;
  });

  const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || 'note_1');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('All');
  
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [speechErrorMsg, setSpeechErrorMsg] = useState<string>('');
  const recognitionRef = useRef<any>(null);

  const [isAiProcessing, setIsAiProcessing] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>('');

  const [activeToolTab, setActiveToolTab] = useState<'citation' | 'gpa' | 'lookup' | 'discipline'>('citation');
  const [isToolboxOpen, setIsToolboxOpen] = useState<boolean>(false);

  const [citationStyle, setCitationStyle] = useState<'apa' | 'mla' | 'ieee' | 'harvard'>('apa');
  const [citAuthor, setCitAuthor] = useState<string>('Mensah, K.');
  const [citYear, setCitYear] = useState<string>('2025');
  const [citTitle, setCitTitle] = useState<string>('Clinical Nursing Practice in West Africa');
  const [citPublisher, setCitPublisher] = useState<string>('Accra: Allied Medical Press');
  const [copiedCitation, setCopiedCitation] = useState<boolean>(false);

  const [coursesList, setCoursesList] = useState<Array<{ id: string; name: string; creditHours: number; gradeOrScore: string | number }>>([
    { id: '1', name: 'Adult Health Nursing', creditHours: 3, gradeOrScore: 'A' },
    { id: '2', name: 'Pathophysiology', creditHours: 3, gradeOrScore: 'B+' },
    { id: '3', name: 'Biostatistics', creditHours: 2, gradeOrScore: 'A' }
  ]);
  const [newCourseName, setNewCourseName] = useState<string>('');
  const [newCreditHours, setNewCreditHours] = useState<number>(3);
  const [newGradeScore, setNewGradeScore] = useState<string>('A');

  const [lookupQuery, setLookupQuery] = useState<string>('');
  const lookupDictionary = [
    { term: 'ECG / EKG', category: 'Health', desc: 'Electrocardiogram - measures electrical activity of the heart.' },
    { term: 'IV Infusion', category: 'Health', desc: 'Intravenous drip rate calculation: (Volume (mL) × Drop Factor (gtt/mL)) / Time (mins).' },
    { term: 'OSI Model', category: 'Computing', desc: 'Open Systems Interconnection 7-layer networking architecture.' },
    { term: 'API', category: 'Computing', desc: 'Application Programming Interface - set of rules enabling software communication.' },
    { term: 'CWA', category: 'Academics (Ghana)', desc: 'Cumulative Weighted Average (0 - 100 percentage grading system used in KNUST, TTU, etc.).' },
    { term: 'GPA', category: 'Academics (Ghana)', desc: 'Grade Point Average (4.0 or 5.0 scale used in UG, UCC, UPSA, Ashesi, etc.).' },
    { term: 'pH', category: 'Sciences', desc: 'Measure of acidity or alkalinity of aqueous solutions (-log[H+]).' },
    { term: 'GDP', category: 'Business', desc: 'Gross Domestic Product - total monetary value of finished goods and services.' }
  ];

  useEffect(() => {
    localStorage.setItem('studybase_v1_notes', JSON.stringify(notes));
  }, [notes]);

  const activeNote = notes.find(n => n.id === activeNoteId) || notes[0];

  useEffect(() => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      setSpeechErrorMsg('Speech Recognition is not supported on this device/browser. Please type your notes or use Chrome / Edge.');
    }
  }, []);

  const toggleVoiceDictation = () => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      setSpeechErrorMsg('Speech Recognition is unsupported in this browser.');
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => { setIsRecording(true); setSpeechErrorMsg(''); };
      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript.trim() && activeNote) {
          const updatedContent = activeNote.content ? activeNote.content + ' ' + transcript : transcript;
          setNotes(prev => prev.map(n => n.id === activeNote.id ? { ...n, content: updatedContent, updatedAt: new Date().toISOString() } : n));
        }
      };
      recognition.onerror = (event: any) => {
        setSpeechErrorMsg(`Dictation error: ${event.error}.`);
        setIsRecording(false);
      };
      recognition.onend = () => { setIsRecording(false); };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setSpeechErrorMsg('Unable to start speech recognition.');
      setIsRecording(false);
    }
  };

  const handleCreateNewNote = () => {
    const newNote: Note = {
      id: `note_${Date.now()}`,
      title: 'Untitled Lecture Note',
      content: 'Start typing your lecture notes, clinical observations, or study takeaways here...',
      course: `${userProfile.faculty} Course`,
      tags: ['Lecture', 'Study'],
      updatedAt: new Date().toISOString(),
      isPinned: false
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  const handleDeleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (notes.length <= 1) {
      alert('You must keep at least one note in your notebook.');
      return;
    }
    const filtered = notes.filter(n => n.id !== id);
    setNotes(filtered);
    if (activeNoteId === id) setActiveNoteId(filtered[0].id);
  };

  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes(notes.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n));
  };

  const handleExportTxt = () => {
    if (!activeNote) return;
    const element = document.createElement('a');
    const file = new Blob([`# ${activeNote.title}\nCourse: ${activeNote.course}\nDate: ${new Date(activeNote.updatedAt).toLocaleString()}\n\n${activeNote.content}`], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${activeNote.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
    document.body.appendChild(element);
    element.click();
    element.remove();
  };

  const handleExportMd = () => {
    if (!activeNote) return;
    const element = document.createElement('a');
    const file = new Blob([`---\ntitle: "${activeNote.title}"\ncourse: "${activeNote.course}"\ndate: "${activeNote.updatedAt}"\n---\n\n# ${activeNote.title}\n\n${activeNote.content}`], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = `${activeNote.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    document.body.appendChild(element);
    element.click();
    element.remove();
  };

  const handleAiReorganize = async () => {
    if (!activeNote || !activeNote.content.trim()) return;

    if (!incrementAiQuota()) {
      setAiError('Daily AI quota reached (50/50). Resets at midnight GMT.');
      return;
    }

    setIsAiProcessing(true);
    setAiError('');

    try {
      const prompt = `You are an expert academic tutor for tertiary students in Ghana. 
Student Faculty: ${userProfile.faculty}, Department: ${userProfile.department}, Level: ${userProfile.level}.
Please reorganize and study-polish the following messy lecture notes or transcript into:
1. Professional Structured Headings
2. Bulleted Key Takeaways
3. Exam-Ready Definitions & Core Concepts tailored to Ghanaian tertiary curriculum standards.

Note Title: ${activeNote.title}
Note Content:
${activeNote.content}`;

      const responseText = await askStudyBuddyAI(prompt, {
        institution: userProfile.institution,
        faculty: userProfile.faculty,
        department: userProfile.department,
        level: userProfile.level,
        semester: userProfile.semester
      });

      const updatedContent = `${activeNote.content}\n\n--- \n### 🧠 AI Reorganized Study Polish (${new Date().toLocaleDateString()})\n\n${responseText}`;
      setNotes(notes.map(n => n.id === activeNote.id ? { ...n, content: updatedContent, updatedAt: new Date().toISOString() } : n));
    } catch {
      setAiError('Failed to reorganize note with AI.');
    } finally {
      setIsAiProcessing(false);
    }
  };

  const filteredNotes = notes.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.course.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCourse = selectedCourseFilter === 'All' || n.course.includes(selectedCourseFilter);
    return matchesSearch && matchesCourse;
  });

  const coursesListTag = Array.from(new Set(notes.map(n => n.course)));

  const getFormattedCitation = () => {
    switch (citationStyle) {
      case 'apa': return `${citAuthor} (${citYear}). _${citTitle}_. ${citPublisher}.`;
      case 'mla': return `${citAuthor}. _${citTitle}_. ${citPublisher}, ${citYear}.`;
      case 'ieee': return `${citAuthor}, "${citTitle}," ${citPublisher}, ${citYear}.`;
      case 'harvard': return `${citAuthor} (${citYear}) _${citTitle}_, ${citPublisher}.`;
      default: return `${citAuthor} (${citYear}). ${citTitle}. ${citPublisher}.`;
    }
  };

  const handleCopyCitation = () => {
    navigator.clipboard.writeText(getFormattedCitation());
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2000);
  };

  const gradePointMap: Record<string, number> = { 'A': 4.0, 'B+': 3.5, 'B': 3.0, 'C+': 2.5, 'C': 2.0, 'D+': 1.5, 'D': 1.0, 'F': 0.0 };
  const gradeScoreMap: Record<string, number> = { 'A': 85, 'B+': 75, 'B': 70, 'C+': 65, 'C': 60, 'D+': 55, 'D': 50, 'F': 40 };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    setCoursesList([...coursesList, { id: String(Date.now()), name: newCourseName, creditHours: Number(newCreditHours), gradeOrScore: newGradeScore }]);
    setNewCourseName('');
  };

  const handleRemoveCourse = (id: string) => {
    setCoursesList(coursesList.filter(c => c.id !== id));
  };

  const totalCredits = coursesList.reduce((sum, c) => sum + Number(c.creditHours), 0);
  const computedGpa = totalCredits > 0 ? (
    coursesList.reduce((sum, c) => {
      const pts = gradePointMap[c.gradeOrScore] || 3.0;
      return sum + (pts * Number(c.creditHours));
    }, 0) / totalCredits
  ).toFixed(2) : '0.00';

  const computedCwa = totalCredits > 0 ? (
    coursesList.reduce((sum, c) => {
      const score = gradeScoreMap[c.gradeOrScore] || 70;
      return sum + (score * Number(c.creditHours));
    }, 0) / totalCredits
  ).toFixed(2) : '0.00';

  const renderDisciplineContent = () => {
    const facultyLower = userProfile.faculty.toLowerCase();
    if (facultyLower.includes('health') || facultyLower.includes('nursing')) {
      return (
        <div className="space-y-6">
          <div className="p-5 bg-[#0B1120] border border-[#10B981]/30 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-[#10B981] font-bold text-sm">
              <Stethoscope size={18} /> Clinical Vitals & Rapid Reference (Health & Nursing)
            </div>
            <p className="text-xs text-slate-300">Standard clinical baselines aligned with Ghana Health Service & WHO guidelines.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-xs font-bold text-[#EAB308]">Blood Pressure (Adult)</span>
                <p className="text-xs text-slate-200 mt-1">Normal: &lt;120 / &lt;80 mmHg<br/>Hypertension Stage 1: 130-139 / 80-89 mmHg</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-xs font-bold text-[#EAB308]">Heart Rate & Temperature</span>
                <p className="text-xs text-slate-200 mt-1">Normal HR: 60 - 100 bpm<br/>Normal Temp: 36.5°C - 37.5°C</p>
              </div>
            </div>
          </div>
          <div className="p-5 bg-[#0B1120] border border-white/10 rounded-2xl space-y-3">
            <h4 className="font-bold text-sm text-[#EAB308]">IV Infusion & Drip Rate Formula</h4>
            <div className="p-3 bg-white/5 rounded-xl font-mono text-xs text-emerald-300">
              Flow Rate (gtt/min) = [ Volume (mL) × Drop Factor (gtt/mL) ] / Time (minutes)
            </div>
          </div>
        </div>
      );
    } else if (facultyLower.includes('engineering') || facultyLower.includes('science')) {
      return (
        <div className="space-y-6">
          <div className="p-5 bg-[#0B1120] border border-[#EAB308]/30 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-[#EAB308] font-bold text-sm">
              <Wrench size={18} /> Core Engineering & Science Formulas
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-xs font-bold text-emerald-400">Ohm's Law & Power</span>
                <p className="text-xs font-mono text-slate-200 mt-1">V = I × R<br/>P = V × I = I²R = V² / R</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-xs font-bold text-emerald-400">Universal Constants</span>
                <p className="text-xs font-mono text-slate-200 mt-1">c = 3.0 × 10⁸ m/s<br/>g = 9.81 m/s²</p>
              </div>
            </div>
          </div>
        </div>
      );
    } else if (facultyLower.includes('business') || facultyLower.includes('economics')) {
      return (
        <div className="space-y-6">
          <div className="p-5 bg-[#0B1120] border border-[#EAB308]/30 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-[#EAB308] font-bold text-sm">
              <TrendingUp size={18} /> Financial & Accounting Ratios Cheatsheet
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-xs font-bold text-emerald-400">Liquidity Ratios</span>
                <p className="text-xs font-mono text-slate-200 mt-1">Current Ratio = Current Assets / Current Liabilities</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-xs font-bold text-emerald-400">Profitability</span>
                <p className="text-xs font-mono text-slate-200 mt-1">Net Profit Margin = (Net Income / Revenue) × 100</p>
              </div>
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div className="space-y-6">
          <div className="p-5 bg-[#0B1120] border border-[#EAB308]/30 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-[#EAB308] font-bold text-sm">
              <Cpu size={18} /> Time Complexity & Networking Cheatsheet (Computing & IT)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-xs font-bold text-emerald-400">Big-O Order of Growth</span>
                <p className="text-xs font-mono text-slate-200 mt-1">O(1) &lt; O(log n) &lt; O(n) &lt; O(n log n) &lt; O(n²)</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-xs font-bold text-emerald-400">OSI Model Layers</span>
                <p className="text-xs font-mono text-slate-200 mt-1">1. Physical 2. Data Link 3. Network 4. Transport 5. Session 6. Presentation 7. Application</p>
              </div>
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-16">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-[#131C31] to-[#0B1120] p-6 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-[#EAB308] text-[#0B1120] rounded-2xl shadow-lg">
            <FileText size={32} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-2">
              Smart Note Pad & Toolbox <span className="text-xs px-3 py-1 bg-[#EAB308]/20 text-[#EAB308] rounded-full uppercase tracking-widest border border-[#EAB308]/30">Phase 4</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Rich note manager with offline persistence, live Web Speech classroom dictation, AI study polish, and zero-credit offline academic reference tools.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleCreateNewNote}
            className="px-5 py-3 bg-[#EAB308] text-[#0B1120] font-bold rounded-2xl hover:bg-yellow-400 transition shadow-lg flex items-center gap-2 text-sm"
          >
            <Plus size={18} /> New Note
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col h-[700px]">
          <div className="space-y-4 mb-4">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <BookMarked className="text-[#EAB308]" size={20} /> Notebook ({notes.length})
            </h2>

            <div className="relative">
              <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes or course tags..."
                className="w-full bg-[#0B1120] border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-[#EAB308]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <button 
                onClick={() => setSelectedCourseFilter('All')}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${selectedCourseFilter === 'All' ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-[#0B1120] text-slate-400 hover:text-slate-200'}`}
              >
                All
              </button>
              {coursesListTag.map(course => (
                <button 
                  key={course}
                  onClick={() => setSelectedCourseFilter(course)}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${selectedCourseFilter === course ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-[#0B1120] text-slate-400 hover:text-slate-200'}`}
                >
                  {course.split('-')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">No matching notes found.</div>
            ) : (
              filteredNotes.map(note => (
                <div 
                  key={note.id}
                  onClick={() => setActiveNoteId(note.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 space-y-2 relative group ${activeNoteId === note.id ? 'bg-[#0B1120] border-[#EAB308] shadow-lg' : 'bg-[#0B1120]/50 border-white/5 hover:border-white/20'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm text-slate-100 line-clamp-1">{note.title}</h3>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={(e) => handleTogglePin(note.id, e)}
                        className={`p-1 rounded-lg transition ${note.isPinned ? 'text-[#EAB308]' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                        <Pin size={14} />
                      </button>
                      <button 
                        onClick={(e) => handleDeleteNote(note.id, e)}
                        className="p-1 text-slate-500 hover:text-rose-400 rounded-lg transition opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">{note.content}</p>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-white/5">
                    <span className="text-[#EAB308] font-semibold">{note.course}</span>
                    <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-8 bg-[#131C31] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col h-[700px] space-y-4">
          {activeNote ? (
            <>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex-1 w-full sm:w-auto">
                  <input 
                    type="text"
                    value={activeNote.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNotes(notes.map(n => n.id === activeNote.id ? { ...n, title: val, updatedAt: new Date().toISOString() } : n));
                    }}
                    placeholder="Note Title..."
                    className="w-full bg-transparent font-black text-xl text-slate-100 outline-none border-b border-transparent focus:border-[#EAB308] pb-1"
                  />
                  <div className="flex items-center gap-2 mt-1">
                    <input 
                      type="text"
                      value={activeNote.course}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNotes(notes.map(n => n.id === activeNote.id ? { ...n, course: val, updatedAt: new Date().toISOString() } : n));
                      }}
                      placeholder="Course tag"
                      className="bg-white/5 text-[#EAB308] text-xs font-semibold px-2.5 py-1 rounded-lg outline-none border border-white/5 w-48"
                    />
                    <span className="text-xs text-slate-500">• Last saved: {new Date(activeNote.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button 
                    onClick={toggleVoiceDictation}
                    title="Live Speech-to-Text Classroom Dictation"
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-md ${isRecording ? 'bg-rose-500 text-white animate-pulse' : 'bg-white/10 hover:bg-white/25 text-slate-200 border border-white/10'}`}
                  >
                    {isRecording ? <Mic size={16} className="animate-spin" /> : <MicOff size={16} />}
                    {isRecording ? 'Listening...' : 'Voice Dictation'}
                  </button>

                  <button 
                    onClick={handleAiReorganize}
                    disabled={isAiProcessing}
                    title="AI Reorganize & Study Polish"
                    className="px-3.5 py-2 bg-[#EAB308] text-[#0B1120] hover:bg-yellow-400 rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-md disabled:opacity-50"
                  >
                    <Sparkles size={16} />
                    {isAiProcessing ? 'Polishing...' : 'AI Reorganize (-1 Credit)'}
                  </button>

                  <div className="flex items-center gap-1 bg-[#0B1120] rounded-xl p-1 border border-white/10">
                    <button onClick={handleExportTxt} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:bg-white/10 flex items-center gap-1">
                      <Download size={14} /> .txt
                    </button>
                    <button onClick={handleExportMd} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:bg-white/10 flex items-center gap-1">
                      <Download size={14} /> .md
                    </button>
                  </div>
                </div>
              </div>

              {speechErrorMsg && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle size={16} /> {speechErrorMsg}
                </div>
              )}

              {aiError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle size={16} /> {aiError}
                </div>
              )}

              <div className="flex-1 flex flex-col">
                <textarea 
                  value={activeNote.content}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNotes(notes.map(n => n.id === activeNote.id ? { ...n, content: val, updatedAt: new Date().toISOString() } : n));
                  }}
                  placeholder="Type your lecture notes here..."
                  className="w-full flex-1 bg-[#0B1120] border border-white/10 rounded-2xl p-4 text-sm text-slate-100 placeholder:text-slate-600 outline-none focus:border-[#EAB308] resize-none font-mono leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-white/10">
                <span>Characters: {activeNote.content.length} • Words: {activeNote.content.split(/\s+/).filter(Boolean).length}</span>
                <span className="text-[#10B981] font-semibold">100% Offline LocalStorage Auto-Saved</span>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">Select or create a note.</div>
          )}
        </div>
      </div>

      {isToolboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsToolboxOpen(false)}>
          <div className="bg-[#131C31] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6 max-w-5xl w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end"><button onClick={() => setIsToolboxOpen(false)} className="text-slate-400 hover:text-white">✕</button></div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl shadow-md">
              <Calculator size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Zero-Credit Offline Reference Toolbox</h2>
              <p className="text-xs text-slate-400">Runs 100% offline with zero AI credit usage</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-[#0B1120] p-1.5 rounded-2xl border border-white/10 overflow-x-auto">
            <button 
              onClick={() => setActiveToolTab('citation')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeToolTab === 'citation' ? 'bg-[#EAB308] text-[#0B1120] shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <BookOpen size={14} /> Citation
            </button>
            <button 
              onClick={() => setActiveToolTab('gpa')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeToolTab === 'gpa' ? 'bg-[#EAB308] text-[#0B1120] shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Calculator size={14} /> GPA/CWA
            </button>
            <button 
              onClick={() => setActiveToolTab('lookup')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeToolTab === 'lookup' ? 'bg-[#EAB308] text-[#0B1120] shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <HelpCircle size={14} /> Lookup
            </button>
            <button 
              onClick={() => setActiveToolTab('discipline')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeToolTab === 'discipline' ? 'bg-[#EAB308] text-[#0B1120] shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Stethoscope size={14} /> {userProfile.faculty.split(' ')[0]} Hub
            </button>
          </div>
        </div>

        {activeToolTab === 'citation' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fadeIn">
            <div className="space-y-4">
              <h3 className="font-bold text-base text-[#EAB308]">Quick Academic Citation Formatter</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Author(s)</label>
                  <input type="text" value={citAuthor} onChange={(e) => setCitAuthor(e.target.value)} className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none focus:border-[#EAB308]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Year</label>
                  <input type="text" value={citYear} onChange={(e) => setCitYear(e.target.value)} className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none focus:border-[#EAB308]" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Title</label>
                <input type="text" value={citTitle} onChange={(e) => setCitTitle(e.target.value)} className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none focus:border-[#EAB308]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Publisher</label>
                <input type="text" value={citPublisher} onChange={(e) => setCitPublisher(e.target.value)} className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none focus:border-[#EAB308]" />
              </div>
            </div>

            <div className="bg-[#0B1120] border border-white/10 rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Style</span>
                  <div className="flex gap-1.5">
                    {(['apa', 'mla', 'ieee', 'harvard'] as const).map(style => (
                      <button key={style} onClick={() => setCitationStyle(style)} className={`px-3 py-1 rounded-lg text-xs font-bold uppercase transition ${citationStyle === style ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-white/5 text-slate-400'}`}>
                        {style}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2 pt-4 border-t border-white/10">
                  <span className="text-xs font-semibold text-slate-400">Formatted Citation:</span>
                  <div className="p-4 bg-[#131C31] border border-white/10 rounded-xl font-mono text-xs text-slate-200 select-all">
                    {getFormattedCitation()}
                  </div>
                </div>
              </div>
              <button onClick={handleCopyCitation} className="w-full py-3 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl hover:bg-yellow-400 transition flex items-center justify-center gap-2 text-xs shadow-lg">
                {copiedCitation ? <Check size={16} /> : <Copy size={16} />}
                {copiedCitation ? 'Copied!' : 'Copy Citation'}
              </button>
            </div>
          </div>
        )}

        {activeToolTab === 'gpa' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h3 className="font-bold text-base text-[#EAB308]">Ghanaian Semester GPA (4.0 Scale) & CWA (100-Point Scale)</h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-[#0B1120] border border-white/10 rounded-2xl p-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400">
                        <th className="pb-2">Course</th>
                        <th className="pb-2">Credits</th>
                        <th className="pb-2">Grade</th>
                        <th className="pb-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {coursesList.map(c => (
                        <tr key={c.id}>
                          <td className="py-3 font-semibold text-slate-200">{c.name}</td>
                          <td className="py-3 text-slate-300">{c.creditHours}</td>
                          <td className="py-3 font-bold text-[#EAB308]">{c.gradeOrScore}</td>
                          <td className="py-3 text-right"><button onClick={() => handleRemoveCourse(c.id)} className="text-slate-500 hover:text-rose-400"><Trash2 size={14} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <form onSubmit={handleAddCourse} className="flex flex-col sm:flex-row gap-3 bg-[#0B1120] p-4 rounded-2xl border border-white/10">
                  <input type="text" value={newCourseName} onChange={(e) => setNewCourseName(e.target.value)} placeholder="Course Name" className="flex-1 bg-[#131C31] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none" />
                  <select value={newCreditHours} onChange={(e) => setNewCreditHours(Number(e.target.value))} className="bg-[#131C31] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none">
                    <option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option>
                  </select>
                  <select value={newGradeScore} onChange={(e) => setNewGradeScore(e.target.value)} className="bg-[#131C31] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#EAB308] font-bold outline-none">
                    <option value="A">A (4.0)</option><option value="B+">B+ (3.5)</option><option value="B">B (3.0)</option><option value="C+">C+ (2.5)</option><option value="C">C (2.0)</option><option value="D+">D+ (1.5)</option><option value="D">D (1.0)</option><option value="F">F (0.0)</option>
                  </select>
                  <button type="submit" className="px-5 py-2 bg-[#EAB308] text-[#0B1120] font-bold rounded-xl text-xs">Add</button>
                </form>
              </div>

              <div className="bg-gradient-to-br from-[#0B1120] to-[#131C31] border border-[#EAB308]/30 rounded-2xl p-6 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <h4 className="font-bold text-sm text-[#EAB308]">Summary</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5"><span className="text-xs text-slate-400">Total Credits</span><span className="font-bold text-slate-200">{totalCredits}</span></div>
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5"><span className="text-xs text-slate-400">GPA (4.0)</span><span className="text-xl font-black text-[#EAB308]">{computedGpa}</span></div>
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5"><span className="text-xs text-slate-400">CWA (100)</span><span className="text-xl font-black text-[#10B981]">{computedCwa}%</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeToolTab === 'lookup' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h3 className="font-bold text-base text-[#EAB308]">Study Units & Abbreviations Dictionary</h3>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
                <input type="text" value={lookupQuery} onChange={(e) => setLookupQuery(e.target.value)} placeholder="Search..." className="w-full bg-[#0B1120] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {lookupDictionary.filter(i => i.term.toLowerCase().includes(lookupQuery.toLowerCase())).map((item, idx) => (
                <div key={idx} className="p-4 bg-[#0B1120] border border-white/10 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between"><span className="font-bold text-sm text-[#EAB308]">{item.term}</span><span className="text-[10px] px-2 py-0.5 bg-white/5 rounded-md text-slate-400">{item.category}</span></div>
                  <p className="text-xs text-slate-300">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeToolTab === 'discipline' && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="font-bold text-base text-[#EAB308]">Discipline Hub ({userProfile.faculty})</h3>
            {renderDisciplineContent()}
          </div>
        )}
          </div>
        </div>
      )}

      <button onClick={() => setIsToolboxOpen(true)} className="fixed left-4 bottom-4 z-40 p-4 bg-[#EAB308] text-[#0B1120] rounded-full shadow-2xl hover:bg-yellow-400 transition" title="Reference & Citation Toolbox">
        <FlaskConical size={24} />
      </button>
    </div>
  );
};
