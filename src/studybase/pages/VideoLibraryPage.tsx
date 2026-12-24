import React, { useState } from 'react';
import { Video, Trash2, Clock, Layers } from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';

interface VideoItem {
  id: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  videoId: string;
  description: string;
  course: string;
}

interface SavedNote {
  id: string;
  videoId: string;
  videoTitle: string;
  timestamp: string;
  noteText: string;
  date: string;
}

export const VideoLibraryPage: React.FC = () => {
  const { theme, userProfile } = useStudyBase();

  const [videos] = useState<VideoItem[]>([
    { id: 'v1', title: `${userProfile.faculty} Lecture & Revision`, channelTitle: 'Global Academic MedEd', thumbnailUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&auto=format&fit=crop&q=60', videoId: 'dQw4w9WgXcQ', description: 'Detailed lecture breakdown.', course: 'All' },
    { id: 'v2', title: `Advanced Concepts & Clinical Practice`, channelTitle: 'Campus Study Hub', thumbnailUrl: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=600&auto=format&fit=crop&q=60', videoId: 'L_LUpnjgPso', description: 'Step-by-step guide.', course: 'All' }
  ]);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(videos[0]);
  const [timestampNotes, setTimestampNotes] = useState<SavedNote[]>([]);
  const [currentNoteText, setCurrentNoteText] = useState('');
  const [currentTimestamp, setCurrentTimestamp] = useState('00:00');

  const addTimestampNote = () => {
    if (!currentNoteText.trim() || !activeVideo) return;
    const note: SavedNote = { id: 'note_' + Date.now(), videoId: activeVideo.videoId, videoTitle: activeVideo.title, timestamp: currentTimestamp || '00:00', noteText: currentNoteText, date: new Date().toLocaleDateString() };
    setTimestampNotes([note, ...timestampNotes]);
    setCurrentNoteText('');
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className={`p-6 md:p-8 rounded-2xl border ${theme === 'dark' ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'} shadow-xl flex items-center justify-between`}>
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-[#EAB308] text-[#0B1120] rounded-xl font-bold"><Video size={26} /></div>
          <div>
            <span className="text-xs uppercase font-extrabold text-[#10B981]">Phase 5 • Video Library</span>
            <h1 className="text-2xl font-extrabold">YouTube & Study Scratchpad</h1>
          </div>
        </div>
      </div>

      {activeVideo && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className={`lg:col-span-8 p-6 rounded-2xl border ${theme === 'dark' ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'} space-y-4`}>
            <div className="relative aspect-video rounded-xl overflow-hidden bg-black shadow-2xl">
              <iframe src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}`} title={activeVideo.title} className="absolute inset-0 w-full h-full border-0" allowFullScreen />
            </div>
            <h2 className="text-lg font-bold">{activeVideo.title}</h2>
          </div>
          <div className={`lg:col-span-4 p-6 rounded-2xl border ${theme === 'dark' ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'} space-y-4`}>
            <h3 className="font-bold text-sm flex items-center gap-1"><Clock size={16} className="text-[#EAB308]" /> Scratchpad</h3>
            <div className="space-y-2">
              <input type="text" value={currentTimestamp} onChange={e => setCurrentTimestamp(e.target.value)} placeholder="00:00" className={`w-20 p-2 rounded-lg border text-xs ${theme === 'dark' ? 'bg-[#0B1120] border-white/10' : 'bg-slate-50'}`} />
              <input type="text" value={currentNoteText} onChange={e => setCurrentNoteText(e.target.value)} placeholder="Note..." className={`w-full p-2 rounded-lg border text-xs ${theme === 'dark' ? 'bg-[#0B1120] border-white/10' : 'bg-slate-50'}`} />
              <button onClick={addTimestampNote} className="w-full py-2 bg-[#EAB308] text-[#0B1120] rounded-lg font-bold text-xs">Save Note</button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {timestampNotes.filter(n => n.videoId === activeVideo.videoId).map(n => (
                <div key={n.id} className="p-2 rounded bg-black/20 text-xs flex justify-between">
                  <span><strong>{n.timestamp}:</strong> {n.noteText}</span>
                  <button onClick={() => setTimestampNotes(timestampNotes.filter(item => item.id !== n.id))} className="text-rose-400"><Trash2 size={12} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2"><Layers size={20} className="text-[#EAB308]" /> Recommended Lectures</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {videos.map(v => (
            <div key={v.videoId} onClick={() => setActiveVideo(v)} className={`rounded-2xl border cursor-pointer transition hover:border-[#EAB308] overflow-hidden ${theme === 'dark' ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200'}`}>
              <div className="relative aspect-video bg-black">
                <img src={v.thumbnailUrl} alt={v.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-4">
                <h3 className="font-bold text-sm line-clamp-2">{v.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{v.channelTitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

