import { useState } from 'react';
import { ArrowLeftRight, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { ProjectCategory, SHOWCASE_PROJECTS, ShowcaseProject } from '../data/finishingData';

type FilterOption = 'All' | ProjectCategory;

interface ComparisonCardProps {
  project: ShowcaseProject;
}

function ComparisonCard({ project }: ComparisonCardProps) {
  const [splitPos, setSplitPos] = useState<number>(52);
  const [viewMode, setViewMode] = useState<'split' | 'before' | 'filled' | 'after'>('split');
  const [showPrep, setShowPrep] = useState<boolean>(Boolean(project.midProcessImage));
  const [beforeError, setBeforeError] = useState<boolean>(false);
  const [midError, setMidError] = useState<boolean>(false);
  const [afterError, setAfterError] = useState<boolean>(false);

  const effectiveSplit = viewMode === 'before' ? 100 : viewMode === 'after' ? 0 : splitPos;

  const handleModeChange = (mode: 'before' | 'filled' | 'split' | 'after') => {
    setViewMode(mode);
    if (mode === 'split' && (splitPos < 15 || splitPos > 85)) {
      setSplitPos(50);
    }
  };

  const toggleModes: Array<{ id: 'before' | 'filled' | 'split' | 'after'; label: string }> =
    project.midProcessImage
      ? [
          { id: 'before', label: 'Damaged' },
          { id: 'filled', label: 'Filled & Sanded' },
          { id: 'split', label: 'Split' },
          { id: 'after', label: 'Resprayed' },
        ]
      : [
          { id: 'before', label: 'Before' },
          { id: 'split', label: 'Split' },
          { id: 'after', label: 'After' },
        ];

  return (
    <article className="bg-[#22211F] border border-[#C9C9C9]/12 rounded-xl overflow-hidden flex flex-col">
      {/* Interactive Before / Mid-Process / After Visual Viewport */}
      <div className="relative aspect-[4/3] w-full bg-[#121212] select-none overflow-hidden">
        {viewMode === 'filled' && project.midProcessImage ? (
          <>
            {!midError ? (
              <img
                src={project.midProcessImage}
                alt={`${project.title} mid-process with 2K wood filler sculpted and sanded smooth`}
                referrerPolicy="no-referrer"
                onError={() => setMidError(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1C1B1A] text-[#ECEAE4] p-6 text-center">
                <span className="font-serif text-lg">{project.title}</span>
                <span className="text-xs text-[#C2A984] mt-1">Filled &amp; Sanded Stage</span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-medium text-[#ECEAE4]">
              <span>{project.midProcessLabel || 'Mid-Process · Filled & Sanded Smooth'}</span>
              <span className="text-[#C2A984]">Ready for Primer &amp; Spray</span>
            </div>
          </>
        ) : (
          <>
            {/* AFTER Image (Full Base Layer) */}
            {!afterError ? (
              <img
                src={project.afterImage}
                alt={`${project.title} after restoration by HP Professional Finishing`}
                referrerPolicy="no-referrer"
                onError={() => setAfterError(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1C1B1A] text-[#ECEAE4] p-6 text-center">
                <span className="font-serif text-lg">{project.title}</span>
                <span className="text-xs text-[#C2A984] mt-1">Finished View</span>
              </div>
            )}

            {/* BEFORE Image (Clipped Overlay Layer) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - effectiveSplit}% 0 0)` }}
            >
              {!beforeError ? (
                <img
                  src={project.beforeImage}
                  alt={`${project.title} before surface preparation and refinishing`}
                  referrerPolicy="no-referrer"
                  onError={() => setBeforeError(true)}
                  className={`w-full h-full object-cover ${
                    project.simulateBeforeWeathered
                      ? 'sepia-[0.42] saturate-[0.65] brightness-[0.76] contrast-[0.9]'
                      : ''
                  }`}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#262523] text-[#ECEAE4] p-6 text-center">
                  <span className="font-serif text-lg">{project.title}</span>
                  <span className="text-xs text-[#C9C9C9]/70 mt-1">Before Restoration</span>
                </div>
              )}
              {project.simulateBeforeWeathered && (
                <div className="absolute inset-0 bg-[#262018]/25 mix-blend-multiply pointer-events-none" />
              )}
            </div>

            {/* Split Divider Line & Handle */}
            {viewMode === 'split' && (
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-[#ECEAE4] shadow-[0_0_8px_rgba(0,0,0,0.55)] pointer-events-none"
                style={{ left: `${effectiveSplit}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#1A1A1A] border-2 border-[#C2A984] text-[#ECEAE4] flex items-center justify-center shadow-md">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
              </div>
            )}

            {/* Interactive Range Input Covering Image for Accessible Touch & Mouse Dragging */}
            <input
              type="range"
              min={0}
              max={100}
              value={effectiveSplit}
              aria-label={`Before and after comparison slider for ${project.title}`}
              onChange={(e) => {
                setViewMode('split');
                setSplitPos(Number(e.target.value));
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
            />

            {/* Quiet Corner Labels with Measured Dark Scrim */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-medium text-[#ECEAE4]">
              <span className={effectiveSplit < 12 ? 'opacity-40' : 'opacity-95'}>
                Before {project.simulateBeforeWeathered ? '(Worn Original)' : ''}
              </span>
              <span className={effectiveSplit > 88 ? 'opacity-40' : 'opacity-95'}>
                After · {project.sheen}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Interactive Toggle Strip */}
      <div className="px-4 sm:px-5 py-3 bg-[#1A1A1A] border-b border-[#C9C9C9]/10 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[#A3A09A] truncate">{project.location}</span>
        <div className="inline-flex items-center p-0.5 rounded-lg bg-[#2A2927] border border-[#C9C9C9]/10 shrink-0">
          {toggleModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => handleModeChange(mode.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === mode.id
                  ? 'bg-[#A8906C] text-[#141414] font-semibold'
                  : 'text-[#C9C9C9] hover:text-[#ECEAE4]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editorial Project Body — Zero Pill Enclosures */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="text-xs text-[#C2A984] font-medium flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span>{project.category}</span>
          <span aria-hidden="true" className="text-[#C9C9C9]/30">·</span>
          <span className="text-[#A3A09A]">{project.finishSystem} — {project.sheen}</span>
        </div>

        <h3 className="font-serif text-xl sm:text-2xl text-[#ECEAE4] mt-2 leading-snug text-balance">
          {project.title}
        </h3>

        <p className="text-sm text-[#B8B4AE] leading-relaxed mt-2.5">
          {project.summary}
        </p>

        {/* Clean Key Specs Line */}
        <dl className="mt-4 pt-4 border-t border-[#C9C9C9]/10 grid grid-cols-2 gap-3 text-xs">
          <div>
            <dt className="text-[#A3A09A]">Wood &amp; Substrate</dt>
            <dd className="text-[#ECEAE4] font-medium mt-0.5">{project.woodSpecies}</dd>
          </div>
          <div>
            <dt className="text-[#A3A09A]">Shop Turnaround</dt>
            <dd className="text-[#ECEAE4] font-medium font-mono tabular-nums mt-0.5">{project.turnaround}</dd>
          </div>
        </dl>

        {/* Expandable Preparation Specification */}
        <div className="mt-4 pt-3 border-t border-[#C9C9C9]/10">
          <button
            type="button"
            onClick={() => setShowPrep((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-semibold text-[#ECEAE4] hover:text-[#C2A984] transition-colors py-1"
          >
            <span>Surface Preparation &amp; Coating Log</span>
            {showPrep ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showPrep && (
            <ul className="mt-2.5 space-y-2 text-xs text-[#B8B4AE] leading-relaxed">
              {project.prepDetails.map((detail) => (
                <li key={detail} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#C2A984] shrink-0 mt-0.5" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}

export default function BeforeAfterGallery() {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');

  const filters: FilterOption[] = ['All', 'Cabinetry', 'Furniture', 'Commercial'];
  const visibleProjects =
    activeFilter === 'All'
      ? SHOWCASE_PROJECTS
      : SHOWCASE_PROJECTS.filter((p) => p.category === activeFilter);

  return (
    <section id="gallery" className="py-20 sm:py-24 border-t border-[#C9C9C9]/10 bg-[#1A1A1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#C2A984] tracking-wide">
              Before &amp; After Portfolio
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#ECEAE4] mt-2 text-balance">
              Documented Surface Transformations
            </h2>
            <p className="text-[#B8B4AE] text-base mt-3 leading-relaxed">
              Drag the divider or switch views to inspect structural filler repairs, grain leveling,
              and factory-smooth spray finishes across residential cabinetry, furniture, and commercial woodwork.
            </p>
          </div>

          {/* Interactive Filter Segmented Control */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex items-center p-1 rounded-lg bg-[#242321] border border-[#C9C9C9]/12 self-start md:self-auto"
          >
            {filters.map((cat) => {
              const active = activeFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(cat)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#A8906C] text-[#141414] font-semibold'
                      : 'text-[#C9C9C9] hover:text-[#ECEAE4]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`grid grid-cols-1 gap-6 sm:gap-8 ${
            visibleProjects.length === 1
              ? 'max-w-2xl'
              : 'lg:grid-cols-2'
          }`}
        >
          {visibleProjects.map((project) => (
            <ComparisonCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
