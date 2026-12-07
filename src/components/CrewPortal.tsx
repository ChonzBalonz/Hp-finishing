import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Beaker,
  CheckSquare,
  ExternalLink,
  Loader2,
  Plus,
  Search,
  Square,
  Wrench,
  X,
} from 'lucide-react';
import {
  BRAND_LOGO_URL,
  CrewJob,
  FormulaEntry,
  JOB_STAGES,
  JobStage,
  ProjectCategory,
} from '../data/finishingData';

interface CrewPortalProps {
  jobs: CrewJob[];
  onToggleMilestone: (jobId: string, milestoneId: string) => void;
  onUpdateStage: (jobId: string, nextStage: JobStage) => void;
  onAddFormula: (jobId: string, entry: Omit<FormulaEntry, 'id'>) => void;
  onAddJob: (job: CrewJob) => void;
  onBackToSite: () => void;
}

interface GeneratedFormulaSpec {
  formulaTitle: string;
  baseProduct: string;
  catalystRatio: string;
  reducerSpec: string;
  wetFilmMils: string;
  gritProgression: string;
  boothTipAndPressure: string;
  shopNotes: string;
}

const STAGE_FILTERS: Array<'All' | JobStage> = ['All', ...JOB_STAGES];

export default function CrewPortal({
  jobs,
  onToggleMilestone,
  onUpdateStage,
  onAddFormula,
  onAddJob,
  onBackToSite,
}: CrewPortalProps) {
  const [stageFilter, setStageFilter] = useState<'All' | JobStage>('All');
  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id ?? '');
  const [showNewJobModal, setShowNewJobModal] = useState<boolean>(false);
  const [showFormulaForm, setShowFormulaForm] = useState<boolean>(false);
  const [crewUtilityTab, setCrewUtilityTab] = useState<'none' | 'formula-ai' | 'spec-search'>('none');

  // New Work Order form state
  const [newClient, setNewClient] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ProjectCategory>('Cabinetry');
  const [newPieces, setNewPieces] = useState('');
  const [newSpecies, setNewSpecies] = useState('');
  const [newLead, setNewLead] = useState('Carlos M.');
  const [newLocation, setNewLocation] = useState('Shop Booth A');
  const [newStage, setNewStage] = useState<JobStage>('Prep/Washing');
  const [newDueDate, setNewDueDate] = useState('2026-12-28');
  const [newInitialFormula, setNewInitialFormula] = useState('');

  // Inline Formula Logger state
  const [fProduct, setFProduct] = useState('');
  const [fTint, setFTint] = useState('');
  const [fCatalyst, setFCatalyst] = useState('10:1');
  const [fSheen, setFSheen] = useState('30° Satin');
  const [fTech, setFTech] = useState('Carlos M.');
  const [fNotes, setFNotes] = useState('');

  // Crew AI Formula Calculator state
  const [calcSpecies, setCalcSpecies] = useState('Red Oak (Open Grain)');
  const [calcCoating, setCalcCoating] = useState('2K Conversion Varnish (Opaque)');
  const [calcSheen, setCalcSheen] = useState('30° Satin');
  const [calcNotes, setCalcNotes] = useState('');
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcResult, setCalcResult] = useState<GeneratedFormulaSpec | null>(null);
  const [calcError, setCalcError] = useState('');

  // Crew Search-Grounded Datasheet Lookup state
  const [specQuery, setSpecQuery] = useState('');
  const [specLoading, setSpecLoading] = useState(false);
  const [specAnswer, setSpecAnswer] = useState('');
  const [specSources, setSpecSources] = useState<Array<{ title: string; uri: string }>>([]);
  const [specError, setSpecError] = useState('');

  const filteredJobs =
    stageFilter === 'All' ? jobs : jobs.filter((job) => job.stage === stageFilter);

  const selectedJob =
    filteredJobs.find((j) => j.id === selectedJobId) ??
    jobs.find((j) => j.id === selectedJobId) ??
    filteredJobs[0] ??
    jobs[0] ??
    null;

  const getStageCount = (stage: 'All' | JobStage) => {
    if (stage === 'All') return jobs.length;
    return jobs.filter((j) => j.stage === stage).length;
  };

  const handleCreateWorkOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!newClient.trim() || !newTitle.trim()) return;

    const nextNum = 416 + jobs.length;
    const newId = `job-${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);

    const created: CrewJob = {
      id: newId,
      workOrderNumber: `HP-${nextNum}`,
      clientName: newClient.trim(),
      projectTitle: newTitle.trim(),
      category: newCategory,
      pieceCount: newPieces.trim() || 'TBD',
      woodSpecies: newSpecies.trim() || 'Hardwood / Mixed',
      stage: newStage,
      dueDate: newDueDate,
      assignedLead: newLead.trim() || 'Shop Crew',
      location: newLocation.trim() || 'Main Finishing Shop',
      milestones: [
        { id: `${newId}-m1`, stage: 'Prep/Washing', label: 'Hardware removal, labeling & industrial degreasing', completed: newStage !== 'Prep/Washing' },
        { id: `${newId}-m2`, stage: 'Filling/Sanding', label: 'Grain fill, wood repairs & 180/220 grit sanding', completed: newStage === 'Ready for Spray' || newStage === 'Completed' },
        { id: `${newId}-m3`, stage: 'Filling/Sanding', label: 'Primer / sealer coat sprayed & 320-grit denibbed', completed: newStage === 'Ready for Spray' || newStage === 'Completed' },
        { id: `${newId}-m4`, stage: 'Ready for Spray', label: 'Finish topcoats applied & wet-film mil checked', completed: newStage === 'Completed' },
        { id: `${newId}-m5`, stage: 'Completed', label: 'Final sheen inspection, reassembly & client sign-off', completed: newStage === 'Completed' },
      ],
      formulas: newInitialFormula.trim()
        ? [
            {
              id: `${newId}-f1`,
              date: today,
              technician: newLead.trim() || 'Shop Crew',
              productName: newInitialFormula.trim(),
              tintOrStain: 'Specified at intake',
              catalystRatio: 'Per TDS',
              sheen: '30° Satin',
              notes: 'Initial intake coating specification.',
            },
          ]
        : [],
    };

    onAddJob(created);
    setSelectedJobId(newId);
    setStageFilter('All');
    setShowNewJobModal(false);
    setNewClient('');
    setNewTitle('');
    setNewPieces('');
    setNewSpecies('');
    setNewInitialFormula('');
  };

  const handleLogFormula = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedJob || !fProduct.trim()) return;
    onAddFormula(selectedJob.id, {
      date: new Date().toISOString().slice(0, 10),
      technician: fTech.trim() || 'Shop Tech',
      productName: fProduct.trim(),
      tintOrStain: fTint.trim() || 'Clear / Untinted',
      catalystRatio: fCatalyst.trim() || 'N/A',
      sheen: fSheen.trim() || 'Satin',
      notes: fNotes.trim() || 'Logged on shop floor.',
    });
    setFProduct('');
    setFTint('');
    setFNotes('');
    setShowFormulaForm(false);
  };

  const handleRunFormulaAssist = async (e: FormEvent) => {
    e.preventDefault();
    setCalcLoading(true);
    setCalcError('');
    try {
      const res = await fetch('/api/gemini/formula-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          woodSpecies: calcSpecies,
          coatingType: calcCoating,
          targetSheen: calcSheen,
          substrateNotes: calcNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCalcError(data.error || 'Could not compute shop formula.');
        return;
      }
      setCalcResult(data.formula);
    } catch {
      setCalcError('Network error while generating shop formula.');
    } finally {
      setCalcLoading(false);
    }
  };

  const handleLogCalculatedFormula = () => {
    if (!selectedJob || !calcResult) return;
    onAddFormula(selectedJob.id, {
      date: new Date().toISOString().slice(0, 10),
      technician: selectedJob.assignedLead,
      productName: calcResult.baseProduct,
      tintOrStain: calcResult.formulaTitle,
      catalystRatio: `${calcResult.catalystRatio} · Reducer: ${calcResult.reducerSpec}`,
      sheen: calcSheen,
      notes: `Wet film: ${calcResult.wetFilmMils}. Grits: ${calcResult.gritProgression}. Gun: ${calcResult.boothTipAndPressure}. ${calcResult.shopNotes}`,
    });
    setCrewUtilityTab('none');
  };

  const handleSpecLookup = async (e: FormEvent) => {
    e.preventDefault();
    if (!specQuery.trim()) return;
    setSpecLoading(true);
    setSpecError('');
    try {
      const res = await fetch('/api/gemini/search-coatings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: specQuery.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSpecError(data.error || 'Datasheet lookup failed.');
        return;
      }
      setSpecAnswer(data.answer || '');
      setSpecSources(Array.isArray(data.sources) ? data.sources : []);
    } catch {
      setSpecError('Network error while searching manufacturer specs.');
    } finally {
      setSpecLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-72px)] bg-[#1A1A1A] text-[#ECEAE4] pb-20">
      {/* Crew Portal Header Strip */}
      <div className="bg-[#121212] text-[#ECEAE4] border-b border-[#C9C9C9]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="flex items-start gap-4">
              <img
                src={BRAND_LOGO_URL}
                alt="HP Professional Finishing crest"
                className="hidden sm:block h-16 w-16 rounded-md border border-[#A8906C]/30 object-contain shrink-0 bg-[#1A1A1A]"
              />
              <div>
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="inline-flex items-center gap-1.5 text-xs text-[#C2A984] hover:text-[#ECEAE4] transition-colors mb-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Return to Public Website</span>
                </button>
                <h1 className="font-serif text-2xl sm:text-3xl text-[#ECEAE4]">
                  Crew Portal — Active Shop &amp; Jobsite Tracker
                </h1>
                <p className="text-sm text-[#A3A09A] mt-1">
                  Track active cabinetry, furniture, and millwork orders, log catalyst batch formulas,
                  and verify stage milestones on-site.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setCrewUtilityTab((prev) => (prev === 'formula-ai' ? 'none' : 'formula-ai'))
                }
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-2 border transition-colors whitespace-nowrap ${
                  crewUtilityTab === 'formula-ai'
                    ? 'bg-[#A8906C] text-[#141414] border-[#A8906C] font-semibold'
                    : 'bg-[#1C1B1A] text-[#ECEAE4] border-[#C9C9C9]/20 hover:border-[#A8906C]'
                }`}
              >
                <Beaker className="w-4 h-4" />
                <span>Formula &amp; Grit Helper</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setCrewUtilityTab((prev) => (prev === 'spec-search' ? 'none' : 'spec-search'))
                }
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-2 border transition-colors whitespace-nowrap ${
                  crewUtilityTab === 'spec-search'
                    ? 'bg-[#A8906C] text-[#141414] border-[#A8906C] font-semibold'
                    : 'bg-[#1C1B1A] text-[#ECEAE4] border-[#C9C9C9]/20 hover:border-[#A8906C]'
                }`}
              >
                <Search className="w-4 h-4" />
                <span>TDS / VOC Lookup</span>
              </button>

              <button
                type="button"
                onClick={() => setShowNewJobModal(true)}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[#A8906C] hover:bg-[#C2A984] text-[#141414] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>New Work Order</span>
              </button>
            </div>
          </div>

          {/* Stage Filter Tabs */}
          <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-1">
            {STAGE_FILTERS.map((stage) => {
              const active = stageFilter === stage;
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setStageFilter(stage)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                    active
                      ? 'bg-[#ECEAE4] text-[#141414] font-semibold'
                      : 'bg-[#1E1D1B] text-[#C9C9C9] hover:bg-[#2B2A27]'
                  }`}
                >
                  <span>{stage === 'All' ? 'All Active Jobs' : stage}</span>
                  <span className="font-mono tabular-nums opacity-75">
                    {getStageCount(stage)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Expandable Shop Utility Panel (Formula Calculator OR Search-Grounded TDS Lookup) */}
        {crewUtilityTab === 'formula-ai' && (
          <div className="mb-8 bg-[#22211F] border border-[#C9C9C9]/15 rounded-xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl text-[#ECEAE4]">
                  Shop Batch Formula &amp; Sanding Schedule Assistant
                </h2>
                <p className="text-xs text-[#A3A09A] mt-1">
                  Calculate catalyst ratios, wet-film mils, tip sizing, and grit steps for your spray booth.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCrewUtilityTab('none')}
                className="p-2 text-[#A3A09A] hover:text-[#ECEAE4]"
                aria-label="Close formula helper"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRunFormulaAssist} className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                value={calcSpecies}
                onChange={(e) => setCalcSpecies(e.target.value)}
                placeholder="Wood species"
                className="min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
              />
              <input
                type="text"
                value={calcCoating}
                onChange={(e) => setCalcCoating(e.target.value)}
                placeholder="Coating family"
                className="min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
              />
              <input
                type="text"
                value={calcSheen}
                onChange={(e) => setCalcSheen(e.target.value)}
                placeholder="Target sheen"
                className="min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
              />
              <button
                type="submit"
                disabled={calcLoading}
                className="min-h-[42px] px-4 py-2 rounded-lg bg-[#A8906C] hover:bg-[#C2A984] disabled:opacity-50 text-[#141414] text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                {calcLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wrench className="w-4 h-4" />}
                <span>Calculate Formula</span>
              </button>
              <input
                type="text"
                value={calcNotes}
                onChange={(e) => setCalcNotes(e.target.value)}
                placeholder="Optional substrate notes (e.g., high humidity booth, open pores, old lacquer strip)..."
                className="sm:col-span-2 lg:col-span-4 min-h-[40px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4] placeholder:text-[#A3A09A]/60"
              />
            </form>

            {calcError && (
              <div className="mt-3 p-3 rounded-lg bg-[#2D1616] border border-[#F87171]/35 text-xs text-[#FCA5A5] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{calcError}</span>
              </div>
            )}

            {calcResult && (
              <div className="mt-5 p-4 rounded-lg bg-[#161616] border border-[#C9C9C9]/14">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#C9C9C9]/10">
                  <div>
                    <h3 className="font-serif text-lg text-[#ECEAE4]">{calcResult.formulaTitle}</h3>
                    <p className="text-xs text-[#A3A09A]">{calcResult.baseProduct}</p>
                  </div>
                  {selectedJob && (
                    <button
                      type="button"
                      onClick={handleLogCalculatedFormula}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#A8906C] hover:bg-[#C2A984] text-[#141414] text-xs font-semibold whitespace-nowrap"
                    >
                      Log Formula to {selectedJob.workOrderNumber}
                    </button>
                  )}
                </div>
                <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div>
                    <dt className="text-[#A3A09A]">Catalyst Ratio</dt>
                    <dd className="font-mono text-[#ECEAE4] font-medium mt-0.5">{calcResult.catalystRatio}</dd>
                  </div>
                  <div>
                    <dt className="text-[#A3A09A]">Reducer Spec</dt>
                    <dd className="font-mono text-[#ECEAE4] font-medium mt-0.5">{calcResult.reducerSpec}</dd>
                  </div>
                  <div>
                    <dt className="text-[#A3A09A]">Wet Film Build</dt>
                    <dd className="font-mono text-[#ECEAE4] font-medium mt-0.5">{calcResult.wetFilmMils}</dd>
                  </div>
                  <div>
                    <dt className="text-[#A3A09A]">Gun Tip &amp; Pressure</dt>
                    <dd className="font-mono text-[#ECEAE4] font-medium mt-0.5">{calcResult.boothTipAndPressure}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs text-[#ECEAE4]">
                  <strong className="text-[#C2A984]">Grit Progression:</strong> {calcResult.gritProgression}
                </p>
                <p className="mt-1 text-xs text-[#A3A09A]">{calcResult.shopNotes}</p>
              </div>
            )}
          </div>
        )}

        {crewUtilityTab === 'spec-search' && (
          <div className="mb-8 bg-[#22211F] border border-[#C9C9C9]/15 rounded-xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl text-[#ECEAE4]">
                  Live Technical Datasheet &amp; VOC Compliance Search
                </h2>
                <p className="text-xs text-[#A3A09A] mt-1">
                  Search current manufacturer TDS flash times, pot-life limits, and VOC regulations via Google Search grounding.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCrewUtilityTab('none')}
                className="p-2 text-[#A3A09A] hover:text-[#ECEAE4]"
                aria-label="Close datasheet lookup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSpecLookup} className="mt-4 flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={specQuery}
                onChange={(e) => setSpecQuery(e.target.value)}
                placeholder="e.g., ML Campbell Krystal pot life and maximum dry film thickness..."
                className="flex-1 min-h-[42px] px-3.5 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4] placeholder:text-[#A3A09A]/60"
              />
              <button
                type="submit"
                disabled={specLoading || !specQuery.trim()}
                className="min-h-[42px] px-5 py-2 rounded-lg bg-[#A8906C] hover:bg-[#C2A984] disabled:opacity-50 text-[#141414] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {specLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                <span>Look Up TDS</span>
              </button>
            </form>

            {specError && (
              <div className="mt-3 p-3 rounded-lg bg-[#2D1616] border border-[#F87171]/35 text-xs text-[#FCA5A5] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{specError}</span>
              </div>
            )}

            {specAnswer && (
              <div className="mt-4 p-4 rounded-lg bg-[#161616] border border-[#C9C9C9]/12">
                <p className="text-sm text-[#ECEAE4] leading-relaxed whitespace-pre-line">{specAnswer}</p>
                {specSources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#C9C9C9]/10 flex flex-wrap gap-x-4 gap-y-1.5">
                    {specSources.slice(0, 4).map((src) => (
                      <a
                        key={src.uri}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#C2A984] hover:text-[#ECEAE4] inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span>{src.title}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Main 2-Column Job Board: Left Job Queue, Right Active Work Order Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Work Order List */}
          <div className="lg:col-span-5 space-y-3">
            {filteredJobs.length === 0 ? (
              <div className="bg-[#22211F] border border-[#C9C9C9]/12 rounded-xl p-8 text-center">
                <p className="font-serif text-lg text-[#ECEAE4]">No work orders in {stageFilter}</p>
                <p className="text-xs text-[#A3A09A] mt-1">
                  Switch stage filters or create a new work order to assign crew tasks.
                </p>
              </div>
            ) : (
              filteredJobs.map((job) => {
                const doneCount = job.milestones.filter((m) => m.completed).length;
                const pct = job.milestones.length
                  ? Math.round((doneCount / job.milestones.length) * 100)
                  : 0;
                const isSelected = selectedJob?.id === job.id;

                return (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => {
                      setSelectedJobId(job.id);
                      setShowFormulaForm(false);
                    }}
                    className={`w-full text-left p-5 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-[#262523] border-[#A8906C] ring-1 ring-[#A8906C]/40'
                        : 'bg-[#22211F] border-[#C9C9C9]/12 hover:border-[#C9C9C9]/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-medium text-[#C2A984]">
                        {job.workOrderNumber} · {job.category}
                      </span>
                      <span className="font-medium text-[#ECEAE4]">{job.stage}</span>
                    </div>

                    <h3 className="font-serif text-lg text-[#ECEAE4] mt-1.5 leading-snug">
                      {job.projectTitle}
                    </h3>

                    <div className="text-xs text-[#A3A09A] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>{job.clientName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{job.pieceCount}</span>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px] text-[#A3A09A] mb-1">
                        <span>
                          Lead: {job.assignedLead} · Due <span className="font-mono tabular-nums">{job.dueDate}</span>
                        </span>
                        <span className="font-mono tabular-nums text-[#ECEAE4] font-medium">
                          {doneCount}/{job.milestones.length} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#161616] overflow-hidden">
                        <div
                          className="h-full bg-[#A8906C] transition-all duration-200"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Column: Selected Job Detail, Stage Controls, Milestone Checklist & Formula Log */}
          <div className="lg:col-span-7">
            {selectedJob ? (
              <div className="bg-[#22211F] border border-[#C9C9C9]/12 rounded-xl p-6 sm:p-7">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#C9C9C9]/10">
                  <div>
                    <div className="text-xs font-mono text-[#C2A984] flex flex-wrap items-center gap-x-2">
                      <span>{selectedJob.workOrderNumber}</span>
                      <span aria-hidden="true" className="text-[#C9C9C9]/30">/</span>
                      <span className="text-[#A3A09A] font-sans">{selectedJob.location}</span>
                    </div>
                    <h2 className="font-serif text-2xl text-[#ECEAE4] mt-1">
                      {selectedJob.projectTitle}
                    </h2>
                    <p className="text-sm text-[#A3A09A] mt-1">
                      Client: <span className="text-[#ECEAE4] font-medium">{selectedJob.clientName}</span> ·{' '}
                      {selectedJob.woodSpecies}
                    </p>
                  </div>

                  {/* Direct Stage Switcher */}
                  <div className="shrink-0">
                    <label
                      htmlFor="active-job-stage"
                      className="block text-[11px] font-semibold text-[#A3A09A] mb-1"
                    >
                      Current Shop Stage
                    </label>
                    <select
                      id="active-job-stage"
                      value={selectedJob.stage}
                      onChange={(e) => onUpdateStage(selectedJob.id, e.target.value as JobStage)}
                      className="min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/20 text-sm font-medium text-[#ECEAE4] focus:outline-none focus:border-[#A8906C]"
                    >
                      {JOB_STAGES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Spec Summary Row */}
                <dl className="py-4 border-b border-[#C9C9C9]/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <dt className="text-[#A3A09A]">Scope / Count</dt>
                    <dd className="font-mono tabular-nums text-[#ECEAE4] font-medium mt-0.5">
                      {selectedJob.pieceCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#A3A09A]">Assigned Lead</dt>
                    <dd className="text-[#ECEAE4] font-medium mt-0.5">{selectedJob.assignedLead}</dd>
                  </div>
                  <div>
                    <dt className="text-[#A3A09A]">Target Completion</dt>
                    <dd className="font-mono tabular-nums text-[#ECEAE4] font-medium mt-0.5">
                      {selectedJob.dueDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#A3A09A]">Formulas Logged</dt>
                    <dd className="font-mono tabular-nums text-[#ECEAE4] font-medium mt-0.5">
                      {selectedJob.formulas.length} batches
                    </dd>
                  </div>
                </dl>

                {/* Stage Milestone Checklist */}
                <div className="py-5 border-b border-[#C9C9C9]/10">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-serif text-lg text-[#ECEAE4]">
                      Stage Milestones &amp; Quality Sign-Offs
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#A3A09A]">
                      {selectedJob.milestones.filter((m) => m.completed).length} of{' '}
                      {selectedJob.milestones.length} complete
                    </span>
                  </div>

                  <div className="space-y-2">
                    {selectedJob.milestones.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onToggleMilestone(selectedJob.id, m.id)}
                        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-left flex items-start gap-3 transition-colors ${
                          m.completed
                            ? 'bg-[#181817] border-[#C9C9C9]/10 text-[#A3A09A]'
                            : 'bg-[#1D1C1B] border-[#C9C9C9]/18 hover:border-[#A8906C] text-[#ECEAE4]'
                        }`}
                      >
                        {m.completed ? (
                          <CheckSquare className="w-4 h-4 text-[#C2A984] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-[#A3A09A] shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <span className={`text-sm block ${m.completed ? 'line-through opacity-75' : 'font-medium'}`}>
                            {m.label}
                          </span>
                          <span className="text-[11px] text-[#A3A09A]">{m.stage}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Finish & Stain Formula Logbook */}
                <div className="pt-5">
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <h3 className="font-serif text-lg text-[#ECEAE4]">
                      Finish &amp; Stain Formula Log
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowFormulaForm((prev) => !prev)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-[#C9C9C9]/22 hover:border-[#A8906C] text-xs font-semibold text-[#ECEAE4] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#C2A984]" />
                      <span>{showFormulaForm ? 'Cancel' : 'Log Batch Formula'}</span>
                    </button>
                  </div>

                  {showFormulaForm && (
                    <form
                      onSubmit={handleLogFormula}
                      className="mb-5 p-4 rounded-lg bg-[#161616] border border-[#C9C9C9]/15 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={fProduct}
                          onChange={(e) => setFProduct(e.target.value)}
                          placeholder="Coating / Product Name *"
                          className="min-h-[40px] px-3 py-2 rounded-md bg-[#22211F] border border-[#C9C9C9]/18 text-xs sm:text-sm text-[#ECEAE4]"
                        />
                        <input
                          type="text"
                          value={fTint}
                          onChange={(e) => setFTint(e.target.value)}
                          placeholder="Stain Blend or Tint Code"
                          className="min-h-[40px] px-3 py-2 rounded-md bg-[#22211F] border border-[#C9C9C9]/18 text-xs sm:text-sm text-[#ECEAE4]"
                        />
                        <input
                          type="text"
                          value={fCatalyst}
                          onChange={(e) => setFCatalyst(e.target.value)}
                          placeholder="Catalyst / Reducer Ratio"
                          className="min-h-[40px] px-3 py-2 rounded-md bg-[#22211F] border border-[#C9C9C9]/18 text-xs sm:text-sm text-[#ECEAE4]"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={fSheen}
                            onChange={(e) => setFSheen(e.target.value)}
                            placeholder="Sheen (30° Satin)"
                            className="min-h-[40px] px-3 py-2 rounded-md bg-[#22211F] border border-[#C9C9C9]/18 text-xs sm:text-sm text-[#ECEAE4]"
                          />
                          <input
                            type="text"
                            value={fTech}
                            onChange={(e) => setFTech(e.target.value)}
                            placeholder="Technician"
                            className="min-h-[40px] px-3 py-2 rounded-md bg-[#22211F] border border-[#C9C9C9]/18 text-xs sm:text-sm text-[#ECEAE4]"
                          />
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={fNotes}
                        onChange={(e) => setFNotes(e.target.value)}
                        placeholder="Spray tip size, wet mil thickness, booth humidity, or sanding notes..."
                        className="w-full px-3 py-2 rounded-md bg-[#22211F] border border-[#C9C9C9]/18 text-xs sm:text-sm text-[#ECEAE4]"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-4 py-2 rounded-lg bg-[#A8906C] hover:bg-[#C2A984] text-[#141414] text-xs font-semibold"
                      >
                        Save Formula Entry
                      </button>
                    </form>
                  )}

                  {selectedJob.formulas.length === 0 ? (
                    <p className="text-xs text-[#A3A09A] py-4">
                      No stain or topcoat batches logged yet for this work order.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {selectedJob.formulas.map((entry) => (
                        <div
                          key={entry.id}
                          className="p-4 rounded-lg bg-[#161616] border border-[#C9C9C9]/12"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#ECEAE4]">{entry.productName}</span>
                            <span className="font-mono tabular-nums text-[#A3A09A]">
                              {entry.date} · {entry.technician}
                            </span>
                          </div>
                          <div className="mt-1.5 text-xs text-[#A3A09A] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="text-[#C2A984] font-medium">{entry.tintOrStain}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[#DFDDD8]">Catalyst: {entry.catalystRatio}</span>
                            <span aria-hidden="true">·</span>
                            <span>Sheen: {entry.sheen}</span>
                          </div>
                          {entry.notes && (
                            <p className="mt-2 text-xs text-[#B8B4AE] leading-relaxed">
                              {entry.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[#22211F] border border-[#C9C9C9]/12 rounded-xl p-10 text-center text-sm text-[#A3A09A]">
                Select a work order to inspect milestones and coating formulas.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add New Work Order Modal */}
      {showNewJobModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-work-order-title"
        >
          <div className="w-full max-w-lg bg-[#22211F] text-[#ECEAE4] rounded-xl border border-[#C9C9C9]/18 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#C9C9C9]/12">
              <h2 id="new-work-order-title" className="font-serif text-2xl text-[#ECEAE4]">
                Add New Work Order
              </h2>
              <button
                type="button"
                onClick={() => setShowNewJobModal(false)}
                aria-label="Close new work order form"
                className="p-2 text-[#A3A09A] hover:text-[#ECEAE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWorkOrder} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="wo-client" className="block text-xs font-semibold text-[#DFDDD8] mb-1">
                    Client Name *
                  </label>
                  <input
                    id="wo-client"
                    type="text"
                    required
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    placeholder="e.g., Elena & Marcus Brooks"
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
                  />
                </div>
                <div>
                  <label htmlFor="wo-cat" className="block text-xs font-semibold text-[#DFDDD8] mb-1">
                    Category
                  </label>
                  <select
                    id="wo-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ProjectCategory)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
                  >
                    <option value="Cabinetry">Cabinetry</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Commercial">Commercial</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="wo-title" className="block text-xs font-semibold text-[#DFDDD8] mb-1">
                  Project Description *
                </label>
                <input
                  id="wo-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Butler's Pantry Cabinetry & Oak Dining Table"
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="wo-pieces" className="block text-xs font-semibold text-[#DFDDD8] mb-1">
                    Doors / Pieces
                  </label>
                  <input
                    id="wo-pieces"
                    type="text"
                    value={newPieces}
                    onChange={(e) => setNewPieces(e.target.value)}
                    placeholder="e.g., 24 Doors / 8 Drawers"
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
                  />
                </div>
                <div>
                  <label htmlFor="wo-species" className="block text-xs font-semibold text-[#DFDDD8] mb-1">
                    Wood Species
                  </label>
                  <input
                    id="wo-species"
                    type="text"
                    value={newSpecies}
                    onChange={(e) => setNewSpecies(e.target.value)}
                    placeholder="e.g., Rift White Oak"
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="wo-stage" className="block text-xs font-semibold text-[#DFDDD8] mb-1">
                    Starting Stage
                  </label>
                  <select
                    id="wo-stage"
                    value={newStage}
                    onChange={(e) => setNewStage(e.target.value as JobStage)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-xs sm:text-sm text-[#ECEAE4]"
                  >
                    {JOB_STAGES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="wo-lead" className="block text-xs font-semibold text-[#DFDDD8] mb-1">
                    Lead Tech
                  </label>
                  <input
                    id="wo-lead"
                    type="text"
                    value={newLead}
                    onChange={(e) => setNewLead(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
                  />
                </div>
                <div>
                  <label htmlFor="wo-due" className="block text-xs font-semibold text-[#DFDDD8] mb-1">
                    Due Date
                  </label>
                  <input
                    id="wo-due"
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm font-mono text-[#ECEAE4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="wo-loc" className="block text-xs font-semibold text-[#DFDDD8] mb-1">
                    Shop / Site Location
                  </label>
                  <input
                    id="wo-loc"
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
                  />
                </div>
                <div>
                  <label htmlFor="wo-formula" className="block text-xs font-semibold text-[#DFDDD8] mb-1">
                    Initial Coating Spec (Optional)
                  </label>
                  <input
                    id="wo-formula"
                    type="text"
                    value={newInitialFormula}
                    onChange={(e) => setNewInitialFormula(e.target.value)}
                    placeholder="e.g., Kem Aqua Plus 30° Satin"
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4]"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowNewJobModal(false)}
                  className="min-h-[42px] px-4 py-2 rounded-lg border border-[#C9C9C9]/22 text-sm text-[#ECEAE4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-lg bg-[#A8906C] hover:bg-[#C2A984] text-[#141414] text-sm font-semibold"
                >
                  Create Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
