import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileCheck2,
  BookOpen,
} from 'lucide-react';
import { EXAM_QUESTIONS } from './dataExam';
import { ArmenianToggleText, YouTubeClipPlayer } from './ArmenianHelpers';
import { formatSeconds, normalizeSpanish, playTone, shuffleArray, shuffleOptions } from './useProgress';

function buildShuffledExam() {
  return shuffleArray(EXAM_QUESTIONS).map((item) => {
    if (item.options && item.correctIdx !== undefined) {
      const opts = shuffleOptions(item.options, item.correctIdx);
      return { ...item, options: opts.options, correctIdx: opts.correctIdx };
    }
    return item;
  });
}

interface ExamSectionProps {
  bestScore: number | null;
  onFinishExam: (pct: number) => void;
}

const CATEGORIES = ['Gramática', 'Léxico', 'Auditiva', 'Entrevista', 'Producción'] as const;

export function ExamSection({ bestScore, onFinishExam }: ExamSectionProps) {
  const [phase, setPhase] = useState<'intro' | 'taking' | 'results'>('intro');
  const [examDeck, setExamDeck] = useState(() => buildShuffledExam());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [mcAnswers, setMcAnswers] = useState<Record<string, number>>({});
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  useEffect(() => {
    if (phase !== 'taking') return;
    const t = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  const q = examDeck[currentIdx];

  const answeredCount = useMemo(() => {
    return examDeck.filter((item) => {
      if (item.options) return mcAnswers[item.id] !== undefined;
      return (textAnswers[item.id] || '').trim().length >= 12;
    }).length;
  }, [examDeck, mcAnswers, textAnswers]);

  const evaluateItem = (item: (typeof EXAM_QUESTIONS)[number]): boolean => {
    if (item.options && item.correctIdx !== undefined) {
      return mcAnswers[item.id] === item.correctIdx;
    }
    const raw = (textAnswers[item.id] || '').trim();
    if (raw.length < 18) return false;
    const norm = normalizeSpanish(raw);
    const words = norm.split(' ').filter(Boolean);
    if (words.length < 5) return false;
    if (!item.keywords || item.keywords.length === 0) return true;
    const hits = item.keywords.filter((kw) => norm.includes(normalizeSpanish(kw))).length;
    return hits >= 2 || words.length >= 12;
  };

  const resultsData = useMemo(() => {
    const byCategory = CATEGORIES.map((cat) => {
      const items = examDeck.filter((x) => x.category === cat);
      const right = items.filter((x) => evaluateItem(x)).length;
      return { cat, right, total: items.length, pct: Math.round((right / items.length) * 100) };
    });
    const totalRight = byCategory.reduce((acc, c) => acc + c.right, 0);
    const totalPct = Math.round((totalRight / examDeck.length) * 100);
    const mistakes = examDeck.filter((x) => !evaluateItem(x));
    const weakCats = byCategory.filter((c) => c.pct < 75).map((c) => c.cat);
    return { byCategory, totalRight, totalPct, mistakes, weakCats };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, examDeck, mcAnswers, textAnswers]);

  const startExam = () => {
    setExamDeck(buildShuffledExam());
    setMcAnswers({});
    setTextAnswers({});
    setCurrentIdx(0);
    setElapsedSec(0);
    setConfirmSubmit(false);
    setPhase('taking');
  };

  const finalizeExam = () => {
    setConfirmSubmit(false);
    setPhase('results');
    const totalRight = examDeck.filter((x) => evaluateItem(x)).length;
    const pct = Math.round((totalRight / examDeck.length) * 100);
    playTone(pct >= 70 ? 'fanfare' : 'click');
    onFinishExam(pct);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)]">
            <Award className="w-4 h-4" />
            <span>Evaluación integral B1–C1 · 50 tareas en 5 competencias</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] mt-1">
            Examen final — Álvaro Soler: El Camino
          </h1>
          <p className="text-[var(--ink-secondary)] mt-1">
            Comprueba tu dominio completo de gramática, léxico coloquial, comprensión auditiva, entrevista y producción escrita con informe detallado por categorías.
          </p>
        </div>
        {bestScore !== null && (
          <div className="font-mono-num text-sm font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
            Mejor nota guardada: {bestScore}%
          </div>
        )}
      </div>

      {phase === 'intro' && (
        <div className="max-w-3xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-8 space-y-6 shadow-sm">
          <h2 className="font-display text-2xl font-bold">Estructura oficial del examen (50 tareas)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
              <div className="font-bold text-[var(--accent-gold)]">1. Gramática (12 tareas)</div>
              <p className="text-[var(--ink-secondary)] mt-1">Subjuntivo, pasados, condicionales, perífrasis y pronombres.</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
              <div className="font-bold text-[var(--accent-gold)]">2. Léxico y expresiones (10 tareas)</div>
              <p className="text-[var(--ink-secondary)] mt-1">Giros coloquiales reales y matices de registro.</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
              <div className="font-bold text-[var(--accent-gold)]">3. Comprensión auditiva (10 tareas)</div>
              <p className="text-[var(--ink-secondary)] mt-1">Fragmentos reales del vídeo con reproductor integrado.</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
              <div className="font-bold text-[var(--accent-gold)]">4. Entrevista (10) + Producción (8)</div>
              <p className="text-[var(--ink-secondary)] mt-1">Comprensión profunda y redacción personal B1–C1.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-sm text-[var(--ink-secondary)]">
              Al obtener 70% o más desbloquearás la insignia «Graduado de El Camino» para tu certificado final.
            </p>
            <button
              type="button"
              onClick={startExam}
              className="px-6 py-3 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold hover:bg-[var(--accent-burgundy-hover)] cursor-pointer"
            >
              Iniciar examen final (50 preguntas)
            </button>
          </div>
        </div>
      )}

      {phase === 'taking' && q && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Active Question Panel */}
          <div className="xl:col-span-8 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
              <span className="text-xs font-mono-num font-bold uppercase text-[var(--accent-gold)]">
                Pregunta {currentIdx + 1} / {examDeck.length} · {q.category} · Cap. {q.chapterId}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-num text-sm font-bold text-[var(--ink-secondary)]">
                <Clock className="w-4 h-4" />
                {formatSeconds(elapsedSec)}
              </span>
            </div>

            {q.category === 'Auditiva' && q.startSec !== undefined && q.endSec !== undefined && (
              <YouTubeClipPlayer
                key={q.id}
                startSec={q.startSec}
                endSec={q.endSec}
                hideVideoByDefault
                title={`Audio de examen · Pregunta ${currentIdx + 1}`}
              />
            )}

            <ArmenianToggleText
              es={q.promptEs}
              hy={q.promptHy}
              showSpeaker
              className="font-display text-2xl font-bold text-[var(--ink-primary)] leading-snug"
            />

            {q.options ? (
              <div className="space-y-2.5">
                {q.options.map((opt, idx) => {
                  const chosen = mcAnswers[q.id] === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMcAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                      className={`w-full text-left p-4 rounded-xl border-2 font-medium transition cursor-pointer ${
                        chosen
                          ? 'bg-[var(--accent-gold)]/20 border-[var(--accent-burgundy)] dark:border-[var(--accent-gold)] font-bold'
                          : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
                      }`}
                    >
                      <span className="font-mono-num font-bold text-[var(--accent-gold)] mr-2.5">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <textarea
                rows={4}
                value={textAnswers[q.id] || ''}
                onChange={(e) => setTextAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder="Redacta aquí tu respuesta en 2–3 frases claras en español..."
                className="w-full p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] focus:outline-none focus:border-[var(--accent-gold)]"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-semibold text-sm disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </button>

              {currentIdx < examDeck.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
                >
                  Siguiente
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm cursor-pointer"
                >
                  <FileCheck2 className="w-4 h-4" />
                  Entregar examen
                </button>
              )}
            </div>
          </div>

          {/* 50-Question Navigator Sidebar */}
          <div className="xl:col-span-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5 space-y-4">
            <div className="flex items-center justify-between text-sm font-bold">
              <span>Mapa del examen</span>
              <span className="font-mono-num text-[var(--accent-gold)]">
                {answeredCount} / {examDeck.length} respondidas
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 xl:grid-cols-5 gap-1.5">
              {examDeck.map((item, idx) => {
                const done = item.options
                  ? mcAnswers[item.id] !== undefined
                  : (textAnswers[item.id] || '').trim().length >= 12;
                const active = idx === currentIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 rounded-lg font-mono-num text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-burgundy)] text-white border-[var(--accent-burgundy)]'
                        : done
                        ? 'bg-emerald-500/20 border-emerald-600/50 text-emerald-900 dark:text-emerald-200'
                        : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {!confirmSubmit ? (
              <button
                type="button"
                onClick={() => setConfirmSubmit(true)}
                className="w-full py-3 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm hover:bg-[var(--accent-burgundy-hover)] cursor-pointer"
              >
                Finalizar y corregir examen
              </button>
            ) : (
              <div className="rounded-xl bg-amber-500/15 border border-amber-500/50 p-4 space-y-3 text-sm">
                <p className="font-semibold">
                  Has respondido {answeredCount} de 50 preguntas. ¿Deseas entregar el examen ahora?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={finalizeExam}
                    className="flex-1 py-2 rounded-lg bg-[var(--accent-burgundy)] text-white font-bold cursor-pointer"
                  >
                    Sí, corregir ahora
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmSubmit(false)}
                    className="px-3 py-2 rounded-lg border border-[var(--border-hairline)] font-semibold cursor-pointer"
                  >
                    Seguir
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'results' && (
        <div className="space-y-6">
          {/* Overall Score Summary */}
          <div className="rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--accent-gold)] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                Resultado oficial del examen · Tiempo: {formatSeconds(elapsedSec)}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)]">
                {resultsData.totalRight} / {examDeck.length} ({resultsData.totalPct}%)
              </h2>
              <p className="text-[var(--ink-secondary)]">
                {resultsData.totalPct >= 85
                  ? '¡Nivel sobresaliente (C1)! Dominas el español vivo de la entrevista con gran precisión.'
                  : resultsData.totalPct >= 70
                  ? '¡Muy buen resultado (B2)! Has superado el examen final y desbloqueado el logro de graduación.'
                  : 'Buen esfuerzo inicial. Revisa abajo tus errores por categoría y vuelve a intentarlo.'}
              </p>
            </div>
            <button
              type="button"
              onClick={startExam}
              className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Repetir examen
            </button>
          </div>

          {/* Breakdown by 5 Categories */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {resultsData.byCategory.map((c) => (
              <div
                key={c.cat}
                className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4 space-y-2"
              >
                <div className="text-xs font-bold uppercase text-[var(--ink-secondary)]">{c.cat}</div>
                <div className="font-mono-num text-2xl font-extrabold text-[var(--ink-primary)]">
                  {c.pct}%
                </div>
                <div className="text-xs font-mono-num text-[var(--ink-secondary)]">
                  {c.right} / {c.total} correctas
                </div>
                <div className="h-2 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-gold)]"
                    style={{ width: `${c.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Personalized Recommendations */}
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-2">
            <h3 className="font-display text-xl font-bold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[var(--accent-gold)]" />
              Recomendaciones personalizadas de estudio
            </h3>
            {resultsData.weakCats.length === 0 ? (
              <p className="text-sm text-[var(--ink-primary)]">
                Has superado el 75% en todas las áreas. Sigue practicando debates en «Conversación» y «Batalla de opiniones» para consolidar tu fluidez C1.
              </p>
            ) : (
              <p className="text-sm text-[var(--ink-primary)]">
                Te recomendamos reforzar especialmente:{' '}
                <strong>{resultsData.weakCats.join(', ')}</strong>. Trabaja los módulos correspondientes del Laboratorio de gramática, Expresiones coloquiales y Comprensión auditiva antes de repetir el examen.
              </p>
            )}
          </div>

          {/* Detailed Mistake List */}
          {resultsData.mistakes.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-2xl font-bold">
                Revisión de preguntas a mejorar ({resultsData.mistakes.length})
              </h3>
              {resultsData.mistakes.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5 space-y-2"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-[var(--accent-gold)]">
                    <XCircle className="w-4 h-4 text-red-600" />
                    <span>{m.category} · Cap. {m.chapterId}</span>
                  </div>
                  <p className="font-semibold text-[var(--ink-primary)]">{m.promptEs}</p>
                  {m.options && m.correctIdx !== undefined ? (
                    <div className="text-sm space-y-1">
                      <div className="text-red-700 dark:text-red-400">
                        Tu respuesta: {mcAnswers[m.id] !== undefined ? m.options[mcAnswers[m.id]] : 'Sin responder'}
                      </div>
                      <div className="text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Respuesta correcta: {m.options[m.correctIdx]}
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm space-y-1">
                      <div className="text-[var(--ink-secondary)]">
                        Tu texto: {textAnswers[m.id] || 'Sin responder'}
                      </div>
                      <div className="text-emerald-700 dark:text-emerald-300 font-semibold">
                        Modelo sugerido: {m.sampleAnswerEs}
                      </div>
                    </div>
                  )}
                  <p className="text-sm text-[var(--ink-primary)]">{m.explanationEs}</p>
                  <p className="text-sm font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                    {m.explanationHy}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
