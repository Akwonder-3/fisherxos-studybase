import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, Loader2, Trash2, MessageCircle, AlertCircle } from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';
import { askStudyBuddyAI } from '../config/geminiClient';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

const STARTER_PROMPTS = [
  'Explain a tough topic from my course',
  'Quiz me on my current semester',
  'Summarize key nursing ethics principles'
];

export const StudyBuddyWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { userProfile, aiQuotaUsed, aiQuotaMax, incrementAiQuota } = useStudyBase();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: `Hello ${userProfile.name}! I'm StudyBuddy, your AI academic tutor for ${userProfile.institution} (${userProfile.faculty}). How can I assist with your studies today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const clearChat = () => {
    setMessages([
      {
        id: '1',
        sender: 'ai',
        text: `Chat cleared. Hello ${userProfile.name}! I'm StudyBuddy, your AI academic tutor. How can I assist with your studies today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setError(null);
    setInput('');
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!input.trim() || loading) return;

    if (aiQuotaUsed >= aiQuotaMax) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'ai',
          text: "⚠️ Daily AI quota (50/50) reached for today. Quota resets at 12:00 AM GMT.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      return;
    }

    const userMsgText = input.trim();
    setInput('');
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    incrementAiQuota();

    try {
      const aiResponseText = await askStudyBuddyAI(userMsgText, {
        institution: userProfile.institution,
        faculty: userProfile.faculty,
        department: userProfile.department,
        level: userProfile.level,
        semester: userProfile.semester,
      });

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      const message = err?.message || String(err || 'Unknown error');
      const readable = `StudyBuddy AI request failed: ${message}. Check your internet connection and confirm VITE_GEMINI_API_KEY is configured in .env.`;
      setError(readable);
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: readable,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-[#EAB308] hover:bg-yellow-500 text-[#0B1120] p-4 rounded-full shadow-2xl flex items-center space-x-2 font-bold transition transform hover:scale-105 border-2 border-white/20"
        title="Open StudyBuddy AI"
      >
        <Sparkles className="h-6 w-6 animate-pulse" />
        <span className="hidden md:inline">StudyBuddy AI</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#131C31] text-white h-full flex flex-col shadow-2xl border-l border-white/10">
            <div className="p-4 bg-[#0B1120] border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-[#EAB308]/20 text-[#EAB308] rounded-xl"><Bot className="h-6 w-6" /></div>
                <div>
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    StudyBuddy AI
                    <span className="text-xs bg-[#10B981]/20 text-[#10B981] px-2 py-0.5 rounded-full font-normal">Active</span>
                  </h3>
                  <p className="text-xs text-slate-400">{userProfile.institution} • {userProfile.level}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={clearChat} className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition" title="Clear Chat">
                  <Trash2 className="h-5 w-5" />
                </button>
                <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition"><X className="h-5 w-5" /></button>
              </div>
            </div>

            <div className="px-4 py-2 bg-[#0B1120]/50 border-b border-white/5 flex justify-between items-center text-xs text-slate-300">
              <span>Daily AI Quota</span>
              <span className="font-semibold text-[#10B981]">{aiQuotaUsed} / {aiQuotaMax} used</span>
            </div>

            {error && (
              <div className="px-4 my-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-300 leading-relaxed">
                <span className="flex items-center gap-1"><AlertCircle size={14} className="text-rose-400" /> {error}</span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                <MessageCircle size={14} className="text-[#EAB308]" /> Starters
              </div>
              <div className="flex gap-2 flex-wrap">
                {STARTER_PROMPTS.map(prompt => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setInput(prompt)}
                    disabled={loading}
                    className="px-3 py-1.5 bg-[#0B1120] border border-white/10 rounded-xl text-xs text-slate-300 hover:border-[#EAB308] hover:text-white transition disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              {messages.map(msg => (
                <div key={msg.id} className={`flex items-start space-x-3 ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`p-2 rounded-xl shrink-0 ${msg.sender === 'user' ? 'bg-[#EAB308] text-[#0B1120]' : 'bg-[#0B1120] text-[#EAB308] border border-white/10'}`}>
                    {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className={`max-w-[75%] p-3.5 rounded-2xl text-sm leading-relaxed ${msg.sender === 'user' ? 'bg-[#EAB308] text-[#0B1120] rounded-tr-none font-medium' : 'bg-[#0B1120] text-slate-200 rounded-tl-none border border-white/10'}`}>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    <span className={`block text-[10px] mt-1 text-right ${msg.sender === 'user' ? 'text-[#0B1120]/70' : 'text-slate-400'}`}>{msg.timestamp}</span>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center space-x-2 text-slate-400 text-sm p-3 bg-[#0B1120] rounded-xl w-fit border border-white/10">
                  <Loader2 className="h-4 w-4 animate-spin text-[#EAB308]" />
                  <span>StudyBuddy is thinking (MINIMAL)...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 bg-[#0B1120] border-t border-white/10 flex items-center space-x-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask anything about your courses..."
                className="flex-1 bg-[#131C31] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#EAB308]"
              />
              <button type="submit" disabled={loading || !input.trim()} className="bg-[#EAB308] hover:bg-yellow-500 disabled:opacity-50 text-[#0B1120] p-3 rounded-xl transition font-bold">
                <Send className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

