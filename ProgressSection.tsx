import React, { useState } from 'react';
import {
  TrendingUp,
  Star,
  Trophy,
  Clock,
  CheckCircle2,
  Bookmark,
  Volume2,
  Trash2,
  Printer,
  AlertTriangle,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import type { ProgressState, SavedVocabItem } from './types';
import { LEVELS, ACHIEVEMENT_META, getLevelInfo, formatSeconds, speakSpanish } from './useProgress';

interface ProgressSectionProps {
  progress: ProgressState;
  onToggleSaveVocab: (item: Omit<SavedVocabItem, 'addedAt'>) => void;
  onMarkMistakeReviewed: (id: string) => void;
  onSetStudentName: (name: string) => void;
  onResetProgress: () => void;
}

export function ProgressSection({
  progress,
  onToggleSaveVocab,
  onMarkMistakeReviewed,
  onSetStudentName,
  onResetProgress,
}: ProgressSectionProps) {
  const [subTab, setSubTab] = useState<'resumen' | 'errores' | 'diccionario' | 'certificado'>('resumen');
  const [confirmReset, setConfirmReset] = useState(false);
  const [vocabFilter, setVocabFilter] = useState('');

  const { current, next, progressPct } = getLevelInfo(progress.xp);
  const totalAttempts = progress.correctCount + progress.incorrectCount;
  const accuracyPct =
    totalAttempts > 0 ? Math.round((progress.correctCount / totalAttempts) * 100) : 0;

  const unreviewedMistakes = progress.mistakes.filter((m) => !m.reviewed);
  const filteredSaved = progress.savedVocab.filter(
    (v) =>
      !vocabFilter.trim() ||
      v.term.toLowerCase().includes(vocabFilter.toLowerCase()) ||
      v.translationHy.toLowerCase().includes(vocabFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)]">
            <TrendingUp className="w-4 h-4" />
            <span>Seguimiento personal · Guardado automático en este navegador</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] mt-1">
            Mi progreso en El Camino
          </h1>
          <p className="text-[var(--ink-secondary)] mt-1">
            Consulta tu nivel, tus logros, tu diccionario personal, el entrenador de errores y genera tu certificado final de aprovechamiento.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['resumen', 'Panel y logros'],
              ['errores', `Mis errores (${unreviewedMistakes.length})`],
              ['diccionario', `Diccionario (${progress.savedVocab.length})`],
              ['certificado', 'Certificado final'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                subTab === id
                  ? 'bg-[var(--accent-burgundy)] text-white'
                  : 'bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ================= SUBTAB 1: RESUMEN Y LOGROS ================= */}
      {subTab === 'resumen' && (
        <div className="space-y-6">
          {/* Level Progress Hero Card */}
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono-num font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                  Nivel {current.level} de 6
                </div>
                <h2 className="font-display text-3xl font-bold text-[var(--ink-primary)] mt-0.5">
                  {current.name}
                </h2>
                <p className="text-sm text-[var(--ink-secondary)] mt-1">
                  {next
                    ? `Te faltan ${next.minXp - progress.xp} XP para alcanzar «${next.name}».`
                    : '¡Has alcanzado el máximo nivel de la plataforma!'}
                </p>
              </div>
              <div className="flex items-center gap-6 font-mono-num">
                <div className="text-right">
                  <div className="text-xs uppercase text-[var(--ink-secondary)]">Experiencia</div>
                  <div className="text-2xl font-extrabold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                    {progress.xp} XP
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs uppercase text-[var(--ink-secondary)]">Estrellas</div>
                  <div className="text-2xl font-extrabold text-[var(--accent-gold)] inline-flex items-center gap-1">
                    <Star className="w-5 h-5 fill-current" />
                    {progress.stars}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="h-3 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--accent-burgundy)] via-[var(--accent-orange)] to-[var(--accent-gold)] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
                {LEVELS.map((lv) => {
                  const reached = progress.xp >= lv.minXp;
                  return (
                    <div
                      key={lv.level}
                      className={`rounded-xl px-2.5 py-2 text-xs border ${
                        lv.level === current.level
                          ? 'bg-[var(--accent-gold)]/20 border-[var(--accent-gold)] font-bold'
                          : reached
                          ? 'bg-emerald-500/10 border-emerald-600/30 text-emerald-800 dark:text-emerald-300'
                          : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-secondary)] opacity-70'
                      }`}
                    >
                      <div className="font-mono-num font-bold">Nv. {lv.level}</div>
                      <div className="truncate">{lv.name}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4 Key Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5">
              <div className="text-xs font-bold uppercase text-[var(--ink-secondary)] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[var(--accent-gold)]" />
                Tiempo de estudio
              </div>
              <div className="font-mono-num text-3xl font-extrabold mt-2">
                {formatSeconds(progress.studySeconds)}
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5">
              <div className="text-xs font-bold uppercase text-[var(--ink-secondary)] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Precisión global
              </div>
              <div className="font-mono-num text-3xl font-extrabold mt-2">{accuracyPct}%</div>
              <div className="text-xs text-[var(--ink-secondary)] mt-0.5 font-mono-num">
                {progress.correctCount} aciertos · {progress.incorrectCount} errores
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5">
              <div className="text-xs font-bold uppercase text-[var(--ink-secondary)] flex items-center gap-1.5">
                <Bookmark className="w-4 h-4 text-[var(--accent-gold)]" />
                Diccionario personal
              </div>
              <div className="font-mono-num text-3xl font-extrabold mt-2">
                {progress.savedVocab.length}
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5">
              <div className="text-xs font-bold uppercase text-[var(--ink-secondary)] flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-[var(--accent-gold)]" />
                Examen final
              </div>
              <div className="font-mono-num text-3xl font-extrabold mt-2">
                {progress.examBestScore !== null ? `${progress.examBestScore}%` : '—'}
              </div>
            </div>
          </div>

          {/* Achievements Grid */}
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-4">
            <h3 className="font-display text-2xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--accent-gold)]" />
              Logros desbloqueados ({progress.achievements.length}/{Object.keys(ACHIEVEMENT_META).length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {Object.entries(ACHIEVEMENT_META).map(([key, meta]) => {
                const earned = progress.achievements.includes(key);
                return (
                  <div
                    key={key}
                    className={`rounded-xl p-4 border space-y-1 ${
                      earned
                        ? 'bg-[var(--accent-gold)]/12 border-[var(--accent-gold)]'
                        : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[var(--ink-primary)]">{meta.title}</span>
                      {earned && <Trophy className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />}
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)]">{meta.descEs}</p>
                    <p className="text-xs font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                      {meta.descHy}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Activity History + Reset */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-3">
              <h3 className="font-display text-xl font-bold">Historial reciente de práctica</h3>
              {progress.history.length === 0 ? (
                <p className="text-sm text-[var(--ink-secondary)]">
                  Aquí aparecerán tus ejercicios, juegos y turnos de conversación completados.
                </p>
              ) : (
                <div className="divide-y divide-[var(--border-hairline)] max-h-[300px] overflow-y-auto">
                  {progress.history.slice(0, 20).map((h) => (
                    <div key={h.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                      <div>
                        <span className="font-bold text-[var(--accent-gold)] mr-2">{h.section}</span>
                        <span className="text-[var(--ink-primary)]">{h.title}</span>
                      </div>
                      <div className="shrink-0 font-mono-num text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        +{h.xpEarned} XP · {h.date}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="font-display text-xl font-bold">Reiniciar progreso</h3>
                <p className="text-sm text-[var(--ink-secondary)]">
                  Si deseas empezar desde cero (por ejemplo, con otro estudiante en clase), puedes borrar los datos locales guardados.
                </p>
              </div>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-600/50 text-red-700 dark:text-red-400 font-bold text-sm hover:bg-red-500/10 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reiniciar todo el progreso
                </button>
              ) : (
                <div className="rounded-xl bg-red-500/10 border border-red-600/40 p-3.5 space-y-2.5 text-sm">
                  <div className="flex items-center gap-2 font-bold text-red-700 dark:text-red-300">
                    <AlertTriangle className="w-4 h-4" />
                    ¿Confirmas borrar todos los datos?
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="flex-1 py-2 rounded-lg bg-red-700 text-white font-bold text-xs cursor-pointer"
                    >
                      Sí, reiniciar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-2 rounded-lg border border-[var(--border-hairline)] font-semibold text-xs cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= SUBTAB 2: ENTRENADOR DE ERRORES ================= */}
      {subTab === 'errores' && (
        <div className="space-y-4">
          {progress.mistakes.length === 0 ? (
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-10 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="font-display text-2xl font-bold">¡Sin errores pendientes!</h3>
              <p className="text-[var(--ink-secondary)]">
                Cada vez que falles una tarea en Gramática o Comprensión auditiva se guardará aquí para repasarla con tranquilidad.
              </p>
            </div>
          ) : (
            progress.mistakes.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl bg-[var(--surface-card)] border p-5 space-y-2.5 ${
                  m.reviewed
                    ? 'border-emerald-600/35 opacity-75'
                    : 'border-[var(--border-hairline)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-[var(--accent-gold)]">
                    {m.section} · {m.date}
                  </span>
                  {!m.reviewed ? (
                    <button
                      type="button"
                      onClick={() => onMarkMistakeReviewed(m.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Marcar como repasado (+10 XP)
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      Repasado
                    </span>
                  )}
                </div>
                <p className="font-semibold text-[var(--ink-primary)]">{m.promptEs}</p>
                <div className="text-sm flex flex-wrap gap-4">
                  <span className="text-red-700 dark:text-red-400">Tu intento: {m.userAnswer}</span>
                  <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                    Forma correcta: {m.correctAnswer}
                  </span>
                </div>
                <p className="text-sm text-[var(--ink-primary)]">{m.explanationEs}</p>
                <p className="text-sm font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                  {m.explanationHy}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* ================= SUBTAB 3: DICCIONARIO PERSONAL ================= */}
      {subTab === 'diccionario' && (
        <div className="space-y-4">
          <input
            type="text"
            value={vocabFilter}
            onChange={(e) => setVocabFilter(e.target.value)}
            placeholder="Filtrar palabras o expresiones guardadas..."
            className="w-full max-w-md px-4 py-2.5 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] text-sm"
          />

          {filteredSaved.length === 0 ? (
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-8 text-center text-[var(--ink-secondary)]">
              No tienes elementos guardados todavía. Usa el botón de marcador en Vídeo, Vocabulario o Expresiones coloquiales.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSaved.map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs uppercase font-bold text-[var(--accent-gold)]">
                        {v.type} · {v.addedAt}
                      </div>
                      <h4 className="font-display text-xl font-bold">{v.term}</h4>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => speakSpanish(v.term)}
                        className="p-2 rounded-lg bg-[var(--surface-subtle)] cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSaveVocab(v)}
                        className="p-2 rounded-lg bg-[var(--surface-subtle)] text-red-700 dark:text-red-400 cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="font-armenian font-semibold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                    {v.translationHy}
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)] italic">{v.contextEs}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= SUBTAB 4: CERTIFICADO FINAL IMPRIMIBLE ================= */}
      {subTab === 'certificado' && (
        <div className="space-y-5">
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm font-bold">Nombre completo en el certificado:</label>
              <input
                type="text"
                value={progress.studentName}
                onChange={(e) => onSetStudentName(e.target.value)}
                placeholder="Escribe tu nombre y apellido..."
                className="px-4 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-sm min-w-[260px]"
              />
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm hover:bg-[var(--accent-burgundy-hover)] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimir / Guardar PDF
            </button>
          </div>

          {/* Printable Certificate Frame */}
          <div className="max-w-4xl mx-auto rounded-3xl bg-[#faf6f0] text-[#261419] border-4 border-[#c68b2c] p-8 sm:p-12 shadow-xl space-y-8 text-center relative overflow-hidden">
            <div className="border-2 border-[#7a1c30]/35 rounded-2xl p-6 sm:p-10 space-y-6">
              <div className="text-xs uppercase tracking-[0.28em] font-bold text-[#7a1c30]">
                Certificado de aprovechamiento · Español real B1–C1
              </div>

              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#7a1c30]">
                Álvaro Soler — El Camino
              </h2>

              <p className="text-base text-[#5c4349]">Se otorga el presente diploma de estudio a</p>

              <div className="font-display text-3xl sm:text-4xl font-bold text-[#261419] border-b-2 border-[#c68b2c] pb-2 max-w-xl mx-auto">
                {progress.studentName.trim() || 'Estudiante de Español'}
              </div>

              <p className="text-base text-[#5c4349] max-w-2xl mx-auto leading-relaxed">
                Por su dedicación en la plataforma interactiva de español real basada en entrevistas auténticas, desarrollando la comprensión auditiva, la gramática avanzada, las expresiones coloquiales y la conversación oral con apoyo en armenio.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 max-w-2xl mx-auto">
                <div className="rounded-xl bg-white/80 border border-[#e5d8c7] p-3">
                  <div className="text-[11px] uppercase font-bold text-[#5c4349]">Nivel alcanzado</div>
                  <div className="font-display font-bold text-base text-[#7a1c30] mt-0.5">{current.name}</div>
                </div>
                <div className="rounded-xl bg-white/80 border border-[#e5d8c7] p-3">
                  <div className="text-[11px] uppercase font-bold text-[#5c4349]">Experiencia</div>
                  <div className="font-mono-num font-bold text-base mt-0.5">{progress.xp} XP</div>
                </div>
                <div className="rounded-xl bg-white/80 border border-[#e5d8c7] p-3">
                  <div className="text-[11px] uppercase font-bold text-[#5c4349]">Estrellas</div>
                  <div className="font-mono-num font-bold text-base mt-0.5">{progress.stars} ★</div>
                </div>
                <div className="rounded-xl bg-white/80 border border-[#e5d8c7] p-3">
                  <div className="text-[11px] uppercase font-bold text-[#5c4349]">Examen final</div>
                  <div className="font-mono-num font-bold text-base mt-0.5">
                    {progress.examBestScore !== null ? `${progress.examBestScore}%` : 'En curso'}
                  </div>
                </div>
              </div>

              <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5c4349] border-t border-[#e5d8c7]">
                <span>Fecha de emisión: {new Date().toLocaleDateString('es-ES')}</span>
                <span className="font-display italic text-sm text-[#7a1c30]">
                  «Disfrutar del camino también forma parte del aprendizaje»
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
