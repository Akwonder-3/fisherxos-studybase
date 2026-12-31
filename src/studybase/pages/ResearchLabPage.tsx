import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  FileText,
  FlaskConical,
  Globe,
  Image as ImageIcon,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  Volume2
} from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { askStudyBuddyAI } from '../config/geminiClient';
import { GHANA_GOVERNING_COUNCILS } from '../config/ghanaAcademics';
import { parseYouTubeVideoId } from './VideoLibraryPage';

const COUNCIL_KEY = 'studybase_v1_council';
const MAX_ATTACHED_FILES = 4;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

interface LectureBrief {
  title: string;
  executiveSummary: string;
  learningObjectives: string[];
  keyTopics: string[];
  practicalApplications: string[];
  assessmentTips: string[];
  councilFocus: string;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface AttachedFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  inlineData: { data: string; mimeType: string };
}

const readStoredCouncilId = (): string => {
  try {
    return localStorage.getItem(COUNCIL_KEY) || 'nmc';
  } catch {
    return 'nmc';
  }
};

const stripCodeFences = (text: string): string =>
  text.replace(/^\s*```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();

const toStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
};

const isAiFailure = (text: string): boolean =>
  text.includes('Please configure your VITE_GEMINI_API_KEY') ||
  text.includes('An error occurred while connecting to StudyBuddy AI');

const parseLectureBrief = (text: string): LectureBrief | null => {
  const cleaned = stripCodeFences(text);
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end <= start) return null;

  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const raw = parsed as Record<string, unknown>;

    const brief: LectureBrief = {
      title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Lecture Brief',
      executiveSummary: typeof raw.executiveSummary === 'string' ? raw.executiveSummary.trim() : '',
      learningObjectives: toStringArray(raw.learningObjectives),
      keyTopics: toStringArray(raw.keyTopics),
      practicalApplications: toStringArray(raw.practicalApplications),
      assessmentTips: toStringArray(raw.assessmentTips),
      councilFocus: typeof raw.councilFocus === 'string' ? raw.councilFocus.trim() : ''
    };

    if (!brief.executiveSummary && brief.learningObjectives.length === 0 && brief.keyTopics.length === 0) return null;
    return brief;
  } catch {
    return null;
  }
};

const extractJsonArray = (text: string): unknown[] | null => {
  const cleaned = stripCodeFences(text);
  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start === -1 || end <= start) return null;

  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as unknown;
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const parseQuizQuestions = (text: string): QuizQuestion[] | null => {
  const rawItems = extractJsonArray(text);
  if (!rawItems) return null;

  const questions: QuizQuestion[] = rawItems.map((item, index) => {
    if (!item || typeof item !== 'object') return null;
    const raw = item as Record<string, unknown>;
    const options = toStringArray(raw.options);

    if (options.length !== 4) return null;
    if (typeof raw.question !== 'string' || raw.question.trim().length === 0) return null;
    if (typeof raw.correctIndex !== 'number' || raw.correctIndex < 0 || raw.correctIndex > 3) return null;
    const explanation = typeof raw.explanation === 'string' && raw.explanation.trim()
      ? raw.explanation.trim()
      : 'The correct answer is supported by the source material and the generated brief.';

    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `quiz_${index + 1}`,
      question: raw.question.trim(),
      options,
      correctIndex: raw.correctIndex,
      explanation
    };
  }).filter((question): question is QuizQuestion => question !== null);

  return questions.length > 0 ? questions : null;
};

const buildFallbackQuestion = (index: number, brief: LectureBrief): QuizQuestion => {
  const pool = [...brief.learningObjectives, ...brief.keyTopics, brief.executiveSummary]
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  const safePool = pool.length > 0 ? pool : [brief.title || 'Lecture key points'];
  const offset = index % safePool.length;
  const correct = safePool[offset];
  const distractors = safePool.filter((_, poolIndex) => poolIndex !== offset).slice(0, 3);

  while (distractors.length < 3) {
    distractors.push(`Related consideration ${distractors.length + 1} from ${brief.title || 'this lecture'}`);
  }

  const options = [correct, ...distractors];
  const rotation = index % options.length;
  const rotatedOptions = [...options.slice(rotation), ...options.slice(0, rotation)];

  return {
    id: `fallback_${index + 1}`,
    question: index % 2 === 0
      ? 'Which statement is best supported by the lecture material?'
      : `Which item is a key takeaway from ${brief.title || 'this lecture'}?`,
    options: rotatedOptions,
    correctIndex: rotation,
    explanation: `This is drawn from the generated brief: ${correct}`
  };
};

const readFileAsInlineData = (file: File): Promise<{ data: string; mimeType: string }> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not read the selected file.'));
        return;
      }
      const commaIndex = result.indexOf(',');
      resolve({
        data: commaIndex >= 0 ? result.slice(commaIndex + 1) : result,
        mimeType: file.type || 'application/octet-stream'
      });
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });

const BriefSection: React.FC<{ title: string; items: string[] }> = ({ title, items }) => {
  if (items.length === 0) return null;
  return (
    <div>
      <h4 className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#EAB308]">{title}</h4>
      <ul className="space-y-1.5 text-sm">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="flex gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EAB308]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const ResearchLabPage: React.FC = () => {
  const { theme, userProfile, aiQuotaUsed, aiQuotaMax, incrementAiQuota } = useStudyBase();

  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [wikipediaUrl, setWikipediaUrl] = useState('');
  const [notesText, setNotesText] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [uploadError, setUploadError] = useState('');

  const [councilId, setCouncilId] = useState<string>(readStoredCouncilId);

  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [aiError, setAiError] = useState('');
  const [brief, setBrief] = useState<LectureBrief | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number | undefined>>({});
  const [explainedIds, setExplainedIds] = useState<Set<number>>(new Set());
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  const [isDictating, setIsDictating] = useState(false);
  const [dictationError, setDictationError] = useState('');
  const recognitionRef = useRef<any>(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const council = GHANA_GOVERNING_COUNCILS.find((item) => item.id === councilId) ?? GHANA_GOVERNING_COUNCILS[0];

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const buildStudentContext = () => ({
    institution: userProfile.institution || 'Ghana tertiary institution',
    faculty: userProfile.faculty || 'General faculty',
    department: userProfile.department || 'General department',
    level: userProfile.level || 'Undergraduate',
    semester: userProfile.semester || 'Current semester'
  });

  const fetchWikipediaExtract = async (rawUrl: string): Promise<string> => {
    let title = '';
    try {
      const url = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
      const match = url.pathname.match(/\/wiki\/([^/?#]+)/);
      if (match) title = decodeURIComponent(match[1].replace(/_/g, ' '));
    } catch {
      return '';
    }
    if (!title) return '';

    try {
      const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`);
      if (!response.ok) return '';
      const data = (await response.json()) as { extract?: string };
      return data.extract?.slice(0, 4000) ?? '';
    } catch {
      return '';
    }
  };

  const buildSourceContext = async (): Promise<{ context: string; images: { inlineData: AttachedFile['inlineData'] }[] }> => {
    const sections: string[] = [];
    const images = attachedFiles.map((file) => ({ inlineData: file.inlineData }));

    if (youtubeUrl.trim()) {
      const videoId = parseYouTubeVideoId(youtubeUrl);
      sections.push(`YouTube source:\n${youtubeUrl.trim()}${videoId ? `\nvideoId: ${videoId}` : ''}`);
    }

    if (wikipediaUrl.trim()) {
      const extract = await fetchWikipediaExtract(wikipediaUrl.trim());
      sections.push(
        `Wikipedia source:\n${wikipediaUrl.trim()}${extract ? `\nExtract:\n${extract}` : '\n(The page extract could not be fetched; use the URL and available knowledge cautiously.)'}`
      );
    }

    if (notesText.trim()) sections.push(`Student notes:\n${notesText.trim()}`);

    if (attachedFiles.length > 0) {
      sections.push(
        `Attached files:\n${attachedFiles.map((file) => `- ${file.name} (${file.mimeType}, ${Math.round(file.size / 1024)} KB)`).join('\n')}\nThe actual media is supplied as inline data to the model.`
      );
    }

    return { context: sections.join('\n\n'), images };
  };

  const handleFiles = async (files: File[] | null) => {
    if (!files || files.length === 0) return;
    setUploadError('');

    if (attachedFiles.length + files.length > MAX_ATTACHED_FILES) {
      setUploadError(`You can attach up to ${MAX_ATTACHED_FILES} files.`);
      return;
    }

    const accepted: AttachedFile[] = [];
    for (const file of files) {
      const lowerName = file.name.toLowerCase();
      const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
      const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp|svg)$/.test(lowerName);
      if (!isImage && !isPdf) {
        setUploadError('Only image and PDF files are supported.');
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setUploadError('Each file must be 10 MB or smaller.');
        continue;
      }
      try {
        const fallbackMimeType = isPdf ? 'application/pdf' : file.type;
        const inlineData = await readFileAsInlineData(file);
        accepted.push({
          id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: inlineData.mimeType === 'application/octet-stream' ? fallbackMimeType : inlineData.mimeType,
          size: file.size,
          inlineData: {
            data: inlineData.data,
            mimeType: inlineData.mimeType === 'application/octet-stream' ? fallbackMimeType : inlineData.mimeType
          }
        });
      } catch {
        setUploadError('One or more files could not be read.');
      }
    }

    if (accepted.length > 0) {
      setAttachedFiles((current) => [...current, ...accepted].slice(0, MAX_ATTACHED_FILES));
    }
  };

  const removeFile = (id: string) => {
    setAttachedFiles((current) => current.filter((file) => file.id !== id));
  };

  const toggleDictation = () => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      setDictationError('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isDictating) {
      recognitionRef.current?.stop();
      setIsDictating(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-GB';

      recognition.onstart = () => {
        setIsDictating(true);
        setDictationError('');
      };
      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          transcript += event.results[index][0].transcript;
        }
        if (transcript.trim()) {
          setNotesText((current) => (current.trim() ? `${current.trim()}\n${transcript.trim()}` : transcript.trim()));
        }
      };
      recognition.onerror = (event: any) => {
        setDictationError(`Dictation error: ${event.error}`);
        setIsDictating(false);
      };
      recognition.onend = () => setIsDictating(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setDictationError('Unable to start speech recognition.');
      setIsDictating(false);
    }
  };

  const speakBrief = () => {
    if (!brief) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setAiError('Speech synthesis is not supported in this browser.');
      return;
    }

    window.speechSynthesis.cancel();
    const text = [
      brief.title,
      brief.executiveSummary,
      'Learning objectives:',
      brief.learningObjectives.join('. '),
      'Key topics:',
      brief.keyTopics.join('. '),
      'Practical applications:',
      brief.practicalApplications.join('. '),
      'Assessment and study tips:',
      brief.assessmentTips.join('. '),
      brief.councilFocus
    ].join('\n\n');

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const resetQuiz = () => {
    setSelectedAnswers({});
    setExplainedIds(new Set());
    setQuizSubmitted(false);
    setQuizScore(null);
  };

  const handleGenerateBrief = async () => {
    setAiError('');

    const hasSource = Boolean(youtubeUrl.trim() || wikipediaUrl.trim() || notesText.trim() || attachedFiles.length > 0);
    if (!hasSource) {
      setAiError('Add a YouTube/Wikipedia link, notes, or an image/PDF before compiling a brief.');
      return;
    }
    if (aiQuotaUsed >= aiQuotaMax) {
      setAiError('AI quota reached for today. Please reset your quota or upgrade your tier.');
      return;
    }

    setIsGeneratingBrief(true);
    try {
      const source = await buildSourceContext();
      if (!source.context.trim()) {
        setAiError('No usable source content was provided.');
        return;
      }

      const prompt = `You are StudyBuddy, an academic brief compiler for a Ghanaian tertiary student.
Student context: ${userProfile.institution || 'Ghana tertiary institution'} | ${userProfile.faculty || 'General faculty'} - ${userProfile.department || 'General department'} | ${userProfile.level || 'Undergraduate'} | ${userProfile.semester || 'Current semester'}
Governing council: ${council.name} (${council.shortName}). Council scope: ${council.description}

Create a structured, source-grounded Lecture Brief that this student can use for revision and assessment preparation. Tailor the terminology, examples, professional or clinical standards, and assessment expectations to the governing council and to Ghanaian tertiary education. Use the provided sources and notes; if a source is unavailable, rely only on general academic knowledge and avoid inventing specific citations.

Sources and notes:
${source.context}

Return ONLY valid JSON using exactly this schema:
{"title":"string","executiveSummary":"string","learningObjectives":["string"],"keyTopics":["string"],"practicalApplications":["string"],"assessmentTips":["string"],"councilFocus":"string"}
Do not include markdown fences, commentary, or text outside the JSON object.`;

      const response = await askStudyBuddyAI(prompt, buildStudentContext(), {
        thinkingLevel: 'MEDIUM',
        images: source.images
      });

      if (isAiFailure(response)) {
        setAiError(response);
        return;
      }
      const parsed = parseLectureBrief(response);
      if (!parsed) {
        setAiError('The AI response could not be read as a structured brief. Please try again.');
        return;
      }

      setBrief(parsed);
      resetQuiz();
      incrementAiQuota();
    } catch (error) {
      setAiError(error instanceof Error ? error.message : 'Unable to compile the lecture brief.');
    } finally {
      setIsGeneratingBrief(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!brief) {
      setAiError('Compile a Lecture Brief first, then generate the 5-question quiz.');
      return;
    }
    setAiError('');
    if (aiQuotaUsed >= aiQuotaMax) {
      setAiError('AI quota reached for today. Please reset your quota or upgrade your tier.');
      return;
    }

    setIsGeneratingQuiz(true);
    try {
      const source = await buildSourceContext();
      const prompt = `You are StudyBuddy's assessment writer.
Student context: ${userProfile.institution || 'Ghana tertiary institution'} | ${userProfile.faculty || 'General faculty'} - ${userProfile.department || 'General department'} | ${userProfile.level || 'Undergraduate'} | ${userProfile.semester || 'Current semester'}
Governing council: ${council.name} (${council.shortName}). Council scope: ${council.description}

Below is a Lecture Brief and the source material it was built from. Create exactly 5 multiple-choice questions that are source-grounded: every correct answer must be supportable from the brief or the provided sources. Use plausible distractors, vary the correct-answer positions, and do not repeat questions. For each question, include a clear explanation of why the correct answer is right and why the distractors are not.

Lecture Brief JSON:
${JSON.stringify(brief)}

Sources and notes:
${source.context}

Return ONLY a JSON array of exactly 5 objects using this schema:
[{"id":"q1","question":"string","options":["string","string","string","string"],"correctIndex":0,"explanation":"string"}]
correctIndex is 0-based. Do not include markdown fences or text outside the JSON array.`;

      const response = await askStudyBuddyAI(prompt, buildStudentContext(), {
        thinkingLevel: 'MEDIUM',
        images: source.images
      });

      if (isAiFailure(response)) {
        setAiError(response);
        return;
      }
      const parsed = parseQuizQuestions(response);
      if (!parsed) {
        setAiError('The AI response could not be read as quiz questions. Please try again.');
        return;
      }

      const finalized = parsed.slice(0, 5);
      while (finalized.length < 5) finalized.push(buildFallbackQuestion(finalized.length, brief));

      setQuestions(finalized);
      resetQuiz();
      incrementAiQuota();
    } catch (error) {
      setAiError(error instanceof Error ? error.message : 'Unable to generate the quiz.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const submitQuiz = () => {
    if (questions.length === 0) return;
    if (questions.some((_, index) => selectedAnswers[index] === undefined)) {
      setAiError('Answer all five questions before submitting.');
      return;
    }
    const score = questions.filter((question, index) => selectedAnswers[index] === question.correctIndex).length;
    setQuizScore(score);
    setQuizSubmitted(true);
  };

  const toggleExplained = (index: number) => {
    setExplainedIds((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const surface = theme === 'dark' ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200';
  const inputClass = theme === 'dark'
    ? 'bg-[#0B1120] border-white/10 text-slate-100 placeholder:text-slate-500'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400';
  const subtleText = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';
  const subtleButton = theme === 'dark' ? 'border-white/10 hover:bg-white/5' : 'border-slate-200 hover:bg-slate-50';
  const unansweredCount = questions.filter((_, index) => selectedAnswers[index] === undefined).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className={`p-6 md:p-8 rounded-3xl border ${surface} shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4`}>
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-[#EAB308] text-[#0B1120] rounded-2xl"><FlaskConical size={26} /></div>
          <div>
            <span className="text-[10px] uppercase font-extrabold text-[#10B981] tracking-widest">Phase 5 • Research Lab</span>
            <h1 className="text-2xl font-extrabold">AI Lecture Brief Compiler &amp; Source-Grounded Quiz</h1>
            <p className={`text-xs mt-1 ${subtleText}`}>Tailor briefs to your institution, level, and governing council, then test yourself with five source-grounded questions.</p>
          </div>
        </div>
        <div className={`inline-flex items-center gap-2 self-start rounded-xl border px-3 py-2 text-xs md:self-auto ${theme === 'dark' ? 'bg-black/20 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
          <span className={subtleText}>AI quota</span>
          <strong>{aiQuotaUsed}/{aiQuotaMax}</strong>
        </div>
      </div>

      <div className={`space-y-4 rounded-3xl border p-5 shadow-lg md:p-6 ${surface}`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Globe size={20} className="text-[#EAB308]" /> Source Intake
          </h2>
          <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${subtleButton}`}>
            <Upload size={14} /> Image / PDF
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              multiple
              className="hidden"
              onChange={(event) => {
                const selected = Array.from(event.target.files ?? []);
                event.target.value = '';
                void handleFiles(selected);
              }}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="youtube-url" className={`text-[11px] font-bold uppercase tracking-wider ${subtleText}`}>YouTube URL</label>
            <input
              id="youtube-url"
              type="text"
              value={youtubeUrl}
              onChange={(event) => setYoutubeUrl(event.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#EAB308] ${inputClass}`}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="wikipedia-url" className={`text-[11px] font-bold uppercase tracking-wider ${subtleText}`}>Wikipedia URL</label>
            <input
              id="wikipedia-url"
              type="text"
              value={wikipediaUrl}
              onChange={(event) => setWikipediaUrl(event.target.value)}
              placeholder="https://en.wikipedia.org/wiki/..."
              className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#EAB308] ${inputClass}`}
            />
          </div>
        </div>

        {attachedFiles.length > 0 && (
          <ul className="space-y-2">
            {attachedFiles.map((file) => (
              <li key={file.id} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${theme === 'dark' ? 'border-white/10 bg-black/20' : 'border-slate-200 bg-slate-50'}`}>
                {file.mimeType === 'application/pdf' ? (
                  <FileText size={16} className="shrink-0 text-[#EAB308]" />
                ) : (
                  <ImageIcon size={16} className="shrink-0 text-[#EAB308]" />
                )}
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <span className={`shrink-0 ${subtleText}`}>{Math.round(file.size / 1024)} KB</span>
                <button type="button" onClick={() => removeFile(file.id)} className="shrink-0 text-rose-400" aria-label={`Remove ${file.name}`}>
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {uploadError && <p className="text-xs text-rose-400">{uploadError}</p>}

        <div className="space-y-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <label htmlFor="research-notes" className={`text-[11px] font-bold uppercase tracking-wider ${subtleText}`}>Voice notes / lecture notes</label>
            <button
              type="button"
              onClick={toggleDictation}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                isDictating
                  ? 'border-rose-400/60 bg-rose-500/10 text-rose-300'
                  : subtleButton
              }`}
            >
              {isDictating ? <MicOff size={14} /> : <Mic size={14} />}
              {isDictating ? 'Stop dictation' : 'Voice Dictation'}
            </button>
          </div>
          <textarea
            id="research-notes"
            rows={5}
            value={notesText}
            onChange={(event) => setNotesText(event.target.value)}
            placeholder="Paste notes, or speak them into the microphone..."
            className={`w-full resize-y rounded-xl border px-3 py-3 text-sm leading-relaxed outline-none focus:border-[#EAB308] ${inputClass}`}
          />
          {dictationError && <p className="text-xs text-rose-400">{dictationError}</p>}
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-2xl border p-3 md:grid-cols-[1fr_auto] md:items-end md:gap-4">
          <div className="space-y-1">
            <label htmlFor="council-select" className={`text-[11px] font-bold uppercase tracking-wider ${subtleText}`}>Governing Council</label>
            <select
              id="council-select"
              value={councilId}
              onChange={(event) => {
                setCouncilId(event.target.value);
                try {
                  localStorage.setItem(COUNCIL_KEY, event.target.value);
                } catch {
                }
              }}
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#EAB308] ${inputClass}`}
            >
              {GHANA_GOVERNING_COUNCILS.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </div>
          <div className="md:max-w-[240px]">
            <p className={`text-[10px] font-bold uppercase tracking-wider ${subtleText}`}>Council focus</p>
            <p className="text-xs leading-relaxed">{council.description}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleGenerateBrief()}
          disabled={isGeneratingBrief}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EAB308] px-5 py-3 text-xs font-extrabold text-[#0B1120] disabled:opacity-60"
        >
          {isGeneratingBrief ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />}
          {isGeneratingBrief ? 'Compiling brief...' : 'Generate Structured Lecture Brief'}
        </button>
        {aiError && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{aiError}</p>}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={`space-y-4 rounded-3xl border p-5 shadow-lg md:p-6 lg:col-span-7 ${surface}`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <BookOpen size={20} className="text-[#EAB308]" /> Lecture Brief
            </h2>
            {brief && (
              <button
                type="button"
                onClick={isSpeaking ? stopSpeaking : speakBrief}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${subtleButton}`}
              >
                <Volume2 size={14} />
                {isSpeaking ? 'Stop listen' : 'Listen'}
              </button>
            )}
          </div>

          {brief ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-extrabold leading-tight">{brief.title}</h3>
                <p className={`mt-1 text-[11px] ${subtleText}`}>
                  Tailored to {userProfile.institution || 'your institution'} • {userProfile.level || 'your level'} • {council.shortName}
                </p>
              </div>

              <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-black/20 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-[#EAB308]">Executive Summary</h4>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{brief.executiveSummary}</p>
              </div>

              {brief.councilFocus && (
                <div className={`rounded-2xl border border-[#EAB308]/30 p-4 ${theme === 'dark' ? 'bg-[#EAB308]/5' : 'bg-[#EAB308]/10'}`}>
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-[#EAB308]">Governing Council Focus</h4>
                  <p className="mt-1 text-sm leading-relaxed">{brief.councilFocus}</p>
                </div>
              )}

              <BriefSection title="Learning Objectives" items={brief.learningObjectives} />
              <BriefSection title="Key Topics" items={brief.keyTopics} />
              <BriefSection title="Practical Applications" items={brief.practicalApplications} />
              <BriefSection title="Assessment & Study Tips" items={brief.assessmentTips} />
            </div>
          ) : (
            <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
              <FlaskConical size={40} className="text-[#EAB308]" />
              <p className="mt-3 text-sm font-bold">No brief compiled yet</p>
              <p className={`mt-1 max-w-sm text-xs ${subtleText}`}>
                Add sources or notes, choose your governing council, and generate a structured brief tailored to your institution and level.
              </p>
            </div>
          )}
        </div>

        <div className={`space-y-4 rounded-3xl border p-5 shadow-lg md:p-6 lg:col-span-5 ${surface}`}>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <CheckCircle2 size={20} className="text-[#EAB308]" /> Source Readiness
          </h2>
          <ul className={`space-y-2 text-sm ${subtleText}`}>
            <li className="flex items-start gap-2">
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${youtubeUrl.trim() ? 'bg-emerald-400' : 'bg-slate-500'}`} />
              YouTube source {youtubeUrl.trim() ? 'added' : 'not added'}
            </li>
            <li className="flex items-start gap-2">
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${wikipediaUrl.trim() ? 'bg-emerald-400' : 'bg-slate-500'}`} />
              Wikipedia source {wikipediaUrl.trim() ? 'added' : 'not added'}
            </li>
            <li className="flex items-start gap-2">
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${notesText.trim() ? 'bg-emerald-400' : 'bg-slate-500'}`} />
              Notes {notesText.trim() ? 'added' : 'not added'}
            </li>
            <li className="flex items-start gap-2">
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${attachedFiles.length > 0 ? 'bg-emerald-400' : 'bg-slate-500'}`} />
              Uploads {attachedFiles.length > 0 ? `${attachedFiles.length} attached` : 'not added'}
            </li>
          </ul>
          <div className={`rounded-2xl border p-3 text-xs leading-relaxed ${theme === 'dark' ? 'bg-black/20 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
            <p className="font-bold text-[#EAB308]">Governing council</p>
            <p className="mt-1">{council.name}</p>
            <p className={`mt-1 ${subtleText}`}>{council.description}</p>
          </div>
        </div>
      </div>

      <div className={`space-y-4 rounded-3xl border p-5 shadow-lg md:p-6 ${surface}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <CheckCircle2 size={20} className="text-[#EAB308]" /> 5-Question Source-Grounded Quiz
            </h2>
            <p className={`mt-1 text-xs ${subtleText}`}>
              {questions.length === 5
                ? 'Answer all five, then submit. Use Explain Answer on every question for the reasoning.'
                : 'Generate the quiz from the current brief and sources. Every question includes an Explain Answer button.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {questions.length === 5 && (
              <button
                type="button"
                onClick={resetQuiz}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition ${subtleButton}`}
              >
                <RotateCcw size={14} /> Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleGenerateQuiz()}
              disabled={!brief || isGeneratingQuiz}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EAB308] px-4 py-2 text-xs font-extrabold text-[#0B1120] disabled:opacity-60"
            >
              {isGeneratingQuiz ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {questions.length === 0 ? 'Generate Quiz' : 'Regenerate Quiz'}
            </button>
          </div>
        </div>

        {quizSubmitted && quizScore !== null && (
          <div className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 ${quizScore === 5 ? 'border-emerald-500/40 bg-emerald-500/10' : theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
            <span className="text-sm font-bold">
              Score: {quizScore} / 5 ({Math.round((quizScore / 5) * 100)}%)
            </span>
            <span className={`text-xs ${subtleText}`}>
              {quizScore === 5 ? 'Perfect source-grounded performance.' : 'Review the explanations and regenerate when ready.'}
            </span>
          </div>
        )}

        {questions.length === 0 ? (
          <div className="rounded-2xl border border-dashed px-6 py-10 text-center">
            <CheckCircle2 size={32} className="mx-auto text-[#EAB308]" />
            <p className="mt-2 text-sm font-bold">No quiz yet</p>
            <p className={`mt-1 text-xs ${subtleText}`}>
              Generate a brief first, then create five source-grounded questions with Explain Answer for each.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {questions.map((question, index) => {
              const selected = selectedAnswers[index];
              const isExplained = explainedIds.has(index);
              const isCorrect = selected !== undefined && selected === question.correctIndex;
              return (
                <div key={question.id} className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-black/20 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-bold">
                      <span className="mr-1.5 text-[#EAB308]">{index + 1}.</span>
                      {question.question}
                    </h3>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      !quizSubmitted
                        ? selected === undefined
                          ? theme === 'dark' ? 'bg-white/10 text-slate-300' : 'bg-slate-200 text-slate-600'
                          : 'bg-[#EAB308]/15 text-[#EAB308]'
                        : isCorrect
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-rose-500/15 text-rose-300'
                    }`}>
                      {!quizSubmitted
                        ? (selected === undefined ? 'Unanswered' : 'Answered')
                        : isCorrect
                          ? 'Correct'
                          : 'Incorrect'}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2">
                    {question.options.map((option, optionIndex) => {
                      const isSelected = selected === optionIndex;
                      const isMarked = quizSubmitted && optionIndex === question.correctIndex;
                      return (
                        <button
                          key={optionIndex}
                          type="button"
                          onClick={() => setSelectedAnswers((current) => ({ ...current, [index]: optionIndex }))}
                          disabled={quizSubmitted}
                          className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-80 ${
                            isSelected
                              ? 'border-[#EAB308] bg-[#EAB308]/10'
                              : isMarked
                                ? 'border-emerald-500/60 bg-emerald-500/10'
                                : subtleButton
                          }`}
                        >
                          <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-extrabold ${
                            isSelected
                              ? 'border-[#EAB308] bg-[#EAB308] text-[#0B1120]'
                              : theme === 'dark' ? 'border-white/20 text-slate-400' : 'border-slate-300 text-slate-500'
                          }`}>
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-start">
                    <button
                      type="button"
                      onClick={() => toggleExplained(index)}
                      className={`inline-flex items-center justify-center gap-1.5 self-start rounded-lg border px-3 py-2 text-xs font-bold transition ${subtleButton}`}
                    >
                      <BookOpen size={14} /> Explain Answer
                    </button>
                    {isExplained && (
                      <div className={`flex-1 rounded-xl border p-3 text-xs leading-relaxed ${theme === 'dark' ? 'bg-[#0B1120]/60 border-white/10' : 'bg-white border-slate-200'}`}>
                        <p className="font-extrabold text-[#EAB308]">Explanation</p>
                        <p className="mt-1">{question.explanation}</p>
                        <p className={`mt-2 ${subtleText}`}>Correct answer: {question.options[question.correctIndex]}</p>
                        {selected !== undefined && (
                          <p className={`mt-1 ${isCorrect ? 'text-emerald-400' : 'text-rose-300'}`}>
                            Your answer: {question.options[selected]} ({isCorrect ? 'correct' : 'incorrect'}).
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {questions.length === 5 && (
          <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className={`text-xs ${subtleText}`}>
              {unansweredCount} unanswered question{unansweredCount === 1 ? '' : 's'}.
            </p>
            <button
              type="button"
              onClick={submitQuiz}
              disabled={unansweredCount > 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EAB308] px-4 py-2 text-xs font-extrabold text-[#0B1120] disabled:opacity-60"
            >
              <CheckCircle2 size={16} /> Submit Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
