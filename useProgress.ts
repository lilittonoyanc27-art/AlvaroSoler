import { useState, useEffect, useCallback } from 'react';
import type { ProgressState, SavedVocabItem, MistakeRecord } from './types';

const STORAGE_KEY = 'alvaro_soler_el_camino_progress_v1';

export const LEVELS = [
  { level: 1, name: 'Explorador', minXp: 0 },
  { level: 2, name: 'Aprendiz', minXp: 250 },
  { level: 3, name: 'Detective del español', minXp: 650 },
  { level: 4, name: 'Experto en gramática', minXp: 1200 },
  { level: 5, name: 'Maestro de la conversación', minXp: 2000 },
  { level: 6, name: 'Estrella del español', minXp: 3200 },
] as const;

export const ACHIEVEMENT_META: Record<
  string,
  { title: string; descEs: string; descHy: string }
> = {
  primer_paso: {
    title: 'Primer paso en El Camino',
    descEs: 'Completaste tu primera actividad interactiva.',
    descHy: 'Դու ավարտեցիր քո առաջին ինտերակտիվ առաջադրանքը։',
  },
  coleccionista: {
    title: 'Coleccionista de español real',
    descEs: 'Guardaste al menos 5 palabras o expresiones en tu diccionario personal.',
    descHy: 'Պահպանեցիր առնվազն 5 բառ կամ արտահայտություն քո անձնական բառարանում։',
  },
  oido_fino: {
    title: 'Oído musical',
    descEs: 'Resolviste 10 actividades de comprensión o ejercicios.',
    descHy: 'Լուծեցիր 10 լսողական կամ քերականական առաջադրանք։',
  },
  detective_subjuntivo: {
    title: 'Dominio del subjuntivo',
    descEs: 'Alcanzaste 500 puntos XP practicando español.',
    descHy: 'Հավաքեցիր 500 XP միավոր՝ իսպաներեն պարապելով։',
  },
  orador_valiente: {
    title: 'Voz propia',
    descEs: 'Practicaste la expresión oral o escrita en Conversación.',
    descHy: 'Պարապեցիր բանավոր կամ գրավոր խոսք «Զրույց» բաժնում։',
  },
  campeon_juegos: {
    title: 'Alma de escenario',
    descEs: 'Ganaste estrellas en los juegos interactivos.',
    descHy: 'Վաստակեցիր աստղեր ինտերակտիվ խաղերում։',
  },
  graduado_camino: {
    title: 'Graduado de El Camino',
    descEs: 'Completaste el examen final con al menos 70 % de acierto.',
    descHy: 'Հանձնեցիր վերջնական քննությունը առնվազն 70% արդյունքով։',
  },
};

const DEFAULT_PROGRESS: ProgressState = {
  xp: 0,
  stars: 0,
  correctCount: 0,
  incorrectCount: 0,
  studySeconds: 0,
  completedIds: [],
  achievements: [],
  savedVocab: [],
  mistakes: [],
  history: [],
  studentName: '',
  examBestScore: null,
};

export function getLevelInfo(xp: number) {
  let current: (typeof LEVELS)[number] = LEVELS[0];
  let next: (typeof LEVELS)[number] | null = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] ?? null;
    }
  }
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, progressPct };
}

export function playTone(kind: 'success' | 'error' | 'click' | 'fanfare') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes =
      kind === 'success'
        ? [523.25, 659.25]
        : kind === 'error'
        ? [280, 220]
        : kind === 'fanfare'
        ? [523.25, 659.25, 783.99, 1046.5]
        : [440];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'error' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);
      gain.gain.setValueAtTime(0.06, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.19);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.21);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

export function speakSpanish(text: string, rate = 0.95) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-ES';
    utter.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const esVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('es-es')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('es'));
    if (esVoice) utter.voice = esVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore synthesis errors
  }
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface ShuffledOptions {
  options: string[];
  correctIdx: number;
}

export function shuffleOptions(options: readonly string[], correctIdx: number): ShuffledOptions {
  const indexed = options.map((text, idx) => ({ text, isCorrect: idx === correctIdx }));
  const shuffled = shuffleArray(indexed);
  return {
    options: shuffled.map((item) => item.text),
    correctIdx: shuffled.findIndex((item) => item.isCorrect),
  };
}

