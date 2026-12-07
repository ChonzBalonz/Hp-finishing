import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Search,
} from 'lucide-react';

interface SearchSource {
  title: string;
  uri: string;
}

const SUGGESTED_SEARCHES = [
  'KCMA testing standards for kitchen cabinet conversion varnish',
  'VOC limits for 2K waterborne polyurethane vs solvent conversion varnish',
  'Best grain filler for refinishing red oak kitchen cabinets smooth',
];

const SURFACE_OPTIONS = [
  'Inset Shaker Kitchen Cabinetry',
  'Mid-Century American Walnut Credenza',
  'Commercial Architectural Wall Paneling & Staircase',
  'Built-In Library Bookcases & Fireplace Surround',
];

const COLOR_OPTIONS = [
  'Warm Alabaster Linen (Opaque Conversion Varnish)',
  'Deep Espresso Black Walnut (Hand-Rubbed Stain)',
  'Rift-Sawn Natural White Oak (Clear Catalyzed)',
  'Heritage Mahogany (NGR Dye + Satin Lacquer)',
  'Smoked Charcoal Sage (Opaque 2K Poly)',
];

const SHEEN_OPTIONS = ['Dead Flat (10°)', 'Matte (20°)', 'Satin (35°)', 'Semi-Gloss (60°)'];
const HARDWARE_OPTIONS = ['Brushed Unlacquered Brass', 'Oil-Rubbed Bronze', 'Satin Nickel'];
const IMAGE_SIZES: Array<'1K' | '2K' | '4K'> = ['1K', '2K', '4K'];

