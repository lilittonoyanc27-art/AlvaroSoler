import React, { useState, useMemo, useEffect } from 'react';
import {
  Headphones,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Volume2,
  Sparkles,
  Loader2,
  ArrowUp,
  ArrowDown,
  Clock,
} from 'lucide-react';
import type { ListeningFormat, ListeningTask, MistakeRecord, AiEvaluationResult } from './types';
import { LISTENING_TASKS, LISTENING_FORMAT_LABELS } from './dataListening';
import { CHAPTERS } from './dataSubtitles';
import { ArmenianToggleText, YouTubeClipPlayer } from './ArmenianHelpers';
import { shuffleArray, shuffleOptions, normalizeSpanish, speakSpanish } from './useProgress';

interface ListeningSectionProps {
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

export function ListeningSection({
  completedIds,
  onRecordResult,
  onJumpToVideo,
}: ListeningSectionProps) {
  const [selectedFormat, setSelectedFormat] = useState<'all' | ListeningFormat>('all');
  const [selectedChapter, setSelectedChapter] = useState<number>(0);
  const [orderSeed, setOrderSeed] = useState(0);
  const [shuffled, setShuffled] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Per-task interaction states
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [textInput, setTextInput] = useState('');
  const [orderedState, setOrderedState] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [aiEval, setAiEval] = useState<AiEvaluationResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const filteredTasks = useMemo(() => {
    const base = LISTENING_TASKS.filter((t) => {
      if (selectedFormat !== 'all' && t.format !== selectedFormat) return false;
      if (selectedChapter !== 0 && t.chapterId !== selectedChapter) return false;
      return true;
    }).map((t) => {
      if (t.options && t.correctIdx !== undefined) {
        const opts = shuffleOptions(t.options, t.correctIdx);
        return { ...t, options: opts.options, correctIdx: opts.correctIdx };
      }
      return t;
    });
    return shuffled ? shuffleArray(base) : base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFormat, selectedChapter, shuffled, orderSeed]);

  const task: ListeningTask | undefined = filteredTasks[currentIndex];

  // Reset interactive state whenever task changes
  useEffect(() => {
    setSelectedOption(null);
    setTextInput('');
    setShowHint(false);
    setChecked(false);
    setIsCorrect(null);
    setAiEval(null);
    setAiError(null);
    if (task?.orderedLines) {
      setOrderedState(shuffleArray(task.orderedLines));
    } else {
      setOrderedState([]);
    }
  }, [task?.id, orderSeed]);

  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedFormat, selectedChapter, shuffled]);

  const handleRepeatTask = () => {
    setSelectedOption(null);
    setTextInput('');
    setShowHint(false);
    setChecked(false);
    setIsCorrect(null);
    setAiEval(null);
    setAiError(null);
    if (task?.orderedLines) {
      setOrderedState(shuffleArray(task.orderedLines));
    }
  };

  const handleRestartSet = () => {
    setCurrentIndex(0);
    setOrderSeed((s) => s + 1);
  };

  const moveLine = (idx: number, dir: -1 | 1) => {
    if (checked) return;
    const next = idx + dir;
    if (next < 0 || next >= orderedState.length) return;
    const copy = [...orderedState];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setOrderedState(copy);
  };

  const handleCheck = () => {
    if (!task) return;
    let passed = false;
    let userAns = '';
    let rightAns = '';

    if (task.options && task.correctIdx !== undefined) {
      if (selectedOption === null) return;
      passed = selectedOption === task.correctIdx;
      userAns = task.options[selectedOption] || '';
      rightAns = task.options[task.correctIdx] || '';
    } else if (task.orderedLines) {
      passed = orderedState.every((line, idx) => line === task.orderedLines![idx]);
      userAns = orderedState.join(' / ');
      rightAns = task.orderedLines.join(' / ');
    } else if (task.expectedText) {
      if (!textInput.trim()) return;
      const normUser = normalizeSpanish(textInput);
      const normExp = normalizeSpanish(task.expectedText);
      // Accept exact normalized match or >= 80% token match for longer dictations
      if (normUser === normExp) {
        passed = true;
      } else {
        const expWords = normExp.split(' ').filter(Boolean);
        const userWords = new Set(normUser.split(' ').filter(Boolean));
        const hits = expWords.filter((w) => userWords.has(w)).length;
        passed = expWords.length > 0 && hits / expWords.length >= 0.8;
      }
      userAns = textInput.trim();
      rightAns = task.expectedText;
    } else {
      // Open summary task (resumen)
      if (textInput.trim().length < 8) return;
      passed = true;
      userAns = textInput.trim();
      rightAns = task.audioReferenceEs;
    }

    setChecked(true);
    setIsCorrect(passed);

    onRecordResult({
      id: `listen_${task.id}`,
      section: 'Comprensión auditiva',
      title: `${LISTENING_FORMAT_LABELS[task.format].es} (${task.timecode})`,
      correct: passed,
      xp: passed ? 25 : 5,
      mistake: passed
        ? undefined
        : {
            section: 'Comprensión auditiva',
            promptEs: task.promptEs,
            userAnswer: userAns,
            correctAnswer: rightAns,
            explanationEs: task.explanationEs,
            explanationHy: task.explanationHy,
          },
    });
  };

  const handleAiEvaluateSummary = async () => {
    if (!task || !textInput.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `${task.promptEs} (Referencia real: ${task.audioReferenceEs})`,
          answer: textInput.trim(),
          mode: 'resumen_auditivo',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo evaluar el resumen.');
      setAiEval(data);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'El análisis con IA no está disponible ahora. Compara tu resumen con la referencia oficial.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const completedInListening = LISTENING_TASKS.filter((t) => completedIds.includes(`listen_${t.id}`)).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)]">
            <Headphones className="w-4 h-4" />
            <span>Entrenamiento auditivo · {LISTENING_TASKS.length} tareas en 10 formatos</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] mt-1">
            Comprensión auditiva real
          </h1>
          <p className="text-[var(--ink-secondary)] mt-1">
            Escucha fragmentos reales de la entrevista de Álvaro Soler sin subtítulos, practica dictados, identifica emociones y resume ideas con tus propias palabras.
          </p>
        </div>
        <div className="text-sm font-mono-num font-semibold text-[var(--ink-secondary)]">
          Completadas: <span className="text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">{completedInListening}</span> / {LISTENING_TASKS.length}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedFormat('all')}
            className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              selectedFormat === 'all'
                ? 'bg-[var(--accent-burgundy)] text-white'
                : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--accent-gold)]/20'
            }`}
          >
            Todos ({LISTENING_TASKS.length})
          </button>
          {(Object.keys(LISTENING_FORMAT_LABELS) as ListeningFormat[]).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setSelectedFormat(fmt)}
              className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                selectedFormat === fmt
                  ? 'bg-[var(--accent-burgundy)] text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--accent-gold)]/20'
              }`}
            >
              {LISTENING_FORMAT_LABELS[fmt].es}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="text-sm font-semibold text-[var(--ink-secondary)]">Capítulo:</label>
            <select
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(Number(e.target.value))}
              className="px-3 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-sm font-medium text-[var(--ink-primary)]"
            >
              <option value={0}>Todos los capítulos (1–16)</option>
              {CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.id}. {ch.title} ({ch.timeRange})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShuffled((s) => !s);
                setOrderSeed((n) => n + 1);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                shuffled
                  ? 'bg-[var(--accent-gold)] text-[#1f1115] border-[var(--accent-gold)]'
                  : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
              }`}
            >
              <Shuffle className="w-4 h-4" />
              {shuffled ? 'Orden aleatorio activo' : 'Barajar'}
            </button>
            <button
              type="button"
              onClick={handleRestartSet}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-sm font-semibold border border-[var(--border-hairline)] bg-[var(--surface-subtle)] hover:border-[var(--accent-gold)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reiniciar
            </button>
          </div>
        </div>
      </div>

      {/* Active Listening Task Card */}
      {task ? (
        <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
            <div className="space-y-0.5">
              <div className="text-xs font-mono-num font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                Tarea {currentIndex + 1} de {filteredTasks.length} · {LISTENING_FORMAT_LABELS[task.format].es} · Cap. {task.chapterId}
              </div>
              <div className="text-xs font-armenian text-[var(--ink-secondary)]">
                {LISTENING_FORMAT_LABELS[task.format].hy}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onJumpToVideo(task.startSec)}
              className="inline-flex items-center gap-1.5 text-xs font-mono-num font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] hover:underline cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              Abrir en vídeo ({task.timecode})
            </button>
          </div>

          {/* Audio / Video Clip Player */}
          <YouTubeClipPlayer
            key={`${task.id}-${orderSeed}`}
            startSec={task.startSec}
            endSec={task.endSec}
            hideVideoByDefault={task.format === 'sin_subtitulos' || task.format === 'dictado' || task.format === 'huecos'}
            title={`Fragmento de audio · ${task.timecode}`}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speakSpanish(task.audioReferenceEs, 0.88)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold hover:border-[var(--accent-gold)] cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]" />
              Escuchar frase de apoyo (velocidad lenta)
            </button>
          </div>

          {/* Prompt (clickable for Armenian) */}
          <div className="space-y-2">
            <div className="text-sm font-semibold text-[var(--ink-secondary)]">
              <ArmenianToggleText es={task.instructionEs} hy={task.instructionHy} />
            </div>
            <ArmenianToggleText
              es={task.promptEs}
              hy={task.promptHy}
              className="text-xl font-display font-bold text-[var(--ink-primary)]"
            />
          </div>

          {/* Interactive Response Area by Format */}
          {task.options && task.correctIdx !== undefined && (
            <div className="grid grid-cols-1 gap-3">
              {task.options.map((opt, idx) => {
                const chosen = selectedOption === idx;
                const right = idx === task.correctIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={checked}
                    onClick={() => setSelectedOption(idx)}
                    className={`text-left p-4 rounded-xl border-2 font-medium transition cursor-pointer ${
                      checked
                        ? right
                          ? 'bg-emerald-500/15 border-emerald-600 text-emerald-950 dark:text-emerald-200'
                          : chosen
                          ? 'bg-red-500/15 border-red-600 text-red-950 dark:text-red-200'
                          : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] opacity-60'
                        : chosen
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
          )}

          {/* Ordering task */}
          {task.orderedLines && (
            <div className="space-y-2.5">
              <p className="text-sm text-[var(--ink-secondary)]">
                Usa las flechas para ordenar las réplicas tal como aparecen en la entrevista:
              </p>
              {orderedState.map((line, idx) => {
                const exactMatch = checked && task.orderedLines![idx] === line;
                return (
                  <div
                    key={line}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
                      checked
                        ? exactMatch
                          ? 'bg-emerald-500/15 border-emerald-600'
                          : 'bg-red-500/15 border-red-600'
                        : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num font-bold text-sm text-[var(--accent-gold)]">
                        {idx + 1}.
                      </span>
                      <span className="font-medium text-[var(--ink-primary)]">{line}</span>
                    </div>
                    {!checked && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveLine(idx, -1)}
                          className="p-1.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-hairline)] disabled:opacity-30 cursor-pointer"
                          aria-label="Subir"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === orderedState.length - 1}
                          onClick={() => moveLine(idx, 1)}
                          className="p-1.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-hairline)] disabled:opacity-30 cursor-pointer"
                          aria-label="Bajar"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Text input for dictado, huecos, or resumen */}
          {!task.options && !task.orderedLines && (
            <div className="space-y-3">
              <textarea
                rows={task.format === 'resumen' ? 4 : 2}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                disabled={checked && task.format !== 'resumen'}
                placeholder={
                  task.format === 'resumen'
                    ? 'Escribe tu resumen en 2–3 frases en español...'
                    : 'Escribe aquí exactamente lo que escuchas en español...'
                }
                className="w-full p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-gold)]"
              />
            </div>
          )}

          {/* Hint Box */}
          {showHint && (
            <div className="rounded-xl bg-amber-500/12 border border-amber-500/35 p-4 text-sm text-[var(--ink-primary)]">
              <span className="font-bold text-[var(--accent-gold)]">Pista: </span>
              {task.hintEs}
            </div>
          )}

          {/* Action Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={checked}
                onClick={handleCheck}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm hover:bg-[var(--accent-burgundy-hover)] disabled:opacity-45 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Comprobar
              </button>

              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold hover:border-[var(--accent-gold)] cursor-pointer"
              >
                <Lightbulb className="w-4 h-4 text-[var(--accent-gold)]" />
                Pista
              </button>

              <button
                type="button"
                onClick={handleRepeatTask}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold hover:border-[var(--accent-gold)] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Repetir
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold disabled:opacity-40 hover:border-[var(--accent-gold)] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </button>
              <button
                type="button"
                disabled={currentIndex >= filteredTasks.length - 1}
                onClick={() => setCurrentIndex((i) => Math.min(filteredTasks.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] text-sm font-bold disabled:opacity-40 hover:brightness-105 cursor-pointer"
              >
                Siguiente
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Feedback Panel */}
          {checked && (
            <div
              className={`rounded-xl p-5 border space-y-3 ${
                isCorrect
                  ? 'bg-emerald-500/10 border-emerald-600/40'
                  : 'bg-red-500/10 border-red-600/40'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-lg">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-emerald-800 dark:text-emerald-300">¡Excelente comprensión auditiva!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span className="text-red-800 dark:text-red-300">Revisa el fragmento y la explicación</span>
                  </>
                )}
              </div>

              <div className="text-sm bg-[var(--surface-card)] p-3.5 rounded-lg border border-[var(--border-hairline)]">
                <span className="font-bold text-[var(--accent-gold)]">Transcripción exacta: </span>
                <span className="italic">«{task.audioReferenceEs}»</span>
              </div>

              {task.expectedText && !isCorrect && (
                <div className="text-sm">
                  <span className="font-bold">Respuesta esperada: </span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                    {task.expectedText}
                  </span>
                </div>
              )}

              <p className="text-sm text-[var(--ink-primary)]">{task.explanationEs}</p>
              <p className="text-sm font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                {task.explanationHy}
              </p>

              {task.format === 'resumen' && (
                <div className="pt-2 space-y-3">
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleAiEvaluateSummary}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-burgundy)] text-white text-sm font-semibold hover:bg-[var(--accent-burgundy-hover)] disabled:opacity-50 cursor-pointer"
                  >
                    {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {aiLoading ? 'Evaluando con IA...' : 'Corregir mi resumen con IA'}
                  </button>
                  {aiError && <p className="text-sm text-[var(--ink-secondary)]">{aiError}</p>}
                  {aiEval && (
                    <div className="rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4 space-y-2 text-sm">
                      <div>
                        <span className="font-bold text-[var(--accent-gold)]">Corrección: </span>
                        {aiEval.grammarCorrection}
                      </div>
                      <div>
                        <span className="font-bold text-[var(--accent-gold)]">Versión más natural: </span>
                        {aiEval.naturalVersion}
                      </div>
                      <div className="font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                        {aiEval.armenianExplanation}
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
          No hay tareas auditivas que coincidan con los filtros seleccionados. Prueba con otro capítulo o formato.
        </div>
      )}
    </div>
  );
}
