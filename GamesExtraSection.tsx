import React, { useState, useEffect, useMemo } from 'react';
import {
  Gamepad2,
  ArrowLeft,
  Send,
  Loader2,
  RotateCcw,
  Dices,
  Timer,
  Music2,
  HeartHandshake,
  Scale,
  Sparkles,
  CheckCircle2,
  XCircle,
  Volume2,
  Info,
  Play,
  Square,
  Lightbulb,
} from 'lucide-react';
import type { AiEvaluationResult } from './types';
import {
  CLIP_QUIZ_ITEMS,
  DEBATE_TOPICS,
  GUESS_EXPRESSION_ITEMS,
  BOARD_SPACES,
  SPRINT_QUESTIONS,
  MYSTERY_SONGS,
  PSYCHOLOGIST_CASES,
} from './dataGames';
import {
  MillonarioGame,
  PasapalabraGame,
  RuletaGame,
  DetectiveGame,
  EscapeRoomGame,
  MemoryGame,
  TimeMachineGame,
  SubjuntivoGame,
  ConstruyeFraseGame,
  type GameCallbackProps,
} from './GamesCoreSection';
import { ArmenianToggleText, YouTubeClipPlayer, VoiceRecorderBox } from './ArmenianHelpers';
import { playTone, shuffleArray, shuffleOptions, normalizeSpanish, speakSpanish, formatSeconds } from './useProgress';

