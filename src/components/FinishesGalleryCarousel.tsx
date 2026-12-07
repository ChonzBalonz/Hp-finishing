import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Grid2x2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  FINISH_GALLERY_ITEMS,
  FinishFamily,
  FinishGalleryItem,
} from '../data/finishingData';

interface FinishesGalleryCarouselProps {
  onRequestFinishQuote: (finishSummary: string) => void;
}

const FINISH_FAMILIES: Array<'All' | FinishFamily> = [
  'All',
  'Opaque Enamel',
  'Stained & Glazed',
  'Clear & Natural',
  'Specialty & Gloss',
];

const CARD_WIDTH_DESKTOP = 380;
const CARD_GAP = 24;
const CARD_STEP = CARD_WIDTH_DESKTOP + CARD_GAP;

export default function FinishesGalleryCarousel({
  onRequestFinishQuote,
}: FinishesGalleryCarouselProps) {
  const [selectedFamily, setSelectedFamily] = useState<'All' | FinishFamily>('All');
  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel');
  const [speedMode, setSpeedMode] = useState<'slow' | 'normal'>('normal');
  const [isHoverPaused, setIsHoverPaused] = useState<boolean>(false);
  const [isPressPaused, setIsPressPaused] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [lightboxItem, setLightboxItem] = useState<FinishGalleryItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Continuous compositor-only transform state stored in refs for 60/120fps motion
  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef<number>(0);
  const manualTargetRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number>(0);
  const dragStartOffsetRef = useRef<number>(0);
  const dragDistanceRef = useRef<number>(0);

  // Instant-response refs so hover/press stops spinning on the exact next frame without restarting rAF
  const pausedRef = useRef<boolean>(false);
  const draggingRef = useRef<boolean>(false);
  const speedRef = useRef<'slow' | 'normal'>(speedMode);

  const effectivePaused =
    isHoverPaused || isPressPaused || isDragging || lightboxItem !== null;

  pausedRef.current = effectivePaused;
  draggingRef.current = isDragging;
  speedRef.current = speedMode;

  const filteredItems = useMemo(() => {
    if (selectedFamily === 'All') return FINISH_GALLERY_ITEMS;
    return FINISH_GALLERY_ITEMS.filter((item) => item.family === selectedFamily);
  }, [selectedFamily]);

  // Repeat enough sets so the spinning track seamlessly fills ultrawide screens
  const repeatCount = filteredItems.length <= 2 ? 4 : filteredItems.length <= 4 ? 3 : 2;
  const trackItems = useMemo(() => {
    const repeated: Array<{ item: FinishGalleryItem; key: string; baseIndex: number }> = [];
    for (let copy = 0; copy < repeatCount; copy++) {
      filteredItems.forEach((item, idx) => {
        repeated.push({ item, key: `${item.id}-copy-${copy}`, baseIndex: idx });
      });
    }
    return repeated;
  }, [filteredItems, repeatCount]);

  const singleSetWidth = filteredItems.length * CARD_STEP;

  // Reset carousel offset cleanly when category changes
  useEffect(() => {
    offsetRef.current = 0;
    manualTargetRef.current = null;
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.style.transform = 'translate3d(0px, 0, 0)';
    }
  }, [selectedFamily]);

  // Safety listener so releasing a press/drag outside the carousel always resumes cleanly
  useEffect(() => {
    const handleGlobalRelease = () => {
      setIsPressPaused(false);
      setIsDragging(false);
    };
    window.addEventListener('pointerup', handleGlobalRelease);
    window.addEventListener('pointercancel', handleGlobalRelease);
    return () => {
      window.removeEventListener('pointerup', handleGlobalRelease);
      window.removeEventListener('pointercancel', handleGlobalRelease);
    };
  }, []);

  // Persistent requestAnimationFrame spinning engine (always spins unless hovered, pressed, or paused)
  useEffect(() => {
    if (viewMode !== 'carousel' || singleSetWidth <= 0) return;

    let rafId = 0;
    let lastTime = performance.now();
    let lastReportedIdx = -1;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (manualTargetRef.current !== null && !draggingRef.current) {
        // Ease smoothly toward manually stepped or jumped position
        const diff = manualTargetRef.current - offsetRef.current;
        if (Math.abs(diff) < 0.75) {
          offsetRef.current = manualTargetRef.current;
          manualTargetRef.current = null;
        } else {
          offsetRef.current += diff * Math.min(1, dt * 10);
        }
      } else if (!pausedRef.current) {
        const pixelsPerSecond = speedRef.current === 'slow' ? 28 : 54;
        offsetRef.current += pixelsPerSecond * dt;
      }

      // Normalize seamlessly into [0, singleSetWidth) when not mid-step easing
      if (manualTargetRef.current === null && singleSetWidth > 0) {
        while (offsetRef.current >= singleSetWidth) {
          offsetRef.current -= singleSetWidth;
        }
        while (offsetRef.current < 0) {
          offsetRef.current += singleSetWidth;
        }
      }

      const displayOffset =
        ((offsetRef.current % singleSetWidth) + singleSetWidth) % singleSetWidth;

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${-displayOffset.toFixed(2)}px, 0, 0)`;
      }

      const computedIdx =
        Math.round(displayOffset / CARD_STEP) % filteredItems.length;
      if (computedIdx !== lastReportedIdx) {
        lastReportedIdx = computedIdx;
        setActiveIndex(computedIdx);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [viewMode, singleSetWidth, filteredItems.length]);

  // Lightbox keyboard navigation (ESC, Left, Right)
  useEffect(() => {
    if (!lightboxItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      } else if (e.key === 'ArrowRight') {
        const idx = filteredItems.findIndex((i) => i.id === lightboxItem.id);
        if (idx >= 0) {
          setLightboxItem(filteredItems[(idx + 1) % filteredItems.length]);
        }
      } else if (e.key === 'ArrowLeft') {
        const idx = filteredItems.findIndex((i) => i.id === lightboxItem.id);
        if (idx >= 0) {
          setLightboxItem(
            filteredItems[(idx - 1 + filteredItems.length) % filteredItems.length]
          );
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxItem, filteredItems]);

  const handleStep = (direction: -1 | 1) => {
    const base = manualTargetRef.current ?? offsetRef.current;
    const snapped = Math.round(base / CARD_STEP) * CARD_STEP;
    manualTargetRef.current = snapped + direction * CARD_STEP;
  };

  const handleJumpToIndex = (index: number) => {
    manualTargetRef.current = index * CARD_STEP;
    setActiveIndex(index);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') {
      setIsHoverPaused(true);
    }
  };

  const handlePointerLeave = () => {
    setIsHoverPaused(false);
    setIsPressPaused(false);
    setIsDragging(false);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    setIsPressPaused(true);
    setIsDragging(true);
    manualTargetRef.current = null;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    dragDistanceRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartXRef.current;
    dragDistanceRef.current = Math.max(dragDistanceRef.current, Math.abs(dx));
    offsetRef.current = dragStartOffsetRef.current - dx;
  };

  const handlePointerUp = () => {
    setIsPressPaused(false);
    setIsDragging(false);
  };

  const handleCardClick = (item: FinishGalleryItem) => {
    if (dragDistanceRef.current > 8) return;
    setLightboxItem(item);
  };

  const handleRequestWithFinish = (item: FinishGalleryItem) => {
    setLightboxItem(null);
    onRequestFinishQuote(
      `${item.name} (${item.code}) — ${item.coatingSystem} · ${item.sheen} on ${item.substrate}`
    );
  };

  return (
    <section
      id="finishes-gallery"
      className="py-20 sm:py-24 border-t border-[#C9C9C9]/10 bg-[#141414] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header & Finish Family Filters */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#C2A984] tracking-wide">
              Signature Finishes Gallery
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#ECEAE4] mt-2 text-balance">
              Explore Every Sheen, Stain, Cerused Grain &amp; Catalyzed Enamel
            </h2>
            <p className="text-base text-[#B8B4AE] mt-3 leading-relaxed">
              Browse our completed finish archive as it glides past, pause or drag the carousel
              at any moment, or open any piece for full coating specifications.
            </p>
          </div>

          {/* Interactive Finish Family Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter finishes by family"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#22211F] border border-[#C9C9C9]/12 rounded-lg self-start"
          >
            {FINISH_FAMILIES.map((family) => {
              const active = selectedFamily === family;
              return (
                <button
                  key={family}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedFamily(family)}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#A8906C] text-[#141414] font-semibold'
                      : 'text-[#C9C9C9] hover:text-[#ECEAE4]'
                  }`}
                >
                  {family === 'All' ? 'All Finishes' : family}
                </button>
              );
            })}
          </div>
        </div>

        {/* Carousel Control Bar — Step, Speed & View Mode */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#C9C9C9]/10">
          <div className="flex flex-wrap items-center gap-2.5">
            {viewMode === 'carousel' && (
              <>
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous finish"
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg bg-[#22211F] border border-[#C9C9C9]/15 text-[#ECEAE4] hover:border-[#C2A984] hover:text-[#C2A984] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label="Next finish"
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg bg-[#22211F] border border-[#C9C9C9]/15 text-[#ECEAE4] hover:border-[#C2A984] hover:text-[#C2A984] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Speed Control */}
                <div
                  className="hidden sm:inline-flex items-center gap-1 p-1 rounded-lg bg-[#1C1B1A] border border-[#C9C9C9]/12"
                  aria-label="Carousel spin speed"
                >
                  <button
                    type="button"
                    onClick={() => setSpeedMode('slow')}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                      speedMode === 'slow'
                        ? 'bg-[#2C2A27] text-[#C2A984]'
                        : 'text-[#A3A09A] hover:text-[#ECEAE4]'
                    }`}
                  >
                    Slow
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpeedMode('normal')}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                      speedMode === 'normal'
                        ? 'bg-[#2C2A27] text-[#C2A984]'
                        : 'text-[#A3A09A] hover:text-[#ECEAE4]'
                    }`}
                  >
                    Standard
                  </button>
                </div>

                <span className="text-xs text-[#A3A09A] pl-1 whitespace-nowrap">
                  {isPressPaused
                    ? 'Paused while pressing · Release to spin'
                    : effectivePaused
                      ? 'Paused on hover · Move away to spin'
                      : 'Hover or press to pause · Drag to browse'}
                </span>
              </>
            )}

            {viewMode === 'grid' && (
              <span className="text-xs text-[#A3A09A] font-mono tabular-nums">
                Showing {filteredItems.length} of {FINISH_GALLERY_ITEMS.length} signature finishes
              </span>
            )}
          </div>

          {/* View Mode Switcher: Spinning Carousel vs Full Finishes Grid */}
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#22211F] border border-[#C9C9C9]/12">
            <button
              type="button"
              onClick={() => setViewMode('carousel')}
              className={`min-h-[34px] px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'carousel'
                  ? 'bg-[#2E2C29] text-[#C2A984]'
                  : 'text-[#A3A09A] hover:text-[#ECEAE4]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Spinning Reel</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`min-h-[34px] px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-[#2E2C29] text-[#C2A984]'
                  : 'text-[#A3A09A] hover:text-[#ECEAE4]'
              }`}
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              <span>All Finishes Grid</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIEW 1: SELF-SPINNING INTERACTIVE SHOWCASE CAROUSEL */}
      {viewMode === 'carousel' ? (
        <div>
          <div
            className={`relative w-full overflow-hidden select-none touch-pan-y ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onTouchStart={() => setIsPressPaused(true)}
            onTouchEnd={() => setIsPressPaused(false)}
            onTouchCancel={() => setIsPressPaused(false)}
          >
            {/* Subtle Obsidian Edge Vignettes for Architectural Depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-20 z-10 bg-gradient-to-r from-[#141414] to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-20 z-10 bg-gradient-to-l from-[#141414] to-transparent"
            />

            <div
              ref={trackRef}
              className="flex items-stretch will-change-transform pl-4 sm:pl-6 lg:pl-8 py-2"
              style={{ gap: `${CARD_GAP}px` }}
            >
              {trackItems.map(({ item, key }) => {
                const imgBroken = failedImages[item.id];
                return (
                  <article
                    key={key}
                    style={{ width: `${CARD_WIDTH_DESKTOP}px` }}
                    className="shrink-0 bg-[#22211F] border border-[#C9C9C9]/14 hover:border-[#A8906C]/70 rounded-xl overflow-hidden transition-colors flex flex-col group"
                  >
                    {/* 4:3 Finish Photography */}
                    <button
                      type="button"
                      onClick={() => handleCardClick(item)}
                      className="relative aspect-[4/3] w-full bg-[#121212] overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2A984]"
                    >
                      {!imgBroken ? (
                        <img
                          src={item.image}
                          alt={`${item.name} — ${item.coatingSystem} in ${item.sheen} on ${item.substrate}`}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
                          style={{ backgroundColor: item.swatchHex }}
                        >
                          <span className="font-mono text-xs text-white/80">{item.code}</span>
                          <span className="font-serif text-xl text-white mt-1">{item.name}</span>
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs text-[#ECEAE4]">
                        <span className="font-mono tabular-nums text-[#C2A984]">
                          {item.code} · {item.sheen}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#ECEAE4]/90 group-hover:text-[#C2A984] transition-colors">
                          <Expand className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </span>
                      </div>
                    </button>

                    {/* Clean Unboxed Architectural Metadata */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#A3A09A]">
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-2.5 rounded-sm border border-[#C9C9C9]/30 shrink-0"
                            style={{ backgroundColor: item.swatchHex }}
                          />
                          <span className="text-[#C2A984] font-medium">{item.family}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{item.substrate}</span>
                        </div>

                        <h3 className="font-serif text-xl text-[#ECEAE4] mt-2 leading-snug">
                          {item.name}
                        </h3>

                        <p className="text-xs sm:text-sm text-[#B8B4AE] mt-2 leading-relaxed line-clamp-2">
                          {item.buildNotes}
                        </p>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-[#C9C9C9]/10 flex items-center justify-between gap-3">
                        <span className="text-xs text-[#A3A09A] truncate">
                          {item.coatingSystem}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRequestWithFinish(item)}
                          className="text-xs font-semibold text-[#C2A984] hover:text-[#ECEAE4] inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Specify</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Quick-Jump Finish Swatch Index Strip */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-[#C9C9C9]/10">
              <div className="flex flex-wrap items-center gap-2">
                {filteredItems.map((item, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleJumpToIndex(idx)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs inline-flex items-center gap-2 border transition-colors whitespace-nowrap ${
                        isCurrent
                          ? 'bg-[#262523] border-[#A8906C] text-[#ECEAE4] font-medium'
                          : 'bg-transparent border-[#C9C9C9]/12 text-[#A3A09A] hover:text-[#ECEAE4] hover:border-[#C9C9C9]/30'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-sm border border-[#C9C9C9]/30 shrink-0"
                        style={{ backgroundColor: item.swatchHex }}
                      />
                      <span className="font-mono tabular-nums text-[11px] text-[#C2A984]">
                        {item.code}
                      </span>
                      <span className="hidden md:inline">{item.name}</span>
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-xs tabular-nums text-[#A3A09A] whitespace-nowrap">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(filteredItems.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* VIEW 2: FULL ALL-FINISHES EDITORIAL GALLERY GRID */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredItems.map((item) => {
              const imgBroken = failedImages[item.id];
              return (
                <article
                  key={item.id}
                  className="bg-[#22211F] border border-[#C9C9C9]/14 hover:border-[#A8906C]/70 rounded-xl overflow-hidden flex flex-col transition-colors group"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="relative aspect-[4/3] w-full bg-[#121212] overflow-hidden text-left"
                  >
                    {!imgBroken ? (
                      <img
                        src={item.image}
                        alt={`${item.name} — ${item.coatingSystem}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center p-4 text-white font-serif text-lg"
                        style={{ backgroundColor: item.swatchHex }}
                      >
                        {item.name}
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-xs">
                      <span className="font-mono tabular-nums text-[#C2A984]">{item.sheen}</span>
                      <Expand className="w-3.5 h-3.5 text-[#ECEAE4] opacity-80 group-hover:text-[#C2A984]" />
                    </div>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] text-[#A3A09A]">
                        <span
                          aria-hidden="true"
                          className="w-2.5 h-2.5 rounded-sm border border-[#C9C9C9]/30 shrink-0"
                          style={{ backgroundColor: item.swatchHex }}
                        />
                        <span className="text-[#C2A984]">{item.family}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{item.code}</span>
                      </div>
                      <h3 className="font-serif text-lg text-[#ECEAE4] mt-1.5 leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#B8B4AE] mt-1.5 line-clamp-2 leading-relaxed">
                        {item.buildNotes}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#C9C9C9]/10 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#A3A09A] truncate">{item.substrate}</span>
                      <button
                        type="button"
                        onClick={() => handleRequestWithFinish(item)}
                        className="text-xs font-semibold text-[#C2A984] hover:text-[#ECEAE4] whitespace-nowrap shrink-0"
                      >
                        Request Finish
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX FINISH INSPECTOR MODAL */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="finish-lightbox-title"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="w-full max-w-5xl bg-[#1C1B1A] border border-[#C9C9C9]/18 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            {/* High-Res Photo Stage */}
            <div className="lg:col-span-7 relative bg-[#121212] min-h-[280px] sm:min-h-[420px]">
              {!failedImages[lightboxItem.id] ? (
                <img
                  src={lightboxItem.image}
                  alt={`${lightboxItem.name} high-resolution wood finish showcase`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center p-8 font-serif text-2xl text-white"
                  style={{ backgroundColor: lightboxItem.swatchHex }}
                >
                  {lightboxItem.name}
                </div>
              )}

              {/* Lightbox Prev / Next Navigation */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const idx = filteredItems.findIndex((i) => i.id === lightboxItem.id);
                    setLightboxItem(
                      filteredItems[(idx - 1 + filteredItems.length) % filteredItems.length]
                    );
                  }}
                  aria-label="Previous finish"
                  className="min-h-[40px] min-w-[40px] rounded-lg bg-[#141414]/90 border border-[#C9C9C9]/20 text-[#ECEAE4] hover:border-[#C2A984] inline-flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = filteredItems.findIndex((i) => i.id === lightboxItem.id);
                    setLightboxItem(filteredItems[(idx + 1) % filteredItems.length]);
                  }}
                  aria-label="Next finish"
                  className="min-h-[40px] min-w-[40px] rounded-lg bg-[#141414]/90 border border-[#C9C9C9]/20 text-[#ECEAE4] hover:border-[#C2A984] inline-flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Technical Finish Spec Sheet */}
            <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-[#C2A984] font-mono">
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-sm border border-[#C9C9C9]/30 shrink-0"
                      style={{ backgroundColor: lightboxItem.swatchHex }}
                    />
                    <span>{lightboxItem.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lightboxItem.family}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightboxItem(null)}
                    aria-label="Close finish viewer"
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#C9C9C9]/20 text-[#ECEAE4] hover:border-[#C2A984] hover:text-[#C2A984]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h3
                  id="finish-lightbox-title"
                  className="font-serif text-2xl sm:text-3xl text-[#ECEAE4] mt-3 leading-snug"
                >
                  {lightboxItem.name}
                </h3>

                <p className="text-sm text-[#B8B4AE] leading-relaxed mt-3">
                  {lightboxItem.buildNotes}
                </p>

                <dl className="mt-6 pt-5 border-t border-[#C9C9C9]/12 space-y-3.5 text-xs sm:text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#A3A09A]">Metered Sheen</dt>
                    <dd className="font-mono tabular-nums text-[#C2A984] font-medium text-right">
                      {lightboxItem.sheen}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#A3A09A]">Coating System</dt>
                    <dd className="text-[#ECEAE4] text-right">{lightboxItem.coatingSystem}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#A3A09A]">Wood Substrate</dt>
                    <dd className="text-[#ECEAE4] text-right">{lightboxItem.substrate}</dd>
                  </div>
                  <div className="pt-2 border-t border-[#C9C9C9]/10">
                    <dt className="text-[#A3A09A] text-xs mb-1">Recommended Applications</dt>
                    <dd className="text-[#DFDDD8] text-xs leading-relaxed">
                      {lightboxItem.applications}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 pt-4 border-t border-[#C9C9C9]/12 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleRequestWithFinish(lightboxItem)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#A8906C] hover:bg-[#C2A984] text-[#141414] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>Request Quote in This Finish</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
