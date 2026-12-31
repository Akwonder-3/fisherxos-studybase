import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkPlus,
  ChevronDown,
  Clock,
  ExternalLink,
  Link2,
  Loader2,
  Play,
  Search,
  Trash2,
  Video
} from 'lucide-react';
import { useStudyBase } from '../context/StudyBaseContext';

const BOOKMARKS_KEY = 'studybase_v1_video_bookmarks';
const NOTES_KEY = 'studybase_v1_video_notes';
const YOUTUBE_API_KEY: string | undefined = import.meta.env.VITE_YOUTUBE_API_KEY;

const QUICK_SEARCHES = ['Ghana nursing research', 'WHO guidelines', 'Data structures and algorithms'];

interface VideoItem {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  description: string;
  publishedAt?: string;
}

interface SavedNote {
  id: string;
  videoId: string;
  videoTitle: string;
  timestamp: string;
  noteText: string;
  date: string;
}

interface YouTubeSearchResponse {
  items?: Array<{
    id?: { videoId?: string };
    snippet?: {
      title?: string;
      channelTitle?: string;
      description?: string;
      thumbnails?: { medium?: { url?: string } };
      publishedAt?: string;
    };
  }>;
}

const readStoredValue = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export const parseYouTubeVideoId = (input: string): string | null => {
  const value = input.trim();
  if (!value) return null;
  if (VIDEO_ID_PATTERN.test(value)) return value;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, '');
  if (host === 'youtu.be') {
    const id = url.pathname.split('/')[1];
    return id && VIDEO_ID_PATTERN.test(id) ? id : null;
  }

  if (host === 'youtube.com' || host === 'music.youtube.com') {
    const watchId = url.searchParams.get('v');
    if (watchId && VIDEO_ID_PATTERN.test(watchId)) return watchId;

    const segments = url.pathname.split('/').filter(Boolean);
    const first = segments[0];
    const second = segments[1];
    if ((first === 'shorts' || first === 'embed' || first === 'live') && second && VIDEO_ID_PATTERN.test(second)) {
      return second;
    }
  }

  return null;
};

const normalizeTimestamp = (input: string): string | null => {
  const match = input.trim().match(/^(?:(\d{1,3}):)?([0-5]?\d):([0-5]?\d)$/);
  if (!match) return null;

  const hours = match[1] ? Number(match[1]) : 0;
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  if (!Number.isFinite(hours) || minutes > 59 || seconds > 59) return null;

  const hourPrefix = hours > 0 ? `${String(hours).padStart(2, '0')}:` : '';
  return `${hourPrefix}${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

const fetchVideoMetadata = async (videoId: string): Promise<{ title: string; channelTitle: string }> => {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`;
    const response = await fetch(oembedUrl);
    if (response.ok) {
      const data = (await response.json()) as { title?: string; author_name?: string };
      return {
        title: data.title?.trim() || `YouTube video ${videoId}`,
        channelTitle: data.author_name?.trim() || 'Unknown channel'
      };
    }
  } catch {
  }
  return { title: `YouTube video ${videoId}`, channelTitle: 'Unknown channel' };
};

const searchYouTubeVideos = async (query: string): Promise<VideoItem[]> => {
  if (!YOUTUBE_API_KEY) {
    throw new Error('VITE_YOUTUBE_API_KEY is not set. Add it to your .env file to search YouTube.');
  }

  const endpoint = new URL('https://www.googleapis.com/youtube/v3/search');
  endpoint.searchParams.set('part', 'snippet');
  endpoint.searchParams.set('type', 'video');
  endpoint.searchParams.set('maxResults', '24');
  endpoint.searchParams.set('key', YOUTUBE_API_KEY);
  endpoint.searchParams.set('q', query);

  const response = await fetch(endpoint.toString());
  if (!response.ok) {
    throw new Error(`YouTube search failed (HTTP ${response.status}). Check your API key and quota.`);
  }

  const payload = (await response.json()) as YouTubeSearchResponse;
  return (payload.items ?? [])
    .map((item): VideoItem | null => {
      const videoId = item.id?.videoId;
      const snippet = item.snippet;
      if (!videoId) return null;
      return {
        videoId,
        title: snippet?.title?.trim() || `YouTube video ${videoId}`,
        channelTitle: snippet?.channelTitle?.trim() || 'Unknown channel',
        thumbnailUrl: snippet?.thumbnails?.medium?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        description: snippet?.description?.trim() || '',
        publishedAt: snippet?.publishedAt
      };
    })
    .filter((video): video is VideoItem => video !== null);
};

