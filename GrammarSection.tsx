import React, { useState, useMemo, useEffect } from 'react';
import {
  GraduationCap,
  Search,
  Clock,
  Volume2,
  CheckCircle2,
  XCircle,
  Sparkles,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  RotateCcw,
  Lightbulb,
  BookOpen,
  AlertCircle,
  Scale,
  PenTool,
} from 'lucide-react';
import type { ExerciseFormat, GrammarItem, MistakeRecord, AiEvaluationResult } from './types';
import { GRAMMAR_ITEMS } from './dataGrammar2';
import { EXERCISE_FORMATS } from './dataExercises1';
import { ADVANCED_EXERCISES } from './dataExercises2';
import { CHAPTERS } from './dataSubtitles';
import { ArmenianToggleText } from './ArmenianHelpers';
import { speakSpanish, shuffleArray, shuffleOptions, normalizeSpanish, playTone } from './useProgress';

interface GrammarSectionProps {
  initialGrammarId: string | null;
  completedIds: string[];
  onRecordResult: (params: {
    id: string;
    section: string;
    title: string;
    correct: boolean;
    xp?: number;
    mistake?: Omit<MistakeRecord, 'id' | 'date'>;
  }) => void;
  onJumpToVideo: (seconds: number) => void;
}

export function GrammarSection({
  initialGrammarId,
  completedIds,
  onRecordResult,
  onJumpToVideo,
}: GrammarSectionProps) {
  const [mainTab, setMainTab] = useState<'laboratorio' | 'ejercicios'>('laboratorio');

  // --- Laboratorio State ---
  const [labSearch, setLabSearch] = useState('');
  const [labChapter, setLabChapter] = useState<number>(0);
  const [labCategory, setLabCategory] = useState<string>('all');
  const [selectedGrammarId, setSelectedGrammarId] = useState<string>(
    initialGrammarId || GRAMMAR_ITEMS[0].id
  );
  const [miniSelections, setMiniSelections] = useState<Record<string, number>>({});
  const [creationInput, setCreationInput] = useState('');
  const [creationEval, setCreationEval] = useState<AiEvaluationResult | null>(null);
  const [creationLoading, setCreationLoading] = useState(false);
  const [creationNotice, setCreationNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialGrammarId) {
      setMainTab('laboratorio');
      setSelectedGrammarId(initialGrammarId);
    }
  }, [initialGrammarId]);

  const categories = useMemo(
    () => Array.from(new Set(GRAMMAR_ITEMS.map((g) => g.category))),
    []
  );

  const filteredGrammar = useMemo(() => {
    const q = labSearch.trim().toLowerCase();
    return GRAMMAR_ITEMS.filter((g) => {
      if (labChapter !== 0 && g.chapterId !== labChapter) return false;
      if (labCategory !== 'all' && g.category !== labCategory) return false;
      if (
        q &&
        !g.quoteEs.toLowerCase().includes(q) &&
        !g.topicTitle.toLowerCase().includes(q) &&
        !g.formula.toLowerCase().includes(q) &&
        !g.quoteHy.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [labSearch, labChapter, labCategory]);

  const activeGrammar: GrammarItem =
    GRAMMAR_ITEMS.find((g) => g.id === selectedGrammarId) || filteredGrammar[0] || GRAMMAR_ITEMS[0];

  const shuffledMiniExercises = useMemo(
    () =>
      activeGrammar.miniExercises.map((me) => {
        const opts = shuffleOptions(me.options, me.correctIdx);
        return { ...me, options: opts.options, correctIdx: opts.correctIdx };
      }),
    [activeGrammar.id]
  );

  useEffect(() => {
    setCreationInput('');
    setCreationEval(null);
    setCreationNotice(null);
  }, [activeGrammar.id]);

  const handleEvaluateCreation = async () => {
    if (!creationInput.trim()) return;
    setCreationLoading(true);
    setCreationNotice(null);
    try {
      const res = await fetch('/api/ai/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: activeGrammar.creationPrompts[0]?.es || `Crea una frase usando ${activeGrammar.topicTitle}`,
          answer: creationInput.trim(),
          requiredGrammar: `${activeGrammar.topicTitle} (${activeGrammar.formula})`,
          mode: 'gramatica_produccion',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo analizar la frase.');
      setCreationEval(data);
      onRecordResult({
        id: `gram_create_${activeGrammar.id}`,
        section: 'Gramática',
        title: `Producción: ${activeGrammar.topicTitle}`,
        correct: true,
        xp: 25,
      });
    } catch (err) {
      setCreationNotice(
        err instanceof Error
          ? err.message
          : 'El corrector con IA no está disponible ahora. Revisa que tu frase respete la fórmula indicada.'
      );
    } finally {
      setCreationLoading(false);
    }
  };

  // --- Advanced Exercises (155) State ---
  const [exFormat, setExFormat] = useState<'all' | ExerciseFormat>('all');
  const [exChapter, setExChapter] = useState<number>(0);
  const [exLevel, setExLevel] = useState<'all' | 'B1' | 'B2' | 'C1'>('all');
  const [exShuffled, setExShuffled] = useState(true);
  const [exSeed, setExSeed] = useState(0);
  const [exIdx, setExIdx] = useState(0);

  const [exChoice, setExChoice] = useState<number | null>(null);
  const [exText, setExText] = useState('');
  const [exShowHint, setExShowHint] = useState(false);
  const [exChecked, setExChecked] = useState(false);
  const [exCorrect, setExCorrect] = useState<boolean | null>(null);
  const [exAiEval, setExAiEval] = useState<AiEvaluationResult | null>(null);
  const [exAiLoading, setExAiLoading] = useState(false);
  const [exAiError, setExAiError] = useState<string | null>(null);

  const filteredExercises = useMemo(() => {
    const base = ADVANCED_EXERCISES.filter((e) => {
      if (exFormat !== 'all' && e.format !== exFormat) return false;
      if (exChapter !== 0 && e.chapterId !== exChapter) return false;
      if (exLevel !== 'all' && e.level !== exLevel) return false;
      return true;
    }).map((e) => {
      if (e.options && e.correctIdx !== undefined) {
        const opts = shuffleOptions(e.options, e.correctIdx);
        return { ...e, options: opts.options, correctIdx: opts.correctIdx };
      }
      return e;
    });
    return exShuffled ? shuffleArray(base) : base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exFormat, exChapter, exLevel, exShuffled, exSeed]);

  const currentExercise = filteredExercises[exIdx];

  useEffect(() => {
    setExIdx(0);
  }, [exFormat, exChapter, exLevel, exShuffled]);

  useEffect(() => {
    setExChoice(null);
    setExText('');
    setExShowHint(false);
    setExChecked(false);
    setExCorrect(null);
    setExAiEval(null);
    setExAiError(null);
  }, [currentExercise?.id, exSeed]);

  const handleCheckExercise = () => {
    if (!currentExercise) return;
    let passed = false;
    let userAnswer = '';
    let correctAnswer = '';

    if (currentExercise.options && currentExercise.correctIdx !== undefined) {
      if (exChoice === null) return;
      passed = exChoice === currentExercise.correctIdx;
      userAnswer = currentExercise.options[exChoice] || '';
      correctAnswer = currentExercise.options[currentExercise.correctIdx] || '';
    } else if (currentExercise.acceptedAnswers && currentExercise.acceptedAnswers.length > 0) {
      if (!exText.trim()) return;
      const normUser = normalizeSpanish(exText);
      passed = currentExercise.acceptedAnswers.some((acc) => {
        const normAcc = normalizeSpanish(acc);
        return normUser === normAcc || normUser.includes(normAcc);
      });
      userAnswer = exText.trim();
      correctAnswer = currentExercise.acceptedAnswers[0];
    } else {
      if (exText.trim().length < 6) return;
      passed = true;
      userAnswer = exText.trim();
      correctAnswer = currentExercise.sampleAnswerEs || '';
    }

    setExChecked(true);
    setExCorrect(passed);

    onRecordResult({
      id: `adv_${currentExercise.id}`,
      section: 'Gramática',
      title: `${currentExercise.format} (${currentExercise.level})`,
      correct: passed,
      xp: passed ? 25 : 5,
      mistake: passed
        ? undefined
        : {
            section: 'Gramática',
            promptEs: currentExercise.promptEs,
            userAnswer,
            correctAnswer,
            explanationEs: currentExercise.explanationEs,
            explanationHy: currentExercise.explanationHy,
          },
    });
  };

  const handleExerciseAiReview = async () => {
    if (!currentExercise || !exText.trim()) return;
    setExAiLoading(true);
    setExAiError(null);
    try {
      const res = await fetch('/api/ai/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `${currentExercise.format}: ${currentExercise.promptEs}`,
          answer: exText.trim(),
          mode: 'ejercicio_avanzado',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo evaluar la respuesta.');
      setExAiEval(data);
    } catch (err) {
      setExAiError(
        err instanceof Error
          ? err.message
          : 'El análisis con IA no está disponible ahora. Compara tu respuesta con el ejemplo modelo.'
      );
    } finally {
      setExAiLoading(false);
    }
  };

  const completedExercisesCount = ADVANCED_EXERCISES.filter((e) =>
    completedIds.includes(`adv_${e.id}`)
  ).length;

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)]">
            <GraduationCap className="w-4 h-4" />
            <span>
              {GRAMMAR_ITEMS.length} construcciones reales · {ADVANCED_EXERCISES.length} ejercicios avanzados (15 formatos)
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] mt-1">
            Laboratorio de gramática y práctica B1–C1
          </h1>
          <p className="text-[var(--ink-secondary)] mt-1">
            Cada estructura gramatical nace directamente de las frases auténticas de Álvaro Soler, con explicación bilingüe español–armenio, errores típicos y práctica intensiva.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMainTab('laboratorio')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              mainTab === 'laboratorio'
                ? 'bg-[var(--accent-burgundy)] text-white'
                : 'bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Laboratorio ({GRAMMAR_ITEMS.length})
          </button>
          <button
            type="button"
            onClick={() => setMainTab('ejercicios')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              mainTab === 'ejercicios'
                ? 'bg-[var(--accent-burgundy)] text-white'
                : 'bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
            }`}
          >
            <PenTool className="w-4 h-4" />
            Ejercicios avanzados ({completedExercisesCount}/{ADVANCED_EXERCISES.length})
          </button>
        </div>
      </div>

      {/* ================= TAB 1: LABORATORIO DE GRAMÁTICA ================= */}
      {mainTab === 'laboratorio' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left selector list */}
          <div className="xl:col-span-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] flex flex-col max-h-[820px] overflow-hidden">
            <div className="p-4 border-b border-[var(--border-hairline)] space-y-2.5 bg-[var(--surface-subtle)]/60">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-secondary)]" />
                <input
                  type="text"
                  value={labSearch}
                  onChange={(e) => setLabSearch(e.target.value)}
                  placeholder="Buscar frase, tema o fórmula..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={labCategory}
                  onChange={(e) => setLabCategory(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-hairline)] text-xs font-medium"
                >
                  <option value="all">Todas las categorías</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  value={labChapter}
                  onChange={(e) => setLabChapter(Number(e.target.value))}
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-hairline)] text-xs font-medium"
                >
                  <option value={0}>Todos los cap.</option>
                  {CHAPTERS.map((c) => (
                    <option key={c.id} value={c.id}>
                      Cap. {c.id}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)] p-2">
              {filteredGrammar.map((item) => {
                const active = item.id === activeGrammar.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedGrammarId(item.id)}
                    className={`w-full text-left p-3 rounded-xl transition cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-burgundy)] text-white'
                        : 'hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono-num">
                      <span className={active ? 'text-amber-200 font-bold' : 'text-[var(--accent-gold)] font-bold'}>
                        {item.timecode} · {item.level}
                      </span>
                      <span className={active ? 'text-amber-100/80' : 'text-[var(--ink-secondary)]'}>
                        Cap. {item.chapterId}
                      </span>
                    </div>
                    <div className="font-semibold text-sm mt-1 leading-snug">
                      «{item.quoteEs}»
                    </div>
                    <div className={`text-xs mt-1 ${active ? 'text-amber-100/90' : 'text-[var(--ink-secondary)]'}`}>
                      {item.topicTitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Detailed Grammar Breakdown */}
          <div className="xl:col-span-8 space-y-5">
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-6 shadow-sm">
              {/* Quote & Timecode Header */}
              <div className="space-y-3 pb-5 border-b border-[var(--border-hairline)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono-num font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                    {activeGrammar.category} · Nivel {activeGrammar.level} · Capítulo {activeGrammar.chapterId}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakSpanish(activeGrammar.quoteEs)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-subtle)] text-xs font-semibold hover:bg-[var(--accent-gold)]/20 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]" />
                      Escuchar
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToVideo(activeGrammar.startSec)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-gold)] text-[#1f1115] text-xs font-mono-num font-bold hover:brightness-105 cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      Ver en vídeo ({activeGrammar.timecode})
                    </button>
                  </div>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] leading-snug">
                  «{activeGrammar.quoteEs}»
                </h2>
                <div className="text-lg font-armenian font-semibold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                  {activeGrammar.quoteHy}
                </div>
                <div className="text-base font-bold text-[var(--ink-primary)] pt-1">
                  Tema gramatical: {activeGrammar.topicTitle}
                </div>
              </div>

              {/* Formula Box */}
              <div className="rounded-xl bg-[var(--accent-burgundy)]/8 dark:bg-[var(--accent-gold)]/10 border border-[var(--accent-gold)]/45 p-4">
                <div className="text-xs uppercase tracking-wider font-bold text-[var(--accent-gold)] mb-1">
                  Fórmula gramatical
                </div>
                <div className="font-mono-num text-base sm:text-lg font-bold text-[var(--ink-primary)]">
                  {activeGrammar.formula}
                </div>
              </div>

              {/* Bilingual Explanation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)] space-y-1.5">
                  <div className="text-xs uppercase font-bold text-[var(--accent-gold)]">
                    Explicación en español
                  </div>
                  <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
                    {activeGrammar.explanationEs}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)] space-y-1.5">
                  <div className="text-xs uppercase font-bold text-[var(--accent-gold)]">
                    Բացատրություն հայերենով
                  </div>
                  <p className="text-sm font-armenian text-[var(--ink-primary)] leading-relaxed">
                    {activeGrammar.explanationHy}
                  </p>
                </div>
              </div>

              {/* Why this tense/mood & Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[var(--border-hairline)] p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--ink-primary)]">
                    <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
                    ¿Por qué se usa este tiempo o modo?
                  </div>
                  <p className="text-sm text-[var(--ink-primary)]">{activeGrammar.whyUsedEs}</p>
                  <p className="text-sm font-armenian text-[var(--ink-secondary)]">
                    {activeGrammar.whyUsedHy}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--ink-primary)]">
                    <Scale className="w-4 h-4 text-[var(--accent-gold)]" />
                    Comparación con otras construcciones
                  </div>
                  <p className="text-sm text-[var(--ink-primary)]">{activeGrammar.comparisonEs}</p>
                  <p className="text-sm font-armenian text-[var(--ink-secondary)]">
                    {activeGrammar.comparisonHy}
                  </p>
                </div>
              </div>

              {/* 5 Additional Examples (clickable for Armenian) */}
              <div className="space-y-2.5">
                <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  5 ejemplos adicionales (haz clic en cada frase para ver el armenio)
                </h3>
                <div className="space-y-2">
                  {activeGrammar.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] px-4 py-3"
                    >
                      <ArmenianToggleText
                        es={`${i + 1}. ${ex.es}`}
                        hy={ex.hy}
                        showSpeaker
                        className="text-[0.98rem] font-medium text-[var(--ink-primary)]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Typical Mistakes */}
              <div className="space-y-2.5">
                <h3 className="font-display text-xl font-bold text-[var(--ink-primary)] flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  Errores típicos que conviene evitar
                </h3>
                <div className="space-y-3">
                  {activeGrammar.typicalMistakes.map((m, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[var(--border-hairline)] p-4 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className="line-through text-red-700 dark:text-red-400 font-medium">
                          ✗ {m.wrong}
                        </span>
                        <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                          ✓ {m.right}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--ink-primary)]">{m.noteEs}</p>
                      <p className="text-sm font-armenian text-[var(--ink-secondary)]">{m.noteHy}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Mini-Exercises */}
              <div className="space-y-4 pt-2 border-t border-[var(--border-hairline)]">
                <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Práctica rápida de esta estructura
                </h3>
                {shuffledMiniExercises.map((me, idx) => {
                  const key = `${activeGrammar.id}_mini_${idx}`;
                  const chosen = miniSelections[key];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={key}
                      className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-4 space-y-3"
                    >
                      <ArmenianToggleText
                        es={me.promptEs}
                        hy={me.promptHy}
                        className="font-semibold text-[var(--ink-primary)]"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {me.options.map((opt, oi) => {
                          const right = oi === me.correctIdx;
                          const picked = chosen === oi;
                          return (
                            <button
                              key={oi}
                              type="button"
                              disabled={answered}
                              onClick={() => {
                                setMiniSelections((prev) => ({ ...prev, [key]: oi }));
                                playTone(right ? 'success' : 'error');
                                onRecordResult({
                                  id: key,
                                  section: 'Gramática',
                                  title: activeGrammar.topicTitle,
                                  correct: right,
                                  xp: 20,
                                  mistake: right
                                    ? undefined
                                    : {
                                        section: 'Gramática',
                                        promptEs: me.promptEs,
                                        userAnswer: opt,
                                        correctAnswer: me.options[me.correctIdx],
                                        explanationEs: me.explanationEs,
                                        explanationHy: me.explanationHy,
                                      },
                                });
                              }}
                              className={`text-left p-3 rounded-xl border text-sm font-semibold transition cursor-pointer ${
                                answered
                                  ? right
                                    ? 'bg-emerald-500/15 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                                    : picked
                                    ? 'bg-red-500/15 border-red-600 text-red-900 dark:text-red-200'
                                    : 'bg-[var(--surface-card)] border-[var(--border-hairline)] opacity-55'
                                  : 'bg-[var(--surface-card)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="text-sm space-y-1 pt-1">
                          <p className="text-[var(--ink-primary)]">{me.explanationEs}</p>
                          <p className="font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                            {me.explanationHy}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Create Your Own Sentence */}
              {activeGrammar.creationPrompts.length > 0 && (
                <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-5 space-y-3">
                  <div className="text-sm font-bold text-[var(--accent-gold)] uppercase tracking-wider">
                    Crea tu propia frase
                  </div>
                  <ArmenianToggleText
                    es={activeGrammar.creationPrompts[0].es}
                    hy={activeGrammar.creationPrompts[0].hy}
                    className="font-semibold text-[var(--ink-primary)]"
                  />
                  <textarea
                    rows={2}
                    value={creationInput}
                    onChange={(e) => setCreationInput(e.target.value)}
                    placeholder="Escribe aquí tu propia frase en español usando esta construcción..."
                    className="w-full p-3.5 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={creationLoading || creationInput.trim().length < 4}
                      onClick={handleEvaluateCreation}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-burgundy)] text-white text-sm font-semibold hover:bg-[var(--accent-burgundy-hover)] disabled:opacity-50 cursor-pointer"
                    >
                      {creationLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      {creationLoading ? 'Revisando frase...' : 'Comprobar mi frase con IA'}
                    </button>
                  </div>
                  {creationNotice && (
                    <p className="text-sm text-[var(--ink-secondary)]">{creationNotice}</p>
                  )}
                  {creationEval && (
                    <div className="rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4 space-y-2 text-sm">
                      <div>
                        <span className="font-bold text-[var(--accent-gold)]">Revisión gramatical: </span>
                        {creationEval.grammarCorrection}
                      </div>
                      <div>
                        <span className="font-bold text-[var(--accent-gold)]">Versión natural: </span>
                        {creationEval.naturalVersion}
                      </div>
                      <div className="font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                        {creationEval.armenianExplanation}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Prev / Next Grammar Item */}
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={() => {
                    const idx = GRAMMAR_ITEMS.findIndex((g) => g.id === activeGrammar.id);
                    const prev = GRAMMAR_ITEMS[(idx - 1 + GRAMMAR_ITEMS.length) % GRAMMAR_ITEMS.length];
                    setSelectedGrammarId(prev.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Estructura anterior
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = GRAMMAR_ITEMS.findIndex((g) => g.id === activeGrammar.id);
                    const next = GRAMMAR_ITEMS[(idx + 1) % GRAMMAR_ITEMS.length];
                    setSelectedGrammarId(next.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] text-sm font-bold cursor-pointer"
                >
                  Siguiente estructura
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: 155 EJERCICIOS AVANZADOS ================= */}
      {mainTab === 'ejercicios' && (
        <div className="space-y-5">
          {/* Format & Filter Controls */}
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setExFormat('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  exFormat === 'all'
                    ? 'bg-[var(--accent-burgundy)] text-white'
                    : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--accent-gold)]/20'
                }`}
              >
                Todos los formatos ({ADVANCED_EXERCISES.length})
              </button>
              {EXERCISE_FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setExFormat(fmt)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    exFormat === fmt
                      ? 'bg-[var(--accent-burgundy)] text-white'
                      : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--accent-gold)]/20'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={exChapter}
                  onChange={(e) => setExChapter(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-sm font-medium"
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
                      onClick={() => setExLevel(lvl)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        exLevel === lvl
                          ? 'bg-[var(--accent-gold)] text-[#1f1115]'
                          : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {lvl === 'all' ? 'B1–C1' : lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setExShuffled((s) => !s);
                    setExSeed((n) => n + 1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold border cursor-pointer ${
                    exShuffled
                      ? 'bg-[var(--accent-gold)] text-[#1f1115] border-[var(--accent-gold)]'
                      : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)]'
                  }`}
                >
                  <Shuffle className="w-4 h-4" />
                  Barajar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExIdx(0);
                    setExSeed((s) => s + 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold border border-[var(--border-hairline)] bg-[var(--surface-subtle)] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reiniciar
                </button>
              </div>
            </div>
          </div>

          {currentExercise ? (
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                <div className="text-xs font-mono-num font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                  Ejercicio {exIdx + 1} de {filteredExercises.length} · {currentExercise.format} · Nivel {currentExercise.level} · Cap. {currentExercise.chapterId}
                </div>
                {completedIds.includes(`adv_${currentExercise.id}`) && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Completado
                  </span>
                )}
              </div>

              <ArmenianToggleText
                es={currentExercise.promptEs}
                hy={currentExercise.promptHy}
                showSpeaker
                className="text-xl font-display font-bold text-[var(--ink-primary)]"
              />

              {/* Options or Text Area */}
              {currentExercise.options && currentExercise.correctIdx !== undefined ? (
                <div className="grid grid-cols-1 gap-3">
                  {currentExercise.options.map((opt, idx) => {
                    const picked = exChoice === idx;
                    const right = idx === currentExercise.correctIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={exChecked}
                        onClick={() => setExChoice(idx)}
                        className={`text-left p-4 rounded-xl border-2 font-medium transition cursor-pointer ${
                          exChecked
                            ? right
                              ? 'bg-emerald-500/15 border-emerald-600 text-emerald-950 dark:text-emerald-200'
                              : picked
                              ? 'bg-red-500/15 border-red-600 text-red-950 dark:text-red-200'
                              : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] opacity-60'
                            : picked
                            ? 'bg-[var(--accent-gold)]/20 border-[var(--accent-burgundy)] dark:border-[var(--accent-gold)]'
                            : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
                        }`}
                      >
                        <span className="font-mono-num font-bold mr-2.5 text-[var(--accent-gold)]">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <textarea
                  rows={3}
                  value={exText}
                  onChange={(e) => setExText(e.target.value)}
                  disabled={exChecked && Boolean(currentExercise.acceptedAnswers?.length)}
                  placeholder="Escribe aquí tu respuesta en español..."
                  className="w-full p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-gold)]"
                />
              )}

              {exShowHint && (
                <div className="rounded-xl bg-amber-500/12 border border-amber-500/35 p-3.5 text-sm">
                  <span className="font-bold text-[var(--accent-gold)]">Pista: </span>
                  {currentExercise.hintEs}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={exChecked}
                    onClick={handleCheckExercise}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm hover:bg-[var(--accent-burgundy-hover)] disabled:opacity-45 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Comprobar
                  </button>
                  <button
                    type="button"
                    onClick={() => setExShowHint((h) => !h)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold cursor-pointer"
                  >
                    <Lightbulb className="w-4 h-4 text-[var(--accent-gold)]" />
                    Pista
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExChoice(null);
                      setExText('');
                      setExChecked(false);
                      setExCorrect(null);
                      setExAiEval(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Repetir
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={exIdx === 0}
                    onClick={() => setExIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={exIdx >= filteredExercises.length - 1}
                    onClick={() => setExIdx((i) => Math.min(filteredExercises.length - 1, i + 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] text-sm font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Siguiente
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {exChecked && (
                <div
                  className={`rounded-xl p-5 border space-y-3 ${
                    exCorrect
                      ? 'bg-emerald-500/10 border-emerald-600/40'
                      : 'bg-red-500/10 border-red-600/40'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-lg">
                    {exCorrect ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        <span className="text-emerald-800 dark:text-emerald-300">¡Respuesta lograda!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-red-600" />
                        <span className="text-red-800 dark:text-red-300">Revisa la explicación gramatical</span>
                      </>
                    )}
                  </div>

                  {currentExercise.acceptedAnswers && currentExercise.acceptedAnswers.length > 0 && (
                    <div className="text-sm">
                      <span className="font-bold">Respuesta correcta: </span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                        {currentExercise.acceptedAnswers.join(' / ')}
                      </span>
                    </div>
                  )}

                  {currentExercise.sampleAnswerEs && (
                    <div className="text-sm bg-[var(--surface-card)] p-3.5 rounded-lg border border-[var(--border-hairline)]">
                      <span className="font-bold text-[var(--accent-gold)]">Respuesta modelo: </span>
                      {currentExercise.sampleAnswerEs}
                    </div>
                  )}

                  <p className="text-sm text-[var(--ink-primary)]">{currentExercise.explanationEs}</p>
                  <p className="text-sm font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                    {currentExercise.explanationHy}
                  </p>

                  {!currentExercise.options && (
                    <div className="pt-2 space-y-2">
                      <button
                        type="button"
                        disabled={exAiLoading}
                        onClick={handleExerciseAiReview}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-burgundy)] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        {exAiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        {exAiLoading ? 'Evaluando con IA...' : 'Evaluar mi respuesta con IA'}
                      </button>
                      {exAiError && <p className="text-sm text-[var(--ink-secondary)]">{exAiError}</p>}
                      {exAiEval && (
                        <div className="rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4 space-y-2 text-sm">
                          <div>
                            <span className="font-bold text-[var(--accent-gold)]">Corrección: </span>
                            {exAiEval.grammarCorrection}
                          </div>
                          <div>
                            <span className="font-bold text-[var(--accent-gold)]">Versión natural: </span>
                            {exAiEval.naturalVersion}
                          </div>
                          <div className="font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                            {exAiEval.armenianExplanation}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-10 text-center text-[var(--ink-secondary)]">
              No hay ejercicios con esta combinación de filtros.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