/* ==================== JUEGO 10: EL ENTREVISTADOR ==================== */
function EntrevistadorGame({ onWinReward }: GameCallbackProps) {
  const [role, setRole] = useState<'alvaro_sim' | 'journalist_asks_student'>('alvaro_sim');
  const [messages, setMessages] = useState<
    { id: string; sender: 'user' | 'ai'; textEs: string; textHy?: string; tipEs?: string }[]
  >([
    {
      id: 'init',
      sender: 'ai',
      textEs:
        '¡Hola! Gracias por venir a esta charla sobre «El Camino». Pregúntame lo que quieras sobre la paternidad, Kenia, el álbum, La Voz, los idiomas o los coches clásicos.',
      textHy:
        'Բարև։ Շնորհակալություն «El Camino»-ի մասին այս զրույցի համար։ Հարցրու ինչ ցանկանում ես հայրության, Քենիայի, ալբոմի, La Voz-ի, լեզուների կամ դասական մեքենաների մասին։',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchRole = (nextRole: 'alvaro_sim' | 'journalist_asks_student') => {
    setRole(nextRole);
    setError(null);
    setMessages([
      {
        id: `init_${nextRole}`,
        sender: 'ai',
        textEs:
          nextRole === 'alvaro_sim'
            ? '¡Hola! Encantado de charlar sobre «El Camino». Hazme tu primera pregunta de periodista en español.'
            : '¡Buenas tardes y bienvenido al estudio! Hoy el protagonista eres tú. Cuéntame: ¿qué ha cambiado más en tu vida en los últimos dos años?',
        textHy:
          nextRole === 'alvaro_sim'
            ? 'Բարև։ Ուրախ եմ զրուցել «El Camino»-ի մասին։ Տուր քո առաջին լրագրողական հարցը իսպաներենով։'
            : 'Բարի երեկո և բարի գալուստ ստուդիա։ Այսօր գլխավոր հերոսը դու ես։ Պատմիր՝ ի՞նչն է ամենաշատը փոխվել քո կյանքում վերջին երկու տարում։',
      },
    ]);
  };

  const send = async () => {
    if (!input.trim() || loading) return;
    const text = input.trim();
    const nextHist = [...messages, { id: `u_${Date.now()}`, sender: 'user' as const, textEs: text }];
    setMessages(nextHist);
    setInput('');
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          history: nextHist.map((m) => ({ sender: m.sender, text: m.textEs })),
          message: text,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo responder.');
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          sender: 'ai',
          textEs: data.replyEs || '¡Muy buena pregunta!',
          textHy: data.replyHy || '',
          tipEs: data.languageTipEs || '',
        },
      ]);
      onWinReward('Juego El entrevistador', 20);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'El servicio de simulación con IA no está disponible ahora.'
      );
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions =
    role === 'alvaro_sim'
      ? [
          '¿Cómo te inspiró el viaje a Kenia para el nuevo álbum?',
          '¿Qué prefieres: ser más famoso o más feliz?',
          '¿Por qué te apasionan tanto los coches clásicos?',
        ]
      : [
          'En los últimos años he aprendido a valorar mucho más el equilibrio personal.',
          'La música y los idiomas me ayudan a conectar con gente de otros países.',
        ];

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="rounded-xl bg-amber-500/12 border border-amber-500/40 px-4 py-3 flex items-start gap-2.5 text-sm">
        <Info className="w-4 h-4 text-[var(--accent-gold)] shrink-0 mt-0.5" />
        <span>
          <strong>Aviso educativo:</strong> Simulación educativa basada estrictamente en la entrevista real — no es el Álvaro Soler real.
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => switchRole('alvaro_sim')}
          className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
            role === 'alvaro_sim'
              ? 'bg-[var(--accent-burgundy)] text-white'
              : 'bg-[var(--surface-card)] border border-[var(--border-hairline)]'
          }`}
        >
          Tú eres el periodista (entrevistas a la simulación)
        </button>
        <button
          type="button"
          onClick={() => switchRole('journalist_asks_student')}
          className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
            role === 'journalist_asks_student'
              ? 'bg-[var(--accent-burgundy)] text-white'
              : 'bg-[var(--surface-card)] border border-[var(--border-hairline)]'
          }`}
        >
          Modo inverso: el periodista te entrevista a ti
        </button>
      </div>

      <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] overflow-hidden">
        <div className="p-5 space-y-4 max-h-[420px] overflow-y-auto">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl p-4 space-y-1.5 ${
                  m.sender === 'user'
                    ? 'bg-[var(--accent-burgundy)] text-white'
                    : 'bg-[var(--surface-subtle)] border border-[var(--border-hairline)]'
                }`}
              >
                {m.sender === 'ai' ? (
                  <>
                    <ArmenianToggleText es={m.textEs} hy={m.textHy || ''} showSpeaker />
                    {m.tipEs && (
                      <div className="text-xs text-[var(--ink-secondary)] pt-1 border-t border-[var(--border-hairline)]">
                        Nota lingüística: {m.tipEs}
                      </div>
                    )}
                  </>
                ) : (
                  <p>{m.textEs}</p>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-[var(--ink-secondary)]">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-gold)]" />
              Preparando respuesta...
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)]/40 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {quickQuestions.map((qq) => (
              <button
                key={qq}
                type="button"
                onClick={() => setInput(qq)}
                className="text-xs px-3 py-1.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:border-[var(--accent-gold)] cursor-pointer"
              >
                {qq}
              </button>
            ))}
          </div>
          {error && <p className="text-sm text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">{error}</p>}
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') send();
              }}
              placeholder="Escribe tu pregunta o respuesta en español..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] text-sm"
            />
            <button
              type="button"
              disabled={loading || !input.trim()}
              onClick={send}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm disabled:opacity-45 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Enviar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== JUEGO 11: ¿QUÉ DIJO ÁLVARO? ==================== */
function QueDijoAlvaroGame({ onWinReward }: GameCallbackProps) {
  const [deck, setDeck] = useState(() => shuffleArray(CLIP_QUIZ_ITEMS));
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<'opciones' | 'escribir'>('opciones');
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);

  const item = deck[idx % deck.length];
  const opts = useMemo(() => shuffleArray(item.options), [item]);

  const checkChoice = (opt: string) => {
    setPicked(opt);
    const ok = opt === item.correctPhrase;
    setChecked(ok);
    playTone(ok ? 'success' : 'error');
    if (ok) onWinReward(`¿Qué dijo Álvaro? (${item.timecode})`, 30, 1);
  };

  const checkTyped = () => {
    if (!typed.trim()) return;
    const ok = normalizeSpanish(typed) === normalizeSpanish(item.correctPhrase);
    setChecked(ok);
    playTone(ok ? 'success' : 'error');
    if (ok) onWinReward(`¿Qué dijo Álvaro? dictado (${item.timecode})`, 40, 1);
  };

  const next = () => {
    if (idx + 1 >= deck.length) {
      setDeck(shuffleArray(CLIP_QUIZ_ITEMS));
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
    setPicked(null);
    setTyped('');
    setChecked(null);
  };

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <span className="text-xs font-mono-num font-bold uppercase text-[var(--accent-gold)]">
          Clip {idx + 1} de {CLIP_QUIZ_ITEMS.length} · Minuto {item.timecode}
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('opciones');
              setChecked(null);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
              mode === 'opciones' ? 'bg-[var(--accent-burgundy)] text-white' : 'bg-[var(--surface-subtle)]'
            }`}
          >
            Elegir opción
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('escribir');
              setChecked(null);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
              mode === 'escribir' ? 'bg-[var(--accent-burgundy)] text-white' : 'bg-[var(--surface-subtle)]'
            }`}
          >
            Escribir exactamente
          </button>
        </div>
      </div>

      <YouTubeClipPlayer
        key={item.id}
        startSec={item.startSec}
        endSec={item.endSec}
        hideVideoByDefault
        title={`Escucha el clip real (${item.timecode})`}
      />

      <button
        type="button"
        onClick={() => speakSpanish(item.correctPhrase, 0.88)}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-bold cursor-pointer"
      >
        <Volume2 className="w-4 h-4 text-[var(--accent-gold)]" />
        Audio de apoyo en español lento
      </button>

      {mode === 'opciones' ? (
        <div className="grid grid-cols-1 gap-2.5">
          {opts.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={checked !== null}
              onClick={() => checkChoice(opt)}
              className={`text-left p-4 rounded-xl border-2 font-semibold cursor-pointer ${
                checked !== null
                  ? opt === item.correctPhrase
                    ? 'bg-emerald-500/15 border-emerald-600'
                    : picked === opt
                    ? 'bg-red-500/15 border-red-600'
                    : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] opacity-55'
                  : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
              }`}
            >
              «{opt}»
            </button>
          ))}
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            type="text"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Escribe la frase exacta que dice Álvaro..."
            className="flex-1 px-4 py-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)]"
          />
          <button
            type="button"
            onClick={checkTyped}
            className="px-5 py-3 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm cursor-pointer"
          >
            Comprobar
          </button>
        </div>
      )}

      {checked !== null && (
        <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold">
              {checked ? '¡Oído impecable!' : 'Frase exacta:'} «{item.correctPhrase}»
            </div>
            <div className="font-armenian text-sm text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
              {item.translationHy}
            </div>
          </div>
          <button
            type="button"
            onClick={next}
            className="px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
          >
            Siguiente clip
          </button>
        </div>
      )}
    </div>
  );
}

/* ==================== JUEGO 12: BATALLA DE OPINIONES ==================== */
function BatallaOpinionesGame({ onWinReward }: GameCallbackProps) {
  const [topics, setTopics] = useState(() => shuffleArray(DEBATE_TOPICS));
  const [idx, setIdx] = useState(0);
  const [role, setRole] = useState<'A favor' | 'En contra'>(() =>
    Math.random() > 0.5 ? 'A favor' : 'En contra'
  );
  const [seconds, setSeconds] = useState(60);
  const [running, setRunning] = useState(false);
  const [argumentText, setArgumentText] = useState('');
  const [saved, setSaved] = useState(false);

  const topic = topics[idx % topics.length];

  useEffect(() => {
    if (!running || seconds <= 0) return;
    const t = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [running, seconds]);

  const randomize = () => {
    if (idx + 1 >= topics.length) {
      setTopics(shuffleArray(DEBATE_TOPICS));
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
    setRole(Math.random() > 0.5 ? 'A favor' : 'En contra');
    setSeconds(60);
    setRunning(false);
    setArgumentText('');
    setSaved(false);
  };

  return (
    <div className="max-w-4xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-[var(--accent-gold)]" />
          <span className="text-xs font-bold uppercase text-[var(--accent-gold)]">
            Debate {idx + 1}/{DEBATE_TOPICS.length} · Tu rol asignado: {role}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono-num font-bold text-lg text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
            {formatSeconds(seconds)}
          </span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--accent-burgundy)] text-white text-xs font-bold cursor-pointer"
          >
            {running ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Pausar' : 'Iniciar 60s'}
          </button>
          <button
            type="button"
            onClick={randomize}
            className="px-3 py-1.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] text-xs font-bold cursor-pointer"
          >
            Nuevo tema al azar
          </button>
        </div>
      </div>

      <ArmenianToggleText
        es={`«${topic.statementEs}»`}
        hy={topic.statementHy}
        showSpeaker
        className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          onClick={() => setRole('A favor')}
          className={`rounded-xl p-4 border-2 cursor-pointer space-y-2 ${
            role === 'A favor'
              ? 'border-emerald-600 bg-emerald-500/10'
              : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)]'
          }`}
        >
          <div className="font-bold text-emerald-800 dark:text-emerald-300">Postura A FAVOR</div>
          {topic.proCards.map((c, i) => (
            <p key={i} className="text-sm">
              • {c}
            </p>
          ))}
        </div>

        <div
          onClick={() => setRole('En contra')}
          className={`rounded-xl p-4 border-2 cursor-pointer space-y-2 ${
            role === 'En contra'
              ? 'border-[var(--accent-burgundy)] bg-[var(--accent-burgundy)]/10'
              : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)]'
          }`}
        >
          <div className="font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
            Postura EN CONTRA
          </div>
          {topic.contraCards.map((c, i) => (
            <p key={i} className="text-sm">
              • {c}
            </p>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)] space-y-1.5">
        <div className="text-xs font-bold uppercase text-[var(--accent-gold)]">
          Conectores argumentativos útiles (B2–C1):
        </div>
        <div className="text-sm font-medium">{topic.usefulConnectors.join(' · ')}</div>
      </div>

      <VoiceRecorderBox
        compact
        onTranscribed={(t) => setArgumentText((p) => (p ? `${p} ${t}` : t))}
      />

      <textarea
        rows={3}
        value={argumentText}
        onChange={(e) => setArgumentText(e.target.value)}
        placeholder={`Defiende tu postura (${role}) usando al menos dos conectores...`}
        className="w-full p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-sm"
      />

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={argumentText.trim().length < 10}
          onClick={() => {
            setSaved(true);
            playTone('success');
            onWinReward(`Debate completado (${role})`, 35, 1);
          }}
          className="px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm disabled:opacity-45 cursor-pointer"
        >
          Completar ronda de debate
        </button>
        {saved && (
          <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            ¡Ronda de debate registrada! +35 XP
          </span>
        )}
      </div>
    </div>
  );
}

function buildShuffledGuessExpressions() {
  return shuffleArray(GUESS_EXPRESSION_ITEMS).map((item) => {
    const opts = shuffleOptions(item.options, item.correctIdx);
    return { ...item, options: opts.options, correctIdx: opts.correctIdx };
  });
}

/* ==================== JUEGO 13: ADIVINA LA EXPRESIÓN ==================== */
function AdivinaExpresionGame({ onWinReward }: GameCallbackProps) {
  const [deck, setDeck] = useState(() => buildShuffledGuessExpressions());
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const item = deck[idx % deck.length];

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
      <div className="text-xs font-mono-num font-bold uppercase text-[var(--accent-gold)]">
        Situación {idx + 1} de {deck.length}
      </div>

      <ArmenianToggleText
        es={item.situationEs}
        hy={item.situationHy}
        showSpeaker
        className="font-display text-2xl font-bold text-[var(--ink-primary)]"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {item.options.map((opt, i) => (
          <button
            key={opt}
            type="button"
            disabled={picked !== null}
            onClick={() => {
              setPicked(i);
              const ok = i === item.correctIdx;
              playTone(ok ? 'success' : 'error');
              if (ok) onWinReward(`Adivina la expresión: ${opt}`, 25, 1);
            }}
            className={`p-4 rounded-xl border-2 text-left font-bold cursor-pointer ${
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
        <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold">{item.explanationEs}</p>
          <button
            type="button"
            onClick={() => {
              if (idx + 1 >= deck.length) {
                setDeck(buildShuffledGuessExpressions());
                setIdx(0);
              } else {
                setIdx((n) => n + 1);
              }
              setPicked(null);
            }}
            className="px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
          >
            Siguiente situación
          </button>
        </div>
      )}
    </div>
  );
}

