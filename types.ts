export type MenuSection =
  | 'video'
  | 'listening'
  | 'vocabulary'
  | 'grammar'
  | 'expressions'
  | 'conversation'
  | 'games'
  | 'duel'
  | 'exam'
  | 'progress';

export type FontScaleMode = 'normal' | 'large' | 'xlarge';

export interface Chapter {
  id: number;
  startSec: number;
  endSec: number;
  timeRange: string;
  title: string;
  titleHy: string;
  summaryEs: string;
  summaryHy: string;
  keyVocabIds: string[];
  keyGrammarIds: string[];
  discussionEs: string[];
  discussionHy: string[];
  quickCheckQuestionEs: string;
  quickCheckQuestionHy: string;
  quickCheckOptions: string[];
  quickCheckAnswerIdx: number;
  quickCheckExplainEs: string;
  quickCheckExplainHy: string;
}

export interface SubtitleCue {
  id: string;
  chapterId: number;
  startSec: number;
  endSec: number;
  timecode: string;
  speaker: 'Álvaro' | 'Entrevistador';
  textEs: string;
  textHy: string;
  needsReview?: boolean;
  reviewNoteEs?: string;
}

export interface WordGloss {
  word: string;
  lemma: string;
  translationHy: string;
  translationRu?: string;
  contextMeaningEs: string;
  contextMeaningHy: string;
  contextMeaningRu?: string;
  grammarFormEs: string;
}

export interface GrammarMiniExercise {
  promptEs: string;
  promptHy: string;
  options: string[];
  correctIdx: number;
  explanationEs: string;
  explanationHy: string;
}

export interface GrammarItem {
  id: string;
  chapterId: number;
  timecode: string;
  startSec: number;
  quoteEs: string;
  quoteHy: string;
  topicTitle: string;
  category: string;
  level: 'B1' | 'B2' | 'C1';
  explanationEs: string;
  explanationHy: string;
  formula: string;
  whyUsedEs: string;
  whyUsedHy: string;
  comparisonEs: string;
  comparisonHy: string;
  examples: { es: string; hy: string }[];
  typicalMistakes: { wrong: string; right: string; noteEs: string; noteHy: string }[];
  miniExercises: GrammarMiniExercise[];
  creationPrompts: { es: string; hy: string }[];
}

export interface ColloquialExpression {
  id: string;
  expression: string;
  translationHy: string;
  chapterId: number;
  timecode: string;
  startSec: number;
  contextEs: string;
  contextHy: string;
  neutralSynonym: string;
  formality: 'Coloquial' | 'Informal' | 'Neutro-coloquial' | 'Expresivo';
  examples: { es: string; hy: string }[];
}

export interface ChapterVocabWord {
  id: string;
  chapterId: number;
  word: string;
  translationHy: string;
  pos: string;
  level: 'B1' | 'B2' | 'C1';
  definitionEs: string;
  exampleEs: string;
  exampleHy: string;
  timecode: string;
  startSec: number;
}

export type ListeningFormat =
  | 'sin_subtitulos'
  | 'frase_escuchada'
  | 'dictado'
  | 'huecos'
  | 'tema'
  | 'emocion'
  | 'explicacion'
  | 'intrusa'
  | 'ordenar'
  | 'resumen';

export interface ListeningTask {
  id: string;
  chapterId: number;
  format: ListeningFormat;
  startSec: number;
  endSec: number;
  timecode: string;
  instructionEs: string;
  instructionHy: string;
  promptEs: string;
  promptHy: string;
  audioReferenceEs: string;
  options?: string[];
  correctIdx?: number;
  expectedText?: string;
  orderedLines?: string[];
  hintEs: string;
  explanationEs: string;
  explanationHy: string;
}

export type ExerciseFormat =
  | 'Completa los huecos'
  | 'Corrige los errores'
  | 'Transforma las frases'
  | 'Traduce al español'
  | 'Elige el tiempo verbal'
  | 'Indicativo o subjuntivo'
  | 'Relaciona las expresiones'
  | 'Reformula sin cambiar el significado'
  | 'Continúa la frase'
  | 'Escribe tu propio ejemplo'
  | 'Justifica tu respuesta'
  | 'Resume el fragmento'
  | 'Explica la intención del hablante'
  | 'Sustituye por un sinónimo'
  | 'Crea una situación similar';

export interface AdvancedExercise {
  id: string;
  chapterId: number;
  format: ExerciseFormat;
  level: 'B1' | 'B2' | 'C1';
  promptEs: string;
  promptHy: string;
  sourceQuote?: string;
  options?: string[];
  correctIdx?: number;
  acceptedAnswers?: string[];
  sampleAnswerEs?: string;
  hintEs: string;
  explanationEs: string;
  explanationHy: string;
}

export interface ConversationPrompt {
  id: string;
  theme: string;
  chapterId: number;
  level: 'B1' | 'B2' | 'C1';
  questionEs: string;
  questionHy: string;
  modelAnswerEs: string;
  modelAnswerHy: string;
  recommendedExpressions: string[];
  grammarFocus: string;
}

export interface AiEvaluationResult {
  grammarCorrection: string;
  vocabularyAnalysis: string;
  naturalVersion: string;
  armenianExplanation: string;
  interviewExpressions: string[];
  followUpQuestion: string;
  followUpQuestionHy: string;
  recommendedGrammarTopic: string;
  scoreGrammar: number;
  scoreVocab: number;
}

export interface SavedVocabItem {
  id: string;
  term: string;
  translationHy: string;
  contextEs: string;
  type: 'palabra' | 'expresion' | 'frase';
  addedAt: string;
}

export interface MistakeRecord {
  id: string;
  section: string;
  promptEs: string;
  userAnswer: string;
  correctAnswer: string;
  explanationEs: string;
  explanationHy: string;
  date: string;
  reviewed?: boolean;
}

export interface ActivityRecord {
  id: string;
  section: string;
  title: string;
  correct: boolean;
  xpEarned: number;
  date: string;
}

export interface ProgressState {
  xp: number;
  stars: number;
  correctCount: number;
  incorrectCount: number;
  studySeconds: number;
  completedIds: string[];
  achievements: string[];
  savedVocab: SavedVocabItem[];
  mistakes: MistakeRecord[];
  history: ActivityRecord[];
  studentName: string;
  examBestScore: number | null;
}

export interface ExamQuestion {
  id: string;
  category: 'Gramática' | 'Léxico' | 'Auditiva' | 'Entrevista' | 'Producción';
  chapterId: number;
  startSec?: number;
  endSec?: number;
  promptEs: string;
  promptHy: string;
  options?: string[];
  correctIdx?: number;
  keywords?: string[];
  sampleAnswerEs?: string;
  explanationEs: string;
  explanationHy: string;
}
