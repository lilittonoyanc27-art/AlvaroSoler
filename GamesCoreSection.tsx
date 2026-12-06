import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  RotateCcw,
  Users,
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  Lightbulb,
  KeyRound,
  ShieldCheck,
  Play,
  Volume2,
  HelpCircle,
} from 'lucide-react';
import {
  MILLIONAIRE_SETS,
  PASAPALABRA_ROSCO,
  WHEEL_PHRASES,
  DETECTIVE_CASES,
  ESCAPE_STATIONS,
  MEMORY_MODES,
  TIME_MACHINE_ITEMS,
  SUBJUNTIVO_LEVELS,
  SCRAMBLE_ITEMS,
} from './dataGames';
import { ArmenianToggleText } from './ArmenianHelpers';
import { playTone, shuffleArray, shuffleOptions, normalizeSpanish, speakSpanish, formatSeconds } from './useProgress';

export interface GameCallbackProps {
  onWinReward: (title: string, xp: number, stars?: number) => void;
}

function buildShuffledMillionaireQuestions(setIndex: number) {
  const raw = MILLIONAIRE_SETS[setIndex].questions;
  const ladder = raw.map((item) => ({ level: item.level, prize: item.prize }));
  const shuffled = shuffleArray(raw);
  return shuffled.map((item, idx) => {
    const opts = shuffleOptions(item.options, item.correctIdx);
    return {
      ...item,
      level: ladder[idx].level,
      prize: ladder[idx].prize,
      options: opts.options,
      correctIdx: opts.correctIdx,
    };
  });
}