/* ==================== JUEGO 14: EL CAMINO DEL ÉXITO (40-SPACE BOARD) ==================== */
function CaminoExitoBoardGame({ onWinReward }: GameCallbackProps) {
  const [players, setPlayers] = useState<[number, number]>([0, 0]);
  const [twoPlayer, setTwoPlayer] = useState(true);
  const [turn, setTurn] = useState<0 | 1>(0);
  const [dice, setDice] = useState<number | null>(null);
  const [pendingSpace, setPendingSpace] = useState<number | null>(null);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [winner, setWinner] = useState<number | null>(null);
  const [log, setLog] = useState('¡Pulsa «Lanzar dado» para iniciar el recorrido por las 40 casillas de El Camino!');

  const rollDice = () => {
    if (winner !== null || pendingSpace !== null) return;
    const roll = 1 + Math.floor(Math.random() * 6);
    setDice(roll);
    playTone('click');
    const nextPos = Math.min(39, players[turn] + roll);
    const updated: [number, number] = [...players] as [number, number];
    updated[turn] = nextPos;
    setPlayers(updated);

    const sp = BOARD_SPACES[nextPos];
    if (sp.type === 'Meta') {
      setWinner(turn);
      setLog(`¡Jugador ${turn + 1} llegó a la Meta de El Camino!`);
      playTone('fanfare');
      onWinReward('Tablero El Camino del Éxito', 100, 3);
      return;
    }
    if (sp.type === 'Bonus (+2)') {
      const boosted = Math.min(39, nextPos + 2);
      updated[turn] = boosted;
      setPlayers([...updated] as [number, number]);
      setLog(`Jugador ${turn + 1} sacó ${roll} y cayó en Bonus (+2): avanza hasta la casilla ${boosted + 1}.`);
      playTone('success');
      if (twoPlayer) setTurn(turn === 0 ? 1 : 0);
      return;
    }
    if (sp.type === 'Turno extra') {
      setLog(`Jugador ${turn + 1} sacó ${roll} y obtuvo ¡Turno extra! Vuelve a tirar.`);
      playTone('success');
      return;
    }
    if (sp.type === 'Pierde turno') {
      setLog(`Jugador ${turn + 1} sacó ${roll} y cayó en Desconexión digital (pierde turno).`);
      playTone('error');
      if (twoPlayer) setTurn(turn === 0 ? 1 : 0);
      return;
    }

    setPendingSpace(nextPos);
    setAnswered(null);
    setLog(`Jugador ${turn + 1} avanzó ${roll} casillas hasta #${nextPos + 1} (${sp.type}).`);
  };

  const resolveTask = (ok: boolean) => {
    setAnswered(ok);
    playTone(ok ? 'success' : 'error');
    if (!ok) {
      const updated: [number, number] = [...players] as [number, number];
      updated[turn] = Math.max(0, updated[turn] - 1);
      setPlayers(updated);
      setLog(`Respuesta incorrecta: Jugador ${turn + 1} retrocede 1 casilla.`);
    } else {
      setLog(`¡Excelente! Jugador ${turn + 1} conserva la casilla.`);
      onWinReward('Casilla de El Camino superada', 15);
    }
    window.setTimeout(() => {
      setPendingSpace(null);
      setAnswered(null);
      if (twoPlayer) setTurn(turn === 0 ? 1 : 0);
    }, 900);
  };

  const resetBoard = () => {
    setPlayers([0, 0]);
    setTurn(0);
    setDice(null);
    setPendingSpace(null);
    setAnswered(null);
    setWinner(null);
    setLog('Nueva partida lista. ¡Lanza el dado!');
  };

  const activeSpace = pendingSpace !== null ? BOARD_SPACES[pendingSpace] : null;
  const shuffledSpaceOptions = useMemo(() => {
    if (!activeSpace?.options || activeSpace.correctIdx === undefined) return null;
    return shuffleOptions(activeSpace.options, activeSpace.correctIdx);
  }, [activeSpace, pendingSpace]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setTwoPlayer((t) => !t);
              resetBoard();
            }}
            className="px-3 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-xs font-bold cursor-pointer"
          >
            {twoPlayer ? '2 jugadores (Profesor / Estudiante)' : '1 jugador'}
          </button>
          <span className="text-sm font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
            Turno: Jugador {turn + 1}
          </span>
          <span className="text-xs font-mono-num text-[var(--ink-secondary)]">
            J1: casilla {players[0] + 1}/40 {twoPlayer ? `· J2: casilla ${players[1] + 1}/40` : ''}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pendingSpace !== null || winner !== null}
            onClick={rollDice}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm disabled:opacity-45 cursor-pointer"
          >
            <Dices className="w-4 h-4" />
            Lanzar dado {dice ? `(${dice})` : ''}
          </button>
          <button
            type="button"
            onClick={resetBoard}
            className="p-2.5 rounded-xl border border-[var(--border-hairline)] cursor-pointer"
            title="Reiniciar tablero"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="text-sm font-semibold text-[var(--ink-primary)]">{log}</p>

      {/* Active Task Modal Card */}
      {activeSpace && (
        <div className="rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--accent-gold)] p-5 space-y-4 shadow-md">
          <div className="text-xs font-bold uppercase text-[var(--accent-gold)]">
            Casilla #{activeSpace.index + 1} · {activeSpace.type} · Jugador {turn + 1}
          </div>
          <ArmenianToggleText
            es={activeSpace.promptEs}
            hy={activeSpace.promptHy}
            className="font-display text-xl font-bold"
          />
          {shuffledSpaceOptions ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {shuffledSpaceOptions.options.map((opt, i) => (
                <button
                  key={opt}
                  type="button"
                  disabled={answered !== null}
                  onClick={() => resolveTask(i === shuffledSpaceOptions.correctIdx)}
                  className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] hover:border-[var(--accent-gold)] font-semibold text-sm text-left cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => resolveTask(true)}
                className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold text-sm cursor-pointer"
              >
                Reto oral completado
              </button>
              <button
                type="button"
                onClick={() => resolveTask(false)}
                className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-sm font-semibold cursor-pointer"
              >
                Pasar (retrocede 1)
              </button>
            </div>
          )}
        </div>
      )}

      {/* 40-Space Grid Board */}
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 gap-2">
        {BOARD_SPACES.map((sp) => {
          const hasP1 = players[0] === sp.index;
          const hasP2 = twoPlayer && players[1] === sp.index;
          const isSpecial =
            sp.type === 'Inicio' ||
            sp.type === 'Meta' ||
            sp.type === 'Bonus (+2)' ||
            sp.type === 'Turno extra' ||
            sp.type === 'Pierde turno';
          return (
            <div
              key={sp.index}
              className={`rounded-xl p-2.5 border min-h-[76px] flex flex-col justify-between transition ${
                sp.type === 'Meta'
                  ? 'bg-[var(--accent-gold)] text-[#1f1115] border-[var(--accent-gold)] font-bold'
                  : isSpecial
                  ? 'bg-[var(--accent-burgundy)]/12 border-[var(--accent-burgundy)]/40'
                  : 'bg-[var(--surface-card)] border-[var(--border-hairline)]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono-num font-bold">
                <span>{sp.index + 1}</span>
                <div className="flex gap-1">
                  {hasP1 && (
                    <span className="w-5 h-5 rounded-full bg-[var(--accent-burgundy)] text-white flex items-center justify-center text-[10px]">
                      1
                    </span>
                  )}
                  {hasP2 && (
                    <span className="w-5 h-5 rounded-full bg-[var(--accent-orange)] text-white flex items-center justify-center text-[10px]">
                      2
                    </span>
                  )}
                </div>
              </div>
              <div className="text-[11px] font-semibold leading-tight mt-1">{sp.type}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== JUEGO 15: RETO DE 60 SEGUNDOS ==================== */
function Reto60SegundosGame({ onWinReward }: GameCallbackProps) {
  const [cat, setCat] = useState<string>('Todas');
  const [deck, setDeck] = useState(() => shuffleArray(SPRINT_QUESTIONS));
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!running || timeLeft <= 0) return;
    const t = window.setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          setFinished(true);
          playTone('fanfare');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, timeLeft]);

  useEffect(() => {
    if (finished && score > 0) {
      onWinReward(`Reto 60s (${score} aciertos)`, score * 8, score >= 10 ? 2 : 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const start = (category = cat) => {
    setCat(category);
    const pool =
      category === 'Todas'
        ? SPRINT_QUESTIONS
        : SPRINT_QUESTIONS.filter((q) => q.category === category);
    setDeck(shuffleArray(pool));
    setIdx(0);
    setTimeLeft(60);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
    setRunning(true);
  };

  const q = deck[idx % deck.length];
  const opts = useMemo(() => (q ? shuffleArray(q.options.map((o, i) => ({ o, ok: i === q.correctIdx }))) : []), [q, idx]);

  const answer = (ok: boolean) => {
    if (!running) return;
    if (ok) {
      playTone('success');
      setScore((s) => s + 1);
      setStreak((st) => {
        const next = st + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      playTone('error');
      setStreak(0);
    }
    setIdx((i) => i + 1);
  };

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap gap-1.5">
          {['Todas', 'Vocabulario', 'Gramática', 'Comprensión', 'Expresiones', 'Traducción'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => start(c)}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                cat === c ? 'bg-[var(--accent-burgundy)] text-white' : 'bg-[var(--surface-subtle)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 font-mono-num font-bold text-sm">
          <span className="inline-flex items-center gap-1 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] text-lg">
            <Timer className="w-4 h-4" />
            {timeLeft}s
          </span>
          <span>Aciertos: {score}</span>
          <span>Racha: {streak}</span>
        </div>
      </div>

      {!running && !finished ? (
        <div className="py-10 text-center space-y-4">
          <h3 className="font-display text-3xl font-bold">¿Cuántas preguntas aciertas en 60 segundos?</h3>
          <p className="text-[var(--ink-secondary)]">
            Responde tan rápido como puedas sobre vocabulario, gramática, expresiones y comprensión de la entrevista.
          </p>
          <button
            type="button"
            onClick={() => start(cat)}
            className="px-6 py-3 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold cursor-pointer"
          >
            Empezar cronómetro (60 s)
          </button>
        </div>
      ) : finished ? (
        <div className="py-8 text-center space-y-4">
          <h3 className="font-display text-3xl font-bold">¡Tiempo terminado!</h3>
          <p className="text-xl font-mono-num font-bold text-[var(--accent-gold)]">
            {score} aciertos · Mejor racha: {bestStreak}
          </p>
          <button
            type="button"
            onClick={() => start(cat)}
            className="px-6 py-3 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold cursor-pointer"
          >
            Superar mi récord
          </button>
        </div>
      ) : (
        q && (
          <div className="space-y-4">
            <div className="text-xs font-bold uppercase text-[var(--accent-gold)]">{q.category}</div>
            <h3 className="font-display text-2xl font-bold">{q.q}</h3>
            <div className="grid grid-cols-1 gap-2.5">
              {opts.map((opt) => (
                <button
                  key={opt.o}
                  type="button"
                  onClick={() => answer(opt.ok)}
                  className="p-4 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--surface-subtle)] hover:border-[var(--accent-gold)] font-semibold text-left cursor-pointer"
                >
                  {opt.o}
                </button>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}

/* ==================== JUEGO 16: LA CANCIÓN MISTERIOSA (7 SONGS) ==================== */
function CancionMisteriosaGame({ onWinReward }: GameCallbackProps) {
  const [songs, setSongs] = useState(() => shuffleArray(MYSTERY_SONGS));
  const [idx, setIdx] = useState(0);
  const [cluesShown, setCluesShown] = useState(1);
  const [picked, setPicked] = useState<string | null>(null);

  const song = songs[idx % songs.length];
  const songChoices = useMemo(() => shuffleArray(MYSTERY_SONGS.map((s) => s.title)), [song.title]);

  const guess = (title: string) => {
    if (picked) return;
    setPicked(title);
    const ok = title === song.title;
    playTone(ok ? 'success' : 'error');
    if (ok) onWinReward(`Canción misteriosa: ${song.title}`, 40 - cluesShown * 5, 1);
  };

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
        <span className="inline-flex items-center gap-2 text-xs font-mono-num font-bold uppercase text-[var(--accent-gold)]">
          <Music2 className="w-4 h-4" />
          Canción misteriosa {idx + 1} de {songs.length}
        </span>
        {cluesShown < 3 && !picked && (
          <button
            type="button"
            onClick={() => setCluesShown((c) => Math.min(3, c + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] text-xs font-bold cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
            Revelar pista {cluesShown + 1}
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {song.cluesEs.slice(0, cluesShown).map((cl, i) => (
          <div key={i} className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)]">
            <span className="text-xs font-bold uppercase text-[var(--accent-gold)] mr-2">
              Pista {i + 1}:
            </span>
            <span className="font-medium">{cl}</span>
          </div>
        ))}
        <div className="text-sm font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] px-1">
          {song.clueHy}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {songChoices.map((t) => (
          <button
            key={t}
            type="button"
            disabled={picked !== null}
            onClick={() => guess(t)}
            className={`p-3.5 rounded-xl border-2 font-bold text-sm cursor-pointer ${
              picked !== null
                ? t === song.title
                  ? 'bg-emerald-500/15 border-emerald-600'
                  : picked === t
                  ? 'bg-red-500/15 border-red-600'
                  : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] opacity-55'
                : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {picked && (
        <div className="rounded-xl bg-[var(--surface-subtle)] p-4 border border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold">
              {picked === song.title ? `¡Correcto! Es «${song.title}».` : `Era «${song.title}».`}
            </div>
            <p className="text-sm text-[var(--ink-secondary)] mt-0.5">{song.factEs}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (idx + 1 >= songs.length) {
                setSongs(shuffleArray(MYSTERY_SONGS));
                setIdx(0);
              } else {
                setIdx((n) => n + 1);
              }
              setCluesShown(1);
              setPicked(null);
            }}
            className="px-4 py-2 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm cursor-pointer"
          >
            Siguiente canción
          </button>
        </div>
      )}
    </div>
  );
}

/* ==================== JUEGO 17: EL PSICÓLOGO DE LAS PALABRAS ==================== */
function PsicologoPalabrasGame({ onWinReward }: GameCallbackProps) {
  const [cases, setCases] = useState(() => shuffleArray(PSYCHOLOGIST_CASES));
  const [idx, setIdx] = useState(0);
  const [advice, setAdvice] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [aiEval, setAiEval] = useState<AiEvaluationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const item = cases[idx % cases.length];

  const handleSubmit = () => {
    if (advice.trim().length < 10) return;
    setSubmitted(true);
    playTone('success');
    onWinReward(`Consejo a ${item.patientName}`, 35, 1);
  };

  const handleAiCheck = async () => {
    if (advice.trim().length < 10) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `Consejo empático para ${item.patientName}: ${item.situationEs}`,
          answer: advice.trim(),
          requiredGrammar: item.requiredGrammar,
          mode: 'psicologo_palabras',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo evaluar.');
      setAiEval(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'El análisis con IA no está disponible ahora. Revisa el consejo modelo.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
        <span className="inline-flex items-center gap-2 text-xs font-mono-num font-bold uppercase text-[var(--accent-gold)]">
          <HeartHandshake className="w-4 h-4" />
          Consulta {idx + 1} de {PSYCHOLOGIST_CASES.length} · {item.patientName}
        </span>
        <button
          type="button"
          onClick={() => {
            if (idx + 1 >= cases.length) {
              setCases(shuffleArray(PSYCHOLOGIST_CASES));
              setIdx(0);
            } else {
              setIdx((n) => n + 1);
            }
            setAdvice('');
            setSubmitted(false);
            setAiEval(null);
            setError(null);
          }}
          className="px-3.5 py-1.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] text-xs font-bold cursor-pointer"
        >
          Siguiente consulta
        </button>
      </div>

      <div className="rounded-xl bg-[var(--surface-subtle)] p-5 border border-[var(--border-hairline)] space-y-2">
        <ArmenianToggleText
          es={item.situationEs}
          hy={item.situationHy}
          showSpeaker
          className="font-display text-xl font-bold text-[var(--ink-primary)]"
        />
      </div>

      <div className="text-sm space-y-1">
        <div>
          <strong className="text-[var(--accent-gold)]">Estructura objetivo:</strong> {item.requiredGrammar}
        </div>
        <div className="text-[var(--ink-secondary)]">
          Inicio sugerido: <em>«{item.exampleStarter}»</em>
        </div>
      </div>

      <textarea
        rows={3}
        value={advice}
        onChange={(e) => setAdvice(e.target.value)}
        placeholder="Escribe tu consejo empático usando la estructura gramatical indicada..."
        className="w-full p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)]"
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={advice.trim().length < 10}
          onClick={handleSubmit}
          className="px-5 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm disabled:opacity-45 cursor-pointer"
        >
          Dar consejo y ver ejemplo
        </button>
        <button
          type="button"
          disabled={loading || advice.trim().length < 10}
          onClick={handleAiCheck}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm disabled:opacity-45 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Revisar gramática con IA
        </button>
      </div>

      {submitted && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-600/40 p-4 text-sm space-y-1">
          <div className="font-bold text-emerald-800 dark:text-emerald-300">Consejo modelo:</div>
          <p>{item.sampleResponseEs}</p>
        </div>
      )}

      {error && <p className="text-sm text-[var(--ink-secondary)]">{error}</p>}

      {aiEval && (
        <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-4 text-sm space-y-2">
          <div>
            <strong className="text-[var(--accent-gold)]">Corrección: </strong>
            {aiEval.grammarCorrection}
          </div>
          <div>
            <strong className="text-[var(--accent-gold)]">Versión natural: </strong>
            {aiEval.naturalVersion}
          </div>
          <div className="font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
            {aiEval.armenianExplanation}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== UNIFIED GAMES SECTION (17 GAMES HUB) ==================== */
interface GameMeta {
  id: string;
  num: number;
  title: string;
  subtitle: string;
  category: 'Concursos' | 'Gramática' | 'Vocabulario' | 'Conversación y Audio';
}

const GAMES_CATALOG: GameMeta[] = [
  { id: 'millonario', num: 1, title: '¿Quién quiere ser millonario?', subtitle: '15 niveles, 3 comodines y presentador virtual', category: 'Concursos' },
  { id: 'pasapalabra', num: 2, title: 'Pasapalabra (Rosco A–Z + Ñ)', subtitle: 'Rosco circular de 27 letras, 1 o 2 jugadores', category: 'Concursos' },
  { id: 'ruleta', num: 3, title: 'La ruleta de palabras', subtitle: 'Gira la ruleta y descubre citas reales de Álvaro', category: 'Concursos' },
  { id: 'detective', num: 4, title: 'Detective gramatical', subtitle: 'Detecta el fallo, corrígelo y justifica la regla', category: 'Gramática' },
  { id: 'escape', num: 5, title: 'Escape Room — El estudio musical', subtitle: '6 objetos interactivos y código maestro de salida', category: 'Concursos' },
  { id: 'memory', num: 6, title: 'Memory (5 modos)', subtitle: 'Armenio, expresiones, gramática, entrevista y sinónimos', category: 'Vocabulario' },
  { id: 'maquina', num: 7, title: 'La máquina del tiempo', subtitle: 'Transforma frases a través de 8 tiempos verbales', category: 'Gramática' },
  { id: 'subjuntivo', num: 8, title: 'El desafío del subjuntivo', subtitle: '9 niveles temáticos + producción propia', category: 'Gramática' },
  { id: 'construye', num: 9, title: 'Construye la frase', subtitle: 'Ordena las palabras de frases auténticas con cronómetro', category: 'Gramática' },
  { id: 'entrevistador', num: 10, title: 'El entrevistador', subtitle: 'Entrevista interactiva con IA y modo inverso', category: 'Conversación y Audio' },
  { id: 'quedijo', num: 11, title: '¿Qué dijo Álvaro?', subtitle: 'Escucha clips reales de YouTube y acierta la cita', category: 'Conversación y Audio' },
  { id: 'batalla', num: 12, title: 'Batalla de opiniones', subtitle: 'Debate cronometrado A favor vs En contra', category: 'Conversación y Audio' },
  { id: 'expresion', num: 13, title: 'Adivina la expresión', subtitle: 'Asocia situaciones cotidianas con giros coloquiales', category: 'Vocabulario' },
  { id: 'tablero', num: 14, title: 'El camino del éxito', subtitle: 'Juego de mesa de 40 casillas con dado y retos', category: 'Concursos' },
  { id: 'sprint', num: 15, title: 'Reto de 60 segundos', subtitle: 'Velocidad máxima en 5 categorías y rachas', category: 'Concursos' },
  { id: 'cancion', num: 16, title: 'La canción misteriosa', subtitle: 'Adivina las 7 canciones de Álvaro con pistas', category: 'Vocabulario' },
  { id: 'psicologo', num: 17, title: 'El psicólogo de las palabras', subtitle: 'Da consejos vitales usando estructuras B2–C1', category: 'Conversación y Audio' },
];

export function GamesSection({
  onRecordResult,
}: {
  onRecordResult: (params: {
    id: string;
    section: string;
    title: string;
    correct: boolean;
    xp?: number;
    stars?: number;
  }) => void;
}) {
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState<string>('Todos');

  const handleWinReward = (title: string, xp: number, stars = 0) => {
    onRecordResult({
      id: `game_${activeGameId}_${Date.now()}`,
      section: 'Juegos',
      title,
      correct: true,
      xp,
      stars,
    });
  };

  const activeMeta = GAMES_CATALOG.find((g) => g.id === activeGameId);

  if (activeGameId && activeMeta) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
          <div>
            <button
              type="button"
              onClick={() => setActiveGameId(null)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] hover:underline mb-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver a los 17 juegos
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
              Juego {activeMeta.num}: {activeMeta.title}
            </h1>
            <p className="text-sm text-[var(--ink-secondary)]">{activeMeta.subtitle}</p>
          </div>
        </div>

        {activeGameId === 'millonario' && <MillonarioGame onWinReward={handleWinReward} />}
        {activeGameId === 'pasapalabra' && <PasapalabraGame onWinReward={handleWinReward} />}
        {activeGameId === 'ruleta' && <RuletaGame onWinReward={handleWinReward} />}
        {activeGameId === 'detective' && <DetectiveGame onWinReward={handleWinReward} />}
        {activeGameId === 'escape' && <EscapeRoomGame onWinReward={handleWinReward} />}
        {activeGameId === 'memory' && <MemoryGame onWinReward={handleWinReward} />}
        {activeGameId === 'maquina' && <TimeMachineGame onWinReward={handleWinReward} />}
        {activeGameId === 'subjuntivo' && <SubjuntivoGame onWinReward={handleWinReward} />}
        {activeGameId === 'construye' && <ConstruyeFraseGame onWinReward={handleWinReward} />}
        {activeGameId === 'entrevistador' && <EntrevistadorGame onWinReward={handleWinReward} />}
        {activeGameId === 'quedijo' && <QueDijoAlvaroGame onWinReward={handleWinReward} />}
        {activeGameId === 'batalla' && <BatallaOpinionesGame onWinReward={handleWinReward} />}
        {activeGameId === 'expresion' && <AdivinaExpresionGame onWinReward={handleWinReward} />}
        {activeGameId === 'tablero' && <CaminoExitoBoardGame onWinReward={handleWinReward} />}
        {activeGameId === 'sprint' && <Reto60SegundosGame onWinReward={handleWinReward} />}
        {activeGameId === 'cancion' && <CancionMisteriosaGame onWinReward={handleWinReward} />}
        {activeGameId === 'psicologo' && <PsicologoPalabrasGame onWinReward={handleWinReward} />}
      </div>
    );
  }

  const visibleGames = GAMES_CATALOG.filter(
    (g) => catFilter === 'Todos' || g.category === catFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)]">
            <Gamepad2 className="w-4 h-4" />
            <span>Arcade lingüístico · 17 juegos interactivos originales (+ Duelo en el menú)</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] mt-1">
            Juegos para dominar el español real
          </h1>
          <p className="text-[var(--ink-secondary)] mt-1">
            Concursos, tablero de 40 casillas, escape room musical, rosco de 27 letras y retos de debate diseñados para practicar solo o en clase online.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['Todos', 'Concursos', 'Gramática', 'Vocabulario', 'Conversación y Audio'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                catFilter === c
                  ? 'bg-[var(--accent-burgundy)] text-white'
                  : 'bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:border-[var(--accent-gold)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleGames.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              playTone('click');
              setActiveGameId(g.id);
            }}
            className="group text-left rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:border-[var(--accent-gold)] p-5 space-y-2.5 transition-all hover:shadow-md cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-mono-num font-bold">
              <span className="text-[var(--accent-gold)]">
                JUEGO {String(g.num).padStart(2, '0')}
              </span>
              <span className="text-[var(--ink-secondary)]">{g.category}</span>
            </div>
            <h3 className="font-display text-xl font-bold text-[var(--ink-primary)] group-hover:text-[var(--accent-burgundy)] dark:group-hover:text-[var(--accent-gold)] transition-colors">
              {g.title}
            </h3>
            <p className="text-sm text-[var(--ink-secondary)]">{g.subtitle}</p>
            <div className="pt-1 text-xs font-bold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
              Jugar ahora →
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
