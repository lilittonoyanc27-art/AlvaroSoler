import React, { useState, useEffect, useMemo } from 'react';
import { Swords, Trophy, RotateCcw, Timer, CheckCircle2, XCircle, Play } from 'lucide-react';
import { DUEL_QUESTIONS, type DuelQuestion } from './dataGames';
import { ArmenianToggleText } from './ArmenianHelpers';
import { shuffleArray, shuffleOptions, playTone } from './useProgress';

interface DuelSectionProps {
  onRecordResult: (params: {
    id: string;
    section: string;
    title: string;
    correct: boolean;
    xp?: number;
    stars?: number;
  }) => void;
}

export function DuelSection({ onRecordResult }: DuelSectionProps) {
  const [p1Name, setP1Name] = useState('Estudiante');
  const [p2Name, setP2Name] = useState('Profesor');
  const [topicFilter, setTopicFilter] = useState<string>('Todos');
  const [levelFilter, setLevelFilter] = useState<'all' | 'B1' | 'B2' | 'C1'>('all');
  const [totalRounds, setTotalRounds] = useState<number>(10);

  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [deck, setDeck] = useState<DuelQuestion[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [picked, setPicked] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(20);

  const activePlayer: 0 | 1 = roundIdx % 2 === 0 ? 0 : 1;
  const currentQ = deck[roundIdx];

  const availablePool = useMemo(() => {
    return DUEL_QUESTIONS.filter((q) => {
      if (topicFilter !== 'Todos' && q.topic !== topicFilter) return false;
      if (levelFilter !== 'all' && q.level !== levelFilter) return false;
      return true;
    });
  }, [topicFilter, levelFilter]);

  useEffect(() => {
    if (phase !== 'playing' || picked !== null) return;
    if (timeLeft <= 0) {
      setPicked(-1);
      playTone('error');
      return;
    }
    const t = window.setInterval(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [phase, picked, timeLeft]);

  const startDuel = () => {
    const base = availablePool.length >= 4 ? availablePool : DUEL_QUESTIONS;
    const repeated: DuelQuestion[] = [];
    while (repeated.length < totalRounds) {
      repeated.push(
        ...shuffleArray(base).map((q) => {
          const opts = shuffleOptions(q.options, q.correctIdx);
          return { ...q, options: opts.options, correctIdx: opts.correctIdx };
        })
      );
    }
    setDeck(repeated.slice(0, totalRounds));
    setRoundIdx(0);
    setScores([0, 0]);
    setPicked(null);
    setTimeLeft(20);
    setPhase('playing');
    playTone('click');
  };

  const handleAnswer = (optIdx: number) => {
    if (picked !== null || !currentQ) return;
    setPicked(optIdx);
    const ok = optIdx === currentQ.correctIdx;
    playTone(ok ? 'success' : 'error');
    if (ok) {
      const bonus = timeLeft >= 12 ? 2 : 1;
      setScores((prev) =>
        activePlayer === 0 ? [prev[0] + bonus, prev[1]] : [prev[0], prev[1] + bonus]
      );
    }
  };

  const nextTurn = () => {
    if (roundIdx + 1 >= deck.length) {
      setPhase('summary');
      playTone('fanfare');
      onRecordResult({
        id: `duel_${Date.now()}`,
        section: 'Duelo',
        title: `Duelo (${p1Name} ${scores[0]} – ${scores[1]} ${p2Name})`,
        correct: scores[0] >= scores[1],
        xp: 60,
        stars: 2,
      });
    } else {
      setRoundIdx((r) => r + 1);
      setPicked(null);
      setTimeLeft(20);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)]">
          <Swords className="w-4 h-4" />
          <span>Juego 18 · Modo clase en directo · 2 jugadores por turnos</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] mt-1">
          Duelo de gramática — Profesor vs Estudiante
        </h1>
        <p className="text-[var(--ink-secondary)] mt-1">
          Compite por turnos respondiendo rápido sobre subjuntivo, expresiones coloquiales, tiempos verbales y pronombres. ¡Responder en menos de 8 segundos otorga +2 puntos!
        </p>
      </div>

      {phase === 'setup' && (
        <div className="max-w-3xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-[var(--ink-primary)]">Jugador 1</label>
              <input
                type="text"
                value={p1Name}
                onChange={(e) => setP1Name(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-[var(--ink-primary)]">Jugador 2</label>
              <input
                type="text"
                value={p2Name}
                onChange={(e) => setP2Name(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[var(--ink-primary)] block">Tema del duelo</label>
            <div className="flex flex-wrap gap-2">
              {['Todos', 'Subjuntivo', 'Expresiones', 'Tiempos verbales', 'Preposiciones y pronombres'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopicFilter(t)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    topicFilter === t
                      ? 'bg-[var(--accent-burgundy)] text-white'
                      : 'bg-[var(--surface-subtle)] border border-[var(--border-hairline)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[var(--ink-primary)] block">Dificultad</label>
              <div className="flex gap-2">
                {(['all', 'B1', 'B2', 'C1'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      levelFilter === lvl
                        ? 'bg-[var(--accent-gold)] text-[#1f1115]'
                        : 'bg-[var(--surface-subtle)] border border-[var(--border-hairline)]'
                    }`}
                  >
                    {lvl === 'all' ? 'Mixto B1–C1' : lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-[var(--ink-primary)] block">Número de turnos</label>
              <div className="flex gap-2">
                {[6, 10, 14].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setTotalRounds(r)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono-num font-bold cursor-pointer ${
                      totalRounds === r
                        ? 'bg-[var(--accent-gold)] text-[#1f1115]'
                        : 'bg-[var(--surface-subtle)] border border-[var(--border-hairline)]'
                    }`}
                  >
                    {r} turnos
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs text-[var(--ink-secondary)]">
              Preguntas disponibles con este filtro: {availablePool.length}
            </span>
            <button
              type="button"
              onClick={startDuel}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold hover:bg-[var(--accent-burgundy-hover)] cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Comenzar duelo
            </button>
          </div>
        </div>
      )}

      {phase === 'playing' && currentQ && (
        <div className="max-w-3xl mx-auto space-y-5">
          {/* Live Scoreboard */}
          <div className="grid grid-cols-3 gap-3 items-center rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4 text-center">
            <div
              className={`rounded-xl p-3 border-2 transition ${
                activePlayer === 0
                  ? 'border-[var(--accent-burgundy)] bg-[var(--accent-burgundy)]/10'
                  : 'border-transparent bg-[var(--surface-subtle)]'
              }`}
            >
              <div className="text-xs font-bold uppercase text-[var(--ink-secondary)]">{p1Name}</div>
              <div className="font-mono-num text-3xl font-extrabold text-[var(--ink-primary)]">
                {scores[0]}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono-num font-bold text-[var(--accent-gold)]">
                Turno {roundIdx + 1} / {deck.length}
              </div>
              <div className="inline-flex items-center gap-1 font-mono-num text-2xl font-extrabold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                <Timer className="w-5 h-5" />
                {timeLeft}s
              </div>
              <div className="text-xs font-semibold text-[var(--ink-secondary)]">
                Responde: {activePlayer === 0 ? p1Name : p2Name}
              </div>
            </div>

            <div
              className={`rounded-xl p-3 border-2 transition ${
                activePlayer === 1
                  ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/15'
                  : 'border-transparent bg-[var(--surface-subtle)]'
              }`}
            >
              <div className="text-xs font-bold uppercase text-[var(--ink-secondary)]">{p2Name}</div>
              <div className="font-mono-num text-3xl font-extrabold text-[var(--ink-primary)]">
                {scores[1]}
              </div>
            </div>
          </div>

          {/* Question Card */}
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5 shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
              {currentQ.topic} · Nivel {currentQ.level}
            </div>

            <ArmenianToggleText
              es={currentQ.promptEs}
              hy={currentQ.promptHy}
              showSpeaker
              className="font-display text-2xl font-bold text-[var(--ink-primary)]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handleAnswer(idx)}
                  className={`p-4 rounded-xl border-2 text-left font-bold transition cursor-pointer ${
                    picked !== null
                      ? idx === currentQ.correctIdx
                        ? 'bg-emerald-500/15 border-emerald-600'
                        : picked === idx
                        ? 'bg-red-500/15 border-red-600'
                        : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] opacity-55'
                      : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {picked !== null && (
              <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {picked === currentQ.correctIdx ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>
                          ¡Punto para {activePlayer === 0 ? p1Name : p2Name}!
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-red-600" />
                        <span>
                          {picked === -1
                            ? 'Se acabó el tiempo.'
                            : `La respuesta correcta era «${currentQ.options[currentQ.correctIdx]}».`}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)]">{currentQ.explanationEs}</p>
                </div>
                <button
                  type="button"
                  onClick={nextTurn}
                  className="px-5 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
                >
                  {roundIdx + 1 >= deck.length ? 'Ver resultado final' : 'Siguiente turno'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'summary' && (
        <div className="max-w-2xl mx-auto rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--accent-gold)] p-8 text-center space-y-5 shadow-md">
          <Trophy className="w-12 h-12 text-[var(--accent-gold)] mx-auto" />
          <h2 className="font-display text-3xl font-bold">
            {scores[0] > scores[1]
              ? `¡Victoria de ${p1Name}!`
              : scores[1] > scores[0]
              ? `¡Victoria de ${p2Name}!`
              : '¡Empate vibrante!'}
          </h2>
          <div className="flex justify-center gap-8 font-mono-num text-2xl font-extrabold">
            <div>
              <div className="text-xs uppercase text-[var(--ink-secondary)]">{p1Name}</div>
              <div>{scores[0]} pts</div>
            </div>
            <div className="text-[var(--accent-gold)]">—</div>
            <div>
              <div className="text-xs uppercase text-[var(--ink-secondary)]">{p2Name}</div>
              <div>{scores[1]} pts</div>
            </div>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startDuel}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Revancha inmediata
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-5 py-2.5 rounded-xl border border-[var(--border-hairline)] font-bold text-sm cursor-pointer"
            >
              Cambiar configuración
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
