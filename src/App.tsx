import { useEffect, useState } from 'react';
import { ArrowRight, Check, Menu, X } from 'lucide-react';
import BeforeAfterGallery from './components/BeforeAfterGallery';
import CrewPortal from './components/CrewPortal';
import FinishResearchAndPreview from './components/FinishResearchAndPreview';
import FinishStudio3D from './components/FinishStudio3D';
import QuoteRequestSection, { SubmittedQuotePayload } from './components/QuoteRequestSection';
import {
  CrewJob,
  FormulaEntry,
  HERO_IMAGE,
  INITIAL_CREW_JOBS,
  JobStage,
  PROCESS_STAGES,
  SERVICES,
} from './data/finishingData';

const STORAGE_KEY = 'hp_finishing_crew_jobs_v1';

export default function App() {
  const [activeView, setActiveView] = useState<'public' | 'crew'>('public');
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [activeProcessStep, setActiveProcessStep] = useState<number>(0);
  const [heroImageError, setHeroImageError] = useState<boolean>(false);

  // Handoffs into Quote Request form
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [preselectedFinishNote, setPreselectedFinishNote] = useState<string | undefined>(undefined);

  // Persistent Crew Portal state pre-populated with 3 realistic jobs
  const [crewJobs, setCrewJobs] = useState<CrewJob[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fall back to initial sample jobs
    }
    return INITIAL_CREW_JOBS;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(crewJobs));
    } catch {
      // Ignore storage quota issues
    }
  }, [crewJobs]);

  const scrollToSection = (sectionId: string) => {
    setMobileNavOpen(false);
    if (activeView !== 'public') {
      setActiveView('public');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectServiceForQuote = (quoteType: string) => {
    setPreselectedService(quoteType);
    scrollToSection('quote');
  };

  const handleUseStudioFinishInQuote = (finishSummary: string) => {
    setPreselectedFinishNote(finishSummary);
    scrollToSection('quote');
  };

  const handleToggleMilestone = (jobId: string, milestoneId: string) => {
    setCrewJobs((prev) =>
      prev.map((job) => {
        if (job.id !== jobId) return job;
        return {
          ...job,
          milestones: job.milestones.map((m) =>
            m.id === milestoneId ? { ...m, completed: !m.completed } : m
          ),
        };
      })
    );
  };

  const handleUpdateStage = (jobId: string, nextStage: JobStage) => {
    setCrewJobs((prev) =>
      prev.map((job) => (job.id === jobId ? { ...job, stage: nextStage } : job))
    );
  };

  const handleAddFormula = (jobId: string, entry: Omit<FormulaEntry, 'id'>) => {
    setCrewJobs((prev) =>
      prev.map((job) => {
        if (job.id !== jobId) return job;
        return {
          ...job,
          formulas: [{ ...entry, id: `f-${Date.now()}` }, ...job.formulas],
        };
      })
    );
  };

  const handleAddJob = (newJob: CrewJob) => {
    setCrewJobs((prev) => [newJob, ...prev]);
  };

  const handlePromoteQuoteToCrew = (quote: SubmittedQuotePayload) => {
    const newId = `job-${Date.now()}`;
    const promoted: CrewJob = {
      id: newId,
      workOrderNumber: quote.referenceId.replace('2026-', ''),
      clientName: quote.name,
      projectTitle: `${quote.projectType} — Estimate Intake`,
      category: quote.category,
      pieceCount: quote.pieceCount,
      woodSpecies: quote.condition,
      stage: 'Prep/Washing',
      dueDate: '2026-12-30',
      assignedLead: 'Shop Estimator',
      location: 'Intake Queue',
      milestones: [
        { id: `${newId}-m1`, stage: 'Prep/Washing', label: 'On-site inspection, sample board & degrease', completed: false },
        { id: `${newId}-m2`, stage: 'Filling/Sanding', label: 'Surface filling & multi-stage sanding (180–320)', completed: false },
        { id: `${newId}-m3`, stage: 'Ready for Spray', label: 'Controlled HVLP conversion varnish topcoats', completed: false },
        { id: `${newId}-m4`, stage: 'Completed', label: 'Final inspection, touch-up & hardware rehang', completed: false },
      ],
      formulas: quote.notes
        ? [
            {
              id: `${newId}-f1`,
              date: new Date().toISOString().slice(0, 10),
              technician: 'Client Intake',
              productName: 'Requested Finish Notes',
              tintOrStain: quote.notes.slice(0, 120),
              catalystRatio: 'Pending Sample',
              sheen: 'TBD',
              notes: `Client Contact: ${quote.contact}`,
            },
          ]
        : [],
    };
    setCrewJobs((prev) => [promoted, ...prev]);
    setActiveView('crew');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentStage = PROCESS_STAGES[activeProcessStep];

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#1F2421]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#F8F5F0]/95 backdrop-blur-sm border-b border-[#2C1E16]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveView('public');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#2C1E16] whitespace-nowrap shrink-0 text-left"
          >
            HP Professional Finishing
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#555D58]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="hover:text-[#2C1E16] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('gallery')}
              className="hover:text-[#2C1E16] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Before &amp; After
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('process')}
              className="hover:text-[#2C1E16] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Process
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('quote')}
              className="hover:text-[#2C1E16] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Request a Quote
            </button>
          </nav>

          {/* Zone 3: Subtle Crew Portal Toggle + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                setActiveView((prev) => (prev === 'public' ? 'crew' : 'public'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
                activeView === 'crew'
                  ? 'bg-[#2C1E16] text-[#F8F5F0] border-[#2C1E16]'
                  : 'bg-transparent text-[#2C1E16] border-[#2C1E16]/25 hover:border-[#B8860B] hover:text-[#B8860B]'
              }`}
            >
              {activeView === 'crew' ? 'Public Website' : 'Crew Portal'}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#2C1E16]/15 text-[#2C1E16]"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#2C1E16]/10 bg-[#F8F5F0] px-4 py-3 space-y-1">
            {[
              { id: 'services', label: 'Services' },
              { id: 'finish-studio', label: '3D Finish Studio' },
              { id: 'gallery', label: 'Before & After Gallery' },
              { id: 'process', label: 'Restoration Process' },
              { id: 'quote', label: 'Request a Quote' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-[#2C1E16] hover:bg-[#EFEAE1] rounded-lg"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {activeView === 'crew' ? (
        <CrewPortal
          jobs={crewJobs}
          onToggleMilestone={handleToggleMilestone}
          onUpdateStage={handleUpdateStage}
          onAddFormula={handleAddFormula}
          onAddJob={handleAddJob}
          onBackToSite={() => {
            setActiveView('public');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : (
        <main>
          {/* 1. HERO SECTION — Balanced Editorial Split + Craft Standards Row */}
          <section className="pt-10 sm:pt-14 pb-16 sm:pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Editorial Copy Column */}
                <div className="lg:col-span-5 flex flex-col justify-center">
                  <p className="text-xs font-semibold text-[#B8860B] tracking-wide">
                    Architectural Wood Finishing &amp; Restoration
                  </p>
                  <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] leading-[1.08] tracking-tight text-[#2C1E16] mt-3 text-balance">
                    Factory-Grade Spray Finishes. Meticulous Surface Craft.
                  </h1>
                  <p className="text-base sm:text-[17px] text-[#555D58] leading-relaxed mt-5 max-w-[54ch]">
                    We restore residential kitchen cabinetry, heirloom fine furniture, and
                    commercial architectural millwork through disciplined multi-stage preparation
                    and catalyzed HVLP booth finishing built to endure decades of daily use.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => scrollToSection('quote')}
                      className="min-h-[48px] px-6 py-3 rounded-lg bg-[#2C1E16] hover:bg-[#433025] text-[#F8F5F0] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <span>Get a Free Estimate</span>
                      <ArrowRight className="w-4 h-4 text-[#D4A537]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('gallery')}
                      className="min-h-[48px] px-6 py-3 rounded-lg border border-[#2C1E16]/25 hover:border-[#B8860B] text-[#2C1E16] text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      View Transformations
                    </button>
                  </div>
                </div>

                {/* Primary Hero Photograph (16:9 / stretched cleanly to match copy height) */}
                <div className="lg:col-span-7">
                  <div className="relative w-full h-full min-h-[300px] sm:min-h-[420px] rounded-xl overflow-hidden bg-[#2C1E16] border border-[#2C1E16]/15">
                    {!heroImageError ? (
                      <img
                        src={HERO_IMAGE}
                        alt="Newly spray-refinished warm linen shaker kitchen cabinets and espresso walnut island by HP Professional Finishing"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImageError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-10 text-[#F8F5F0] font-serif text-2xl">
                        HP Professional Finishing Studio
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#F8F5F0]/90">
                      <span>Warm Alabaster Linen &amp; Black Walnut Island</span>
                      <span className="font-mono">2K Conversion Varnish · 30° Satin</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Full-Width 4-Column Shop Standards Strip Below Hero Split */}
              <div className="mt-10 pt-8 border-t border-[#2C1E16]/12 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                <div>
                  <div className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#2C1E16]">
                    4-Stage
                  </div>
                  <p className="text-xs sm:text-sm text-[#555D58] mt-1">
                    Degreasing, grain filling, dustless sanding &amp; catalyzed spraying
                  </p>
                </div>
                <div>
                  <div className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#2C1E16]">
                    KCMA 2K
                  </div>
                  <p className="text-xs sm:text-sm text-[#555D58] mt-1">
                    Industrial conversion varnish &amp; waterborne polyurethane coatings
                  </p>
                </div>
                <div>
                  <div className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#2C1E16]">
                    ±2° Gloss
                  </div>
                  <p className="text-xs sm:text-sm text-[#555D58] mt-1">
                    Meter-verified sheen uniformity from 10° Dead Flat to 85° Gloss
                  </p>
                </div>
                <div>
                  <div className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#2C1E16]">
                    5–7 Days
                  </div>
                  <p className="text-xs sm:text-sm text-[#555D58] mt-1">
                    Typical residential kitchen turnaround with booth-cured doors
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 2. SERVICES GRID — Asymmetric Editorial 2x2 Layout */}
          <section id="services" className="py-20 sm:py-24 border-t border-[#2C1E16]/10 bg-[#EFEAE1]/45">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-12">
                <p className="text-xs font-semibold text-[#B8860B] tracking-wide">
                  Finishing Disciplines
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#2C1E16] mt-2 text-balance">
                  Specialized Craft Across Residential &amp; Architectural Woodwork
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8">
                {SERVICES.map((service, idx) => {
                  const spanClass =
                    idx === 0 || idx === 3 ? 'md:col-span-7' : 'md:col-span-5';
                  return (
                    <article
                      key={service.id}
                      className={`${spanClass} bg-[#FFFFFF] border border-[#2C1E16]/12 rounded-xl p-6 sm:p-8 flex flex-col justify-between`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#555D58]">
                          <span className="font-mono text-[#B8860B] font-medium">
                            {service.number}.
                          </span>
                          <span className="font-mono tabular-nums">{service.typicalTimeline}</span>
                        </div>

                        <h3 className="font-serif text-2xl text-[#2C1E16] mt-3 leading-snug text-balance">
                          {service.title}
                        </h3>

                        <p className="text-sm text-[#555D58] leading-relaxed mt-3">
                          {service.summary}
                        </p>

                        <ul className="mt-5 pt-5 border-t border-[#2C1E16]/10 space-y-2 text-xs sm:text-sm text-[#1F2421]">
                          {service.deliverables.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                              <Check className="w-4 h-4 text-[#B8860B] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#2C1E16]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="text-xs text-[#555D58] truncate">
                          System: <span className="text-[#1F2421]">{service.coatingSpec}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSelectServiceForQuote(service.quoteType)}
                          className="text-xs sm:text-sm font-semibold text-[#2C1E16] hover:text-[#B8860B] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Estimate this service</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. INTERACTIVE 3D FINISH STUDIO + LIVE COATINGS RESEARCH & HIGH-RES PREVIEW */}
          <section id="finish-studio" className="py-20 sm:py-24 border-t border-[#2C1E16]/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-10">
                <p className="text-xs font-semibold text-[#B8860B] tracking-wide">
                  Interactive Finish &amp; Sheen Studio
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#2C1E16] mt-2 text-balance">
                  Inspect Conversion Varnish Sheen, Grain Depth &amp; Joinery in 3D
                </h2>
                <p className="text-base text-[#555D58] mt-3 leading-relaxed">
                  Orbit under raking studio light to compare 10° Dead Flat through 85° Rubbed Gloss
                  sheens, swap solid wood stains and opaque conversion varnishes, or explode the
                  shaker door joinery to inspect full-profile spray coverage.
                </p>
              </div>

              <FinishStudio3D onRequestEstimateWithFinish={handleUseStudioFinishInQuote} />

              <FinishResearchAndPreview />
            </div>
          </section>

          {/* 4. BEFORE & AFTER TRANSFORMATION GALLERY */}
          <BeforeAfterGallery />

          {/* 5. STEP-BY-STEP 4-STAGE RESTORATION PROCESS */}
          <section id="process" className="py-20 sm:py-24 border-t border-[#2C1E16]/10 bg-[#2C1E16] text-[#F8F5F0]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-12">
                <p className="text-xs font-semibold text-[#D4A537] tracking-wide">
                  Disciplined Shop Workflow
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#F8F5F0] mt-2 text-balance">
                  Four Non-Negotiable Stages Behind Every Lasting Finish
                </h2>
                <p className="text-base text-[#EFEAE1]/75 mt-3 leading-relaxed">
                  Ninety percent of finish failure traces back to rushed surface preparation. Every
                  work order passes four documented inspection gates before leaving our facility.
                </p>
              </div>

              {/* 4-Stage Interactive Selector Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {PROCESS_STAGES.map((stage, index) => {
                  const isActive = index === activeProcessStep;
                  return (
                    <button
                      key={stage.step}
                      type="button"
                      onClick={() => setActiveProcessStep(index)}
                      className={`text-left p-5 rounded-xl border transition-colors ${
                        isActive
                          ? 'bg-[#433025] border-[#D4A537]'
                          : 'bg-[#1E140F]/70 border-[#F8F5F0]/12 hover:border-[#F8F5F0]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className={isActive ? 'text-[#D4A537]' : 'text-[#EFEAE1]/60'}>
                          Stage {stage.step}
                        </span>
                        <span className="text-[#EFEAE1]/40">
                          {index < 3 ? '→' : '✓'}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl text-[#F8F5F0] mt-2 leading-snug">
                        {stage.title}
                      </h3>
                      <p className="text-xs text-[#EFEAE1]/70 mt-2 line-clamp-2 leading-relaxed">
                        {stage.shopStandard}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active Stage Technical Detail Panel */}
              <div className="mt-6 bg-[#1E140F] border border-[#F8F5F0]/12 rounded-xl p-6 sm:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
                  <div className="lg:col-span-6">
                    <div className="text-xs font-mono text-[#D4A537]">
                      Stage {currentStage.step} of 04 · Shop Protocol
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#F8F5F0] mt-2">
                      {currentStage.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#EFEAE1]/80 mt-3 leading-relaxed">
                      {currentStage.summary}
                    </p>
                  </div>

                  <dl className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#F8F5F0]/12 lg:pl-8 text-xs sm:text-sm">
                    <div>
                      <dt className="text-[#D4A537] font-medium">Shop Tolerance</dt>
                      <dd className="text-[#F8F5F0] mt-1">{currentStage.shopStandard}</dd>
                    </div>
                    <div>
                      <dt className="text-[#D4A537] font-medium">Inspection Gate</dt>
                      <dd className="text-[#F8F5F0] mt-1">{currentStage.inspectionGate}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-[#D4A537] font-medium">Chemistry, Abrasives &amp; Equipment</dt>
                      <dd className="text-[#EFEAE1]/85 mt-1">{currentStage.materials}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </section>

          {/* 6. INTERACTIVE QUOTE REQUEST FORM */}
          <QuoteRequestSection
            preselectedService={preselectedService}
            preselectedFinishNote={preselectedFinishNote}
            onPromoteQuoteToCrew={handlePromoteQuoteToCrew}
          />
        </main>
      )}

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#1E140F] text-[#EFEAE1]/75 border-t border-[#F8F5F0]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="font-serif text-xl text-[#F8F5F0]">HP Professional Finishing</div>
            <p className="text-xs text-[#EFEAE1]/60 mt-1.5">
              Residential Cabinetry · Heirloom Furniture Restoration · Commercial Architectural Millwork
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="hover:text-[#D4A537] transition-colors"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('gallery')}
              className="hover:text-[#D4A537] transition-colors"
            >
              Gallery
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('process')}
              className="hover:text-[#D4A537] transition-colors"
            >
              Process
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('quote')}
              className="hover:text-[#D4A537] transition-colors"
            >
              Request Estimate
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView((prev) => (prev === 'public' ? 'crew' : 'public'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-[#D4A537] hover:text-[#F8F5F0] font-medium transition-colors"
            >
              {activeView === 'crew' ? 'Public Website' : 'Crew Portal'}
            </button>
          </div>
        </div>
        <div className="border-t border-[#F8F5F0]/8 py-4 text-center text-[11px] text-[#EFEAE1]/45">
          © {new Date().getFullYear()} HP Professional Finishing. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