export const VideoLibraryPage: React.FC = () => {
  const { theme } = useStudyBase();

  const [savedVideos, setSavedVideos] = useState<VideoItem[]>(() => readStoredValue<VideoItem[]>(BOOKMARKS_KEY, []));
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [notes, setNotes] = useState<SavedNote[]>(() => readStoredValue<SavedNote[]>(NOTES_KEY, []));

  const [query, setQuery] = useState('');
  const [linkInput, setLinkInput] = useState('');
  const [searchResults, setSearchResults] = useState<VideoItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingLink, setIsLoadingLink] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [linkError, setLinkError] = useState('');

  const [notesOpen, setNotesOpen] = useState(false);
  const [noteTimestamp, setNoteTimestamp] = useState('00:00');
  const [noteText, setNoteText] = useState('');
  const [noteError, setNoteError] = useState('');

  useEffect(() => {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(savedVideos));
  }, [savedVideos]);

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (!activeVideo && savedVideos[0]) setActiveVideo(savedVideos[0]);
  }, [activeVideo, savedVideos]);

  useEffect(() => {
    if (!activeVideo) return;
    setNotesOpen(false);
    setNoteText('');
    setNoteTimestamp('00:00');
    setNoteError('');
  }, [activeVideo?.videoId]);

  const activeNotes = useMemo(
    () => (activeVideo ? notes.filter((note) => note.videoId === activeVideo.videoId) : []),
    [notes, activeVideo]
  );

  const isActiveBookmarked = activeVideo ? savedVideos.some((video) => video.videoId === activeVideo.videoId) : false;

  const loadVideo = async (videoId: string) => {
    setIsLoadingLink(true);
    setLinkError('');
    try {
      const metadata = await fetchVideoMetadata(videoId);
      setActiveVideo({
        videoId,
        title: metadata.title,
        channelTitle: metadata.channelTitle,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        description: ''
      });
      setNotesOpen(false);
      setNoteText('');
      setNoteTimestamp('00:00');
      setNoteError('');
    } finally {
      setIsLoadingLink(false);
    }
  };

  const runSearch = async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;

    const parsedId = parseYouTubeVideoId(trimmed);
    if (parsedId) {
      setQuery('');
      await loadVideo(parsedId);
      return;
    }

    setIsSearching(true);
    setSearchError('');
    try {
      const results = await searchYouTubeVideos(trimmed);
      setSearchResults(results);
      if (results[0]) setActiveVideo(results[0]);
      if (results.length === 0) setSearchError('No videos matched that search.');
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : 'YouTube search failed.');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runSearch(query);
  };

  const handleLoadLink = () => {
    const videoId = parseYouTubeVideoId(linkInput);
    if (!videoId) {
      setLinkError('Enter a valid YouTube URL or an 11-character video ID.');
      return;
    }
    setLinkError('');
    setLinkInput('');
    void loadVideo(videoId);
  };

  const toggleBookmark = (video: VideoItem) => {
    setSavedVideos((current) =>
      current.some((item) => item.videoId === video.videoId)
        ? current.filter((item) => item.videoId !== video.videoId)
        : [video, ...current]
    );
  };

  const removeBookmark = (videoId: string) => {
    setSavedVideos((current) => current.filter((video) => video.videoId !== videoId));
  };

  const clearBookmarks = () => setSavedVideos([]);

  const handleAddNote = () => {
    if (!activeVideo) return;

    const timestamp = normalizeTimestamp(noteTimestamp);
    if (!timestamp) {
      setNoteError('Use a timestamp like 01:23 or 00:01:23.');
      return;
    }
    if (!noteText.trim()) {
      setNoteError('Write a note before saving it.');
      return;
    }

    const note: SavedNote = {
      id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      videoId: activeVideo.videoId,
      videoTitle: activeVideo.title,
      timestamp,
      noteText: noteText.trim(),
      date: new Date().toLocaleDateString()
    };

    setNotes((current) => [note, ...current]);
    setNoteText('');
    setNoteError('');
  };

  const deleteNote = (id: string) => {
    setNotes((current) => current.filter((note) => note.id !== id));
  };

  const surface = theme === 'dark' ? 'bg-[#131C31] border-white/10' : 'bg-white border-slate-200';
  const inputClass = theme === 'dark'
    ? 'bg-[#0B1120] border-white/10 text-slate-100 placeholder:text-slate-500'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400';
  const subtleText = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';
  const subtleButton = theme === 'dark' ? 'border-white/10 hover:bg-white/5' : 'border-slate-200 hover:bg-slate-50';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className={`p-6 md:p-8 rounded-3xl border ${surface} shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4`}>
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-[#EAB308] text-[#0B1120] rounded-2xl"><Video size={26} /></div>
          <div>
            <span className="text-[10px] uppercase font-extrabold text-[#10B981] tracking-widest">Phase 5 • Video Library</span>
            <h1 className="text-2xl font-extrabold">YouTube Library &amp; Timestamped Notes</h1>
            <p className={`text-xs mt-1 ${subtleText}`}>Search YouTube, paste links, and keep an offline bookmark of every lecture you study.</p>
          </div>
        </div>
        <div className={`inline-flex items-center gap-2 self-start rounded-xl border px-3 py-2 text-xs md:self-auto ${theme === 'dark' ? 'bg-black/20 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
          <Bookmark size={14} className="text-[#EAB308]" />
          <span>{savedVideos.length} offline bookmark{savedVideos.length === 1 ? '' : 's'}</span>
        </div>
      </div>

      <div className={`p-5 md:p-6 rounded-3xl border ${surface} shadow-lg space-y-4`}>
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search YouTube lectures, topics, or paste a video URL / ID"
              className={`w-full pl-10 pr-3 py-3 rounded-xl border text-sm outline-none focus:border-[#EAB308] ${inputClass}`}
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EAB308] px-5 py-3 text-xs font-extrabold text-[#0B1120] disabled:opacity-60"
          >
            {isSearching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </form>

        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Link2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              inputMode="url"
              value={linkInput}
              onChange={(event) => setLinkInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleLoadLink();
                }
              }}
              placeholder="Paste watch?v=, youtu.be/, shorts/ link or 11-character ID"
              className={`w-full pl-10 pr-24 py-2.5 rounded-xl border text-sm outline-none focus:border-[#EAB308] ${inputClass}`}
            />
            <button
              type="button"
              onClick={handleLoadLink}
              disabled={isLoadingLink}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-lg bg-[#EAB308] px-3 py-1.5 text-[11px] font-extrabold text-[#0B1120] disabled:opacity-60"
            >
              {isLoadingLink ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} fill="currentColor" />}
              Load
            </button>
          </div>
          <span className={`text-[11px] ${subtleText}`}>Or click any result to load it.</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setQuery(term);
                void runSearch(term);
              }}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${subtleButton}`}
            >
              {term}
            </button>
          ))}
        </div>

        {(searchError || linkError) && <p className="text-xs text-rose-400">{searchError || linkError}</p>}
      </div>

      {activeVideo ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-8 overflow-hidden rounded-3xl border ${surface} shadow-lg`}>
            <div className="relative aspect-video bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo.videoId}?rel=0&modestbranding=1`}
                title={activeVideo.title}
                className="absolute inset-0 h-full w-full border-0"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <div className="space-y-3 p-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold leading-snug">{activeVideo.title}</h2>
                  <p className={`mt-1 text-xs ${subtleText}`}>{activeVideo.channelTitle}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(activeVideo)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                      isActiveBookmarked
                        ? 'border-[#EAB308]/60 bg-[#EAB308]/10 text-[#EAB308]'
                        : subtleButton
                    }`}
                  >
                    {isActiveBookmarked ? <Bookmark size={14} /> : <BookmarkPlus size={14} />}
                    {isActiveBookmarked ? 'Saved' : 'Bookmark'}
                  </button>
                  <a
                    href={`https://www.youtube.com/watch?v=${activeVideo.videoId}`}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${subtleButton}`}
                  >
                    <ExternalLink size={14} /> Watch
                  </a>
                </div>
              </div>
              {activeVideo.description && <p className={`whitespace-pre-line text-sm ${subtleText}`}>{activeVideo.description}</p>}

              <div className={`rounded-2xl border ${theme === 'dark' ? 'bg-black/20 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => setNotesOpen((open) => !open)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <span className="flex items-center gap-2 text-sm font-bold">
                    <Clock size={16} className="text-[#EAB308]" />
                    Timestamped Notes
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${theme === 'dark' ? 'bg-white/10 text-slate-300' : 'bg-slate-200 text-slate-600'}`}>
                      {activeNotes.length}
                    </span>
                  </span>
                  <ChevronDown size={16} className={`transition-transform ${notesOpen ? 'rotate-180' : ''} ${subtleText}`} />
                </button>

                {notesOpen && (
                  <div className="space-y-3 px-4 pb-4">
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        handleAddNote();
                      }}
                      className="flex flex-col gap-2 sm:flex-row"
                    >
                      <input
                        value={noteTimestamp}
                        onChange={(event) => setNoteTimestamp(event.target.value)}
                        placeholder="00:00"
                        aria-label="Timestamp"
                        className={`w-24 rounded-lg border px-2 py-2 font-mono text-xs outline-none focus:border-[#EAB308] ${inputClass}`}
                      />
                      <input
                        value={noteText}
                        onChange={(event) => setNoteText(event.target.value)}
                        placeholder="Note at this timestamp..."
                        aria-label="Note text"
                        className={`flex-1 rounded-lg border px-2 py-2 text-xs outline-none focus:border-[#EAB308] ${inputClass}`}
                      />
                      <button type="submit" className="rounded-lg bg-[#EAB308] px-3 py-2 text-xs font-extrabold text-[#0B1120]">
                        Save Note
                      </button>
                    </form>

                    {noteError && <p className="text-xs text-rose-400">{noteError}</p>}

                    <div className="max-h-64 space-y-2 overflow-y-auto">
                      {activeNotes.length === 0 ? (
                        <p className={`text-xs ${subtleText}`}>No notes yet. Add a timestamped note while watching.</p>
                      ) : (
                        activeNotes.map((note) => (
                          <div key={note.id} className={`rounded-xl border p-3 ${theme === 'dark' ? 'bg-[#0B1120]/60 border-white/10' : 'bg-white border-slate-200'}`}>
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex min-w-0 items-start gap-2">
                                <span className="mt-0.5 shrink-0 rounded bg-[#EAB308]/15 px-2 py-0.5 font-mono text-[11px] font-bold text-[#EAB308]">
                                  {note.timestamp}
                                </span>
                                <p className="text-xs">{note.noteText}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteNote(note.id)}
                                className="shrink-0 text-rose-400 hover:text-rose-300"
                                aria-label="Delete note"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <p className={`mt-1.5 text-[10px] ${subtleText}`}>{note.videoTitle} • {note.date}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className={`space-y-3 rounded-3xl border p-5 shadow-lg ${surface}`}>
              <h3 className="flex items-center gap-2 text-sm font-bold">
                <Bookmark size={16} className="text-[#EAB308]" /> Offline Bookmarks
              </h3>
              {savedVideos.length === 0 ? (
                <p className={`text-xs ${subtleText}`}>Bookmark lectures from search results or the player to keep them available in this browser.</p>
              ) : (
                <>
                  <ul className="max-h-80 space-y-2 overflow-y-auto">
                    {savedVideos.map((video) => (
                      <li
                        key={video.videoId}
                        className={`flex items-start gap-2 rounded-xl border p-2 ${theme === 'dark' ? 'border-white/10 bg-black/20' : 'border-slate-200 bg-slate-50'}`}
                      >
                        <button type="button" onClick={() => setActiveVideo(video)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                          <img src={video.thumbnailUrl} alt="" className="h-10 w-14 shrink-0 rounded object-cover bg-black" />
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-bold">{video.title}</span>
                            <span className={`block truncate text-[10px] ${subtleText}`}>{video.channelTitle}</span>
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBookmark(video.videoId)}
                          className="shrink-0 text-rose-400"
                          aria-label="Remove bookmark"
                        >
                          <Trash2 size={13} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={clearBookmarks}
                    className={`w-full rounded-lg border px-3 py-2 text-[11px] font-bold transition ${subtleButton}`}
                  >
                    Clear all bookmarks
                  </button>
                </>
              )}
            </div>

            <div className={`rounded-3xl border p-5 shadow-lg ${surface}`}>
              <h3 className="flex items-center gap-2 text-sm font-bold">
                <Clock size={16} className="text-[#EAB308]" /> How Notes Work
              </h3>
              <ul className={`mt-2 space-y-2 text-xs ${subtleText}`}>
                <li>Search YouTube or paste a link to load a lecture.</li>
                <li>Use the player controls, then save a note with its timestamp.</li>
                <li>Bookmarks and notes live in this browser's localStorage for offline access.</li>
              </ul>
            </div>
          </aside>
        </div>
      ) : (
        <div className={`rounded-3xl border p-10 text-center shadow-lg ${surface}`}>
          <Video size={40} className="mx-auto text-[#EAB308]" />
          <h2 className="mt-3 text-lg font-bold">Load a lecture to begin</h2>
          <p className={`mx-auto mt-1 max-w-md text-sm ${subtleText}`}>
            Search above, paste a YouTube link or 11-character video ID, or bookmark a lecture from the results.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {QUICK_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term);
                  void runSearch(term);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${subtleButton}`}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {searchResults.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Search size={20} className="text-[#EAB308]" /> Search Results
            </h2>
            <button
              type="button"
              onClick={() => setSearchResults([])}
              className={`text-xs font-bold transition ${subtleText} hover:text-rose-400`}
            >
              Clear results
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {searchResults.map((video) => {
              const saved = savedVideos.some((item) => item.videoId === video.videoId);
              return (
                <div key={video.videoId} className={`group overflow-hidden rounded-2xl border transition hover:border-[#EAB308]/60 ${surface}`}>
                  <button type="button" onClick={() => setActiveVideo(video)} className="block w-full text-left">
                    <div className="relative aspect-video bg-black">
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="h-full w-full object-cover transition group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
                        <span className="flex items-center gap-1 rounded-full bg-[#EAB308] px-3 py-1 text-[11px] font-extrabold text-[#0B1120]">
                          <Play size={12} fill="currentColor" /> Play
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h3 className="line-clamp-2 text-xs font-bold">{video.title}</h3>
                      <p className={`mt-1 truncate text-[10px] ${subtleText}`}>{video.channelTitle}</p>
                    </div>
                  </button>
                  <div className={`flex items-center justify-between border-t px-3 py-2 ${theme === 'dark' ? 'border-white/10' : 'border-slate-200'}`}>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(video)}
                      className={`inline-flex items-center gap-1 text-[11px] font-bold transition ${saved ? 'text-[#EAB308]' : subtleText}`}
                    >
                      {saved ? <Bookmark size={13} /> : <BookmarkPlus size={13} />}
                      {saved ? 'Saved' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveVideo(video)}
                      className={`text-[11px] font-bold transition ${subtleText} hover:text-[#EAB308]`}
                    >
                      Open
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
