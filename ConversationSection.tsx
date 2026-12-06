import React, { useState, useMemo, useEffect } from 'react';
import {
  MessageSquareText,
  Sparkles,
  Loader2,
  Send,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  RotateCcw,
  Volume2,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import type { AiEvaluationResult, ConversationPrompt } from './types';
import { CONVERSATION_PROMPTS, CONVERSATION_THEMES } from './dataConversation';
import { ArmenianToggleText, VoiceRecorderBox } from './ArmenianHelpers';
import { shuffleArray, speakSpanish } from './useProgress';

interface ConversationSectionProps {
  onRecordResult: (params: {
    id: string;
    section: string;
    title: string;
    correct: boolean;
    xp?: number;
  }) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  textEs: string;
  textHy?: string;
  tipEs?: string;
}

export function ConversationSection({ onRecordResult }: ConversationSectionProps) {
  const [mode, setMode] = useState<'guiada' | 'libre'>('guiada');

  // --- Guided 64 Prompts State ---
  const [themeFilter, setThemeFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'B1' | 'B2' | 'C1'>('all');
  const [shuffled, setShuffled] = useState(false);
  const [seed, setSeed] = useState(0);
  const [index, setIndex] = useState(0);

  const [answerText, setAnswerText] = useState('');
  const [attemptSubmitted, setAttemptSubmitted] = useState(false);
  const [aiResult, setAiResult] = useState<AiEvaluationResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const filteredPrompts = useMemo(() => {
    const list = CONVERSATION_PROMPTS.filter((p) => {
      if (themeFilter !== 'all' && p.theme !== themeFilter) return false;
      if (levelFilter !== 'all' && p.level !== levelFilter) return false;
      return true;
    });
    return shuffled ? shuffleArray(list) : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeFilter, levelFilter, shuffled, seed]);

  const prompt: ConversationPrompt | undefined = filteredPrompts[index];

  useEffect(() => {
    setIndex(0);
  }, [themeFilter, levelFilter, shuffled]);

  useEffect(() => {
    setAnswerText('');
    setAttemptSubmitted(false);
    setAiResult(null);
    setAiError(null);
  }, [prompt?.id, seed]);

  const handleSubmitAttempt = () => {
    if (!prompt || answerText.trim().length < 6) return;
    setAttemptSubmitted(true);
    onRecordResult({
      id: `conv_${prompt.id}`,
      section: 'Conversación',
      title: `${prompt.theme} (${prompt.level})`,
      correct: true,
      xp: 30,
    });
  };

  const handleEvaluateWithAI = async () => {
    if (!prompt || answerText.trim().length < 6) return;
    if (!attemptSubmitted) handleSubmitAttempt();
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/ai/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: prompt.questionEs,
          answer: answerText.trim(),
          requiredGrammar: prompt.grammarFocus,
          mode: 'conversacion',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo completar la evaluación.');
      setAiResult(data);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'El análisis con IA no está disponible en este momento. Puedes comparar tu respuesta con la respuesta modelo desbloqueada.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  // --- Free Conversation Mode State ---
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      textEs:
        '¡Hola! Me apetece cien por cien charlar contigo en español sobre los temas de la entrevista de Álvaro Soler: música, familia, idiomas, fama, creatividad o equilibrio vital. ¿Sobre qué tema te gustaría empezar hoy?',
      textHy:
        'Բարև։ Ես հարյուր տոկոսով պատրաստ եմ զրուցել քեզ հետ իսպաներենով Ալվարո Սոլերի հարցազրույցի թեմաների շուրջ՝ երաժշտություն, ընտանիք, լեզուներ, փառք, ստեղծագործականություն կամ կյանքի հավասարակշռություն։ Ո՞ր թեմայից կուզես սկսել այսօր։',
      tipEs: 'Prueba a usar expresiones de la entrevista como «a partir de ahí», «cien por cien» o «me apetece».',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const sendFreeChat = async (textOverride?: string) => {
    const content = (textOverride ?? chatInput).trim();
    if (!content || chatLoading) return;
    setChatError(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      textEs: content,
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'free_conversation',
          history: nextHistory.map((m) => ({ sender: m.sender, text: m.textEs })),
          message: content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo obtener respuesta.');
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          sender: 'ai',
          textEs: data.replyEs || '¡Qué reflexión tan interesante! ¿Podrías contarme un poco más?',
          textHy: data.replyHy || '',
          tipEs: data.languageTipEs || '',
        },
      ]);
      onRecordResult({
        id: `conv_free_${Date.now()}`,
        section: 'Conversación',
        title: 'Turno en conversación libre',
        correct: true,
        xp: 20,
      });
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : 'El servicio de conversación con IA no está disponible ahora. Puedes practicar con las 64 preguntas guiadas.'
      );
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-gold)]">
            <MessageSquareText className="w-4 h-4" />
            <span>Expresión oral y escrita · {CONVERSATION_PROMPTS.length} preguntas abiertas en 13 temas</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink-primary)] mt-1">
            Laboratorio de conversación y voz
          </h1>
          <p className="text-[var(--ink-secondary)] mt-1">
            Responde por escrito o con tu micrófono. Aquí nunca se juzga tu opinión personal como correcta o incorrecta: solo trabajamos tu gramática, vocabulario y naturalidad en español.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('guiada')}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
              mode === 'guiada'
                ? 'bg-[var(--accent-burgundy)] text-white'
                : 'bg-[var(--surface-card)] border border-[var(--border-hairline)]'
            }`}
          >
            Preguntas guiadas ({CONVERSATION_PROMPTS.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('libre')}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
              mode === 'libre'
                ? 'bg-[var(--accent-burgundy)] text-white'
                : 'bg-[var(--surface-card)] border border-[var(--border-hairline)]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Conversación libre con IA
          </button>
        </div>
      </div>

      {mode === 'guiada' ? (
        <div className="space-y-5">
          {/* Theme & Level Filters */}
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setThemeFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  themeFilter === 'all'
                    ? 'bg-[var(--accent-burgundy)] text-white'
                    : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--accent-gold)]/20'
                }`}
              >
                Todos los temas (13)
              </button>
              {CONVERSATION_THEMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setThemeFilter(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    themeFilter === t
                      ? 'bg-[var(--accent-burgundy)] text-white'
                      : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--accent-gold)]/20'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
              <div className="flex items-center gap-1.5">
                {(['all', 'B1', 'B2', 'C1'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      levelFilter === lvl
                        ? 'bg-[var(--accent-gold)] text-[#1f1115]'
                        : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {lvl === 'all' ? 'B1–C1' : lvl}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setShuffled((s) => !s);
                  setSeed((n) => n + 1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-bold cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Barajar preguntas
              </button>
            </div>
          </div>

          {prompt && (
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] p-6 space-y-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                <div className="text-xs font-mono-num font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                  Pregunta {index + 1} de {filteredPrompts.length} · {prompt.theme} · Nivel {prompt.level}
                </div>
                <div className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Foco gramatical sugerido: {prompt.grammarFocus}
                </div>
              </div>

              {/* Open Question (clickable for Armenian) */}
              <ArmenianToggleText
                es={prompt.questionEs}
                hy={prompt.questionHy}
                showSpeaker
                className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] leading-snug"
              />

              {/* Recommended expressions to try */}
              <div className="text-sm text-[var(--ink-secondary)]">
                <span className="font-semibold text-[var(--ink-primary)]">
                  Expresiones recomendadas para incluir:
                </span>{' '}
                {prompt.recommendedExpressions.join(' · ')}
              </div>

              {/* Voice Recorder */}
              <VoiceRecorderBox
                onTranscribed={(transcript) =>
                  setAnswerText((prev) => (prev ? `${prev} ${transcript}` : transcript))
                }
              />

              {/* Text Answer Box */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[var(--ink-primary)] block">
                  Tu respuesta en español (puedes escribirla o dictarla con el micrófono):
                </label>
                <textarea
                  rows={4}
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Expresa tu opinión personal con libertad en 3–5 frases..."
                  className="w-full p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-gold)]"
                />
              </div>

              {/* Submit / AI Evaluate / Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={answerText.trim().length < 6}
                    onClick={handleSubmitAttempt}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] font-bold text-sm hover:brightness-105 disabled:opacity-45 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Guardar intento y ver modelo
                  </button>

                  <button
                    type="button"
                    disabled={aiLoading || answerText.trim().length < 6}
                    onClick={handleEvaluateWithAI}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm hover:bg-[var(--accent-burgundy-hover)] disabled:opacity-45 cursor-pointer"
                  >
                    {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {aiLoading ? 'Analizando español...' : 'Evaluar mi respuesta con IA'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAnswerText('');
                      setAttemptSubmitted(false);
                      setAiResult(null);
                      setAiError(null);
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
                    disabled={index === 0}
                    onClick={() => setIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={index >= filteredPrompts.length - 1}
                    onClick={() => setIndex((i) => Math.min(filteredPrompts.length - 1, i + 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-[var(--accent-gold)] text-[#1f1115] text-sm font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Siguiente
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Model Answer — Strictly Unlocked ONLY After Student Attempt */}
              {!attemptSubmitted ? (
                <div className="rounded-xl border border-dashed border-[var(--border-hairline)] p-4 flex items-center gap-3 text-sm text-[var(--ink-secondary)]">
                  <Lock className="w-4 h-4 text-[var(--accent-gold)] shrink-0" />
                  <span>
                    La respuesta modelo en español y armenio se desbloqueará automáticamente cuando envíes tu propio intento.
                  </span>
                </div>
              ) : (
                <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--accent-gold)]/45 p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs uppercase font-bold tracking-wider text-[var(--accent-gold)]">
                      <Unlock className="w-4 h-4" />
                      Respuesta modelo de referencia (clic para ver armenio)
                    </div>
                    <button
                      type="button"
                      onClick={() => speakSpanish(prompt.modelAnswerEs)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      Escuchar modelo
                    </button>
                  </div>
                  <ArmenianToggleText
                    es={prompt.modelAnswerEs}
                    hy={prompt.modelAnswerHy}
                    defaultOpen
                    className="text-base text-[var(--ink-primary)] leading-relaxed"
                  />
                </div>
              )}

              {aiError && (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/35 p-4 text-sm text-[var(--ink-primary)]">
                  {aiError}
                </div>
              )}

              {/* Rich AI Pedagogical Feedback */}
              {aiResult && (
                <div className="rounded-2xl bg-[var(--surface-subtle)] border-2 border-[var(--accent-burgundy)]/40 dark:border-[var(--accent-gold)]/40 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)]">
                    <div className="font-display text-xl font-bold text-[var(--ink-primary)]">
                      Análisis lingüístico personalizado
                    </div>
                    <div className="flex items-center gap-4 text-sm font-mono-num font-bold">
                      <span>Gramática: {aiResult.scoreGrammar}/10</span>
                      <span>Léxico y fluidez: {aiResult.scoreVocab}/10</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="rounded-xl bg-[var(--surface-card)] p-4 border border-[var(--border-hairline)] space-y-1">
                      <div className="font-bold text-[var(--accent-gold)]">Corrección gramatical</div>
                      <p>{aiResult.grammarCorrection}</p>
                    </div>
                    <div className="rounded-xl bg-[var(--surface-card)] p-4 border border-[var(--border-hairline)] space-y-1">
                      <div className="font-bold text-[var(--accent-gold)]">Vocabulario y coherencia</div>
                      <p>{aiResult.vocabularyAnalysis}</p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[var(--surface-card)] p-4 border border-[var(--border-hairline)] space-y-1.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">
                        Versión más natural (respetando tu opinión)
                      </span>
                      <button
                        type="button"
                        onClick={() => speakSpanish(aiResult.naturalVersion)}
                        className="p-1 text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-base font-medium text-[var(--ink-primary)]">
                      {aiResult.naturalVersion}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[var(--surface-card)] p-4 border border-[var(--border-hairline)] space-y-1">
                    <div className="text-xs font-bold uppercase text-[var(--accent-gold)]">
                      Բացատրություն հայերենով
                    </div>
                    <p className="text-sm font-armenian text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] leading-relaxed">
                      {aiResult.armenianExplanation}
                    </p>
                  </div>

                  {aiResult.interviewExpressions?.length > 0 && (
                    <div className="text-sm">
                      <span className="font-bold text-[var(--ink-primary)]">
                        Expresiones de la entrevista que encajan en tu respuesta:
                      </span>{' '}
                      {aiResult.interviewExpressions.join(' · ')}
                    </div>
                  )}

                  <div className="rounded-xl bg-[var(--accent-burgundy)]/8 dark:bg-[var(--accent-gold)]/10 p-4 border border-[var(--accent-gold)]/40 space-y-1.5">
                    <div className="text-xs font-bold uppercase text-[var(--accent-gold)]">
                      Pregunta de seguimiento para continuar hablando
                    </div>
                    <ArmenianToggleText
                      es={aiResult.followUpQuestion}
                      hy={aiResult.followUpQuestionHy}
                      showSpeaker
                      className="font-semibold text-[var(--ink-primary)]"
                    />
                  </div>

                  <div className="flex items-center gap-2 text-sm text-[var(--ink-secondary)]">
                    <BookOpen className="w-4 h-4 text-[var(--accent-gold)]" />
                    <span>
                      Tema recomendado para repasar:{' '}
                      <strong className="text-[var(--ink-primary)]">
                        {aiResult.recommendedGrammarTopic}
                      </strong>
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* ================= FREE CONVERSATION MODE ================= */
        <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] overflow-hidden flex flex-col max-w-4xl mx-auto shadow-sm">
          <div className="p-4 border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)] flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                Conversación libre sobre El Camino
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Haz clic en cualquier mensaje del compañero de práctica para desplegar su traducción al armenio.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChatMessages((prev) => prev.slice(0, 1))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar chat
            </button>
          </div>

          <div className="p-5 space-y-4 max-h-[480px] overflow-y-auto">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-4 space-y-2 ${
                    msg.sender === 'user'
                      ? 'bg-[var(--accent-burgundy)] text-white'
                      : 'bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-[var(--ink-primary)]'
                  }`}
                >
                  {msg.sender === 'ai' ? (
                    <>
                      <ArmenianToggleText
                        es={msg.textEs}
                        hy={msg.textHy || ''}
                        showSpeaker
                        className="text-base leading-relaxed"
                      />
                      {msg.tipEs && (
                        <div className="text-xs text-[var(--ink-secondary)] pt-1 border-t border-[var(--border-hairline)]">
                          Consejo de español: {msg.tipEs}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-base leading-relaxed">{msg.textEs}</p>
                  )}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex items-center gap-2 text-sm text-[var(--ink-secondary)]">
                <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-gold)]" />
                Pensando una respuesta en español...
              </div>
            )}
          </div>

          <div className="p-4 border-t border-[var(--border-hairline)] space-y-3 bg-[var(--surface-subtle)]/40">
            {chatError && (
              <div className="text-sm text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)] bg-[var(--surface-card)] p-3 rounded-xl border border-[var(--border-hairline)]">
                {chatError}
              </div>
            )}
            <VoiceRecorderBox
              compact
              onTranscribed={(t) => setChatInput((prev) => (prev ? `${prev} ${t}` : t))}
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') sendFreeChat();
                }}
                placeholder="Escribe tu respuesta en español..."
                className="flex-1 px-4 py-3 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
              />
              <button
                type="button"
                disabled={chatLoading || !chatInput.trim()}
                onClick={() => sendFreeChat()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--accent-burgundy)] text-white font-bold text-sm hover:bg-[var(--accent-burgundy-hover)] disabled:opacity-45 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
