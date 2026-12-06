import React, { useState, useMemo } from 'react';
import {
  BookMarked,
  Volume2,
  Bookmark,
  BookmarkCheck,
  Search,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Clock,
  Sparkles,
  CheckCircle2,
  XCircle,
  MessageCircle,
} from 'lucide-react';
import type { SavedVocabItem } from './types';
import { CHAPTER_VOCAB, COLLOQUIAL_EXPRESSIONS } from './dataVocab';
import { CHAPTERS } from './dataSubtitles';
import { ArmenianToggleText } from './ArmenianHelpers';
import { speakSpanish, shuffleArray, playTone } from './useProgress';

interface VocabSectionProps {
  savedVocab: SavedVocabItem[];
  onToggleSaveVocab: (item: Omit<SavedVocabItem, 'addedAt'>) => void;
  onJumpToVideo: (seconds: number) => void;
  onRecordResult: (params: {
    id: string;
    section: string;
    title: string;
    correct: boolean;
    xp?: number;
  }) => void;
}

export function VocabSection({
  savedVocab,
  onToggleSaveVocab,
  onJumpToVideo,
  onRecordResult,
}: VocabSectionProps) {
  const [tab, setTab] = useState<'capitulos' | 'tarjetas' | 'diccionario'>('capitulos');
  const [chapterFilter, setChapterFilter] = useState<number>(0);
  const [levelFilter, setLevelFilter] = useState<'all' | 'B1' | 'B2' | 'C1'>('all');
  const [search, setSearch] = useState('');

  // Flashcard trainer state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [shuffled, setShuffled] = useState(false);

  const filteredVocab = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = CHAPTER_VOCAB.filter((v) => {
      if (chapterFilter !== 0 && v.chapterId !== chapterFilter) return false;
      if (levelFilter !== 'all' && v.level !== levelFilter) return false;
      if (q && !v.word.toLowerCase().includes(q) && !v.translationHy.toLowerCase().includes(q) && !v.definitionEs.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    return shuffled ? shuffleArray(list) : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterFilter, levelFilter, search, shuffled, shuffleSeed]);

  const activeCard = filteredVocab[cardIndex % Math.max(1, filteredVocab.length)];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)]">
            <BookMarked className="w-4 h-4" />
            <span>Léxico auténtico B1–C1 · 16 capítulos · {CHAPTER_VOCAB.length} palabras clave</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] mt-1">
            Vocabulario de la entrevista
          </h1>
          <p className="text-[var(--ink-secondary)] mt-1">
            Estudia el vocabulario por capítulos, escucha la pronunciación real, entrena con tarjetas interactivas y construye tu diccionario personal.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['capitulos', `Glosario (${CHAPTER_VOCAB.length})`],
              ['tarjetas', 'Tarjetas de memoria'],
              ['diccionario', `Mi diccionario (${savedVocab.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                if (id === 'tarjetas') {
                  setShuffled(true);
                  setShuffleSeed((s) => s + 1);
                  setCardIndex(0);
                  setFlipped(false);
                }
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                tab === id
                  ? 'bg-[var(--accent-burgundy)] text-white'
                  : 'bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--accent-gold)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab !== 'diccionario' && (
        <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-secondary)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCardIndex(0);
              }}
              placeholder="Buscar palabra en español o armenio..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
            />
          </div>

          <select
            value={chapterFilter}
            onChange={(e) => {
              setChapterFilter(Number(e.target.value));
              setCardIndex(0);
            }}
            className="px-3 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-sm font-medium"
          >
            <option value={0}>Todos los capítulos</option>
            {CHAPTERS.map((c) => (
              <option key={c.id} value={c.id}>
                Cap. {c.id}: {c.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            {(['all', 'B1', 'B2', 'C1'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setLevelFilter(lvl);
                  setCardIndex(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  levelFilter === lvl
                    ? 'bg-[var(--accent-gold)] text-[#1f1115]'
                    : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                {lvl === 'all' ? 'Todos' : lvl}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setShuffled(true);
              setShuffleSeed((s) => s + 1);
              setCardIndex(0);
              setFlipped(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold hover:border-[var(--accent-gold)] cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
            Barajar
          </button>
        </div>
      )}

      {tab === 'capitulos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredVocab.map((item) => {
            const saved = savedVocab.some((s) => s.id === `vocab_${item.id}`);
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5 space-y-3 hover:border-[var(--accent-gold)]/70 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono-num font-bold text-[var(--accent-gold)]">
                      Cap. {item.chapterId} · {item.level} · {item.pos}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[var(--ink-primary)] mt-0.5">
                      {item.word}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speakSpanish(item.word)}
                      className="p-2 rounded-lg bg-[var(--surface-subtle)] hover:bg-[var(--accent-gold)]/20 cursor-pointer"
                      title="Escuchar pronunciación"
                    >
                      <Volume2 className="w-4 h-4 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleSaveVocab({
                          id: `vocab_${item.id}`,
                          term: item.word,
                          translationHy: item.translationHy,
                          contextEs: item.exampleEs,
                          type: 'palabra',
                        })
                      }
                      className="p-2 rounded-lg bg-[var(--surface-subtle)] hover:bg-[var(--accent-gold)]/20 cursor-pointer"
                      title="Guardar en mi diccionario"
                    >
                      {saved ? (
                        <BookmarkCheck className="w-4 h-4 text-[var(--accent-gold)]" />
                      ) : (
                        <Bookmark className="w-4 h-4 text-[var(--ink-secondary)]" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="text-lg font-armenian font-semibold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                  {item.translationHy}
                </div>

                <p className="text-sm text-[var(--ink-secondary)]">{item.definitionEs}</p>

                <div className="rounded-xl bg-[var(--surface-subtle)] p-3 border border-[var(--border-hairline)]">
                  <ArmenianToggleText
                    es={`«${item.exampleEs}»`}
                    hy={item.exampleHy}
                    showSpeaker
                    className="text-sm font-medium text-[var(--ink-primary)]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToVideo(item.startSec)}
                  className="inline-flex items-center gap-1.5 text-xs font-mono-num font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] hover:underline cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  Escuchar en el vídeo ({item.timecode})
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'tarjetas' && activeCard && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-sm font-mono-num text-[var(--ink-secondary)]">
            <span>
              Tarjeta {(cardIndex % filteredVocab.length) + 1} de {filteredVocab.length}
            </span>
            <span>Cap. {activeCard.chapterId} · {activeCard.level}</span>
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            className="min-h-[280px] rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--accent-gold)]/55 p-8 shadow-md flex flex-col items-center justify-center text-center cursor-pointer transition hover:shadow-lg"
          >
            {!flipped ? (
              <div className="space-y-4">
                <div className="text-xs uppercase tracking-widest font-bold text-[var(--accent-gold)]">
                  {activeCard.pos} · Haz clic para girar la tarjeta
                </div>
                <div className="font-display text-4xl font-bold text-[var(--ink-primary)]">
                  {activeCard.word}
                </div>
                <p className="text-[var(--ink-secondary)] max-w-md">{activeCard.definitionEs}</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakSpanish(activeCard.word);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-sm font-semibold cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]" />
                  Pronunciar
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-xs uppercase tracking-widest font-bold text-[var(--accent-gold)]">
                  Traducción al armenio y ejemplo real
                </div>
                <div className="text-3xl font-armenian font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                  {activeCard.translationHy}
                </div>
                <p className="text-lg italic text-[var(--ink-primary)]">«{activeCard.exampleEs}»</p>
                <p className="font-armenian text-[var(--ink-secondary)]">{activeCard.exampleHy}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i - 1 + filteredVocab.length) % filteredVocab.length);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] font-semibold text-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playTone('success');
                  onRecordResult({
                    id: `card_${activeCard.id}`,
                    section: 'Vocabulario',
                    title: `Tarjeta dominada: ${activeCard.word}`,
                    correct: true,
                    xp: 15,
                  });
                  setCardIndex((i) => (i + 1) % filteredVocab.length);
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Ya me la sé
              </button>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] font-semibold text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Girar
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i + 1) % filteredVocab.length);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
            >
              Siguiente
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {tab === 'diccionario' && (
        <div className="space-y-4">
          {savedVocab.length === 0 ? (
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-10 text-center space-y-2">
              <p className="font-display text-xl font-bold text-[var(--ink-primary)]">
                Tu diccionario personal está vacío
              </p>
              <p className="text-[var(--ink-secondary)]">
                Pulsa el icono de marcador en cualquier palabra del vídeo, del glosario o de las expresiones coloquiales para guardarla aquí.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedVocab.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs uppercase font-bold text-[var(--accent-gold)]">
                        {item.type} · {item.addedAt}
                      </span>
                      <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                        {item.term}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakSpanish(item.term)}
                        className="p-2 rounded-lg bg-[var(--surface-subtle)] cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSaveVocab(item)}
                        className="p-2 rounded-lg bg-[var(--surface-subtle)] text-[var(--accent-gold)] cursor-pointer"
                        title="Quitar de mi diccionario"
                      >
                        <BookmarkCheck className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="font-armenian font-semibold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                    {item.translationHy}
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)] italic">{item.contextEs}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Section 5: Expresiones coloquiales (all 35 real expressions from the interview + mini practice drill).
 */
export function ExpressionsSection({
  savedVocab,
  onToggleSaveVocab,
  onJumpToVideo,
  onRecordResult,
}: VocabSectionProps) {
  const [search, setSearch] = useState('');
  const [formalityFilter, setFormalityFilter] = useState<string>('all');
  const [mode, setMode] = useState<'catalogo' | 'practica'>('catalogo');

  // Quick practice quiz over the 35 expressions
  const [quizOrder, setQuizOrder] = useState(() => shuffleArray(COLLOQUIAL_EXPRESSIONS));
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COLLOQUIAL_EXPRESSIONS.filter((e) => {
      if (formalityFilter !== 'all' && e.formality !== formalityFilter) return false;
      if (
        q &&
        !e.expression.toLowerCase().includes(q) &&
        !e.translationHy.toLowerCase().includes(q) &&
        !e.neutralSynonym.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [search, formalityFilter]);

  const currentQuizExp = quizOrder[quizIdx % quizOrder.length];
  const quizOptions = useMemo(() => {
    if (!currentQuizExp) return [];
    const distractors = shuffleArray(
      COLLOQUIAL_EXPRESSIONS.filter((e) => e.id !== currentQuizExp.id)
    ).slice(0, 3);
    return shuffleArray([currentQuizExp, ...distractors]);
  }, [currentQuizExp]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)]">
            <MessageCircle className="w-4 h-4" />
            <span>Español real hablado · {COLLOQUIAL_EXPRESSIONS.length} expresiones de la entrevista</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] mt-1">
            Expresiones coloquiales y giros naturales
          </h1>
          <p className="text-[var(--ink-secondary)] mt-1">
            Domina las 35 expresiones más vivas que utiliza Álvaro Soler con su traducción al armenio, sinónimo neutro, grado de formalidad y ejemplos cotidianos.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('catalogo')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              mode === 'catalogo'
                ? 'bg-[var(--accent-burgundy)] text-white'
                : 'bg-[var(--surface-card)] border border-[var(--border-hairline)]'
            }`}
          >
            Catálogo completo ({COLLOQUIAL_EXPRESSIONS.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('practica');
              setQuizOrder(shuffleArray(COLLOQUIAL_EXPRESSIONS));
              setQuizIdx(0);
              setQuizChoice(null);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              mode === 'practica'
                ? 'bg-[var(--accent-burgundy)] text-white'
                : 'bg-[var(--surface-card)] border border-[var(--border-hairline)]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Entrenador rápido
          </button>
        </div>
      </div>

      {mode === 'catalogo' ? (
        <>
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-secondary)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar expresión, sinónimo o traducción armenia..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['all', 'Coloquial', 'Informal', 'Neutro-coloquial', 'Expresivo'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormalityFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    formalityFilter === f
                      ? 'bg-[var(--accent-gold)] text-[#1f1115]'
                      : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {f === 'all' ? 'Todos los registros' : f}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filtered.map((exp, idx) => {
              const saved = savedVocab.some((s) => s.id === `exp_${exp.id}`);
              return (
                <div
                  key={exp.id}
                  className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5 space-y-3.5 hover:border-[var(--accent-gold)]/70 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono-num font-bold text-[var(--accent-gold)]">
                        #{String(idx + 1).padStart(2, '0')} · {exp.formality} · Cap. {exp.chapterId}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[var(--ink-primary)] mt-0.5">
                        {exp.expression}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakSpanish(exp.expression)}
                        className="p-2 rounded-lg bg-[var(--surface-subtle)] hover:bg-[var(--accent-gold)]/20 cursor-pointer"
                        title="Escuchar pronunciación"
                      >
                        <Volume2 className="w-4 h-4 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSaveVocab({
                            id: `exp_${exp.id}`,
                            term: exp.expression,
                            translationHy: exp.translationHy,
                            contextEs: exp.contextEs,
                            type: 'expresion',
                          })
                        }
                        className="p-2 rounded-lg bg-[var(--surface-subtle)] hover:bg-[var(--accent-gold)]/20 cursor-pointer"
                        title="Guardar en mi diccionario"
                      >
                        {saved ? (
                          <BookmarkCheck className="w-4 h-4 text-[var(--accent-gold)]" />
                        ) : (
                          <Bookmark className="w-4 h-4 text-[var(--ink-secondary)]" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="text-lg font-armenian font-semibold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                    {exp.translationHy}
                  </div>

                  <div className="text-sm text-[var(--ink-secondary)]">
                    <span className="font-semibold text-[var(--ink-primary)]">Sinónimo neutro:</span>{' '}
                    {exp.neutralSynonym}
                  </div>

                  <div className="rounded-xl bg-[var(--surface-subtle)] p-3.5 border border-[var(--border-hairline)] space-y-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                      Contexto en la entrevista
                    </div>
                    <ArmenianToggleText es={exp.contextEs} hy={exp.contextHy} className="text-sm text-[var(--ink-primary)]" />
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                      Ejemplos cotidianos (clic para ver armenio)
                    </div>
                    {exp.examples.map((ex, i) => (
                      <ArmenianToggleText
                        key={i}
                        es={`• ${ex.es}`}
                        hy={ex.hy}
                        showSpeaker
                        className="text-sm text-[var(--ink-primary)]"
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onJumpToVideo(exp.startSec)}
                    className="inline-flex items-center gap-1.5 text-xs font-mono-num font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] hover:underline cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Ir al fragmento del vídeo ({exp.timecode})
                  </button>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        currentQuizExp && (
          <div className="max-w-2xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-mono-num font-bold text-[var(--accent-gold)]">
              <span>PRÁCTICA DE EXPRESIONES · {(quizIdx % quizOrder.length) + 1} / {quizOrder.length}</span>
              <span>{currentQuizExp.formality}</span>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-[var(--ink-secondary)]">
                ¿Qué expresión coloquial de la entrevista equivale a este significado?
              </p>
              <div className="text-2xl font-display font-bold text-[var(--ink-primary)]">
                {currentQuizExp.neutralSynonym}
              </div>
              <ArmenianToggleText
                es={currentQuizExp.contextEs}
                hy={currentQuizExp.contextHy}
                className="text-base text-[var(--ink-secondary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {quizOptions.map((opt) => {
                const answered = quizChoice !== null;
                const isRight = opt.id === currentQuizExp.id;
                const isPicked = quizChoice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={answered}
                    onClick={() => {
                      setQuizChoice(opt.id);
                      playTone(isRight ? 'success' : 'error');
                      onRecordResult({
                        id: `exp_quiz_${currentQuizExp.id}`,
                        section: 'Expresiones coloquiales',
                        title: currentQuizExp.expression,
                        correct: isRight,
                        xp: 20,
                      });
                    }}
                    className={`text-left p-4 rounded-xl border-2 font-semibold transition cursor-pointer ${
                      answered
                        ? isRight
                          ? 'bg-emerald-500/15 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                          : isPicked
                          ? 'bg-red-500/15 border-red-600 text-red-900 dark:text-red-200'
                          : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] opacity-55'
                        : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
                    }`}
                  >
                    {opt.expression}
                  </button>
                );
              })}
            </div>

            {quizChoice && (
              <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)] space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  {quizChoice === currentQuizExp.id ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span>¡Exacto! «{currentQuizExp.expression}»</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-red-600" />
                      <span>La expresión correcta es «{currentQuizExp.expression}»</span>
                    </>
                  )}
                </div>
                <div className="font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] font-semibold">
                  {currentQuizExp.translationHy}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  setQuizOrder(shuffleArray(COLLOQUIAL_EXPRESSIONS));
                  setQuizIdx(0);
                  setQuizChoice(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] text-sm font-semibold cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                Barajar
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuizIdx((i) => (i + 1) % quizOrder.length);
                  setQuizChoice(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
              >
                Siguiente expresión
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
