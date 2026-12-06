import React, { useState, useEffect } from 'react';
import {
  PlaySquare,
  Headphones,
  BookMarked,
  GraduationCap,
  MessageCircle,
  MessageSquareText,
  Gamepad2,
  Swords,
  Award,
  TrendingUp,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  Star,
  Menu,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { MenuSection, FontScaleMode } from './types';
import { useProgress, getLevelInfo } from './useProgress';
import { MusicalEqualizer } from './ArmenianHelpers';
import { VideoSection } from './VideoSection';
import { ListeningSection } from './ListeningSection';
import { VocabSection, ExpressionsSection } from './VocabSection';
import { GrammarSection } from './GrammarSection';
import { ConversationSection } from './ConversationSection';
import { GamesSection } from './GamesExtraSection';
import { DuelSection } from './DuelSection';
import { ExamSection } from './ExamSection';
import { ProgressSection } from './ProgressSection';

const MENU_ITEMS: { id: MenuSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'video', label: 'Vídeo interactivo', icon: PlaySquare },
  { id: 'listening', label: 'Comprensión auditiva', icon: Headphones },
  { id: 'vocabulary', label: 'Vocabulario', icon: BookMarked },
  { id: 'grammar', label: 'Gramática', icon: GraduationCap },
  { id: 'expressions', label: 'Expresiones coloquiales', icon: MessageCircle },
  { id: 'conversation', label: 'Conversación', icon: MessageSquareText },
  { id: 'games', label: 'Juegos', icon: Gamepad2 },
  { id: 'duel', label: 'Duelo', icon: Swords },
  { id: 'exam', label: 'Examen final', icon: Award },
  { id: 'progress', label: 'Mi progreso', icon: TrendingUp },
];