export function normalizeSpanish(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:«»"'()—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      return { ...DEFAULT_PROGRESS, ...parsed };
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  // Study timer ticks every 5 seconds while tab is visible
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setProgress((prev) => ({ ...prev, studySeconds: prev.studySeconds + 5 }));
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const recordResult = useCallback(
    (params: {
      id: string;
      section: string;
      title: string;
      correct: boolean;
      xp?: number;
      stars?: number;
      mistake?: Omit<MistakeRecord, 'id' | 'date'>;
    }) => {
      const xpGain = params.correct ? (params.xp ?? 20) : 5;
      const starGain = params.correct ? (params.stars ?? 0) : 0;
      playTone(params.correct ? 'success' : 'error');

      setProgress((prev) => {
        const completedIds = prev.completedIds.includes(params.id)
          ? prev.completedIds
          : [...prev.completedIds, params.id];
        const nextXp = prev.xp + xpGain;
        const nextStars = prev.stars + starGain;
        const nextCorrect = prev.correctCount + (params.correct ? 1 : 0);
        const nextIncorrect = prev.incorrectCount + (params.correct ? 0 : 1);

        const nextMistakes =
          !params.correct && params.mistake
            ? [
                {
                  ...params.mistake,
                  id: `${params.id}_${Date.now()}`,
                  date: new Date().toLocaleDateString('es-ES'),
                },
                ...prev.mistakes.filter((m) => m.promptEs !== params.mistake?.promptEs),
              ].slice(0, 80)
            : prev.mistakes;

        const nextHistory = [
          {
            id: `${params.id}_${Date.now()}`,
            section: params.section,
            title: params.title,
            correct: params.correct,
            xpEarned: xpGain,
            date: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
          },
          ...prev.history,
        ].slice(0, 60);

        const ach = new Set(prev.achievements);
        ach.add('primer_paso');
        if (nextCorrect >= 10) ach.add('oido_fino');
        if (nextXp >= 500) ach.add('detective_subjuntivo');
        if (params.section === 'Conversación') ach.add('orador_valiente');
        if (nextStars >= 3) ach.add('campeon_juegos');

        return {
          ...prev,
          xp: nextXp,
          stars: nextStars,
          correctCount: nextCorrect,
          incorrectCount: nextIncorrect,
          completedIds,
          achievements: Array.from(ach),
          mistakes: nextMistakes,
          history: nextHistory,
        };
      });
    },
    []
  );

  const toggleSavedVocab = useCallback((item: Omit<SavedVocabItem, 'addedAt'>) => {
    setProgress((prev) => {
      const exists = prev.savedVocab.some(
        (v) => v.id === item.id || v.term.toLowerCase() === item.term.toLowerCase()
      );
      const savedVocab = exists
        ? prev.savedVocab.filter(
            (v) => v.id !== item.id && v.term.toLowerCase() !== item.term.toLowerCase()
          )
        : [{ ...item, addedAt: new Date().toLocaleDateString('es-ES') }, ...prev.savedVocab];

      const ach = new Set(prev.achievements);
      if (savedVocab.length >= 5) ach.add('coleccionista');

      return { ...prev, savedVocab, achievements: Array.from(ach) };
    });
  }, []);

  const markMistakeReviewed = useCallback((mistakeId: string) => {
    setProgress((prev) => ({
      ...prev,
      xp: prev.xp + 10,
      mistakes: prev.mistakes.map((m) => (m.id === mistakeId ? { ...m, reviewed: true } : m)),
    }));
  }, []);

  const saveExamScore = useCallback((pct: number) => {
    setProgress((prev) => {
      const ach = new Set(prev.achievements);
      if (pct >= 70) ach.add('graduado_camino');
      return {
        ...prev,
        xp: prev.xp + Math.round(pct * 2),
        stars: prev.stars + (pct >= 80 ? 5 : pct >= 60 ? 3 : 1),
        examBestScore: prev.examBestScore === null ? pct : Math.max(prev.examBestScore, pct),
        achievements: Array.from(ach),
      };
    });
  }, []);

  const setStudentName = useCallback((name: string) => {
    setProgress((prev) => ({ ...prev, studentName: name }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    progress,
    recordResult,
    toggleSavedVocab,
    markMistakeReviewed,
    saveExamScore,
    setStudentName,
    resetProgress,
  };
}