/* ==================== JUEGO 1: ¿QUIÉN QUIERE SER MILLONARIO? ==================== */
export function MillonarioGame({ onWinReward }: GameCallbackProps) {
  const [setIdx, setSetIdx] = useState(0);
  const [questions, setQuestions] = useState(() => buildShuffledMillionaireQuestions(0));
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [used5050, setUsed5050] = useState(false);
  const [hiddenOpts, setHiddenOpts] = useState<number[]>([]);
  const [usedAudience, setUsedAudience] = useState(false);
  const [audiencePoll, setAudiencePoll] = useState<number[] | null>(null);
  const [usedExtraLife, setUsedExtraLife] = useState(false);
  const [extraLifeArmed, setExtraLifeArmed] = useState(false);
  const [hostNote, setHostNote] = useState('¡Bienvenidos al plató de El Camino! Responde 15 preguntas en orden aleatorio para alcanzar el millón.');

  const q = questions[qIdx];

  const resetGame = (nextSet = setIdx) => {
    setSetIdx(nextSet);
    setQuestions(buildShuffledMillionaireQuestions(nextSet));
    setQIdx(0);
    setPicked(null);
    setStatus('playing');
    setUsed5050(false);
    setHiddenOpts([]);
    setUsedAudience(false);
    setAudiencePoll(null);
    setUsedExtraLife(false);
    setExtraLifeArmed(false);
    setHostNote('¡Comienza una nueva partida en orden aleatorio! Confía en tu intuición y en la entrevista de Álvaro.');
  };

  const trigger5050 = () => {
    if (used5050 || picked !== null) return;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.correctIdx);
    const toHide = shuffleArray(wrongIndices).slice(0, 2);
    setHiddenOpts(toHide);
    setUsed5050(true);
    setHostNote('Comodín 50/50 activado: hemos eliminado dos opciones incorrectas.');
    playTone('click');
  };

  const triggerAudience = () => {
    if (usedAudience || picked !== null) return;
    const base = [0, 0, 0, 0];
    const correctPct = 56 + Math.floor(Math.random() * 22);
    let rem = 100 - correctPct;
    base[q.correctIdx] = correctPct;
    const others = [0, 1, 2, 3].filter((i) => i !== q.correctIdx);
    others.forEach((idx, pos) => {
      if (pos === others.length - 1) {
        base[idx] = rem;
      } else {
        const share = Math.floor(Math.random() * (rem + 1));
        base[idx] = share;
        rem -= share;
      }
    });
    setAudiencePoll(base);
    setUsedAudience(true);
    setHostNote('El público del estudio ha votado. Observa los porcentajes antes de decidir.');
    playTone('click');
  };

  const triggerExtraLife = () => {
    if (usedExtraLife || picked !== null) return;
    setUsedExtraLife(true);
    setExtraLifeArmed(true);
    setHostNote('¡Doble oportunidad armada! Si fallas tu primer intento en esta pregunta, podrás elegir otra.');
    playTone('click');
  };

  const handleAnswer = (optIdx: number) => {
    if (picked !== null || status !== 'playing') return;
    if (optIdx === q.correctIdx) {
      setPicked(optIdx);
      playTone(qIdx === questions.length - 1 ? 'fanfare' : 'success');
      if (qIdx === questions.length - 1) {
        setStatus('won');
        setHostNote('¡INCREÍBLE! ¡Has ganado el premio máximo de 1.000.000 €!');
        onWinReward('Millonario completado (1.000.000 €)', 150, 3);
      } else {
        setHostNote(`¡Respuesta correcta! Ya aseguras ${q.prize}.`);
        onWinReward(`Millonario nivel ${q.level}`, 15, q.level % 5 === 0 ? 1 : 0);
      }
    } else if (extraLifeArmed) {
      setExtraLifeArmed(false);
      setHiddenOpts((prev) => [...prev, optIdx]);
      setHostNote('Esa no era, ¡pero tu Doble Oportunidad te salva! Elige otra opción.');
      playTone('error');
    } else {
      setPicked(optIdx);
      setStatus('lost');
      setHostNote(`¡Qué pena! La respuesta correcta era «${q.options[q.correctIdx]}».`);
      playTone('error');
    }
  };

  const nextQuestion = () => {
    setQIdx((i) => i + 1);
    setPicked(null);
    setHiddenOpts([]);
    setAudiencePoll(null);
    setExtraLifeArmed(false);
    setHostNote(`Pregunta ${qIdx + 2} por ${questions[qIdx + 1]?.prize}. ¡Tú puedes!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-8 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div className="flex flex-wrap gap-2">
            {MILLIONAIRE_SETS.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                onClick={() => resetGame(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  setIdx === idx
                    ? 'bg-[var(--accent-burgundy)] text-white'
                    : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => resetGame(setIdx)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>

        {/* Virtual Host Commentary */}
        <div className="rounded-xl bg-[#261118] text-amber-100 px-4 py-3 text-sm flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-[var(--accent-gold)] shrink-0" />
          <span>{hostNote}</span>
        </div>

        {/* Lifelines */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={used5050 || picked !== null}
            onClick={trigger5050}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-[var(--accent-gold)]/60 bg-[var(--surface-subtle)] disabled:opacity-35 cursor-pointer"
          >
            50 / 50
          </button>
          <button
            type="button"
            disabled={usedAudience || picked !== null}
            onClick={triggerAudience}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-[var(--accent-gold)]/60 bg-[var(--surface-subtle)] disabled:opacity-35 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            Comodín del público
          </button>
          <button
            type="button"
            disabled={usedExtraLife || picked !== null}
            onClick={triggerExtraLife}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-[var(--accent-gold)]/60 bg-[var(--surface-subtle)] disabled:opacity-35 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Doble oportunidad
          </button>
        </div>

        {/* Question */}
        <div className="space-y-2">
          <div className="text-xs font-mono-num font-bold uppercase text-[var(--accent-gold)]">
            Pregunta {q.level} de {questions.length} · Premio: {q.prize}
          </div>
          <ArmenianToggleText
            es={q.questionEs}
            hy={q.questionHy}
            className="font-display text-2xl font-bold text-[var(--ink-primary)]"
          />
        </div>

        {/* Audience Poll Chart */}
        {audiencePoll && (
          <div className="grid grid-cols-4 gap-3 rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
            {audiencePoll.map((pct, i) => (
              <div key={i} className="text-center space-y-1">
                <div className="h-20 flex items-end justify-center">
                  <div
                    className="w-8 rounded-t-md bg-[var(--accent-gold)]"
                    style={{ height: `${Math.max(10, pct)}%` }}
                  />
                </div>
                <div className="font-mono-num text-xs font-bold">
                  {String.fromCharCode(65 + i)}: {pct}%
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 4 Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {q.options.map((opt, idx) => {
            const hidden = hiddenOpts.includes(idx);
            const answered = picked !== null;
            const isRight = idx === q.correctIdx;
            const isPicked = picked === idx;
            return (
              <button
                key={idx}
                type="button"
                disabled={hidden || answered}
                onClick={() => handleAnswer(idx)}
                className={`text-left p-4 rounded-xl border-2 font-semibold transition cursor-pointer ${
                  hidden
                    ? 'opacity-20 cursor-not-allowed bg-[var(--surface-subtle)] border-[var(--border-hairline)]'
                    : answered
                    ? isRight
                      ? 'bg-emerald-500/20 border-emerald-600 text-emerald-950 dark:text-emerald-200'
                      : isPicked
                      ? 'bg-red-500/20 border-red-600 text-red-950 dark:text-red-200'
                      : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] opacity-60'
                    : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
                }`}
              >
                <span className="font-mono-num font-bold text-[var(--accent-gold)] mr-2">
                  {String.fromCharCode(65 + idx)}:
                </span>
                {opt}
              </button>
            );
          })}
        </div>

        {/* Explanation & Next / Restart */}
        {picked !== null && (
          <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)] space-y-3">
            <p className="text-sm text-[var(--ink-primary)]">{q.explanationEs}</p>
            <p className="text-sm font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
              {q.explanationHy}
            </p>
            {status === 'playing' && (
              <button
                type="button"
                onClick={nextQuestion}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
              >
                Siguiente pregunta ({questions[qIdx + 1]?.prize})
              </button>
            )}
            {status !== 'playing' && (
              <button
                type="button"
                onClick={() => resetGame(setIdx)}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm cursor-pointer"
              >
                Jugar de nuevo
              </button>
            )}
          </div>
        )}
      </div>

      {/* Prize Ladder */}
      <div className="lg:col-span-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4">
        <div className="font-display font-bold text-lg mb-3 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[var(--accent-gold)]" />
          Escalera de premios
        </div>
        <div className="space-y-1">
          {[...questions].reverse().map((item) => {
            const idx = item.level - 1;
            const current = idx === qIdx;
            const passed = idx < qIdx || (status === 'won' && idx === qIdx);
            return (
              <div
                key={item.level}
                className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-mono-num font-bold ${
                  current
                    ? 'bg-[var(--accent-gold)] text-[#1f1115]'
                    : passed
                    ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                    : item.level % 5 === 0
                    ? 'bg-[var(--surface-subtle)] text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                <span>{String(item.level).padStart(2, '0')}</span>
                <span>{item.prize}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==================== JUEGO 2: PASAPALABRA (27-LETTER ROSCO) ==================== */
export function PasapalabraGame({ onWinReward }: GameCallbackProps) {
  const [twoPlayer, setTwoPlayer] = useState(false);
  const [activePlayer, setActivePlayer] = useState<1 | 2>(1);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [states, setStates] = useState<('pending' | 'correct' | 'wrong' | 'skipped')[]>(
    () => PASAPALABRA_ROSCO.map(() => 'pending')
  );
  const [visitOrder, setVisitOrder] = useState<number[]>(() =>
    shuffleArray(PASAPALABRA_ROSCO.map((_, i) => i))
  );
  const [currentIdx, setCurrentIdx] = useState<number>(() => visitOrder[0] ?? 0);
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(180);
  const [running, setRunning] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const remainingIndices = useMemo(
    () =>
      states
        .map((st, idx) => (st === 'pending' || st === 'skipped' ? idx : -1))
        .filter((idx) => idx >= 0),
    [states]
  );

  const finished = remainingIndices.length === 0 || timeLeft <= 0;

  useEffect(() => {
    if (!running || finished) return;
    const t = window.setInterval(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [running, finished]);

  const moveToNext = (nextStates: typeof states, fromIdx: number) => {
    const pos = visitOrder.indexOf(fromIdx);
    const startPos = pos >= 0 ? pos : 0;
    for (let offset = 1; offset <= visitOrder.length; offset++) {
      const candidate = visitOrder[(startPos + offset) % visitOrder.length];
      if (nextStates[candidate] === 'pending' || nextStates[candidate] === 'skipped') {
        setCurrentIdx(candidate);
        return;
      }
    }
    setRunning(false);
    const hits = nextStates.filter((s) => s === 'correct').length;
    onWinReward(`Rosco Pasapalabra (${hits}/27)`, hits * 10, hits >= 20 ? 3 : 1);
  };

  const handleSubmit = () => {
    if (finished || !input.trim()) return;
    if (!running) setRunning(true);
    const item = PASAPALABRA_ROSCO[currentIdx];
    const ok = normalizeSpanish(input) === normalizeSpanish(item.answer);
    const nextStates = [...states];
    nextStates[currentIdx] = ok ? 'correct' : 'wrong';
    setStates(nextStates);
    setInput('');
    playTone(ok ? 'success' : 'error');

    if (ok) {
      setFeedback(`¡Correcto! «${item.answer}»`);
      setScores((prev) =>
        activePlayer === 1 ? [prev[0] + 1, prev[1]] : [prev[0], prev[1] + 1]
      );
    } else {
      setFeedback(`Era «${item.answer}».`);
      if (twoPlayer) setActivePlayer((p) => (p === 1 ? 2 : 1));
    }
    moveToNext(nextStates, currentIdx);
  };

  const handlePass = () => {
    if (finished) return;
    if (!running) setRunning(true);
    const nextStates = [...states];
    nextStates[currentIdx] = 'skipped';
    setStates(nextStates);
    setInput('');
    setFeedback('¡Pasapalabra! Volveremos a esta letra más tarde.');
    playTone('click');
    if (twoPlayer) setActivePlayer((p) => (p === 1 ? 2 : 1));
    moveToNext(nextStates, currentIdx);
  };

  const resetRosco = () => {
    const nextOrder = shuffleArray(PASAPALABRA_ROSCO.map((_, i) => i));
    setVisitOrder(nextOrder);
    setStates(PASAPALABRA_ROSCO.map(() => 'pending'));
    setCurrentIdx(nextOrder[0] ?? 0);
    setInput('');
    setTimeLeft(180);
    setRunning(false);
    setFeedback(null);
    setScores([0, 0]);
    setActivePlayer(1);
  };

  const item = PASAPALABRA_ROSCO[currentIdx];
  const correctCount = states.filter((s) => s === 'correct').length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      {/* Circular 27-Letter SVG Rosco */}
      <div className="lg:col-span-6 flex flex-col items-center">
        <div className="relative w-full max-w-[420px] aspect-square">
          <svg viewBox="0 0 360 360" className="w-full h-full">
            <circle cx="180" cy="180" r="144" fill="none" stroke="currentColor" className="text-[var(--border-hairline)]" strokeWidth="2" strokeDasharray="4 6" />
            {PASAPALABRA_ROSCO.map((entry, idx) => {
              const angle = (idx / PASAPALABRA_ROSCO.length) * Math.PI * 2 - Math.PI / 2;
              const x = 180 + Math.cos(angle) * 144;
              const y = 180 + Math.sin(angle) * 144;
              const st = states[idx];
              const isCur = idx === currentIdx && !finished;
              const fill =
                st === 'correct'
                  ? '#15803d'
                  : st === 'wrong'
                  ? '#b91c1c'
                  : isCur
                  ? '#c68b2c'
                  : st === 'skipped'
                  ? '#d96b27'
                  : '#7a1c30';
              return (
                <g
                  key={entry.letter}
                  onClick={() => {
                    if (st === 'pending' || st === 'skipped') setCurrentIdx(idx);
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isCur ? 16 : 13}
                    fill={fill}
                    stroke={isCur ? '#ffffff' : 'none'}
                    strokeWidth={isCur ? 2.5 : 0}
                  />
                  <text
                    x={x}
                    y={y + 4.5}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={isCur ? '13' : '11'}
                    fontWeight="800"
                  >
                    {entry.letter}
                  </text>
                </g>
              );
            })}
            <text x="180" y="165" textAnchor="middle" className="fill-[var(--ink-primary)]" fontSize="34" fontWeight="800">
              {formatSeconds(timeLeft)}
            </text>
            <text x="180" y="195" textAnchor="middle" className="fill-[var(--accent-gold)]" fontSize="16" fontWeight="700">
              {correctCount} / 27 aciertos
            </text>
          </svg>
        </div>
      </div>

      {/* Clue & Controls */}
      <div className="lg:col-span-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTwoPlayer((t) => !t);
                resetRosco();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                twoPlayer
                  ? 'bg-[var(--accent-gold)] text-[#1f1115]'
                  : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
              }`}
            >
              {twoPlayer ? 'Modo 2 jugadores' : 'Modo 1 jugador'}
            </button>
            {twoPlayer && (
              <span className="text-xs font-mono-num font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                J1: {scores[0]} · J2: {scores[1]} (Turno J{activePlayer})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={resetRosco}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>

        {!finished ? (
          <>
            <div className="space-y-2">
              <div className="text-sm font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                {item.mode} la letra «{item.letter}»
              </div>
              <ArmenianToggleText
                es={item.clueEs}
                hy={item.clueHy}
                showSpeaker
                className="font-display text-2xl font-bold text-[var(--ink-primary)]"
              />
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmit();
                }}
                placeholder={`Escribe la palabra (${item.mode.toLowerCase()} ${item.letter})...`}
                className="flex-1 px-4 py-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] focus:outline-none focus:border-[var(--accent-gold)]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSubmit}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm hover:bg-[var(--accent-burgundy-hover)] cursor-pointer"
              >
                Comprobar
              </button>
              <button
                type="button"
                onClick={handlePass}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
              >
                Pasapalabra
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-3 py-4">
            <h3 className="font-display text-3xl font-bold text-[var(--ink-primary)]">
              ¡Rosco terminado! {correctCount} de 27 aciertos
            </h3>
            {twoPlayer && (
              <p className="font-bold text-[var(--accent-gold)]">
                Marcador final — Jugador 1: {scores[0]} · Jugador 2: {scores[1]}
              </p>
            )}
            <button
              type="button"
              onClick={resetRosco}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm cursor-pointer"
            >
              Jugar otro rosco
            </button>
          </div>
        )}

        {feedback && (
          <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-3 text-sm font-semibold">
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== JUEGO 3: LA RULETA DE PALABRAS ==================== */
const WHEEL_WEDGES = [
  { label: '100', value: 100, color: '#7a1c30' },
  { label: '250', value: 250, color: '#c68b2c' },
  { label: '150', value: 150, color: '#d96b27' },
  { label: 'QUIEBRA', value: -1, color: '#261419' },
  { label: '300', value: 300, color: '#8f243b' },
  { label: '200', value: 200, color: '#b47b24' },
  { label: '500', value: 500, color: '#c2571a' },
  { label: 'PISTA', value: 0, color: '#4d1a26' },
];
const ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

export function RuletaGame({ onWinReward }: GameCallbackProps) {
  const [deck, setDeck] = useState(() => shuffleArray(WHEEL_PHRASES));
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [points, setPoints] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [currentWedge, setCurrentWedge] = useState<(typeof WHEEL_WEDGES)[number] | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [solveInput, setSolveInput] = useState('');
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [msg, setMsg] = useState('Gira la ruleta y luego elige una letra para descubrir la frase de Álvaro Soler.');

  const item = deck[phraseIdx % deck.length];
  const letters = item.phrase.split('');

  const allRevealed = letters.every((ch) => ch === ' ' || guessed.includes(ch));

  const spinWheel = () => {
    if (spinning || solved) return;
    setSpinning(true);
    const chosenIdx = Math.floor(Math.random() * WHEEL_WEDGES.length);
    const extraSpins = 360 * 3;
    const sliceAngle = 360 / WHEEL_WEDGES.length;
    const target = rotation + extraSpins + (360 - chosenIdx * sliceAngle - sliceAngle / 2);
    setRotation(target);
    playTone('click');

    window.setTimeout(() => {
      const wedge = WHEEL_WEDGES[chosenIdx];
      setCurrentWedge(wedge);
      setSpinning(false);
      if (wedge.value === -1) {
        setPoints(0);
        setMsg('¡Quiebra! Pierdes los puntos acumulados de esta ronda. Gira de nuevo.');
        playTone('error');
      } else if (wedge.value === 0) {
        setShowHint(true);
        setMsg('¡Casilla de pista gratis! Elige una letra.');
        playTone('success');
      } else {
        setMsg(`¡Caíste en ${wedge.value} puntos! Elige una letra del teclado.`);
      }
    }, 950);
  };

  const guessLetter = (letter: string) => {
    if (guessed.includes(letter) || solved) return;
    if (!currentWedge || currentWedge.value === -1) {
      setMsg('Primero gira la ruleta antes de elegir una letra.');
      return;
    }
    const nextGuessed = [...guessed, letter];
    setGuessed(nextGuessed);
    const count = letters.filter((c) => c === letter).length;
    if (count > 0) {
      const gain = (currentWedge.value > 0 ? currentWedge.value : 100) * count;
      setPoints((p) => p + gain);
      playTone('success');
      setMsg(`¡Hay ${count} «${letter}»! Sumas ${gain} puntos.`);
      if (letters.every((ch) => ch === ' ' || nextGuessed.includes(ch))) {
        setSolved(true);
        playTone('fanfare');
        onWinReward(`Ruleta resuelta: ${item.phrase}`, 60, 1);
      }
    } else {
      playTone('error');
      setMsg(`No hay ninguna «${letter}». Vuelve a girar la ruleta.`);
    }
    setCurrentWedge(null);
  };

  const trySolve = () => {
    if (!solveInput.trim() || solved) return;
    if (normalizeSpanish(solveInput) === normalizeSpanish(item.phrase)) {
      setSolved(true);
      setGuessed(ALPHABET);
      setPoints((p) => p + 400);
      playTone('fanfare');
      setMsg('¡Panel resuelto con brillantez! +400 puntos extra.');
      onWinReward(`Ruleta resuelta: ${item.phrase}`, 75, 2);
    } else {
      playTone('error');
      setMsg('Todavía no coincide exactamente. Sigue descubriendo letras.');
    }
  };

  const nextPhrase = () => {
    if (phraseIdx + 1 >= deck.length) {
      setDeck(shuffleArray(WHEEL_PHRASES));
      setPhraseIdx(0);
    } else {
      setPhraseIdx((i) => i + 1);
    }
    setGuessed([]);
    setCurrentWedge(null);
    setSolveInput('');
    setSolved(false);
    setShowHint(false);
    setMsg('Nuevo panel listo. ¡Gira la ruleta!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Wheel SVG */}
      <div className="lg:col-span-4 flex flex-col items-center space-y-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5">
        <div className="text-sm font-mono-num font-bold text-[var(--accent-gold)]">
          Puntos de ronda: {points}
        </div>
        <div className="relative w-60 h-60">
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[16px] border-l-transparent border-r-transparent border-t-[var(--accent-gold)]" />
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full transition-transform duration-1000 ease-out"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            {WHEEL_WEDGES.map((w, i) => {
              const startA = (i * 360) / WHEEL_WEDGES.length - 90;
              const endA = ((i + 1) * 360) / WHEEL_WEDGES.length - 90;
              const rad = (deg: number) => (deg * Math.PI) / 180;
              const x1 = 100 + 95 * Math.cos(rad(startA));
              const y1 = 100 + 95 * Math.sin(rad(startA));
              const x2 = 100 + 95 * Math.cos(rad(endA));
              const y2 = 100 + 95 * Math.sin(rad(endA));
              const mid = (startA + endA) / 2;
              const tx = 100 + 62 * Math.cos(rad(mid));
              const ty = 100 + 62 * Math.sin(rad(mid));
              return (
                <g key={w.label + i}>
                  <path
                    d={`M100,100 L${x1},${y1} A95,95 0 0,1 ${x2},${y2} Z`}
                    fill={w.color}
                    stroke="#faf6f0"
                    strokeWidth="1.5"
                  />
                  <text
                    x={tx}
                    y={ty}
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${mid + 90}, ${tx}, ${ty})`}
                  >
                    {w.label}
                  </text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="18" fill="#faf6f0" stroke="#7a1c30" strokeWidth="3" />
          </svg>
        </div>

        <button
          type="button"
          disabled={spinning || solved}
          onClick={spinWheel}
          className="w-full py-3 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm hover:bg-[var(--accent-burgundy-hover)] disabled:opacity-45 cursor-pointer"
        >
          {spinning ? 'Girando...' : 'Girar la ruleta'}
        </button>
      </div>

      {/* Phrase Board & Keyboard */}
      <div className="lg:col-span-8 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
            Categoría: {item.category} · Panel {phraseIdx + 1}/{WHEEL_PHRASES.length}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] text-xs font-bold cursor-pointer"
            >
              Pista
            </button>
            <button
              type="button"
              onClick={nextPhrase}
              className="px-3 py-1.5 rounded-lg bg-[var(--accent-gold)] text-[#1f1115] text-xs font-bold cursor-pointer"
            >
              Siguiente frase
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#261118] p-5 flex flex-wrap gap-2 justify-center">
          {item.phrase.split(' ').map((word, wi) => (
            <div key={wi} className="flex gap-1 mr-3 mb-1">
              {word.split('').map((ch, ci) => {
                const open = solved || guessed.includes(ch);
                return (
                  <span
                    key={ci}
                    className={`w-8 h-10 sm:w-9 sm:h-11 rounded-md flex items-center justify-center font-mono-num font-extrabold text-lg border ${
                      open
                        ? 'bg-amber-50 text-[#261419] border-amber-300'
                        : 'bg-[#421c27] text-transparent border-amber-500/30'
                    }`}
                  >
                    {open ? ch : '_'}
                  </span>
                );
              })}
            </div>
          ))}
        </div>

        <p className="text-sm font-semibold text-[var(--ink-primary)]">{msg}</p>

        {showHint && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-sm">
            <strong>Pista:</strong> {item.hintEs}
          </div>
        )}

        {(solved || allRevealed) && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-600/40 p-4 space-y-1">
            <div className="font-bold text-emerald-800 dark:text-emerald-300">{item.phrase}</div>
            <div className="font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
              {item.translationHy}
            </div>
          </div>
        )}

        {/* Keyboard */}
        <div className="flex flex-wrap gap-1.5">
          {ALPHABET.map((l) => {
            const used = guessed.includes(l);
            return (
              <button
                key={l}
                type="button"
                disabled={used || solved}
                onClick={() => guessLetter(l)}
                className={`w-9 h-9 rounded-lg font-mono-num font-bold text-sm transition cursor-pointer ${
                  used
                    ? 'bg-[var(--surface-subtle)] opacity-30 cursor-not-allowed'
                    : 'bg-[var(--surface-subtle)] border border-[var(--border-hairline)] hover:bg-[var(--accent-gold)] hover:text-[#1f1115]'
                }`}
              >
                {l}
              </button>
            );
          })}
        </div>

        {/* Solve Directly */}
        {!solved && (
          <div className="flex gap-2 pt-2 border-t border-[var(--border-hairline)]">
            <input
              type="text"
              value={solveInput}
              onChange={(e) => setSolveInput(e.target.value)}
              placeholder="¿Sabes la frase completa? Resuelve el panel..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-sm"
            />
            <button
              type="button"
              onClick={trySolve}
              className="px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
            >
              Resolver
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function buildShuffledDetectiveCases() {
  return shuffleArray(DETECTIVE_CASES).map((c) => {
    const fixOpts = shuffleOptions(c.options, c.correctIdx);
    const reasonOpts = shuffleOptions(c.reasonOptions, c.correctReasonIdx);
    return {
      ...c,
      options: fixOpts.options,
      correctIdx: fixOpts.correctIdx,
      reasonOptions: reasonOpts.options,
      correctReasonIdx: reasonOpts.correctIdx,
    };
  });
}

/* ==================== JUEGO 4: DETECTIVE GRAMATICAL ==================== */
export function DetectiveGame({ onWinReward }: GameCallbackProps) {
  const [cases, setCases] = useState(() => buildShuffledDetectiveCases());
  const [idx, setIdx] = useState(0);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fixChoice, setFixChoice] = useState<number | null>(null);
  const [reasonChoice, setReasonChoice] = useState<number | null>(null);
  const [solvedCount, setSolvedCount] = useState(0);

  const c = cases[idx % cases.length];

  const handleFix = (optIdx: number) => {
    setFixChoice(optIdx);
    if (optIdx === c.correctIdx) {
      playTone('success');
      setStep(2);
    } else {
      playTone('error');
    }
  };

  const handleReason = (rIdx: number) => {
    setReasonChoice(rIdx);
    if (rIdx === c.correctReasonIdx) {
      playTone('fanfare');
      setStep(3);
      setSolvedCount((s) => s + 1);
      onWinReward(`Detective: ${c.title}`, 35, 1);
    } else {
      playTone('error');
    }
  };

  const nextCase = () => {
    if (idx + 1 >= cases.length) {
      setCases(buildShuffledDetectiveCases());
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
    setStep(1);
    setFixChoice(null);
    setReasonChoice(null);
  };

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <div className="text-xs font-mono-num font-bold uppercase text-[var(--accent-gold)]">
          Expediente {idx + 1}/{DETECTIVE_CASES.length} · Nivel {c.level} · {c.title}
        </div>
        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
          Casos resueltos: {solvedCount}
        </div>
      </div>

      <div className="rounded-xl bg-[var(--surface-subtle)] p-5 border border-[var(--border-hairline)] space-y-2">
        <div className="text-xs uppercase font-bold text-red-700 dark:text-red-400">
          Frase sospechosa con error oculto:
        </div>
        <p className="font-display text-2xl font-bold text-[var(--ink-primary)]">
          {c.buggySentence.split(c.wrongSegment)[0]}
          <span className="underline decoration-red-600 decoration-wavy underline-offset-4 text-red-700 dark:text-red-300">
            {c.wrongSegment}
          </span>
          {c.buggySentence.split(c.wrongSegment)[1]}
        </p>
      </div>

      {/* Step 1: Fix error */}
      <div className="space-y-2.5">
        <div className="text-sm font-bold text-[var(--ink-primary)]">
          Paso 1: Sustituye el fragmento incorrecto por la forma correcta
        </div>
        <div className="grid grid-cols-2 gap-3">
          {c.options.map((opt, oi) => (
            <button
              key={opt}
              type="button"
              disabled={step > 1}
              onClick={() => handleFix(oi)}
              className={`p-3.5 rounded-xl border-2 font-semibold text-left transition cursor-pointer ${
                step > 1 && oi === c.correctIdx
                  ? 'bg-emerald-500/15 border-emerald-600'
                  : fixChoice === oi && oi !== c.correctIdx
                  ? 'bg-red-500/15 border-red-600'
                  : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: Explain grammatical reason */}
      {step >= 2 && (
        <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
          <div className="text-sm font-bold text-[var(--ink-primary)]">
            Paso 2: ¿Por qué regla gramatical era un error?
          </div>
          <div className="space-y-2">
            {c.reasonOptions.map((r, ri) => (
              <button
                key={r}
                type="button"
                disabled={step === 3}
                onClick={() => handleReason(ri)}
                className={`w-full p-3.5 rounded-xl border-2 text-left text-sm font-medium transition cursor-pointer ${
                  step === 3 && ri === c.correctReasonIdx
                    ? 'bg-emerald-500/15 border-emerald-600'
                    : reasonChoice === ri && ri !== c.correctReasonIdx
                    ? 'bg-red-500/15 border-red-600'
                    : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Case closed */}
      {step === 3 && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-600/40 p-4 space-y-2">
          <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            ¡Caso cerrado!
          </div>
          <p className="font-armenian text-sm text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
            {c.explanationHy}
          </p>
          <button
            type="button"
            onClick={nextCase}
            className="mt-2 px-5 py-2 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
          >
            Siguiente expediente
          </button>
        </div>
      )}
    </div>
  );
}

function buildShuffledEscapeStations() {
  return ESCAPE_STATIONS.map((s) => {
    const opts = shuffleOptions(s.options, s.correctIdx);
    return {
      ...s,
      options: opts.options,
      correctIdx: opts.correctIdx,
    };
  });
}

/* ==================== JUEGO 5: ESCAPE ROOM — EL ESTUDIO MUSICAL ==================== */
export function EscapeRoomGame({ onWinReward }: GameCallbackProps) {
  const [stations, setStations] = useState(() => buildShuffledEscapeStations());
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string>(
    () => ESCAPE_STATIONS[Math.floor(Math.random() * ESCAPE_STATIONS.length)].id
  );
  const [choice, setChoice] = useState<number | null>(null);
  const [showClue, setShowClue] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [escaped, setEscaped] = useState(false);

  const station = stations.find((s) => s.id === selectedId) || stations[0];
  const fullCode = stations.map((s) => s.codeDigit).join('');
  const allSolved = unlockedIds.length === stations.length;

  const tryAnswer = (idx: number) => {
    setChoice(idx);
    if (idx === station.correctIdx) {
      playTone('success');
      if (!unlockedIds.includes(station.id)) {
        setUnlockedIds((prev) => [...prev, station.id]);
      }
    } else {
      playTone('error');
    }
  };

  const tryOpenDoor = () => {
    if (codeInput.trim() === fullCode) {
      setEscaped(true);
      playTone('fanfare');
      onWinReward('Escape Room: El estudio musical', 120, 3);
    } else {
      playTone('error');
    }
  };

  const coords: { id: string; x: number; y: number; short: string }[] = [
    { id: 'es1', x: 68, y: 120, short: 'Guitarra' },
    { id: 'es2', x: 185, y: 150, short: 'Mezclas' },
    { id: 'es3', x: 295, y: 95, short: 'Micro' },
    { id: 'es4', x: 115, y: 58, short: 'Vinilo' },
    { id: 'es5', x: 240, y: 62, short: 'Libreta' },
    { id: 'es6', x: 355, y: 145, short: 'Puerta' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Interactive SVG Studio Map */}
      <div className="lg:col-span-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold">Mapa del estudio musical</h3>
          <span className="font-mono-num text-xs font-bold text-[var(--accent-gold)]">
            Llaves: {unlockedIds.length} / 6
          </span>
        </div>

        <svg viewBox="0 0 420 220" className="w-full rounded-xl bg-gradient-to-br from-[#2a0f18] via-[#411824] to-[#1a0b10] border border-amber-500/30">
          {/* Acoustic panels */}
          <rect x="20" y="20" width="380" height="180" rx="14" fill="none" stroke="#c68b2c" strokeOpacity="0.35" strokeWidth="2" />
          <line x1="20" y1="168" x2="400" y2="168" stroke="#c68b2c" strokeOpacity="0.25" strokeWidth="1.5" />
          {coords.map((pt, i) => {
            const done = unlockedIds.includes(pt.id);
            const active = selectedId === pt.id;
            return (
              <g
                key={pt.id}
                onClick={() => {
                  setSelectedId(pt.id);
                  setChoice(null);
                  setShowClue(false);
                }}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 26 : 22}
                  fill={done ? '#15803d' : active ? '#c68b2c' : '#7a1c30'}
                  stroke="#faf6f0"
                  strokeWidth={active ? 3 : 1.5}
                />
                <text x={pt.x} y={pt.y + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
                  {done ? ESCAPE_STATIONS[i].codeDigit : `0${i + 1}`}
                </text>
                <text x={pt.x} y={pt.y + 38} textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">
                  {pt.short}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Collected Keys & Digits */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase text-[var(--ink-secondary)]">
            Objetos desbloqueados y dígitos del código:
          </div>
          <div className="flex flex-wrap gap-2">
            {ESCAPE_STATIONS.map((s) => {
              const has = unlockedIds.includes(s.id);
              return (
                <div
                  key={s.id}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono-num font-bold border ${
                    has
                      ? 'bg-emerald-500/15 border-emerald-600/40 text-emerald-800 dark:text-emerald-300'
                      : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {has ? `${s.rewardKey} → [${s.codeDigit}]` : `${s.objectName} (bloqueado)`}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Riddle Panel & Exit Lock */}
      <div className="lg:col-span-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
        {!escaped ? (
          <>
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div>
                <div className="text-xs font-bold uppercase text-[var(--accent-gold)]">
                  {station.challengeType}
                </div>
                <ArmenianToggleText
                  es={station.objectName}
                  hy={station.objectNameHy}
                  className="font-display text-2xl font-bold text-[var(--ink-primary)]"
                />
              </div>
              <KeyRound className="w-6 h-6 text-[var(--accent-gold)]" />
            </div>

            <ArmenianToggleText
              es={station.riddleEs}
              hy={station.riddleHy}
              className="text-lg font-medium text-[var(--ink-primary)]"
            />

            <div className="grid grid-cols-2 gap-3">
              {station.options.map((opt, i) => {
                const solvedHere = unlockedIds.includes(station.id);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => tryAnswer(i)}
                    className={`p-3.5 rounded-xl border-2 font-semibold text-left cursor-pointer transition ${
                      solvedHere && i === station.correctIdx
                        ? 'bg-emerald-500/15 border-emerald-600'
                        : choice === i && i !== station.correctIdx
                        ? 'bg-red-500/15 border-red-600'
                        : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowClue((c) => !c)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] text-xs font-bold cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                Pista
              </button>
              {unlockedIds.includes(station.id) && (
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  ¡Conseguiste «{station.rewardKey}» y el dígito {station.codeDigit}!
                </span>
              )}
            </div>

            {showClue && (
              <div className="text-sm rounded-xl bg-amber-500/10 border border-amber-500/30 p-3">
                {station.clueEs}
              </div>
            )}

            {/* Final 6-Digit Lock */}
            <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
              <div className="text-sm font-bold text-[var(--ink-primary)]">
                Código final de la puerta del estudio (6 dígitos en orden 01–06):
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder={allSolved ? `Introduce ${fullCode}` : 'Consigue los 6 dígitos...'}
                  className="flex-1 px-4 py-2.5 rounded-xl font-mono-num tracking-widest bg-[var(--surface-subtle)] border border-[var(--border-hairline)]"
                />
                <button
                  type="button"
                  onClick={tryOpenDoor}
                  className="px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm cursor-pointer"
                >
                  Abrir puerta
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="py-8 text-center space-y-4">
            <Trophy className="w-12 h-12 text-[var(--accent-gold)] mx-auto" />
            <h3 className="font-display text-3xl font-bold">¡Has escapado del estudio musical!</h3>
            <p className="text-[var(--ink-secondary)]">
              Descifraste los 6 acertijos de El Camino con el código maestro <strong className="font-mono-num">{fullCode}</strong>.
            </p>
            <button
              type="button"
              onClick={() => {
                setStations(buildShuffledEscapeStations());
                setSelectedId(ESCAPE_STATIONS[Math.floor(Math.random() * ESCAPE_STATIONS.length)].id);
                setUnlockedIds([]);
                setChoice(null);
                setCodeInput('');
                setEscaped(false);
              }}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
            >
              Volver a jugar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== JUEGO 6: MEMORY (5 MODES) ==================== */
export function MemoryGame({ onWinReward }: GameCallbackProps) {
  const modeKeys = Object.keys(MEMORY_MODES);
  const [modeKey, setModeKey] = useState(modeKeys[0]);
  const [deck, setDeck] = useState<{ uid: string; pairId: string; text: string; side: 'L' | 'R' }[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);

  const initDeck = (key: string) => {
    const pairs = MEMORY_MODES[key].pairs;
    const cards = pairs.flatMap((p) => [
      { uid: `${p.id}_L`, pairId: p.id, text: p.left, side: 'L' as const },
      { uid: `${p.id}_R`, pairId: p.id, text: p.right, side: 'R' as const },
    ]);
    setDeck(shuffleArray(cards));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  useEffect(() => {
    initDeck(modeKey);
  }, [modeKey]);

  const flipCard = (uid: string) => {
    if (flipped.length === 2 || flipped.includes(uid)) return;
    const card = deck.find((c) => c.uid === uid);
    if (!card || matched.includes(card.pairId)) return;

    const nextFlipped = [...flipped, uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [c1, c2] = nextFlipped.map((id) => deck.find((c) => c.uid === id)!);
      if (c1.pairId === c2.pairId) {
        playTone('success');
        const nextMatched = [...matched, c1.pairId];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === MEMORY_MODES[modeKey].pairs.length) {
          playTone('fanfare');
          onWinReward(`Memory: ${MEMORY_MODES[modeKey].label}`, 55, 1);
        }
      } else {
        playTone('error');
        window.setTimeout(() => setFlipped([]), 850);
      }
    }
  };

  const won = matched.length > 0 && matched.length === MEMORY_MODES[modeKey].pairs.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {modeKeys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setModeKey(k)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                modeKey === k
                  ? 'bg-[var(--accent-burgundy)] text-white'
                  : 'bg-[var(--surface-card)] border border-[var(--border-hairline)]'
              }`}
            >
              {MEMORY_MODES[k].label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-sm font-mono-num font-bold">
          <span>Parejas: {matched.length}/6</span>
          <span>Intentos: {moves}</span>
          <button
            type="button"
            onClick={() => initDeck(modeKey)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] text-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>
      </div>

      {won && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-600/40 p-4 font-bold text-emerald-800 dark:text-emerald-300">
          ¡Tablero completado en {moves} intentos! Prueba ahora otro de los 5 modos de Memory.
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
        {deck.map((card) => {
          const isOpen = flipped.includes(card.uid) || matched.includes(card.pairId);
          const isDone = matched.includes(card.pairId);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => flipCard(card.uid)}
              className={`min-h-[115px] p-4 rounded-2xl border-2 text-center font-semibold transition-all cursor-pointer flex items-center justify-center ${
                isDone
                  ? 'bg-emerald-500/15 border-emerald-600 text-emerald-950 dark:text-emerald-200'
                  : isOpen
                  ? 'bg-[var(--surface-card)] border-[var(--accent-gold)] text-[var(--ink-primary)] shadow-md'
                  : 'bg-gradient-to-br from-[#7a1c30] to-[#4a101d] border-amber-500/30 text-amber-200 hover:brightness-110'
              }`}
            >
              {isOpen ? (
                <span className={card.side === 'R' && modeKey === 'palabra_armenio' ? 'font-armenian text-base' : 'text-sm'}>
                  {card.text}
                </span>
              ) : (
                <span className="font-display text-2xl font-bold opacity-80">♪</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== JUEGO 7: LA MÁQUINA DEL TIEMPO ==================== */
const TIMELINE_TENSES = [
  'Pluscuamperfecto',
  'Pretérito indefinido',
  'Pretérito imperfecto',
  'Pretérito perfecto',
  'Presente',
  'Futuro simple',
  'Condicional',
  'Subjuntivo',
];

function buildShuffledTimeMachine() {
  return shuffleArray(TIME_MACHINE_ITEMS).map((item) => {
    const opts = shuffleOptions(item.options, item.correctIdx);
    return { ...item, options: opts.options, correctIdx: opts.correctIdx };
  });
}

export function TimeMachineGame({ onWinReward }: GameCallbackProps) {
  const [items, setItems] = useState(() => buildShuffledTimeMachine());
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const item = items[idx % items.length];

  const handlePick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = i === item.correctIdx;
    playTone(ok ? 'success' : 'error');
    if (ok) onWinReward(`Máquina del tiempo: ${item.targetTense}`, 30, 1);
  };

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
      {/* Animated Timeline Dial */}
      <div className="flex flex-wrap gap-1.5 justify-center pb-3 border-b border-[var(--border-hairline)]">
        {TIMELINE_TENSES.map((t) => (
          <span
            key={t}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              t === item.targetTense
                ? 'bg-[var(--accent-gold)] text-[#1f1115] scale-105 shadow'
                : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)] opacity-70'
            }`}
          >
            {t}
          </span>
        ))}
      </div>

      <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
        <div className="text-xs font-bold uppercase text-[var(--ink-secondary)]">Frase original</div>
        <div className="font-display text-2xl font-bold text-[var(--ink-primary)] mt-1">
          «{item.baseSentence}»
        </div>
      </div>

      <ArmenianToggleText
        es={`Destino temporal (${item.targetTense}): ${item.instructionEs}`}
        hy={item.instructionHy}
        className="font-bold text-lg text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]"
      />

      <div className="space-y-2.5">
        {item.options.map((opt, i) => (
          <button
            key={opt}
            type="button"
            disabled={picked !== null}
            onClick={() => handlePick(i)}
            className={`w-full text-left p-4 rounded-xl border-2 font-medium transition cursor-pointer ${
              picked !== null
                ? i === item.correctIdx
                  ? 'bg-emerald-500/15 border-emerald-600'
                  : picked === i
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
          <p className="text-sm font-medium">{item.explanationEs}</p>
          <button
            type="button"
            onClick={() => {
              if (idx + 1 >= items.length) {
                setItems(buildShuffledTimeMachine());
                setIdx(0);
              } else {
                setIdx((n) => n + 1);
              }
              setPicked(null);
            }}
            className="px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
          >
            Siguiente viaje ({idx + 1}/{items.length})
          </button>
        </div>
      )}
    </div>
  );
}

function buildShuffledSubjuntivoLevels() {
  return shuffleArray(SUBJUNTIVO_LEVELS).map((lvl) => {
    const opts = shuffleOptions(lvl.options, lvl.correctIdx);
    return { ...lvl, options: opts.options, correctIdx: opts.correctIdx };
  });
}

/* ==================== JUEGO 8: EL DESAFÍO DEL SUBJUNTIVO (9 LEVELS) ==================== */
export function SubjuntivoGame({ onWinReward }: GameCallbackProps) {
  const [levels, setLevels] = useState(() => buildShuffledSubjuntivoLevels());
  const [lvlIdx, setLvlIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [ownSentence, setOwnSentence] = useState('');
  const [ownSaved, setOwnSaved] = useState(false);

  const lvl = levels[lvlIdx % levels.length];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {levels.map((l, i) => (
          <button
            key={l.levelName}
            type="button"
            onClick={() => {
              setLvlIdx(i);
              setPicked(null);
              setOwnSentence('');
              setOwnSaved(false);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              i === lvlIdx
                ? 'bg-[var(--accent-burgundy)] text-white'
                : 'bg-[var(--surface-card)] border border-[var(--border-hairline)]'
            }`}
          >
            {i + 1}. {l.levelName}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setLevels(buildShuffledSubjuntivoLevels());
            setLvlIdx(0);
            setPicked(null);
            setOwnSentence('');
            setOwnSaved(false);
          }}
          className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-bold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Nuevo orden
        </button>
      </div>

      <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
        <div>
          <div className="text-xs font-bold uppercase text-[var(--accent-gold)]">
            Nivel {lvlIdx + 1} de 9 · {lvl.levelName} ({lvl.levelHy})
          </div>
          <h3 className="font-display text-2xl font-bold text-[var(--ink-primary)] mt-1">
            {lvl.sentenceEs}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {lvl.options.map((opt, i) => (
            <button
              key={opt}
              type="button"
              disabled={picked !== null}
              onClick={() => {
                setPicked(i);
                const ok = i === lvl.correctIdx;
                playTone(ok ? 'success' : 'error');
                if (ok) onWinReward(`Subjuntivo: ${lvl.levelName}`, 25, 1);
              }}
              className={`p-4 rounded-xl border-2 font-bold text-left cursor-pointer ${
                picked !== null
                  ? i === lvl.correctIdx
                    ? 'bg-emerald-500/15 border-emerald-600'
                    : picked === i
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
          <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)] space-y-1.5">
            <p className="text-sm font-semibold">{lvl.ruleEs}</p>
            <p className="text-sm font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
              {lvl.ruleHy}
            </p>
          </div>
        )}

        {/* Complete own sentence */}
        <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5">
          <div className="text-sm font-bold text-[var(--ink-primary)]">
            Completa tu propia frase con subjuntivo: <span className="text-[var(--accent-gold)]">«{lvl.completionStarter}»</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={ownSentence}
              onChange={(e) => setOwnSentence(e.target.value)}
              placeholder={`${lvl.completionStarter} ...`}
              className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-sm"
            />
            <button
              type="button"
              disabled={ownSentence.trim().length < 5}
              onClick={() => {
                setOwnSaved(true);
                playTone('success');
                onWinReward(`Producción subjuntivo (${lvl.levelName})`, 20);
              }}
              className="px-4 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm disabled:opacity-45 cursor-pointer"
            >
              Guardar frase
            </button>
          </div>
          {ownSaved && (
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
              ¡Excelente práctica activa! Has ganado +20 XP.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== JUEGO 9: CONSTRUYE LA FRASE ==================== */
export function ConstruyeFraseGame({ onWinReward }: GameCallbackProps) {
  const [diff, setDiff] = useState<'all' | 'Simple' | 'Compleja'>('all');
  const pool = useMemo(
    () => shuffleArray(SCRAMBLE_ITEMS.filter((s) => diff === 'all' || s.difficulty === diff)),
    [diff]
  );
  const [idx, setIdx] = useState(0);
  const item = pool[idx % pool.length];

  const [bank, setBank] = useState<{ id: number; w: string }[]>([]);
  const [built, setBuilt] = useState<{ id: number; w: string }[]>([]);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const tokens = item.words.map((w, i) => ({ id: i, w }));
    setBank(shuffleArray(tokens));
    setBuilt([]);
    setChecked(null);
    setElapsed(0);
  }, [item]);

  useEffect(() => {
    if (checked === true) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [checked, item]);

  const pickWord = (tok: { id: number; w: string }) => {
    setBank((b) => b.filter((x) => x.id !== tok.id));
    setBuilt((b) => [...b, tok]);
    setChecked(null);
    playTone('click');
  };

  const removeWord = (tok: { id: number; w: string }) => {
    setBuilt((b) => b.filter((x) => x.id !== tok.id));
    setBank((b) => [...b, tok]);
    setChecked(null);
  };

  const verify = () => {
    const ok = built.map((b) => b.w).join(' ') === item.words.join(' ');
    setChecked(ok);
    playTone(ok ? 'success' : 'error');
    if (ok) onWinReward(`Frase construida (${item.timecode})`, 25, 1);
  };

  const giveHint = () => {
    const nextExpectedWord = item.words[built.length];
    const tok = bank.find((b) => b.w === nextExpectedWord);
    if (tok) pickWord(tok);
  };

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <div className="flex gap-1.5">
          {(['all', 'Simple', 'Compleja'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDiff(d);
                setIdx(0);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                diff === d
                  ? 'bg-[var(--accent-burgundy)] text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
              }`}
            >
              {d === 'all' ? 'Todas' : d}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs font-mono-num font-bold text-[var(--accent-gold)]">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {formatSeconds(elapsed)}
          </span>
          <span>Min. {item.timecode}</span>
        </div>
      </div>

      <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
        <div className="text-xs font-bold uppercase text-[var(--ink-secondary)]">
          Traducción al armenio (guía de sentido):
        </div>
        <div className="font-armenian text-lg font-semibold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] mt-1">
          {item.translationHy}
        </div>
      </div>

      {/* Built Sentence Area */}
      <div className="min-h-[76px] p-4 rounded-xl border-2 border-dashed border-[var(--accent-gold)]/55 bg-[var(--surface-subtle)]/50 flex flex-wrap gap-2 items-center">
        {built.length === 0 ? (
          <span className="text-sm text-[var(--ink-secondary)]">
            Pulsa las palabras en orden para reconstruir la frase real de Álvaro Soler...
          </span>
        ) : (
          built.map((tok) => (
            <button
              key={tok.id}
              type="button"
              onClick={() => removeWord(tok)}
              className="px-3.5 py-2 rounded-xl bg-[var(--accent-burgundy)] text-white font-semibold text-sm cursor-pointer"
            >
              {tok.w}
            </button>
          ))
        )}
      </div>

      {/* Word Bank */}
      <div className="flex flex-wrap gap-2">
        {bank.map((tok) => (
          <button
            key={tok.id}
            type="button"
            onClick={() => pickWord(tok)}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] hover:border-[var(--accent-gold)] font-semibold text-sm cursor-pointer"
          >
            {tok.w}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={built.length !== item.words.length}
            onClick={verify}
            className="px-5 py-2 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm disabled:opacity-40 cursor-pointer"
          >
            Comprobar
          </button>
          <button
            type="button"
            onClick={giveHint}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] text-sm font-semibold cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-[var(--accent-gold)]" />
            Pista
          </button>
          <button
            type="button"
            onClick={() => {
              setBank(shuffleArray(item.words.map((w, i) => ({ id: i, w }))));
              setBuilt([]);
              setChecked(null);
            }}
            className="px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] text-sm font-semibold cursor-pointer"
          >
            Repetir
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIdx((i) => (i + 1) % pool.length)}
          className="px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
        >
          Siguiente frase
        </button>
      </div>

      {checked !== null && (
        <div
          className={`rounded-xl p-4 border flex items-center justify-between gap-3 ${
            checked
              ? 'bg-emerald-500/15 border-emerald-600/40 text-emerald-900 dark:text-emerald-200'
              : 'bg-red-500/15 border-red-600/40 text-red-900 dark:text-red-200'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            {checked ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            {checked
              ? `¡Exacto! «${item.words.join(' ')}» (${formatSeconds(elapsed)})`
              : 'El orden todavía no coincide. Pulsa las palabras para recolocarlas.'}
          </div>
          {checked && (
            <button
              type="button"
              onClick={() => speakSpanish(item.words.join(' '))}
              className="p-2 rounded-lg bg-[var(--surface-card)] cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
