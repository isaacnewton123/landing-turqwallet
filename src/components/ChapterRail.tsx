import { CHAPTERS } from '../data/site';

interface ChapterRailProps {
  activeIndex: number;
  onSelectChapter: (index: number) => void;
}

/**
 * Right-edge architectural chapter index rail (desktop & tablet).
 * Gives instant spatial orientation across all six disassembly stages.
 */
export default function ChapterRail({
  activeIndex,
  onSelectChapter,
}: ChapterRailProps) {
  return (
    <nav
      aria-label="Vault disassembly chapters"
      className="pointer-events-auto hidden flex-col items-end gap-1 lg:flex"
    >
      {CHAPTERS.map((chapter, idx) => {
        const isCurrent = idx === activeIndex;
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => onSelectChapter(idx)}
            aria-current={isCurrent ? 'step' : undefined}
            aria-label={`Chapter ${chapter.index}: ${chapter.navLabel}`}
            className="turq-rail-btn"
          >
            <span
              className={`font-mono-tech text-[11px] tracking-[0.08em] uppercase transition-opacity duration-300 ${
                isCurrent ? 'text-[#EEF2F7] opacity-100' : 'text-[#94A3B8] opacity-75'
              }`}
            >
              {chapter.index} {chapter.navLabel}
            </span>
            <span className="rail-bar" aria-hidden="true" />
          </button>
        );
      })}
    </nav>
  );
}