export default function FinishResearchAndPreview() {
  // Search-Grounded Technical Coatings Research (gemini-4-hydrogen + googleSearch)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [searchAnswer, setSearchAnswer] = useState<string>('');
  const [searchSources, setSearchSources] = useState<SearchSource[]>([]);
  const [searchError, setSearchError] = useState<string>('');

  // High-Resolution Finish Visualization (gemini-3-pro-image-preview with 1K / 2K / 4K)
  const [surfaceType, setSurfaceType] = useState<string>(SURFACE_OPTIONS[0]);
  const [woodOrColor, setWoodOrColor] = useState<string>(COLOR_OPTIONS[0]);
  const [sheen, setSheen] = useState<string>(SHEEN_OPTIONS[2]);
  const [hardware, setHardware] = useState<string>(HARDWARE_OPTIONS[0]);
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('2K');
  const [customDetails, setCustomDetails] = useState<string>('');
  const [imgLoading, setImgLoading] = useState<boolean>(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string>('');
  const [generatedResolution, setGeneratedResolution] = useState<string>('');
  const [imgError, setImgError] = useState<string>('');

  const runCoatingsSearch = async (queryText: string) => {
    const cleaned = queryText.trim();
    if (!cleaned) return;
    setSearchQuery(cleaned);
    setSearchLoading(true);
    setSearchError('');

    try {
      const res = await fetch('/api/gemini/search-coatings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: cleaned }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSearchError(data.error || 'Could not retrieve coatings data.');
        return;
      }
      setSearchAnswer(data.answer || '');
      setSearchSources(Array.isArray(data.sources) ? data.sources : []);
    } catch {
      setSearchError('Network error while connecting to the technical lookup service.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCoatingsSearch(searchQuery);
  };

  const handleGeneratePreview = async (e: FormEvent) => {
    e.preventDefault();
    setImgLoading(true);
    setImgError('');

    try {
      const res = await fetch('/api/gemini/visualize-finish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          surfaceType,
          woodOrColor,
          sheen,
          hardware,
          imageSize,
          customDetails,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImgError(data.error || 'Unable to generate finish preview.');
        return;
      }
      setGeneratedImageUrl(data.imageUrl);
      setGeneratedResolution(data.imageSize || imageSize);
    } catch {
      setImgError('Network error while generating your finish rendering.');
    } finally {
      setImgLoading(false);
    }
  };

  return (
    <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
      {/* Left: Google Search-Grounded Coatings & Compliance Lookup */}
      <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#2C1E16]/12 rounded-xl p-6 sm:p-7 flex flex-col">
        <div>
          <p className="text-xs font-semibold text-[#B8860B]">
            Live Coatings &amp; Standards Lookup
          </p>
          <h3 className="font-serif text-2xl text-[#2C1E16] mt-1.5">
            Verify Coating Specs, KCMA Ratings &amp; VOC Rules
          </h3>
          <p className="text-sm text-[#555D58] mt-2 leading-relaxed">
            Search current wood finishing product data, catalyzed conversion varnish comparisons,
            and regional VOC compliance backed by live web sources.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <label htmlFor="coatings-search-input" className="sr-only">
            Ask a wood finishing or coatings specification question
          </label>
          <input
            id="coatings-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g., Sherwin-Williams Kem Aqua Plus dry film thickness..."
            className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#F8F5F0] border border-[#2C1E16]/15 text-sm text-[#1F2421] placeholder:text-[#555D58]/70 focus:outline-none focus:border-[#B8860B]"
          />
          <button
            type="submit"
            disabled={searchLoading || !searchQuery.trim()}
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#2C1E16] hover:bg-[#433025] disabled:opacity-50 text-[#F8F5F0] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            {searchLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span>Search Specs</span>
          </button>
        </form>

        {/* Quick Technical Prompts */}
        <div className="mt-3.5 flex flex-wrap gap-2">
          {SUGGESTED_SEARCHES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => runCoatingsSearch(q)}
              className="text-left text-xs text-[#2C1E16] hover:text-[#B8860B] bg-[#F8F5F0] hover:bg-[#EFEAE1] border border-[#2C1E16]/10 rounded-md px-2.5 py-1.5 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {searchError && (
          <div className="mt-4 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#991B1B]/20 text-xs text-[#991B1B] flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{searchError}</span>
          </div>
        )}

        {searchAnswer && (
          <div className="mt-5 pt-5 border-t border-[#2C1E16]/10 flex-1 flex flex-col justify-between">
            <div className="text-sm text-[#1F2421] leading-relaxed whitespace-pre-line">
              {searchAnswer}
            </div>

            {searchSources.length > 0 && (
              <div className="mt-4 pt-3.5 border-t border-[#2C1E16]/10">
                <p className="text-xs font-semibold text-[#555D58] mb-2">
                  Referenced Web Sources
                </p>
                <ul className="space-y-1.5">
                  {searchSources.slice(0, 5).map((src) => (
                    <li key={src.uri}>
                      <a
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#B8860B] hover:text-[#2C1E16] inline-flex items-center gap-1.5 transition-colors break-all"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span>{src.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: High-Resolution Architectural Finish Renderer (1K / 2K / 4K) */}
      <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#2C1E16]/12 rounded-xl p-6 sm:p-7 flex flex-col">
        <div>
          <p className="text-xs font-semibold text-[#B8860B]">
            Custom Room Finish Render
          </p>
          <h3 className="font-serif text-2xl text-[#2C1E16] mt-1.5">
            Generate a Bespoke Finish Preview
          </h3>
          <p className="text-sm text-[#555D58] mt-2 leading-relaxed">
            Compose a high-resolution studio rendering of your chosen cabinet color, wood stain,
            sheen, and hardware at 1K, 2K, or 4K output detail.
          </p>
        </div>

        <form onSubmit={handleGeneratePreview} className="mt-5 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="viz-surface" className="block text-xs font-medium text-[#2C1E16] mb-1">
                Architectural Subject
              </label>
              <select
                id="viz-surface"
                value={surfaceType}
                onChange={(e) => setSurfaceType(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#F8F5F0] border border-[#2C1E16]/15 text-xs sm:text-sm text-[#1F2421] focus:outline-none focus:border-[#B8860B]"
              >
                {SURFACE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="viz-color" className="block text-xs font-medium text-[#2C1E16] mb-1">
                Wood Stain or Paint Tone
              </label>
              <select
                id="viz-color"
                value={woodOrColor}
                onChange={(e) => setWoodOrColor(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#F8F5F0] border border-[#2C1E16]/15 text-xs sm:text-sm text-[#1F2421] focus:outline-none focus:border-[#B8860B]"
              >
                {COLOR_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="viz-sheen" className="block text-xs font-medium text-[#2C1E16] mb-1">
                Topcoat Sheen
              </label>
              <select
                id="viz-sheen"
                value={sheen}
                onChange={(e) => setSheen(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#F8F5F0] border border-[#2C1E16]/15 text-xs sm:text-sm text-[#1F2421] focus:outline-none focus:border-[#B8860B]"
              >
                {SHEEN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="viz-hardware" className="block text-xs font-medium text-[#2C1E16] mb-1">
                Hardware Pairing
              </label>
              <select
                id="viz-hardware"
                value={hardware}
                onChange={(e) => setHardware(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#F8F5F0] border border-[#2C1E16]/15 text-xs sm:text-sm text-[#1F2421] focus:outline-none focus:border-[#B8860B]"
              >
                {HARDWARE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <label htmlFor="viz-details" className="block text-xs font-medium text-[#2C1E16] mb-1">
                Room Details (Optional)
              </label>
              <input
                id="viz-details"
                type="text"
                value={customDetails}
                onChange={(e) => setCustomDetails(e.target.value)}
                placeholder="e.g., Honed marble backsplash, morning sunlight"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#F8F5F0] border border-[#2C1E16]/15 text-sm text-[#1F2421] placeholder:text-[#555D58]/70 focus:outline-none focus:border-[#B8860B]"
              />
            </div>

            {/* Required 1K / 2K / 4K Output Resolution Selector */}
            <div className="shrink-0">
              <span className="block text-xs font-medium text-[#2C1E16] mb-1">
                Image Resolution
              </span>
              <div
                role="radiogroup"
                aria-label="Select generated image resolution"
                className="inline-flex items-center p-1 rounded-lg bg-[#EFEAE1] border border-[#2C1E16]/10"
              >
                {IMAGE_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    role="radio"
                    aria-checked={imageSize === sz}
                    onClick={() => setImageSize(sz)}
                    className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap ${
                      imageSize === sz
                        ? 'bg-[#2C1E16] text-[#F8F5F0]'
                        : 'text-[#555D58] hover:text-[#2C1E16]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={imgLoading}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-[#B8860B] hover:bg-[#966D08] disabled:opacity-50 text-[#FFFFFF] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            {imgLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Rendering {imageSize} Architectural Finish...</span>
              </>
            ) : (
              <>
                <ImageIcon className="w-4 h-4" />
                <span>Generate {imageSize} Finish Preview</span>
              </>
            )}
          </button>
        </form>

        {imgError && (
          <div className="mt-4 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#991B1B]/20 text-xs text-[#991B1B] flex items-start gap-2.5 leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{imgError}</span>
          </div>
        )}

        {generatedImageUrl && (
          <div className="mt-5 pt-5 border-t border-[#2C1E16]/10">
            <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#2C1E16] border border-[#2C1E16]/15">
              <img
                src={generatedImageUrl}
                alt={`Generated ${generatedResolution} preview of ${surfaceType} in ${woodOrColor}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs text-[#555D58]">
              <span>
                {woodOrColor} · {sheen} · <span className="font-mono">{generatedResolution}</span>
              </span>
              <a
                href={generatedImageUrl}
                download={`hp-finishing-preview-${generatedResolution.toLowerCase()}.png`}
                className="text-[#2C1E16] hover:text-[#B8860B] font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
