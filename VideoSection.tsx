import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Search,
  Subtitles,
  Bookmark,
  BookmarkCheck,
  X,
  Columns2,
  PauseCircle,
  Volume2,
  AlertTriangle,
  BookOpen,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  Clock,
  Sparkles,
  Upload,
  Crosshair,
  Loader2,
  FileText,
  SlidersHorizontal,
  Languages,
} from 'lucide-react';
import type { SubtitleCue, SavedVocabItem } from './types';
import { YOUTUBE_VIDEO_ID, CHAPTERS, SUBTITLES } from './dataSubtitles';
import { getCueTranslationRu } from './dataTranslationsRuHy';
import { CHAPTER_VOCAB } from './dataVocab';
import { GRAMMAR_ITEMS } from './dataGrammar2';
import {
  loadYouTubeAPI,
  type YTPlayerInstance,
  ArmenianToggleText,
  WordInspectorCard,
  MusicalEqualizer,
} from './ArmenianHelpers';
import { formatSeconds, speakSpanish, playTone, shuffleOptions } from './useProgress';

const CUSTOM_SUBTITLES_KEY = 'el_camino_custom_subtitles_v2';
const SYNC_OFFSET_KEY = 'el_camino_sync_offset_v1';
const TRANSLATION_LANG_KEY = 'el_camino_translation_lang_v1';

type TranslationLangMode = 'hy' | 'ru' | 'both';

function loadSavedTranslationLang(): TranslationLangMode {
  try {
    const raw = window.localStorage.getItem(TRANSLATION_LANG_KEY);
    if (raw === 'hy' || raw === 'ru' || raw === 'both') return raw;
  } catch {
    // Ignore storage read errors
  }
  return 'both';
}

function parseTimestampToSeconds(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.');
  const parts = cleaned.split(':');
  if (parts.length === 2) {
    const m = Number(parts[0]);
    const s = Number(parts[1]);
    if (Number.isFinite(m) && Number.isFinite(s) && m >= 0 && s >= 0 && s < 60) {
      return Math.round((m * 60 + s) * 10) / 10;
    }
  } else if (parts.length === 3) {
    const h = Number(parts[0]);
    const m = Number(parts[1]);
    const s = Number(parts[2]);
    if (Number.isFinite(h) && Number.isFinite(m) && Number.isFinite(s) && h >= 0 && m >= 0 && m < 60 && s >= 0 && s < 60) {
      return Math.round((h * 3600 + m * 60 + s) * 10) / 10;
    }
  }
  return null;
}

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getChapterIdForTime(sec: number): number {
  const ch = CHAPTERS.find((c) => sec >= c.startSec && sec <= c.endSec);
  if (ch) return ch.id;
  if (sec < CHAPTERS[0].startSec) return CHAPTERS[0].id;
  return CHAPTERS[CHAPTERS.length - 1].id;
}

function joinSegments(parts: string[]): string {
  return parts
    .map((p) => p.trim())
    .filter(Boolean)
    .reduce((acc, part) => {
      if (!acc) return part;
      if (acc.endsWith('-') && !acc.endsWith(' -')) {
        return acc.slice(0, -1) + part;
      }
      return `${acc} ${part}`;
    }, '');
}

function isDialogueTurnCue(text: string): boolean {
  const s = text.trim();
  return s.includes(' — ') || s.startsWith('— ');
}

function endsTerminalPunctuation(text: string): boolean {
  return /[.?!…]$/.test(text.trim());
}

function hasInternalSentenceEnd(text: string): boolean {
  const s = text.trim();
  if (isDialogueTurnCue(s)) return true;
  const body = s.replace(/(?:\.\.\.|[.?!…])$/, '');
  return /[.?!]/.test(body);
}

function startsAsContinuation(text: string): boolean {
  return /^[a-záéíóúüñ]/.test(text.trim());
}

/**
 * Joins immediately adjacent cues ONLY when a single grammatical sentence by the
 * same speaker is split mid-sentence across timestamps (e.g. c001 + c002).
 * Complete single-cue sentences (e.g. c006) remain strictly 1 cue.
 */
function getCompleteSentenceCues(list: SubtitleCue[], cue: SubtitleCue): SubtitleCue[] {
  const idx = list.findIndex((c) => c.id === cue.id);
  if (idx < 0) return [cue];
  if (isDialogueTurnCue(cue.textEs)) return [cue];

  let start = idx;
  let end = idx;

  if (startsAsContinuation(cue.textEs) && !hasInternalSentenceEnd(cue.textEs)) {
    while (start > 0 && idx - start < 3) {
      const prev = list[start - 1];
      if (
        prev.speaker === cue.speaker &&
        !isDialogueTurnCue(prev.textEs) &&
        !endsTerminalPunctuation(prev.textEs) &&
        !hasInternalSentenceEnd(prev.textEs)
      ) {
        start -= 1;
        if (!startsAsContinuation(prev.textEs)) break;
      } else {
        break;
      }
    }
  }

  if (!endsTerminalPunctuation(cue.textEs) && !hasInternalSentenceEnd(cue.textEs)) {
    while (end < list.length - 1 && end - start < 3) {
      const next = list[end + 1];
      if (
        next.speaker === cue.speaker &&
        !isDialogueTurnCue(next.textEs) &&
        startsAsContinuation(next.textEs) &&
        !hasInternalSentenceEnd(next.textEs)
      ) {
        end += 1;
        if (endsTerminalPunctuation(next.textEs)) break;
      } else {
        break;
      }
    }
  }

  return list.slice(start, end + 1);
}

