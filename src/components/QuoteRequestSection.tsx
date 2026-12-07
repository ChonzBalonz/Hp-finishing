import { ChangeEvent, DragEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Phone,
  Upload,
  X,
} from 'lucide-react';
import { ProjectCategory, SHOP_CONTACT } from '../data/finishingData';

export interface SubmittedQuotePayload {
  referenceId: string;
  name: string;
  contact: string;
  projectType: string;
  category: ProjectCategory;
  pieceCount: string;
  condition: string;
  notes: string;
}

interface QuoteAssessment {
  recommendedSystem: string;
  estimatedTurnaround: string;
  prepSequence: string;
  keyConsiderations: string[];
  craftsmanNote: string;
}

interface QuoteRequestSectionProps {
  preselectedService?: string;
  preselectedFinishNote?: string;
  onPromoteQuoteToCrew?: (quote: SubmittedQuotePayload) => void;
}

const PROJECT_TYPES = [
  'Kitchen Cabinetry',
  'Fine Furniture Restoration',
  'Commercial Millwork & Staircases',
  'On-Site Touch-Up & Refinishing',
];

const CONDITION_OPTIONS = [
  'Factory Finish — Intact, Seeking Color Change',
  'Moderate Wear — Grease Buildup & Dull Sheen',
  'Heavy Wear — Peeling, Water Rings or Deep Scratches',
  'Raw / Unfinished New Millwork',
];

function mapProjectTypeToCategory(type: string): ProjectCategory {
  if (type.includes('Furniture')) return 'Furniture';
  if (type.includes('Commercial')) return 'Commercial';
  return 'Cabinetry';
}