export default function App() {
  const [section, setSection] = useState<MenuSection>('video');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('el_camino_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [fontScale, setFontScale] = useState<FontScaleMode>(() => {
    try {
      const saved = localStorage.getItem('el_camino_font_scale') as FontScaleMode | null;
      return saved === 'normal' || saved === 'large' || saved === 'xlarge' ? saved : 'large';
    } catch {
      return 'large';
    }
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [videoSeekRequest, setVideoSeekRequest] = useState<{ seconds: number; nonce: number } | null>(null);
  const [targetGrammarId, setTargetGrammarId] = useState<string | null>(null);

  const {
    progress,
    recordResult,
    toggleSavedVocab,
    markMistakeReviewed,
    saveExamScore,
    setStudentName,
    resetProgress,
  } = useProgress();

  const levelInfo = getLevelInfo(progress.xp);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('el_camino_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  // Sync generous font scale class on <html>
  useEffect(() => {
    document.documentElement.classList.remove('font-size-normal', 'font-size-large', 'font-size-xlarge');
    document.documentElement.classList.add(`font-size-${fontScale}`);
    try {
      localStorage.setItem('el_camino_font_scale', fontScale);
    } catch {
      // Ignore
    }
  }, [fontScale]);

  // Track fullscreen changes
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen restrictions in embedded frames
    }
  };

  const handleJumpToVideo = (seconds: number) => {
    setSection('video');
    setVideoSeekRequest({ seconds, nonce: Date.now() });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenGrammarTopic = (grammarId: string) => {
    setTargetGrammarId(grammarId);
    setSection('grammar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSection = (id: MenuSection) => {
    setSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--ink-primary)] transition-colors duration-200">
      {/* Sticky Top Studio Header */}
      <header className="no-print sticky top-0 z-40 bg-[var(--surface-card)]/95 backdrop-blur-md border-b border-[var(--border-hairline)] shadow-xs">
        {/* Top Row: Brand + Utilities */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleSelectSection('video')}
            className="flex items-center gap-3 text-left shrink-0 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7a1c30] via-[#a3283f] to-[#d96b27] text-amber-100 flex items-center justify-center shadow-sm shrink-0">
              <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none">
                <circle cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.85" />
                <circle cx="14" cy="14" r="5" stroke="#f5c96b" strokeWidth="1.6" />
                <circle cx="14" cy="14" r="1.8" fill="#f5c96b" />
              </svg>
            </span>
            <div className="leading-tight">
              <div className="font-display text-lg sm:text-xl font-bold text-[var(--ink-primary)] whitespace-nowrap flex items-center gap-2">
                <span>Álvaro Soler — El Camino</span>
                <MusicalEqualizer active={section === 'video'} className="hidden sm:inline-flex" />
              </div>
              <div className="text-xs text-[var(--ink-secondary)] whitespace-nowrap hidden md:block">
                Español real con entrevistas · Traducción al armenio y ruso · B1–C1
              </div>
            </div>
          </button>

          {/* Right Controls: Progress badge + Font Size + Theme + Fullscreen + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectSection('progress')}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] hover:border-[var(--accent-gold)] text-xs font-mono-num font-bold whitespace-nowrap cursor-pointer"
              title="Ver mi progreso"
            >
              <span className="text-[var(--accent-burgundy)] dark:text-[var(--accent-gold)]">
                {levelInfo.current.name}
              </span>
              <span className="text-[var(--ink-secondary)]">·</span>
              <span>{progress.xp} XP</span>
              <span className="inline-flex items-center gap-0.5 text-[var(--accent-gold)]">
                <Star className="w-3.5 h-3.5 fill-current" />
                {progress.stars}
              </span>
            </button>

            {/* Font Size Switcher (Normal / Grande / Extra) */}
            <div
              className="hidden md:inline-flex items-center rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] p-0.5"
              role="group"
              aria-label="Tamaño de letra"
            >
              {(
                [
                  ['normal', 'A'],
                  ['large', 'A+'],
                  ['xlarge', 'A++'],
                ] as const
              ).map(([scale, label]) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => setFontScale(scale)}
                  className={`px-2 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    fontScale === scale
                      ? 'bg-[var(--accent-burgundy)] text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                  title={`Tamaño de texto: ${label}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] hover:border-[var(--accent-gold)] text-[var(--ink-primary)] cursor-pointer"
              title={darkMode ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              aria-label="Cambiar tema"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[var(--accent-gold)]" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Fullscreen Toggle */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="hidden sm:inline-flex p-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-hairline)] hover:border-[var(--accent-gold)] text-[var(--ink-primary)] cursor-pointer"
              title={isFullscreen ? 'Salir de pantalla completa' : 'Modo pantalla completa'}
              aria-label="Pantalla completa"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Mobile Nav Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="lg:hidden p-2 rounded-xl bg-[var(--accent-burgundy)] text-white cursor-pointer"
              aria-label="Abrir menú principal"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop 10-Section Navigation Bar */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:block border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)]/55"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto py-1.5">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-burgundy)] text-white shadow-xs'
                      : 'text-[var(--ink-primary)] hover:bg-[var(--surface-card)] hover:text-[var(--accent-burgundy)] dark:hover:text-[var(--accent-gold)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Mobile / Tablet Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[var(--border-hairline)] bg-[var(--surface-card)] px-4 py-3 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-left cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-burgundy)] text-white'
                        : 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-hairline)]">
              <span className="text-xs font-bold text-[var(--ink-secondary)]">Tamaño de letra:</span>
              <div className="flex gap-1.5">
                {(
                  [
                    ['normal', 'A'],
                    ['large', 'A+'],
                    ['xlarge', 'A++'],
                  ] as const
                ).map(([scale, label]) => (
                  <button
                    key={scale}
                    type="button"
                    onClick={() => setFontScale(scale)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      fontScale === scale
                        ? 'bg-[var(--accent-burgundy)] text-white'
                        : 'bg-[var(--surface-subtle)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <motion.div
          key={section}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {section === 'video' && (
            <VideoSection
              seekRequest={videoSeekRequest}
              savedVocab={progress.savedVocab}
              onToggleSaveVocab={toggleSavedVocab}
              onRecordResult={recordResult}
              onOpenGrammarTopic={handleOpenGrammarTopic}
            />
          )}

          {section === 'listening' && (
            <ListeningSection
              completedIds={progress.completedIds}
              onRecordResult={recordResult}
              onJumpToVideo={handleJumpToVideo}
            />
          )}

          {section === 'vocabulary' && (
            <VocabSection
              savedVocab={progress.savedVocab}
              onToggleSaveVocab={toggleSavedVocab}
              onJumpToVideo={handleJumpToVideo}
              onRecordResult={recordResult}
            />
          )}

          {section === 'grammar' && (
            <GrammarSection
              initialGrammarId={targetGrammarId}
              completedIds={progress.completedIds}
              onRecordResult={recordResult}
              onJumpToVideo={handleJumpToVideo}
            />
          )}

          {section === 'expressions' && (
            <ExpressionsSection
              savedVocab={progress.savedVocab}
              onToggleSaveVocab={toggleSavedVocab}
              onJumpToVideo={handleJumpToVideo}
              onRecordResult={recordResult}
            />
          )}

          {section === 'conversation' && (
            <ConversationSection onRecordResult={recordResult} />
          )}

          {section === 'games' && <GamesSection onRecordResult={recordResult} />}

          {section === 'duel' && <DuelSection onRecordResult={recordResult} />}

          {section === 'exam' && (
            <ExamSection bestScore={progress.examBestScore} onFinishExam={saveExamScore} />
          )}

          {section === 'progress' && (
            <ProgressSection
              progress={progress}
              onToggleSaveVocab={toggleSavedVocab}
              onMarkMistakeReviewed={markMistakeReviewed}
              onSetStudentName={setStudentName}
              onResetProgress={resetProgress}
            />
          )}
        </motion.div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="no-print border-t border-[var(--border-hairline)] bg-[var(--surface-card)]/70 py-5 px-4 sm:px-6 text-center text-xs text-[var(--ink-secondary)]">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-display font-semibold text-sm text-[var(--ink-primary)]">
            Álvaro Soler — El Camino · Plataforma interactiva de español real (B1–C1)
          </span>
          <span>Haz clic en cualquier texto educativo en español para revelar su traducción al armenio.</span>
        </div>
      </footer>
    </div>
  );
}
