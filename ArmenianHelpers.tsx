import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Bookmark,
  BookmarkCheck,
  X,
  Mic,
  Square,
  RotateCcw,
  Play,
  Pause,
  Loader2,
  Languages,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { WordGloss, SavedVocabItem } from './types';
import { WORD_GLOSSARY, YOUTUBE_VIDEO_ID } from './dataSubtitles';
import { speakSpanish, normalizeSpanish, formatSeconds } from './useProgress';

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        UNSTARTED: number;
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        CUED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  setPlaybackRate: (rate: number) => void;
  getPlaybackRate: () => number;
  destroy: () => void;
}

let ytApiPromise: Promise<void> | null = null;

export function loadYouTubeAPI(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      resolve();
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

export function MusicalEqualizer({ active = true, className = '' }: { active?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-end gap-[3px] h-4 ${className}`} aria-hidden="true">
      <span className={`w-[3px] h-full rounded-full bg-[var(--accent-gold)] ${active ? 'eq-bar' : 'scale-y-30'}`} />
      <span className={`w-[3px] h-full rounded-full bg-[var(--accent-orange)] ${active ? 'eq-bar eq-bar-2' : 'scale-y-50'}`} />
      <span className={`w-[3px] h-full rounded-full bg-[var(--accent-burgundy)] ${active ? 'eq-bar eq-bar-3' : 'scale-y-35'}`} />
      <span className={`w-[3px] h-full rounded-full bg-[var(--accent-gold)] ${active ? 'eq-bar eq-bar-4' : 'scale-y-45'}`} />
    </span>
  );
}

/**
 * Clickable Spanish educational text that reveals its Armenian translation inline.
 */
export function ArmenianToggleText({
  es,
  hy,
  className = '',
  hyClassName = '',
  showSpeaker = false,
  defaultOpen = false,
  as = 'div',
}: {
  es: string;
  hy: string;
  className?: string;
  hyClassName?: string;
  showSpeaker?: boolean;
  defaultOpen?: boolean;
  as?: 'div' | 'span' | 'p';
}) {
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    setOpen(defaultOpen);
  }, [es, defaultOpen]);

  const Wrapper = as;

  return (
    <Wrapper className="group">
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`text-left transition-colors hover:text-[var(--accent-burgundy)] dark:hover:text-[var(--accent-gold)] cursor-pointer focus:outline-none ${className}`}
          title="Haz clic para ver u ocultar la traducción al armenio"
        >
          {es}
          <span className="ml-2 inline-flex items-center align-middle text-xs font-medium text-[var(--accent-gold)] opacity-75 group-hover:opacity-100">
            <Languages className="w-3.5 h-3.5" />
          </span>
        </button>
        {showSpeaker && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              speakSpanish(es);
            }}
            className="shrink-0 mt-0.5 p-1.5 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--accent-burgundy)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
            title="Escuchar pronunciación en español"
            aria-label="Escuchar pronunciación"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        )}
      </div>
      {open && hy && (
        <div
          className={`mt-1.5 text-[0.95rem] font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] bg-[var(--surface-subtle)] px-3 py-2 rounded-lg border border-[var(--border-hairline)] ${hyClassName}`}
        >
          {hy}
        </div>
      )}
    </Wrapper>
  );
}

/**
 * Looks up a clicked Spanish word in local WORD_GLOSSARY or queries /api/ai/translate.
 */
export function WordInspectorCard({
  word,
  sentence,
  onClose,
  savedVocab,
  onToggleSave,
}: {
  word: string;
  sentence: string;
  onClose: () => void;
  savedVocab: SavedVocabItem[];
  onToggleSave: (item: Omit<SavedVocabItem, 'addedAt'>) => void;
}) {
  const [gloss, setGloss] = useState<WordGloss | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cleaned = word.replace(/^[¿¡«"'(\[]+|[.,;:?!»"')\]—–-]+$/g, '').trim();

  useEffect(() => {
    if (!cleaned) return;
    let cancelled = false;
    setError(null);

    const norm = normalizeSpanish(cleaned);
    const local =
      WORD_GLOSSARY[norm] ||
      Object.values(WORD_GLOSSARY).find(
        (g) => normalizeSpanish(g.word) === norm || normalizeSpanish(g.lemma) === norm
      );

    if (local) {
      setGloss(local);
      setLoading(false);
      // Silently enrich local glossary entry with Russian translation if available
      if (!local.translationRu) {
        fetch('/api/ai/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ word: cleaned, sentence }),
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!cancelled && data?.translationRu) {
              setGloss((prev) =>
                prev
                  ? {
                      ...prev,
                      translationRu: data.translationRu,
                      contextMeaningRu: data.contextMeaningRu || prev.contextMeaningRu,
                    }
                  : prev
              );
            }
          })
          .catch(() => {
            // Keep instant local gloss if AI route is unavailable
          });
      }
      return;
    }

    setLoading(true);
    setGloss(null);

    fetch('/api/ai/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word: cleaned, sentence }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'No se pudo consultar la palabra.');
        if (!cancelled) {
          setGloss({
            word: cleaned,
            lemma: cleaned.toLowerCase(),
            translationHy: data.translationHy || 'Թարգմանությունը հասանելի չէ',
            translationRu: data.translationRu || '',
            contextMeaningEs: data.contextMeaningEs || 'Palabra usada en el contexto de la entrevista.',
            contextMeaningHy: data.contextMeaningHy || '',
            contextMeaningRu: data.contextMeaningRu || '',
            grammarFormEs: data.grammarFormEs || 'Forma léxica en contexto',
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            'Esta palabra no está en el glosario local y la consulta ampliada con IA no está disponible ahora. Haz clic en la frase completa para ver su traducción al armenio y al ruso.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cleaned, sentence]);

  const isSaved = savedVocab.some((v) => v.term.toLowerCase() === cleaned.toLowerCase());

  return (
    <div className="rounded-xl bg-[var(--surface-card)] border border-[var(--accent-gold)]/50 shadow-lg p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-wider font-semibold text-[var(--accent-gold)]">
            Análisis de palabra
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <h4 className="text-xl font-display font-bold text-[var(--ink-primary)]">{cleaned}</h4>
            <button
              type="button"
              onClick={() => speakSpanish(cleaned)}
              className="p-1.5 rounded-lg hover:bg-[var(--surface-subtle)] text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] cursor-pointer"
              title="Escuchar pronunciación"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-[var(--surface-subtle)] text-[var(--ink-secondary)] cursor-pointer"
          aria-label="Cerrar análisis de palabra"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-sm text-[var(--ink-secondary)] py-2">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-gold)]" />
          Consultando traducción y forma gramatical...
        </div>
      )}

      {error && (
        <p className="text-sm text-[var(--ink-secondary)] bg-[var(--surface-subtle)] p-3 rounded-lg">
          {error}
        </p>
      )}

      {gloss && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="rounded-lg bg-[var(--surface-subtle)] px-3 py-2 border border-[var(--border-hairline)]">
              <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">Armenio · Հայերեն</div>
              <div className="text-base font-semibold font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                {gloss.translationHy}
              </div>
            </div>
            {gloss.translationRu && (
              <div className="rounded-lg bg-[var(--surface-subtle)] px-3 py-2 border border-[var(--border-hairline)]">
                <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">Ruso · Русский</div>
                <div className="text-base font-semibold text-[var(--ink-primary)]">
                  {gloss.translationRu}
                </div>
              </div>
            )}
          </div>
          <div className="text-sm text-[var(--ink-secondary)]">
            <span className="font-semibold text-[var(--ink-primary)]">Forma gramatical:</span>{' '}
            {gloss.grammarFormEs}
          </div>
          <div className="text-sm text-[var(--ink-primary)] bg-[var(--surface-subtle)] p-3 rounded-lg space-y-1">
            <div>
              <span className="font-semibold">En contexto:</span> {gloss.contextMeaningEs}
            </div>
            {gloss.contextMeaningHy && (
              <div className="font-armenian text-[var(--ink-secondary)]">{gloss.contextMeaningHy}</div>
            )}
            {gloss.contextMeaningRu && (
              <div className="text-[var(--ink-secondary)]">{gloss.contextMeaningRu}</div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                onToggleSave({
                  id: `word_${normalizeSpanish(cleaned)}`,
                  term: cleaned,
                  translationHy: gloss.translationHy,
                  contextEs: sentence,
                  type: 'palabra',
                })
              }
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[var(--accent-gold)]/20 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] border border-[var(--accent-gold)]/40'
                  : 'bg-[var(--accent-burgundy)] text-white hover:bg-[var(--accent-burgundy-hover)]'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {isSaved ? 'Guardada en mi diccionario' : 'Guardar en mi diccionario'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Reusable controlled YouTube clip player for Listening, Games, and Exam audio items.
 */
export function YouTubeClipPlayer({
  startSec,
  endSec,
  hideVideoByDefault = false,
  title = 'Fragmento de la entrevista',
}: {
  startSec: number;
  endSec: number;
  hideVideoByDefault?: boolean;
  title?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [masked, setMasked] = useState(hideVideoByDefault);
  const [currentTime, setCurrentTime] = useState(startSec);

  useEffect(() => {
    setMasked(hideVideoByDefault);
  }, [hideVideoByDefault, startSec, endSec]);

  useEffect(() => {
    let active = true;
    loadYouTubeAPI().then(() => {
      if (!active || !containerRef.current || !window.YT?.Player) return;
      containerRef.current.innerHTML = '';
      const mount = document.createElement('div');
      containerRef.current.appendChild(mount);

      playerRef.current = new window.YT.Player(mount, {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          start: Math.floor(startSec),
          rel: 0,
          modestbranding: 1,
          cc_load_policy: 0,
          hl: 'es',
        },
        events: {
          onReady: () => {
            if (active) setReady(true);
          },
          onStateChange: (e) => {
            if (!active) return;
            setPlaying(e.data === 1);
          },
        },
      });
    });

    return () => {
      active = false;
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore
      }
      playerRef.current = null;
    };
  }, [startSec, endSec]);

  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      if (!p || typeof p.getCurrentTime !== 'function') return;
      const t = p.getCurrentTime();
      setCurrentTime(t);
      if (playing && endSec > startSec && t >= endSec) {
        p.pauseVideo();
        setPlaying(false);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [ready, playing, startSec, endSec]);

  const playClip = () => {
    const p = playerRef.current;
    if (!p) return;
    const t = p.getCurrentTime();
    if (t < startSec || t >= endSec - 0.4) {
      p.seekTo(startSec, true);
    }
    p.setPlaybackRate(rate);
    p.playVideo();
  };

  const replayClip = () => {
    const p = playerRef.current;
    if (!p) return;
    p.seekTo(startSec, true);
    p.setPlaybackRate(rate);
    p.playVideo();
  };

  const pauseClip = () => {
    playerRef.current?.pauseVideo();
  };

  const handleRate = (r: number) => {
    setRate(r);
    playerRef.current?.setPlaybackRate(r);
  };

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <MusicalEqualizer active={playing} />
          <span className="font-semibold text-sm text-[var(--ink-primary)]">{title}</span>
          <span className="font-mono-num text-xs text-[var(--ink-secondary)]">
            {formatSeconds(startSec)} – {formatSeconds(endSec)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMasked((m) => !m)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--accent-gold)] cursor-pointer"
        >
          {masked ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {masked ? 'Mostrar vídeo' : 'Modo solo audio'}
        </button>
      </div>

      <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-black">
        <div ref={containerRef} className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full" />
        {masked && (
          <div className="absolute inset-0 bg-gradient-to-br from-[#2a0c15] via-[#4a1222] to-[#1a0a0e] flex flex-col items-center justify-center text-center p-6 text-white z-10">
            <MusicalEqualizer active={playing} className="h-8 mb-3" />
            <p className="font-display text-xl font-semibold">Escucha con atención sin subtítulos</p>
            <p className="text-sm text-amber-200/80 mt-1 font-mono-num">
              {formatSeconds(Math.max(startSec, Math.min(currentTime, endSec)))} / {formatSeconds(endSec)}
            </p>
            <button
              type="button"
              onClick={playing ? pauseClip : playClip}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold hover:brightness-110 transition cursor-pointer"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {playing ? 'Pausar fragmento' : 'Escuchar fragmento'}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!ready}
          onClick={playing ? pauseClip : playClip}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent-burgundy)] text-white text-sm font-semibold hover:bg-[var(--accent-burgundy-hover)] disabled:opacity-50 cursor-pointer"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {playing ? 'Pausar' : 'Reproducir'}
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={replayClip}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] text-sm font-semibold hover:border-[var(--accent-gold)] disabled:opacity-50 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Repetir fragmento
        </button>
        <div className="ml-auto flex items-center gap-1">
          {[0.75, 1, 1.25].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRate(r)}
              className={`px-2.5 py-1 rounded-md text-xs font-mono-num font-semibold cursor-pointer transition-colors ${
                rate === r
                  ? 'bg-[var(--accent-gold)] text-[#1f1115]'
                  : 'bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--ink-secondary)]'
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Real microphone audio recorder with local playback & server-side Gemini transcription.
 */
export function VoiceRecorderBox({
  onTranscribed,
  compact = false,
}: {
  onTranscribed: (text: string) => void;
  compact?: boolean;
}) {
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcribing, setTranscribing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setNotice(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setNotice('Tu navegador no admite la grabación directa por micrófono. Puedes escribir tu respuesta en el cuadro de texto.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setSeconds(0);
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setNotice('No se pudo acceder al micrófono (permiso denegado o dispositivo no disponible). Puedes escribir tu respuesta en modo texto.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRecording(false);
  };

  const transcribeRecording = async () => {
    if (!audioBlob) return;
    setTranscribing(true);
    setNotice(null);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = String(reader.result || '');
          const commaIdx = result.indexOf(',');
          resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
        };
        reader.onerror = () => reject(new Error('Error leyendo audio'));
        reader.readAsDataURL(audioBlob);
      });

      const res = await fetch('/api/ai/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64: base64, mimeType: audioBlob.type || 'audio/webm' }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo transcribir el audio.');
      }
      if (data.transcript) {
        onTranscribed(data.transcript);
      } else {
        setNotice('No se detectó voz clara en la grabación. Intenta hablar más cerca del micrófono o escribe tu respuesta.');
      }
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : 'No se pudo transcribir el audio en este momento. Puedes escribir tu respuesta manualmente.'
      );
    } finally {
      setTranscribing(false);
    }
  };

  return (
    <div className={`rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] ${compact ? 'p-3' : 'p-4'} space-y-3`}>
      <div className="flex flex-wrap items-center gap-2.5">
        {!recording ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-burgundy)] text-white text-sm font-semibold hover:bg-[var(--accent-burgundy-hover)] transition cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            Grabar respuesta por voz
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-700 text-white text-sm font-semibold hover:bg-red-800 transition cursor-pointer"
          >
            <Square className="w-4 h-4 fill-current" />
            Detener grabación ({formatSeconds(seconds)})
          </button>
        )}

        {audioBlob && !recording && (
          <button
            type="button"
            disabled={transcribing}
            onClick={transcribeRecording}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-gold)] text-[#1f1115] text-sm font-bold hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
          >
            {transcribing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Languages className="w-4 h-4" />}
            {transcribing ? 'Transcribiendo audio...' : 'Transcribir a texto con IA'}
          </button>
        )}
      </div>

      {audioUrl && !recording && (
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[var(--ink-secondary)]">
            Escucha tu propia grabación:
          </div>
          <audio controls src={audioUrl} className="w-full h-10" />
        </div>
      )}

      {notice && (
        <div className="text-sm text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-lg px-3 py-2">
          {notice}
        </div>
      )}
    </div>
  );
}