export default function QuoteRequestSection({
  preselectedService,
  preselectedFinishNote,
  onPromoteQuoteToCrew,
}: QuoteRequestSectionProps) {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [projectType, setProjectType] = useState<string>(PROJECT_TYPES[0]);
  const [pieceCount, setPieceCount] = useState<string>('28 doors / 10 drawers');
  const [condition, setCondition] = useState<string>(CONDITION_OPTIONS[1]);
  const [notes, setNotes] = useState<string>('');

  // Photo dropzone state
  const [photoName, setPhotoName] = useState<string>('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>('');
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [photoMimeType, setPhotoMimeType] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Validation & submission state
  const [formError, setFormError] = useState<string>('');
  const [submittedQuote, setSubmittedQuote] = useState<SubmittedQuotePayload | null>(null);
  const [promotedToCrew, setPromotedToCrew] = useState<boolean>(false);

  // Instant Gemini Assessment state
  const [assessLoading, setAssessLoading] = useState<boolean>(false);
  const [assessment, setAssessment] = useState<QuoteAssessment | null>(null);
  const [assessError, setAssessError] = useState<string>('');

  useEffect(() => {
    if (preselectedService && PROJECT_TYPES.includes(preselectedService)) {
      setProjectType(preselectedService);
    }
  }, [preselectedService]);

  useEffect(() => {
    if (preselectedFinishNote) {
      setNotes((prev) => {
        const prefix = `3D Studio Finish Selection: ${preselectedFinishNote}`;
        if (prev.includes(prefix)) return prev;
        return prev ? `${prefix}\n${prev}` : prefix;
      });
    }
  }, [preselectedFinishNote]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please upload a JPG, PNG, or WebP photograph of your woodwork.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFormError('Image exceeds 8 MB. Please select a smaller photograph.');
      return;
    }
    setFormError('');
    setPhotoName(file.name);
    setPhotoMimeType(file.type);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setPhotoPreviewUrl(result);
      const commaIndex = result.indexOf(',');
      if (commaIndex !== -1) {
        setPhotoBase64(result.slice(commaIndex + 1));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const clearPhoto = () => {
    setPhotoName('');
    setPhotoPreviewUrl('');
    setPhotoBase64('');
    setPhotoMimeType('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRunAssessment = async () => {
    setAssessLoading(true);
    setAssessError('');
    try {
      const res = await fetch('/api/gemini/quote-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectType,
          pieceCount,
          condition,
          notes,
          photoBase64: photoBase64 || undefined,
          photoMimeType: photoMimeType || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAssessError(data.error || 'Could not generate instant surface assessment.');
        return;
      }
      setAssessment(data.analysis);
    } catch {
      setAssessError('Network error while analyzing project details.');
    } finally {
      setAssessLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Please enter your name so our estimator knows who to contact.');
      return;
    }
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const phoneDigits = phone.replace(/\D/g, '');
    if (!emailValid && phoneDigits.length < 10) {
      setFormError('Please provide a valid email address or 10-digit phone number.');
      return;
    }
    if (!pieceCount.trim()) {
      setFormError('Please estimate the number of cabinet doors, drawers, or furniture pieces.');
      return;
    }

    const refNum = `HP-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 8999))}`;
    const payload: SubmittedQuotePayload = {
      referenceId: refNum,
      name: name.trim(),
      contact: [email.trim(), phone.trim()].filter(Boolean).join(' · '),
      projectType,
      category: mapProjectTypeToCategory(projectType),
      pieceCount: pieceCount.trim(),
      condition,
      notes: notes.trim(),
    };
    setSubmittedQuote(payload);
    setPromotedToCrew(false);
  };

  const handleResetForm = () => {
    setSubmittedQuote(null);
    setName('');
    setEmail('');
    setPhone('');
    setNotes('');
    setAssessment(null);
    setPromotedToCrew(false);
    clearPhoto();
  };

  return (
    <section id="quote" className="py-20 sm:py-24 border-t border-[#C9C9C9]/10 bg-[#1A1A1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-[#C2A984] tracking-wide">
              Request an Estimate
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#ECEAE4] mt-2 text-balance">
              Transparent Shop Pricing, Backed by Surface Inspection
            </h2>
            <p className="text-base text-[#B8B4AE] mt-4 leading-relaxed">
              Share your approximate door count or furniture dimensions and optional photos. Every
              quote includes written coating specifications, booth scheduling, and an exact surface
              preparation breakdown—never vague ranges.
            </p>

            <div className="mt-8 pt-6 border-t border-[#C9C9C9]/12 space-y-5 text-sm">
              <div>
                <h3 className="font-serif text-lg text-[#ECEAE4]">Speak Directly With Our Shop</h3>
                <p className="text-[#A3A09A] mt-1">
                  Have a chipped heirloom, rush touch-up, or cabinet question? Tap below to call our
                  finishing desk directly.
                </p>
                <a
                  href={SHOP_CONTACT.phoneHref}
                  className="mt-3 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#A8906C] hover:bg-[#C2A984] text-[#141414] text-sm font-semibold inline-flex items-center gap-2.5 transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span className="font-mono tabular-nums">{SHOP_CONTACT.phoneDisplay}</span>
                </a>
                <p className="text-xs text-[#A3A09A] mt-2">{SHOP_CONTACT.hours}</p>
              </div>
              <div>
                <h3 className="font-serif text-lg text-[#ECEAE4]">Response Guarantee</h3>
                <p className="text-[#A3A09A] mt-1">
                  Detailed written estimates returned within one business day, including sample
                  board scheduling for custom stain or color matches.
                </p>
              </div>
              <div>
                <h3 className="font-serif text-lg text-[#ECEAE4]">Finishing Shop &amp; Service Area</h3>
                <p className="text-[#A3A09A] mt-1">
                  Climate-controlled HVLP spray facility with insured white-glove pickup, door
                  transport racks, and dust-contained on-site finishing crews.
                </p>
              </div>
            </div>

            {/* Instant Craftsman Assessment Result Card */}
            {assessment && (
              <div className="mt-8 bg-[#22211F] text-[#ECEAE4] rounded-xl p-6 border border-[#A8906C]/45">
                <div className="flex items-center justify-between gap-2 text-xs text-[#C2A984] font-medium">
                  <span>Preliminary Shop Assessment</span>
                  <span className="font-mono tabular-nums">{assessment.estimatedTurnaround}</span>
                </div>
                <h3 className="font-serif text-xl text-[#ECEAE4] mt-2">
                  {assessment.recommendedSystem}
                </h3>
                <p className="text-xs text-[#B8B4AE] mt-2 leading-relaxed">
                  {assessment.craftsmanNote}
                </p>
                <div className="mt-4 pt-4 border-t border-[#C9C9C9]/12">
                  <div className="text-[11px] text-[#C2A984] font-medium">Prep Sequence</div>
                  <p className="text-xs text-[#DFDDD8] mt-1">{assessment.prepSequence}</p>
                </div>
                <ul className="mt-3.5 space-y-1.5 text-xs text-[#C9C9C9]">
                  {assessment.keyConsiderations.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#C2A984]" aria-hidden="true">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Interactive Form / Confirmation State */}
          <div className="lg:col-span-7 bg-[#22211F] border border-[#C9C9C9]/12 rounded-xl p-6 sm:p-8">
            {submittedQuote ? (
              <div className="py-6">
                <div className="flex items-center gap-3 text-[#ECEAE4]">
                  <CheckCircle2 className="w-8 h-8 text-[#C2A984] shrink-0" />
                  <div>
                    <p className="text-xs font-mono text-[#A3A09A]">
                      Estimate Reference · {submittedQuote.referenceId}
                    </p>
                    <h3 className="font-serif text-2xl text-[#ECEAE4]">
                      Estimate Request Received
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-[#B8B4AE] mt-4 leading-relaxed">
                  Thank you, <strong className="text-[#ECEAE4]">{submittedQuote.name}</strong>. Our
                  lead estimator has logged your {submittedQuote.projectType.toLowerCase()} inquiry
                  and will reach out via <span className="text-[#ECEAE4]">{submittedQuote.contact}</span>{' '}
                  within one business day.
                </p>

                <dl className="mt-6 p-5 rounded-lg bg-[#161616] border border-[#C9C9C9]/12 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <dt className="text-[#A3A09A]">Project Scope</dt>
                    <dd className="text-[#ECEAE4] font-medium mt-0.5">{submittedQuote.projectType}</dd>
                  </div>
                  <div>
                    <dt className="text-[#A3A09A]">Doors / Pieces</dt>
                    <dd className="text-[#ECEAE4] font-medium font-mono tabular-nums mt-0.5">
                      {submittedQuote.pieceCount}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[#A3A09A]">Current Surface Condition</dt>
                    <dd className="text-[#ECEAE4] font-medium mt-0.5">{submittedQuote.condition}</dd>
                  </div>
                  {submittedQuote.notes && (
                    <div className="sm:col-span-2">
                      <dt className="text-[#A3A09A]">Notes &amp; Finish Preferences</dt>
                      <dd className="text-[#ECEAE4] mt-0.5 whitespace-pre-line">{submittedQuote.notes}</dd>
                    </div>
                  )}
                </dl>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {onPromoteQuoteToCrew && !promotedToCrew && (
                    <button
                      type="button"
                      onClick={() => {
                        onPromoteQuoteToCrew(submittedQuote);
                        setPromotedToCrew(true);
                      }}
                      className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#A8906C] hover:bg-[#C2A984] text-[#141414] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      <span>Open in Crew Portal as Active Job</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#C9C9C9]/25 hover:border-[#C2A984] text-[#ECEAE4] text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    Submit Another Estimate
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="quote-name" className="block text-xs font-semibold text-[#DFDDD8] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Claire Sullivan"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4] placeholder:text-[#A3A09A]/60 focus:outline-none focus:border-[#A8906C]"
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-email" className="block text-xs font-semibold text-[#DFDDD8] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="claire@example.com"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4] placeholder:text-[#A3A09A]/60 focus:outline-none focus:border-[#A8906C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="quote-phone" className="block text-xs font-semibold text-[#DFDDD8] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(312) 555-0194"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4] placeholder:text-[#A3A09A]/60 focus:outline-none focus:border-[#A8906C]"
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-type" className="block text-xs font-semibold text-[#DFDDD8] mb-1.5">
                      Project Type *
                    </label>
                    <select
                      id="quote-type"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4] focus:outline-none focus:border-[#A8906C]"
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="quote-count" className="block text-xs font-semibold text-[#DFDDD8] mb-1.5">
                      Number of Doors / Pieces *
                    </label>
                    <input
                      id="quote-count"
                      type="text"
                      required
                      value={pieceCount}
                      onChange={(e) => setPieceCount(e.target.value)}
                      placeholder="e.g., 32 cabinet doors + island"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4] placeholder:text-[#A3A09A]/60 focus:outline-none focus:border-[#A8906C]"
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-condition" className="block text-xs font-semibold text-[#DFDDD8] mb-1.5">
                      Current Surface Condition *
                    </label>
                    <select
                      id="quote-condition"
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4] focus:outline-none focus:border-[#A8906C]"
                    >
                      {CONDITION_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="quote-notes" className="block text-xs font-semibold text-[#DFDDD8] mb-1.5">
                    Target Color, Wood Species &amp; Timeline Notes
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tell us about existing wood species, desired sheen (matte/satin), chipped corners, or hardware updates..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#161616] border border-[#C9C9C9]/18 text-sm text-[#ECEAE4] placeholder:text-[#A3A09A]/60 focus:outline-none focus:border-[#A8906C]"
                  />
                </div>

                {/* Interactive Photo Upload Dropzone */}
                <div>
                  <span className="block text-xs font-semibold text-[#DFDDD8] mb-1.5">
                    Attach Project Photo (Optional — used for surface inspection)
                  </span>
                  {photoPreviewUrl ? (
                    <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-[#161616] border border-[#C9C9C9]/18">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={photoPreviewUrl}
                          alt="Uploaded project preview"
                          className="w-14 h-14 rounded-md object-cover border border-[#C9C9C9]/20 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#ECEAE4] truncate">{photoName}</p>
                          <p className="text-[11px] text-[#A3A09A] mt-0.5">
                            Ready for estimator review &amp; surface analysis
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={clearPhoto}
                        aria-label="Remove uploaded photo"
                        className="p-2 text-[#A3A09A] hover:text-[#F87171] transition-colors shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className={`p-5 rounded-lg border-2 border-dashed text-center cursor-pointer transition-colors ${
                        isDragging
                          ? 'border-[#C2A984] bg-[#A8906C]/10'
                          : 'border-[#C9C9C9]/22 bg-[#161616] hover:border-[#A8906C]/70'
                      }`}
                    >
                      <Upload className="w-5 h-5 text-[#C2A984] mx-auto mb-1.5" />
                      <p className="text-xs font-medium text-[#ECEAE4]">
                        Drag and drop a cabinet or furniture photo here, or click to browse
                      </p>
                      <p className="text-[11px] text-[#A3A09A] mt-0.5">
                        JPG, PNG, or WebP up to 8 MB
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileInput}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>

                {formError && (
                  <div className="p-3.5 rounded-lg bg-[#2D1616] border border-[#F87171]/35 text-xs text-[#FCA5A5] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                {assessError && (
                  <div className="p-3.5 rounded-lg bg-[#2D1616] border border-[#F87171]/35 text-xs text-[#FCA5A5] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{assessError}</span>
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="submit"
                    className="min-h-[46px] px-6 py-3 rounded-lg bg-[#A8906C] hover:bg-[#C2A984] text-[#141414] text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Submit Estimate Request
                  </button>
                  <button
                    type="button"
                    disabled={assessLoading}
                    onClick={handleRunAssessment}
                    className="min-h-[46px] px-5 py-3 rounded-lg border border-[#C9C9C9]/30 text-[#ECEAE4] hover:border-[#C2A984] hover:text-[#C2A984] disabled:opacity-50 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    {assessLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#C2A984]" />
                        <span>Analyzing Surface...</span>
                      </>
                    ) : (
                      <span>Run Instant Surface Assessment</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