function parseTranscriptText(raw: string): SubtitleCue[] {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return [];

  const existingHyMap = new Map<string, string>();
  for (const cue of SUBTITLES) {
    existingHyMap.set(normalizeForMatch(cue.textEs), cue.textHy);
  }

  const parsedEntries: Array<{ startSec: number; endSec?: number; text: string }> = [];

  // 1. Detect SRT / WebVTT range format: 00:00:01,000 --> 00:00:04,500
  const rangeRegex = /^((?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?)\s*-->\s*((?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?)/;
  const lines = normalized.split('\n');
  const hasRangeLines = lines.some((l) => rangeRegex.test(l.trim()));

  if (hasRangeLines) {
    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      const match = line.match(rangeRegex);
      if (match) {
        const startSec = parseTimestampToSeconds(match[1]);
        const endSec = parseTimestampToSeconds(match[2]);
        const textLines: string[] = [];
        i += 1;
        while (i < lines.length) {
          const next = lines[i].trim();
          if (!next) {
            i += 1;
            break;
          }
          if (rangeRegex.test(next)) {
            break;
          }
          // Skip numeric SRT cue indices immediately preceding a timestamp line
          if (/^\d+$/.test(next) && i + 1 < lines.length && rangeRegex.test(lines[i + 1].trim())) {
            i += 1;
            break;
          }
          const cleanedLine = next.replace(/<[^>]+>/g, '').trim();
          if (cleanedLine) textLines.push(cleanedLine);
          i += 1;
        }
        const joined = textLines.join(' ').replace(/\s+/g, ' ').trim();
        if (startSec !== null && joined) {
          parsedEntries.push({
            startSec,
            endSec: endSec !== null && endSec > startSec ? endSec : undefined,
            text: joined,
          });
        }
      } else {
        i += 1;
      }
    }
  } else {
    // 2. YouTube transcript format ("0:05\nTexto" or "00:05 Texto" or "[00:05] Texto")
    const standaloneTimeRegex = /^\[?((?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?)\]?$/;
    const inlineTimeRegex = /^\[?((?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?)\]?[\s\-–—:|]+(.+)$/;

    let currentStart: number | null = null;
    let currentLines: string[] = [];

    const flushCurrent = () => {
      if (currentStart !== null && currentLines.length > 0) {
        const text = currentLines.join(' ').replace(/\s+/g, ' ').trim();
        if (text) {
          parsedEntries.push({ startSec: currentStart, text });
        }
      }
      currentStart = null;
      currentLines = [];
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      const standaloneMatch = line.match(standaloneTimeRegex);
      if (standaloneMatch) {
        flushCurrent();
        currentStart = parseTimestampToSeconds(standaloneMatch[1]);
        continue;
      }

      const inlineMatch = line.match(inlineTimeRegex);
      if (inlineMatch) {
        const sec = parseTimestampToSeconds(inlineMatch[1]);
        if (sec !== null) {
          flushCurrent();
          currentStart = sec;
          currentLines.push(inlineMatch[2].trim());
          continue;
        }
      }

      if (currentStart !== null) {
        currentLines.push(line);
      }
    }
    flushCurrent();
  }

  if (parsedEntries.length === 0) return [];

  parsedEntries.sort((a, b) => a.startSec - b.startSec);

  return parsedEntries.map((entry, idx) => {
    let speaker: 'Álvaro' | 'Entrevistador' = 'Álvaro';
    let textEs = entry.text;

    const speakerMatch = textEs.match(/^(Entrevistador|Presentador|Host|Álvaro|Alvaro)\s*:\s*(.+)$/i);
    if (speakerMatch) {
      const rawSpeaker = speakerMatch[1].toLowerCase();
      speaker = rawSpeaker.startsWith('alvar') || rawSpeaker.startsWith('álvar') ? 'Álvaro' : 'Entrevistador';
      textEs = speakerMatch[2].trim();
    }

    const nextStart = idx < parsedEntries.length - 1 ? parsedEntries[idx + 1].startSec : undefined;
    const computedEnd =
      entry.endSec !== undefined
        ? entry.endSec
        : nextStart !== undefined && nextStart > entry.startSec
        ? nextStart
        : entry.startSec + 4;

    const matchedHy = existingHyMap.get(normalizeForMatch(textEs)) || '';

    return {
      id: `imp_${String(idx + 1).padStart(4, '0')}`,
      chapterId: getChapterIdForTime(entry.startSec),
      startSec: entry.startSec,
      endSec: Math.max(entry.startSec + 0.5, computedEnd),
      timecode: formatSeconds(entry.startSec),
      speaker,
      textEs,
      textHy: matchedHy,
    };
  });
}

function loadSavedSubtitles(): { cues: SubtitleCue[]; isCustom: boolean } {
  try {
    const raw = window.localStorage.getItem(CUSTOM_SUBTITLES_KEY);
    if (!raw) return { cues: SUBTITLES, isCustom: false };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0]?.startSec === 'number') {
      return { cues: parsed as SubtitleCue[], isCustom: true };
    }
  } catch {
    // Ignore storage read errors
  }
  return { cues: SUBTITLES, isCustom: false };
}

function loadSavedSyncOffset(): number {
  try {
    const raw = window.localStorage.getItem(SYNC_OFFSET_KEY);
    if (raw !== null) {
      const num = Number(raw);
      if (Number.isFinite(num) && Math.abs(num) <= 60) return Math.round(num * 10) / 10;
    }
  } catch {
    // Ignore storage read errors
  }
  return 0;
}

interface VideoSectionProps {
  seekRequest: { seconds: number; nonce: number } | null;
  savedVocab: SavedVocabItem[];
  onToggleSaveVocab: (item: Omit<SavedVocabItem, 'addedAt'>) => void;
  onRecordResult: (params: {
    id: string;
    section: string;
    title: string;
    correct: boolean;
    xp?: number;
  }) => void;
  onOpenGrammarTopic: (grammarId: string) => void;
}

export function VideoSection({
  seekRequest,
  savedVocab,
  onToggleSaveVocab,
  onRecordResult,
  onOpenGrammarTopic,
}: VideoSectionProps) {
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const transcriptContainerRef = useRef<HTMLDivElement | null>(null);
  const cueRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const initialSubtitles = useMemo(() => loadSavedSubtitles(), []);
  const [subtitles, setSubtitles] = useState<SubtitleCue[]>(initialSubtitles.cues);
  const [isCustomTranscript, setIsCustomTranscript] = useState<boolean>(initialSubtitles.isCustom);
  const [syncOffset, setSyncOffset] = useState<number>(() => loadSavedSyncOffset());

  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  const [showSubtitles, setShowSubtitles] = useState(true);
  const [sideBySide, setSideBySide] = useState(true);
  const [autoPauseMode, setAutoPauseMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedCue, setSelectedCue] = useState<SubtitleCue | null>(null);
  const [translationLang, setTranslationLang] = useState<TranslationLangMode>(() => loadSavedTranslationLang());
  const [customRuByCueId, setCustomRuByCueId] = useState<Record<string, string>>({});
  const [translatingCueId, setTranslatingCueId] = useState<string | null>(null);
  const [translationErrorEs, setTranslationErrorEs] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<{ word: string; sentence: string } | null>(null);
  const [showWordMode, setShowWordMode] = useState(false);

  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [syncFeedbackEs, setSyncFeedbackEs] = useState<string | null>(null);

  const [activeChapterId, setActiveChapterId] = useState<number>(1);
  const [chapterTab, setChapterTab] = useState<'resumen' | 'vocabulario' | 'gramatica' | 'debate' | 'test'>('resumen');
  const [chapterQuizSelection, setChapterQuizSelection] = useState<Record<number, number>>({});
  const [chapterQuizSeed, setChapterQuizSeed] = useState(0);

  const lastAutoPausedCueRef = useRef<string | null>(null);
  const repeatUntilRef = useRef<number | null>(null);
  const subtitlesRef = useRef<SubtitleCue[]>(subtitles);
  const syncOffsetRef = useRef<number>(syncOffset);

  useEffect(() => {
    subtitlesRef.current = subtitles;
  }, [subtitles]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TRANSLATION_LANG_KEY, translationLang);
    } catch {
      // Ignore storage write errors
    }
  }, [translationLang]);

  useEffect(() => {
    syncOffsetRef.current = syncOffset;
    try {
      window.localStorage.setItem(SYNC_OFFSET_KEY, String(syncOffset));
    } catch {
      // Ignore storage write errors
    }
  }, [syncOffset]);

  const persistCustomSubtitles = useCallback((nextCues: SubtitleCue[]) => {
    setSubtitles(nextCues);
    setIsCustomTranscript(true);
    try {
      window.localStorage.setItem(CUSTOM_SUBTITLES_KEY, JSON.stringify(nextCues));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const flashSyncFeedback = useCallback((msg: string) => {
    setSyncFeedbackEs(msg);
    window.setTimeout(() => {
      setSyncFeedbackEs((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  // Initialize YouTube IFrame Player
  useEffect(() => {
    let mounted = true;
    loadYouTubeAPI().then(() => {
      if (!mounted || !playerHostRef.current || !window.YT?.Player) return;
      playerHostRef.current.innerHTML = '';
      const mount = document.createElement('div');
      playerHostRef.current.appendChild(mount);

      playerRef.current = new window.YT.Player(mount, {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          cc_load_policy: 0,
          hl: 'es',
        },
        events: {
          onReady: () => {
            if (mounted) setPlayerReady(true);
          },
          onStateChange: (e) => {
            if (!mounted) return;
            setIsPlaying(e.data === 1);
          },
        },
      });
    });

    return () => {
      mounted = false;
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
    };
  }, []);

  // Handle external seek requests (e.g. from Grammar or Expressions)
  useEffect(() => {
    if (!seekRequest || !playerReady || !playerRef.current) return;
    playerRef.current.seekTo(seekRequest.seconds, true);
    playerRef.current.playVideo();
    setCurrentTime(seekRequest.seconds);
    const ch = CHAPTERS.find((c) => seekRequest.seconds >= c.startSec && seekRequest.seconds <= c.endSec);
    if (ch) setActiveChapterId(ch.id);
  }, [seekRequest, playerReady]);

  // Zero-gap active subtitle cue calculation with live offset calibration
  const effectiveTime = Math.max(0, currentTime + syncOffset);

  const activeCue = useMemo(() => {
    if (subtitles.length === 0) return null;
    for (let i = 0; i < subtitles.length; i += 1) {
      const cue = subtitles[i];
      const nextCue = subtitles[i + 1];
      const upperBound = nextCue
        ? nextCue.startSec - cue.endSec >= 4
          ? cue.endSec
          : nextCue.startSec
        : Math.max(cue.endSec, cue.startSec + 6);
      if (effectiveTime >= cue.startSec && effectiveTime < upperBound) {
        return cue;
      }
    }
    return null;
  }, [subtitles, effectiveTime]);

  // Poll YouTube player every 100ms for tight audio-subtitle sync
  useEffect(() => {
    if (!playerReady) return;
    const timer = window.setInterval(() => {
      const p = playerRef.current;
      if (!p || typeof p.getCurrentTime !== 'function') return;
      const t = p.getCurrentTime();
      setCurrentTime(t);

      // Stop if repeating single line
      if (repeatUntilRef.current !== null && t >= repeatUntilRef.current) {
        p.pauseVideo();
        repeatUntilRef.current = null;
        return;
      }

      // Auto-pause after each cue
      if (autoPauseMode && p.getPlayerState() === 1) {
        const eff = Math.max(0, t + syncOffsetRef.current);
        const list = subtitlesRef.current;
        for (let i = 0; i < list.length; i += 1) {
          const c = list[i];
          const boundary = list[i + 1] ? list[i + 1].startSec : c.endSec;
          if (eff >= boundary - 0.25 && eff <= boundary + 0.35 && lastAutoPausedCueRef.current !== c.id) {
            lastAutoPausedCueRef.current = c.id;
            p.pauseVideo();
            setSelectedCue(c);
            break;
          }
        }
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [playerReady, autoPauseMode]);

  // Sync current chapter while watching
  useEffect(() => {
    if (!isPlaying) return;
    const ch = CHAPTERS.find((c) => currentTime >= c.startSec && currentTime <= c.endSec);
    if (ch && ch.id !== activeChapterId) {
      setActiveChapterId(ch.id);
    }
  }, [currentTime, isPlaying, activeChapterId]);

  // Scroll active cue smoothly ONLY inside the transcript container (never moves outer window)
  useEffect(() => {
    if (!activeCue || searchQuery.trim()) return;
    const container = transcriptContainerRef.current;
    const node = cueRefs.current[activeCue.id];
    if (!container || !node) return;

    const containerRect = container.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    const relativeTop = nodeRect.top - containerRect.top + container.scrollTop;
    const targetTop = Math.max(0, relativeTop - container.clientHeight * 0.28);

    container.scrollTo({ top: targetTop, behavior: 'smooth' });
  }, [activeCue, searchQuery]);

  const ruByNormalizedEs = useMemo(() => {
    const map = new Map<string, string>();
    for (const cue of SUBTITLES) {
      const ru = getCueTranslationRu(cue.id);
      if (ru) map.set(normalizeForMatch(cue.textEs), ru);
    }
    return map;
  }, []);

  const resolveRuForCue = useCallback(
    (cue: SubtitleCue): string =>
      getCueTranslationRu(cue.id) ||
      customRuByCueId[cue.id] ||
      ruByNormalizedEs.get(normalizeForMatch(cue.textEs)) ||
      '',
    [customRuByCueId, ruByNormalizedEs]
  );

  const filteredSubtitles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return subtitles;
    return subtitles.filter((c) => {
      const ru = resolveRuForCue(c);
      return (
        c.textEs.toLowerCase().includes(q) ||
        c.textHy.toLowerCase().includes(q) ||
        ru.toLowerCase().includes(q) ||
        c.timecode.includes(q)
      );
    });
  }, [subtitles, searchQuery, resolveRuForCue]);

  const parsedImportPreview = useMemo(() => {
    if (!importText.trim()) return [];
    return parseTranscriptText(importText);
  }, [importText]);

  const seekToTime = (sec: number, autoPlay = true, applySyncOffset = false) => {
    repeatUntilRef.current = null;
    lastAutoPausedCueRef.current = null;
    const targetPlayerSec = applySyncOffset ? Math.max(0, sec - syncOffset) : Math.max(0, sec);
    if (playerRef.current && playerReady) {
      playerRef.current.seekTo(targetPlayerSec, true);
      if (autoPlay) playerRef.current.playVideo();
    }
    setCurrentTime(targetPlayerSec);
    const ch = CHAPTERS.find((c) => targetPlayerSec >= c.startSec && targetPlayerSec <= c.endSec);
    if (ch) setActiveChapterId(ch.id);
  };

  const handleSelectCue = async (cue: SubtitleCue, toggleIfSame = false) => {
    if (toggleIfSame && selectedCue?.id === cue.id) {
      setSelectedCue(null);
      setSelectedWord(null);
      setShowWordMode(false);
      setTranslationErrorEs(null);
      return;
    }
    playerRef.current?.pauseVideo();
    setSelectedWord(null);
    setShowWordMode(false);
    setTranslationErrorEs(null);
    setSelectedCue(cue);

    const group = getCompleteSentenceCues(subtitlesRef.current, cue);
    const missingHy = group.some((c) => !c.textHy.trim());
    const missingRu = group.some((c) => !resolveRuForCue(c).trim());

    // If imported cue has no translation yet, translate the full sentence on demand via server route
    if (missingHy || missingRu) {
      const fullSentenceEs = joinSegments(group.map((c) => c.textEs));
      setTranslatingCueId(cue.id);
      try {
        const res = await fetch('/api/ai/translate-line', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ textEs: fullSentenceEs }),
        });
        const data = await res.json();
        if (!res.ok || (!data?.translationHy && !data?.translationRu)) {
          setTranslationErrorEs(
            data?.error ||
              'No se pudo obtener la traducción automática en este momento.'
          );
          return;
        }
        const hy = String(data.translationHy || cue.textHy || '').trim();
        const ru = String(data.translationRu || '').trim();
        if (ru) {
          setCustomRuByCueId((prev) => ({ ...prev, [cue.id]: ru }));
        }
        if (hy && !cue.textHy.trim()) {
          const updatedCue: SubtitleCue = { ...cue, textHy: hy };
          const nextList = subtitlesRef.current.map((item) => (item.id === cue.id ? updatedCue : item));
          persistCustomSubtitles(nextList);
          setSelectedCue((prev) => (prev?.id === cue.id ? updatedCue : prev));
        }
      } catch {
        setTranslationErrorEs(
          'No se pudo conectar con el servicio de traducción.'
        );
      } finally {
        setTranslatingCueId((prev) => (prev === cue.id ? null : prev));
      }
    }
  };

  const handleSelectWord = (word: string, cue: SubtitleCue, sentence: string, e: React.MouseEvent) => {
    e.stopPropagation();
    playerRef.current?.pauseVideo();
    setSelectedCue(cue);
    setSelectedWord({ word, sentence });
  };

  const handleRepeatCue = (cue: SubtitleCue) => {
    if (!playerRef.current || !playerReady) return;
    const idx = subtitles.findIndex((c) => c.id === cue.id);
    const nextStart = idx >= 0 && idx < subtitles.length - 1 ? subtitles[idx + 1].startSec : cue.endSec;
    const startPlayerSec = Math.max(0, cue.startSec - syncOffset);
    const endPlayerSec = Math.max(startPlayerSec + 0.8, nextStart - syncOffset);

    repeatUntilRef.current = endPlayerSec;
    lastAutoPausedCueRef.current = cue.id;
    playerRef.current.seekTo(startPlayerSec, true);
    playerRef.current.playVideo();
  };

  const handleRepeatSentence = (group: SubtitleCue[]) => {
    if (!playerRef.current || !playerReady || group.length === 0) return;
    const first = group[0];
    const last = group[group.length - 1];
    const lastIdx = subtitles.findIndex((c) => c.id === last.id);
    const nextStart =
      lastIdx >= 0 && lastIdx < subtitles.length - 1 ? subtitles[lastIdx + 1].startSec : last.endSec;
    const startPlayerSec = Math.max(0, first.startSec - syncOffset);
    const endPlayerSec = Math.max(startPlayerSec + 0.8, nextStart - syncOffset);

    repeatUntilRef.current = endPlayerSec;
    lastAutoPausedCueRef.current = last.id;
    playerRef.current.seekTo(startPlayerSec, true);
    playerRef.current.playVideo();
  };

  const handleContinueVideo = () => {
    setSelectedCue(null);
    setSelectedWord(null);
    setShowWordMode(false);
    setTranslationErrorEs(null);
    repeatUntilRef.current = null;
    playerRef.current?.playVideo();
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    playerRef.current?.setPlaybackRate(rate);
  };

  const handleAdjustSyncOffset = (delta: number) => {
    setSyncOffset((prev) => {
      const next = Math.round((prev + delta) * 10) / 10;
      const clamped = Math.max(-60, Math.min(60, next));
      flashSyncFeedback(
        clamped === 0
          ? 'Desfase restablecido a 0.0 s'
          : `Desfase ajustado a ${clamped > 0 ? '+' : ''}${clamped.toFixed(1)} s`
      );
      return clamped;
    });
  };

  const handlePinCueToCurrentTime = (cue: SubtitleCue, e: React.MouseEvent) => {
    e.stopPropagation();
    const pinnedSec = Math.round(effectiveTime * 10) / 10;
    const updated = subtitles
      .map((item) =>
        item.id === cue.id
          ? {
              ...item,
              startSec: pinnedSec,
              timecode: formatSeconds(pinnedSec),
              chapterId: getChapterIdForTime(pinnedSec),
            }
          : item
      )
      .sort((a, b) => a.startSec - b.startSec)
      .map((item, idx, arr) => {
        const next = arr[idx + 1];
        const newEnd = next ? Math.max(item.startSec + 0.5, next.startSec) : Math.max(item.endSec, item.startSec + 4);
        return { ...item, endSec: newEnd };
      });

    persistCustomSubtitles(updated);
    flashSyncFeedback(`Frase sincronizada en ${formatSeconds(pinnedSec)}`);
  };

  const handleApplyImportedTranscript = () => {
    if (parsedImportPreview.length === 0) return;
    persistCustomSubtitles(parsedImportPreview);
    setSyncOffset(0);
    setSelectedCue(null);
    setSelectedWord(null);
    setShowImportModal(false);
    setImportText('');
    flashSyncFeedback(`Transcripción aplicada: ${parsedImportPreview.length} frases sincronizadas`);
  };

  const handleRestoreDefaultSubtitles = () => {
    try {
      window.localStorage.removeItem(CUSTOM_SUBTITLES_KEY);
    } catch {
      // Ignore storage errors
    }
    setSubtitles(SUBTITLES);
    setIsCustomTranscript(false);
    setSyncOffset(0);
    setSelectedCue(null);
    setShowImportModal(false);
    flashSyncFeedback('Subtítulos originales restaurados');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const currentChapter = CHAPTERS.find((c) => c.id === activeChapterId) || CHAPTERS[0];
  const chapterVocabList = useMemo(
    () => CHAPTER_VOCAB.filter((v) => v.chapterId === currentChapter.id),
    [currentChapter.id]
  );
  const chapterGrammarList = useMemo(
    () => GRAMMAR_ITEMS.filter((g) => g.chapterId === currentChapter.id),
    [currentChapter.id]
  );
  const shuffledChapterQuiz = useMemo(
    () => shuffleOptions(currentChapter.quickCheckOptions, currentChapter.quickCheckAnswerIdx),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentChapter.id, chapterQuizSeed]
  );
  const selectedSentenceCues = useMemo(
    () => (selectedCue ? getCompleteSentenceCues(subtitles, selectedCue) : []),
    [subtitles, selectedCue]
  );
  const selectedSentenceIdSet = useMemo(
    () => new Set(selectedSentenceCues.map((c) => c.id)),
    [selectedSentenceCues]
  );
  const selectedFullEs = useMemo(
    () => joinSegments(selectedSentenceCues.map((c) => c.textEs)),
    [selectedSentenceCues]
  );
  const selectedHyText = useMemo(
    () => joinSegments(selectedSentenceCues.map((c) => c.textHy)),
    [selectedSentenceCues]
  );
  const selectedRuText = useMemo(
    () => joinSegments(selectedSentenceCues.map((c) => resolveRuForCue(c))),
    [selectedSentenceCues, resolveRuForCue]
  );
  const selectedTimeLabel = useMemo(() => {
    if (selectedSentenceCues.length === 0) return '';
    if (selectedSentenceCues.length === 1) return selectedSentenceCues[0].timecode;
    return `${selectedSentenceCues[0].timecode}–${selectedSentenceCues[selectedSentenceCues.length - 1].timecode}`;
  }, [selectedSentenceCues]);

  const renderClickableWords = (text: string, cue: SubtitleCue) => {
    const tokens = text.split(/(\s+)/);
    return tokens.map((tok, i) => {
      if (/^\s+$/.test(tok)) return <span key={i}>{tok}</span>;
      return (
        <span
          key={i}
          onClick={(e) => handleSelectWord(tok, cue, text, e)}
          className="inline-block rounded px-0.5 -mx-0.5 hover:bg-[var(--accent-gold)]/25 hover:text-[var(--accent-burgundy)] dark:hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
          title="Haz clic en la palabra para ver su traducción y forma gramatical"
        >
          {tok}
        </span>
      );
    });
  };

  const isCueSaved = (cue: SubtitleCue) =>
    savedVocab.some((v) => v.id === `cue_${cue.id}` || v.term === cue.textEs || v.term === selectedFullEs);

  return (
    <div className="space-y-8">
      {/* Studio Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--accent-gold)]">
            <MusicalEqualizer active={isPlaying} />
            <span>Entrevista real · Álvaro Soler — El Camino · Niveles B1–C1</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] mt-1">
            Vídeo interactivo con subtítulos sincronizados
          </h1>
          <p className="text-[var(--ink-secondary)] mt-1.5 max-w-3xl">
            Haz clic en cualquier frase de los subtítulos para pausar el vídeo y abrir de inmediato la traducción completa de toda la oración en armenio y en ruso.
          </p>
        </div>

        {/* Video workspace quick controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSubtitles((s) => !s)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold border transition cursor-pointer ${
              showSubtitles
                ? 'bg-[var(--accent-burgundy)] text-white border-[var(--accent-burgundy)]'
                : 'bg-[var(--surface-card)] text-[var(--ink-primary)] border-[var(--border-hairline)]'
            }`}
          >
            <Subtitles className="w-4 h-4" />
            {showSubtitles ? 'Subtítulos visibles' : 'Subtítulos ocultos'}
          </button>

          <button
            type="button"
            onClick={() => setAutoPauseMode((a) => !a)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold border transition cursor-pointer ${
              autoPauseMode
                ? 'bg-[var(--accent-gold)] text-[#1f1115] border-[var(--accent-gold)]'
                : 'bg-[var(--surface-card)] text-[var(--ink-primary)] border-[var(--border-hairline)]'
            }`}
            title="El vídeo se detiene automáticamente al terminar cada frase"
          >
            <PauseCircle className="w-4 h-4" />
            Pausa por frase {autoPauseMode ? 'activa' : ''}
          </button>

          <button
            type="button"
            onClick={() => setSideBySide((s) => !s)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--accent-gold)] transition cursor-pointer"
          >
            <Columns2 className="w-4 h-4" />
            {sideBySide ? 'Vista lado a lado' : 'Mostrar transcripción'}
          </button>

          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold border border-[var(--accent-gold)]/60 bg-[var(--surface-card)] hover:bg-[var(--accent-gold)]/15 text-[var(--ink-primary)] transition cursor-pointer"
            title="Pegar la transcripción literal de YouTube o subir un archivo .srt/.vtt"
          >
            <Upload className="w-4 h-4 text-[var(--accent-gold)]" />
            Importar transcripción
          </button>
        </div>
      </div>

      {/* Main Video + Side-by-Side Transcript Stage */}
      <div className={`grid gap-6 ${sideBySide ? 'xl:grid-cols-12' : 'grid-cols-1'}`}>
        {/* Left: Video Player + Live Subtitle + Translation Drawer */}
        <div className={sideBySide ? 'xl:col-span-7 space-y-4' : 'space-y-4'}>
          <div className="rounded-2xl overflow-hidden bg-black border border-[var(--border-hairline)] shadow-xl">
            <div className="aspect-video w-full">
              <div ref={playerHostRef} className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full" />
            </div>

            {/* Playback control strip + Live Sync Offset Calibration */}
            <div className="bg-[#1b1014] text-amber-50 px-4 py-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!playerReady}
                    onClick={() => (isPlaying ? playerRef.current?.pauseVideo() : playerRef.current?.playVideo())}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--accent-gold)] text-[#1f1115] text-sm font-bold hover:brightness-110 disabled:opacity-50 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {isPlaying ? 'Pausar' : 'Reproducir'}
                  </button>
                  {activeCue && (
                    <button
                      type="button"
                      onClick={() => handleRepeatCue(activeCue)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Repetir frase
                    </button>
                  )}
                  <span className="font-mono-num text-sm text-amber-200/90 ml-1">
                    {formatSeconds(currentTime)} / 29:56
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-amber-200/70 mr-1">Velocidad:</span>
                  {[0.5, 0.75, 1, 1.25, 1.5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRateChange(r)}
                      className={`px-2 py-1 rounded text-xs font-mono-num font-bold transition cursor-pointer ${
                        playbackRate === r
                          ? 'bg-[var(--accent-orange)] text-white'
                          : 'bg-white/10 text-amber-100 hover:bg-white/20'
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Fine-tune audio-subtitle synchronization bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300" />
                  <span className="text-amber-200/80">Ajuste de sincronización:</span>
                  <button
                    type="button"
                    onClick={() => handleAdjustSyncOffset(-1)}
                    className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 font-mono-num font-semibold cursor-pointer"
                    title="Retrasar subtítulos 1 segundo"
                  >
                    −1s
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdjustSyncOffset(-0.5)}
                    className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 font-mono-num font-semibold cursor-pointer"
                    title="Retrasar subtítulos 0,5 segundos"
                  >
                    −0.5s
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSyncOffset(0);
                      flashSyncFeedback('Desfase restablecido a 0.0 s');
                    }}
                    className={`px-2.5 py-0.5 rounded font-mono-num font-bold cursor-pointer ${
                      syncOffset !== 0
                        ? 'bg-[var(--accent-gold)] text-[#1f1115]'
                        : 'bg-white/10 text-amber-100 hover:bg-white/20'
                    }`}
                    title="Pulsa para volver a 0.0 s"
                  >
                    {syncOffset > 0 ? `+${syncOffset.toFixed(1)}s` : `${syncOffset.toFixed(1)}s`}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdjustSyncOffset(0.5)}
                    className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 font-mono-num font-semibold cursor-pointer"
                    title="Adelantar subtítulos 0,5 segundos"
                  >
                    +0.5s
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdjustSyncOffset(1)}
                    className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 font-mono-num font-semibold cursor-pointer"
                    title="Adelantar subtítulos 1 segundo"
                  >
                    +1s
                  </button>
                </div>

                {syncFeedbackEs ? (
                  <span className="text-amber-300 font-semibold">{syncFeedbackEs}</span>
                ) : (
                  <span className="text-amber-200/60">
                    {isCustomTranscript ? 'Transcripción personalizada activa' : 'Sincronización de 100 ms'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Live Synchronized Subtitle Stage */}
          {showSubtitles && (
            <div className="rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--accent-gold)]/45 p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--ink-secondary)] mb-2">
                <span className="uppercase tracking-wider text-[var(--accent-gold)]">
                  Subtítulo sincronizado en directo
                </span>
                {activeCue && (
                  <span className="font-mono-num">
                    {activeCue.speaker} · {activeCue.timecode}
                  </span>
                )}
              </div>

              {activeCue ? (
                <div className="space-y-3">
                  <div
                    onClick={() => handleSelectCue(activeCue)}
                    className="text-xl sm:text-2xl font-medium leading-relaxed text-[var(--ink-primary)] hover:text-[var(--accent-burgundy)] dark:hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                    title="Haz clic para abrir la traducción al armenio y al ruso"
                  >
                    {activeCue.textEs}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--ink-secondary)]">
                    <button
                      type="button"
                      onClick={() => handleSelectCue(activeCue)}
                      className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] hover:underline cursor-pointer"
                    >
                      <Languages className="w-4 h-4" />
                      Ver traducción (armenio y ruso)
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => handleRepeatCue(activeCue)}
                      className="hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      Repetir esta réplica
                    </button>
                    {activeCue.needsReview && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Por verificar
                        </span>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-[var(--ink-secondary)]">
                  Pulsa «Reproducir» o selecciona cualquier réplica o capítulo para comenzar a seguir los subtítulos en español.
                </p>
              )}
            </div>
          )}

          {/* Selected Cue Complete Sentence Translation Card */}
          {selectedCue && (
            <div className="rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--accent-burgundy)] dark:border-[var(--accent-gold)] p-5 shadow-lg space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs uppercase tracking-wider font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                    Traducción completa de la oración · {selectedTimeLabel} · {selectedCue.speaker}
                  </div>
                  <p className="text-lg font-semibold text-[var(--ink-primary)] leading-relaxed">
                    {showWordMode ? renderClickableWords(selectedFullEs, selectedCue) : selectedFullEs}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCue(null);
                    setSelectedWord(null);
                    setShowWordMode(false);
                  }}
                  className="p-1.5 rounded-lg hover:bg-[var(--surface-subtle)] text-[var(--ink-secondary)] cursor-pointer"
                  aria-label="Cerrar traducción"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Language Mode Selector (Armenio / Ruso / Ambos) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                  <Languages className="w-4 h-4 text-[var(--accent-gold)]" />
                  Idioma de traducción:
                </span>
                <div className="inline-flex rounded-xl bg-[var(--surface-subtle)] p-1 border border-[var(--border-hairline)]">
                  {(
                    [
                      ['hy', 'Armenio'],
                      ['ru', 'Ruso'],
                      ['both', 'Armenio + Ruso'],
                    ] as const
                  ).map(([modeId, label]) => (
                    <button
                      key={modeId}
                      type="button"
                      onClick={() => setTranslationLang(modeId)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                        translationLang === modeId
                          ? 'bg-[var(--accent-burgundy)] text-white shadow-sm'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {translatingCueId === selectedCue.id ? (
                <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)] flex items-center gap-2 text-sm text-[var(--ink-secondary)]">
                  <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-gold)]" />
                  <span>Traduciendo la oración completa...</span>
                </div>
              ) : (
                <div
                  className={`grid gap-3 ${
                    translationLang === 'both' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                  }`}
                >
                  {(translationLang === 'hy' || translationLang === 'both') && (
                    <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
                      <div className="text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                        Armenio · Հայերեն
                      </div>
                      {selectedHyText ? (
                        <p className="text-base sm:text-lg font-armenian font-medium text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] leading-relaxed whitespace-pre-line">
                          {selectedHyText}
                        </p>
                      ) : (
                        <p className="text-sm text-[var(--ink-secondary)]">
                          {translationErrorEs || 'Traducción al armenio no disponible.'}
                        </p>
                      )}
                    </div>
                  )}

                  {(translationLang === 'ru' || translationLang === 'both') && (
                    <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
                      <div className="text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                        Ruso · Русский
                      </div>
                      {selectedRuText ? (
                        <p className="text-base sm:text-lg font-medium text-[var(--ink-primary)] leading-relaxed whitespace-pre-line">
                          {selectedRuText}
                        </p>
                      ) : (
                        <p className="text-sm text-[var(--ink-secondary)]">
                          {translationErrorEs ||
                            'Traducción al ruso no disponible para esta línea importada.'}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {selectedCue.needsReview && selectedCue.reviewNoteEs && (
                <div className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-300 bg-amber-500/10 px-3 py-2 rounded-lg">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Fragmento marcado para verificar: {selectedCue.reviewNoteEs}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleContinueVideo}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-burgundy)] text-white text-sm font-semibold hover:bg-[var(--accent-burgundy-hover)] cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Continuar vídeo
                </button>
                <button
                  type="button"
                  onClick={() => handleRepeatSentence(selectedSentenceCues)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold hover:border-[var(--accent-gold)] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Repetir oración
                </button>
                <button
                  type="button"
                  onClick={() => speakSpanish(selectedFullEs)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold hover:border-[var(--accent-gold)] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Pronunciar lento
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onToggleSaveVocab({
                      id: `cue_${selectedCue.id}`,
                      term: selectedFullEs,
                      translationHy: selectedHyText,
                      contextEs: `Entrevista (${selectedTimeLabel})`,
                      type: 'frase',
                    })
                  }
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold hover:border-[var(--accent-gold)] cursor-pointer"
                >
                  {isCueSaved(selectedCue) ? (
                    <BookmarkCheck className="w-4 h-4 text-[var(--accent-gold)]" />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                  {isCueSaved(selectedCue) ? 'En favoritos' : 'Guardar frase'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowWordMode((prev) => {
                      if (prev) setSelectedWord(null);
                      return !prev;
                    });
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    showWordMode
                      ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/20 text-[var(--ink-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {showWordMode ? 'Ocultar palabras' : 'Por palabras'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCue(null);
                    setSelectedWord(null);
                    setShowWordMode(false);
                  }}
                  className="ml-auto px-3 py-2 text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}

          {/* Individual Word Inspector (only shown when explicitly toggled on) */}
          {showWordMode && selectedWord && (
            <WordInspectorCard
              word={selectedWord.word}
              sentence={selectedWord.sentence}
              onClose={() => setSelectedWord(null)}
              savedVocab={savedVocab}
              onToggleSave={onToggleSaveVocab}
            />
          )}
        </div>

        {/* Right: Synchronized Full Transcript Panel */}
        {sideBySide && (
          <div className="xl:col-span-5 flex flex-col rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] overflow-hidden max-h-[760px]">
            <div className="p-4 border-b border-[var(--border-hairline)] space-y-3 bg-[var(--surface-subtle)]/60">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Subtítulos completos ({filteredSubtitles.length})
                </h2>
                <div className="flex items-center gap-2">
                  {isCustomTranscript && (
                    <button
                      type="button"
                      onClick={handleRestoreDefaultSubtitles}
                      className="text-xs font-semibold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] hover:underline cursor-pointer"
                    >
                      Restaurar
                    </button>
                  )}
                  <span className="text-xs text-[var(--ink-secondary)]">
                    Clic en frase = traducción
                  </span>
                </div>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-secondary)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar en los subtítulos (español, armenio, ruso o minuto)..."
                  className="w-full pl-9 pr-9 py-2 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div
              ref={transcriptContainerRef}
              className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)] p-2"
            >
              {filteredSubtitles.map((cue) => {
                const isActive = activeCue?.id === cue.id;
                const isSelected = selectedCue?.id === cue.id;
                const isInSelectedSentence = !isSelected && selectedSentenceIdSet.has(cue.id);
                return (
                  <div
                    key={cue.id}
                    ref={(el) => {
                      cueRefs.current[cue.id] = el;
                    }}
                    onClick={() => handleSelectCue(cue, true)}
                    className={`p-3 rounded-xl transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--accent-gold)]/18 border border-[var(--accent-gold)]/50'
                        : isSelected
                        ? 'bg-[var(--accent-burgundy)]/10'
                        : isInSelectedSentence
                        ? 'bg-[var(--accent-burgundy)]/5 border border-[var(--accent-burgundy)]/25'
                        : 'hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            seekToTime(cue.startSec, true, true);
                          }}
                          className="inline-flex items-center gap-1 font-mono-num text-xs font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] hover:underline cursor-pointer"
                          title="Ir a este momento del vídeo"
                        >
                          <Clock className="w-3 h-3" />
                          {cue.timecode}
                        </button>
                        <span className="text-xs font-medium text-[var(--ink-secondary)]">
                          {cue.speaker}
                        </span>
                        {cue.needsReview && (
                          <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                            · [Por verificar]
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => handlePinCueToCurrentTime(cue, e)}
                          className="p-1 rounded hover:bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--accent-gold)] cursor-pointer"
                          title="Fijar esta frase al segundo actual del vídeo"
                        >
                          <Crosshair className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRepeatCue(cue);
                          }}
                          className="p-1 rounded hover:bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                          title="Repetir esta réplica"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSaveVocab({
                              id: `cue_${cue.id}`,
                              term: cue.textEs,
                              translationHy: cue.textHy,
                              contextEs: `Entrevista (${cue.timecode})`,
                              type: 'frase',
                            });
                          }}
                          className="p-1 rounded hover:bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--accent-gold)] cursor-pointer"
                          title="Guardar en favoritos"
                        >
                          {isCueSaved(cue) ? (
                            <BookmarkCheck className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div
                      className="text-[0.98rem] leading-snug text-[var(--ink-primary)] hover:text-[var(--accent-burgundy)] dark:hover:text-[var(--accent-gold)] transition-colors"
                      title="Haz clic para abrir la traducción completa de la oración"
                    >
                      {cue.textEs}
                    </div>

                    {/* Inline Complete Sentence Translation directly beneath clicked Spanish subtitle */}
                    {isSelected && (
                      <div
                        className="mt-3 rounded-xl bg-[var(--surface-card)] border-2 border-[var(--accent-burgundy)]/70 dark:border-[var(--accent-gold)]/80 p-3.5 space-y-3 shadow-md cursor-default"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                            <Languages className="w-3.5 h-3.5" />
                            Oración completa · {selectedTimeLabel}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <div className="inline-flex rounded-lg bg-[var(--surface-subtle)] p-0.5 border border-[var(--border-hairline)]">
                              {(
                                [
                                  ['hy', 'Armenio'],
                                  ['ru', 'Ruso'],
                                  ['both', 'Ambos'],
                                ] as const
                              ).map(([modeId, label]) => (
                                <button
                                  key={modeId}
                                  type="button"
                                  onClick={() => setTranslationLang(modeId)}
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition cursor-pointer ${
                                    translationLang === modeId
                                      ? 'bg-[var(--accent-burgundy)] text-white'
                                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                                  }`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCue(null);
                                setSelectedWord(null);
                                setShowWordMode(false);
                              }}
                              className="p-1 rounded-md hover:bg-[var(--surface-subtle)] text-[var(--ink-secondary)] cursor-pointer"
                              aria-label="Cerrar traducción"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {selectedSentenceCues.length > 1 && (
                          <div className="rounded-lg bg-[var(--surface-subtle)]/70 px-3 py-2 border border-[var(--border-hairline)]">
                            <div className="text-[11px] font-semibold text-[var(--ink-secondary)] mb-0.5">
                              Español · Oración completa
                            </div>
                            <p className="text-sm font-medium text-[var(--ink-primary)] leading-relaxed">
                              {selectedFullEs}
                            </p>
                          </div>
                        )}

                        {translatingCueId === cue.id ? (
                          <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)] py-1">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent-gold)]" />
                            <span>Traduciendo la oración completa...</span>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {(translationLang === 'hy' || translationLang === 'both') && (
                              <div className="rounded-lg bg-[var(--surface-subtle)] px-3 py-2.5 border border-[var(--border-hairline)]">
                                <div className="text-[11px] font-semibold text-[var(--ink-secondary)] mb-0.5">
                                  Armenio · Հայերեն
                                </div>
                                <p className="text-sm sm:text-[0.95rem] font-armenian font-medium text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] leading-relaxed whitespace-pre-line">
                                  {selectedHyText ||
                                    translationErrorEs ||
                                    'Traducción al armenio no disponible.'}
                                </p>
                              </div>
                            )}

                            {(translationLang === 'ru' || translationLang === 'both') && (
                              <div className="rounded-lg bg-[var(--surface-subtle)] px-3 py-2.5 border border-[var(--border-hairline)]">
                                <div className="text-[11px] font-semibold text-[var(--ink-secondary)] mb-0.5">
                                  Ruso · Русский
                                </div>
                                <p className="text-sm sm:text-[0.95rem] font-medium text-[var(--ink-primary)] leading-relaxed whitespace-pre-line">
                                  {selectedRuText ||
                                    translationErrorEs ||
                                    'Traducción al ruso no disponible.'}
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {showWordMode && (
                          <div className="pt-1 border-t border-[var(--border-hairline)] space-y-1.5">
                            <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">
                              Pulsa una palabra para ver su análisis gramatical:
                            </div>
                            <div className="text-sm font-medium text-[var(--ink-primary)] leading-relaxed">
                              {renderClickableWords(selectedFullEs, cue)}
                            </div>
                          </div>
                        )}

                        {showWordMode && selectedWord && selectedWord.sentence === selectedFullEs && (
                          <WordInspectorCard
                            word={selectedWord.word}
                            sentence={selectedWord.sentence}
                            onClose={() => setSelectedWord(null)}
                            savedVocab={savedVocab}
                            onToggleSave={onToggleSaveVocab}
                          />
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={handleContinueVideo}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-burgundy)] text-white text-xs font-semibold hover:bg-[var(--accent-burgundy-hover)] cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                            Continuar vídeo
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRepeatSentence(selectedSentenceCues)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-semibold hover:border-[var(--accent-gold)] cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Repetir
                          </button>
                          <button
                            type="button"
                            onClick={() => speakSpanish(selectedFullEs)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-semibold hover:border-[var(--accent-gold)] cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            Pronunciar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowWordMode((prev) => {
                                if (prev) setSelectedWord(null);
                                return !prev;
                              });
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                              showWordMode
                                ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/20 text-[var(--ink-primary)]'
                                : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            {showWordMode ? 'Ocultar palabras' : 'Por palabras'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredSubtitles.length === 0 && (
                <div className="p-8 text-center text-[var(--ink-secondary)]">
                  No se encontraron subtítulos que coincidan con «{searchQuery}».
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 16 Thematic Chapters Explorer & Chapter Study Module */}
      <section className="space-y-5 pt-4 border-t border-[var(--border-hairline)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
              Capítulos de la entrevista (16 temas)
            </h2>
            <p className="text-[var(--ink-secondary)]">
              Selecciona un capítulo para saltar al minuto exacto del vídeo y trabajar su vocabulario, gramática, debate y comprobación rápida.
            </p>
          </div>
        </div>

        {/* 16 Chapter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CHAPTERS.map((ch) => {
            const selected = ch.id === currentChapter.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setActiveChapterId(ch.id);
                  seekToTime(ch.startSec, true);
                }}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  selected
                    ? 'bg-[var(--accent-burgundy)] text-white border-[var(--accent-burgundy)] shadow-md'
                    : 'bg-[var(--surface-card)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono-num">
                  <span className={selected ? 'text-amber-200 font-bold' : 'text-[var(--accent-gold)] font-bold'}>
                    Cap. {String(ch.id).padStart(2, '0')}
                  </span>
                  <span className={selected ? 'text-amber-100/90' : 'text-[var(--ink-secondary)]'}>
                    {ch.timeRange}
                  </span>
                </div>
                <div className="font-semibold text-sm mt-1 leading-snug">{ch.title}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Chapter Deep Study Workspace */}
        <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
            <div>
              <div className="text-xs font-mono-num font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                Capítulo {currentChapter.id} · {currentChapter.timeRange}
              </div>
              <ArmenianToggleText
                es={currentChapter.title}
                hy={currentChapter.titleHy}
                className="font-display text-2xl font-bold text-[var(--ink-primary)] mt-0.5"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['resumen', 'Resumen'],
                  ['vocabulario', `Vocabulario (${chapterVocabList.length})`],
                  ['gramatica', `Gramática (${chapterGrammarList.length})`],
                  ['debate', 'Debate'],
                  ['test', 'Tarea rápida'],
                ] as const
              ).map(([tabId, label]) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setChapterTab(tabId)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    chapterTab === tabId
                      ? 'bg-[var(--accent-burgundy)] text-white'
                      : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--accent-gold)]/20'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {chapterTab === 'resumen' && (
            <div className="space-y-4">
              <ArmenianToggleText
                es={currentChapter.summaryEs}
                hy={currentChapter.summaryHy}
                showSpeaker
                defaultOpen={false}
                className="text-lg text-[var(--ink-primary)] leading-relaxed"
              />
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => seekToTime(currentChapter.startSec, true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm hover:brightness-105 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Ver este capítulo desde {currentChapter.timeRange.split('–')[0]}
                </button>
              </div>
            </div>
          )}

          {chapterTab === 'vocabulario' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {chapterVocabList.map((v) => {
                const saved = savedVocab.some((s) => s.id === `vocab_${v.id}`);
                return (
                  <div
                    key={v.id}
                    className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-display text-lg font-bold text-[var(--ink-primary)]">
                          {v.word}
                        </span>
                        <span className="ml-2 text-xs text-[var(--ink-secondary)]">
                          {v.pos} · {v.level}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => speakSpanish(v.word)}
                          className="p-1.5 rounded-lg hover:bg-[var(--surface-card)] cursor-pointer"
                          title="Escuchar"
                        >
                          <Volume2 className="w-4 h-4 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSaveVocab({
                              id: `vocab_${v.id}`,
                              term: v.word,
                              translationHy: v.translationHy,
                              contextEs: v.exampleEs,
                              type: 'palabra',
                            })
                          }
                          className="p-1.5 rounded-lg hover:bg-[var(--surface-card)] cursor-pointer"
                          title="Guardar en diccionario"
                        >
                          {saved ? (
                            <BookmarkCheck className="w-4 h-4 text-[var(--accent-gold)]" />
                          ) : (
                            <Bookmark className="w-4 h-4 text-[var(--ink-secondary)]" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="font-armenian font-semibold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                      {v.translationHy}
                    </div>
                    <p className="text-sm text-[var(--ink-secondary)]">{v.definitionEs}</p>
                    <ArmenianToggleText
                      es={`«${v.exampleEs}»`}
                      hy={v.exampleHy}
                      className="text-sm italic text-[var(--ink-primary)]"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {chapterTab === 'gramatica' && (
            <div className="space-y-3">
              {chapterGrammarList.length > 0 ? (
                chapterGrammarList.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-mono-num text-[var(--accent-gold)] font-bold">
                        {g.timecode} · {g.level} · {g.category}
                      </div>
                      <ArmenianToggleText
                        es={`«${g.quoteEs}»`}
                        hy={g.quoteHy}
                        className="font-semibold text-[var(--ink-primary)]"
                      />
                      <div className="text-sm text-[var(--ink-secondary)]">
                        {g.topicTitle} — <span className="font-mono-num">{g.formula}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenGrammarTopic(g.id)}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent-burgundy)] text-white text-sm font-semibold hover:bg-[var(--accent-burgundy-hover)] cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      Estudiar regla
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-[var(--ink-secondary)]">
                  Explora las construcciones gramaticales completas en el Laboratorio de gramática.
                </p>
              )}
            </div>
          )}

          {chapterTab === 'debate' && (
            <div className="space-y-3">
              <p className="text-sm text-[var(--ink-secondary)]">
                Preguntas ideales para conversar en clase con tu profesor. Haz clic en cualquier pregunta para ver la traducción al armenio:
              </p>
              {currentChapter.discussionEs.map((q, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-4 flex items-start gap-3"
                >
                  <MessageSquare className="w-5 h-5 text-[var(--accent-gold)] shrink-0 mt-1" />
                  <ArmenianToggleText
                    es={q}
                    hy={currentChapter.discussionHy[idx] || ''}
                    showSpeaker
                    className="font-medium text-[var(--ink-primary)]"
                  />
                </div>
              ))}
            </div>
          )}

          {chapterTab === 'test' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)]">
                  <Sparkles className="w-4 h-4" />
                  Comprobación rápida del capítulo {currentChapter.id}
                </div>
                {chapterQuizSelection[currentChapter.id] !== undefined && (
                  <button
                    type="button"
                    onClick={() => {
                      setChapterQuizSelection((prev) => {
                        const next = { ...prev };
                        delete next[currentChapter.id];
                        return next;
                      });
                      setChapterQuizSeed((s) => s + 1);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reintentar
                  </button>
                )}
              </div>
              <ArmenianToggleText
                es={currentChapter.quickCheckQuestionEs}
                hy={currentChapter.quickCheckQuestionHy}
                className="text-lg font-semibold text-[var(--ink-primary)]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shuffledChapterQuiz.options.map((opt, idx) => {
                  const chosen = chapterQuizSelection[currentChapter.id];
                  const answered = chosen !== undefined;
                  const isCorrect = idx === shuffledChapterQuiz.correctIdx;
                  const isPicked = chosen === idx;
                  return (
                    <button
                      key={`${currentChapter.id}_${chapterQuizSeed}_${opt}`}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setChapterQuizSelection((prev) => ({ ...prev, [currentChapter.id]: idx }));
                        playTone(isCorrect ? 'success' : 'error');
                        onRecordResult({
                          id: `chapter_check_${currentChapter.id}`,
                          section: 'Vídeo interactivo',
                          title: `Capítulo ${currentChapter.id}: ${currentChapter.title}`,
                          correct: isCorrect,
                          xp: 20,
                        });
                      }}
                      className={`text-left p-3.5 rounded-xl border font-medium transition cursor-pointer ${
                        answered
                          ? isCorrect
                            ? 'bg-emerald-500/15 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                            : isPicked
                            ? 'bg-red-500/15 border-red-600 text-red-900 dark:text-red-200'
                            : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] opacity-60'
                          : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {chapterQuizSelection[currentChapter.id] !== undefined && (
                <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-4 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-sm text-[var(--ink-primary)]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Explicación
                  </div>
                  <p className="text-sm text-[var(--ink-primary)]">{currentChapter.quickCheckExplainEs}</p>
                  <p className="text-sm font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                    {currentChapter.quickCheckExplainHy}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Inline Transcript Import Modal (YouTube / SRT / VTT) */}
      {showImportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setShowImportModal(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)]/70">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[var(--accent-gold)]" />
                <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Importar transcripción exacta con códigos de tiempo
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="p-1.5 rounded-lg hover:bg-[var(--surface-card)] text-[var(--ink-secondary)] cursor-pointer"
                aria-label="Cerrar ventana"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <ol className="text-sm text-[var(--ink-secondary)] space-y-1.5 list-decimal list-inside bg-[var(--surface-subtle)] rounded-xl p-4 border border-[var(--border-hairline)]">
                <li>
                  Abre el vídeo en YouTube, pulsa <strong>«Mostrar transcripción»</strong> y copia todo el texto con los minutos.
                </li>
                <li>
                  Pégalo abajo (formato <code className="font-mono-num">0:05</code> + texto) o carga un archivo{' '}
                  <code className="font-mono-num">.srt</code> / <code className="font-mono-num">.vtt</code> /{' '}
                  <code className="font-mono-num">.txt</code>.
                </li>
                <li>
                  Cada línea quedará sincronizada al segundo exacto y podrás pulsar cualquier frase o palabra para traducirla al armenio.
                </li>
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] hover:border-[var(--accent-gold)] text-sm font-semibold cursor-pointer">
                  <Upload className="w-4 h-4 text-[var(--accent-gold)]" />
                  Subir archivo (.srt, .vtt, .txt)
                  <input
                    type="file"
                    accept=".srt,.vtt,.txt"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </label>

                <span className="text-sm font-semibold text-[var(--ink-secondary)]">
                  {parsedImportPreview.length > 0 ? (
                    <span className="text-emerald-700 dark:text-emerald-300">
                      {parsedImportPreview.length} frases con tiempo detectadas
                    </span>
                  ) : importText.trim() ? (
                    <span className="text-amber-700 dark:text-amber-300">
                      No se detectaron códigos de tiempo (ej. 0:12 o 00:00:12,000)
                    </span>
                  ) : (
                    'Esperando texto...'
                  )}
                </span>
              </div>

              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={9}
                placeholder={'0:00\nBienvenidos a un nuevo episodio...\n0:04\nHoy estamos con Álvaro Soler...'}
                className="w-full rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-3.5 text-sm font-mono-num focus:outline-none focus:border-[var(--accent-gold)] resize-y"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {isCustomTranscript ? (
                  <button
                    type="button"
                    onClick={handleRestoreDefaultSubtitles}
                    className="px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    Restaurar subtítulos originales
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImportModal(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={parsedImportPreview.length === 0}
                    onClick={handleApplyImportedTranscript}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[var(--accent-burgundy)] text-white text-sm font-semibold hover:bg-[var(--accent-burgundy-hover)] disabled:opacity-45 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Aplicar sincronización
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
