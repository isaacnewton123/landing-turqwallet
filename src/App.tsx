import { useCallback, useRef, useState } from 'react';
import { CapabilitiesShowcase } from './components/CapabilitiesShowcase';
import { CheckAndAgentSection } from './components/CheckAndAgentSection';
import { ExtensionModal } from './components/ExtensionModal';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { SecuritySection } from './components/SecuritySection';
import { StartSection } from './components/StartSection';
import {
  TurqParticleStage,
  type LiveStageControlRef,
} from './components/TurqParticleStage';
import { useGlobalScrollEngine } from './hooks/useScrollChoreography';
import type { ParticleModelMode } from './utils/particleGeometry';
import { CHAPTERS, type ChapterId } from './utils/scrollChoreography';

export function App() {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('hero');
  const [heroMode, setHeroMode] = useState<ParticleModelMode>('lattice');
  const [extensionOpen, setExtensionOpen] = useState(false);

  const controlRef = useRef<LiveStageControlRef>({
    sectionTops: [0, 900, 3800, 4800, 5800],
    heroShapeOverride: 'lattice',
    pinnedStepIndex: 0,
    pinnedSectionProgress: 0,
    pinnedBurst: 0,
    checkTabMode: 'apps',
    scrollY: 0,
    scrollVelocity: 0,
  });

  useGlobalScrollEngine(controlRef);

  const handleStageStateChange = useCallback((chapter: ChapterId) => {
    setActiveChapter(chapter);
  }, []);

  const handleSelectHeroMode = useCallback((mode: ParticleModelMode) => {
    setHeroMode(mode);
    controlRef.current.heroShapeOverride = mode;
  }, []);

  const handleCheckModeChange = useCallback((mode: 'apps' | 'agent') => {
    controlRef.current.checkTabMode = mode;
  }, []);

  const handleOpenExtension = useCallback(() => {
    setExtensionOpen(true);
  }, []);

  const handleCloseExtension = useCallback(() => {
    setExtensionOpen(false);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#060909] text-[#F2F5F4]">
      {/* Persistent Full-Viewport 3D Dot-Particle Choreography Stage */}
      <TurqParticleStage
        controlRef={controlRef}
        onStateChange={handleStageStateChange}
      />

      {/* Top Hairline Scroll Progress Bar */}
      <div className="scroll-progress-bar" aria-hidden="true">
        <div className="scroll-progress-fill" />
      </div>

      <Navbar activeChapter={activeChapter} />

      {/* Quiet Right-Edge Chapter Indicator (Desktop XL) */}
      <aside
        aria-label="Page chapters"
        className="fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      >
        {CHAPTERS.map((ch) => {
          const isActive = activeChapter === ch.id;
          return (
            <a
              key={ch.id}
              href={ch.href}
              aria-label={ch.navLabel}
              className="group flex items-center gap-2 py-0.5"
            >
              <span
                className={`font-mono-tabular text-[10px] tracking-[0.14em] transition-opacity ${
                  isActive
                    ? 'text-[#5EEAD4] opacity-100'
                    : 'text-[#849693] opacity-0 group-hover:opacity-100'
                }`}
              >
                {ch.indexLabel}
              </span>
              <span
                className={`block h-px transition-all duration-300 ${
                  isActive
                    ? 'w-6 bg-[#2DD4BF]'
                    : 'w-2.5 bg-[#F2F5F4]/25 group-hover:w-4 group-hover:bg-[#F2F5F4]/60'
                }`}
              />
            </a>
          );
        })}
      </aside>

      <main className="relative z-10">
        <HeroSection
          selectedMode={heroMode}
          onSelectMode={handleSelectHeroMode}
        />
        <CapabilitiesShowcase controlRef={controlRef} />
        <SecuritySection />
        <CheckAndAgentSection onModeChange={handleCheckModeChange} />
        <StartSection onOpenExtension={handleOpenExtension} />
      </main>

      <Footer onOpenExtension={handleOpenExtension} />
      <ExtensionModal open={extensionOpen} onClose={handleCloseExtension} />
    </div>
  );
}

export default App;
