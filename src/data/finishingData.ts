export type ProjectCategory = 'Cabinetry' | 'Furniture' | 'Commercial';

export interface ShowcaseProject {
  id: string;
  title: string;
  location: string;
  category: ProjectCategory;
  woodSpecies: string;
  finishSystem: string;
  sheen: string;
  turnaround: string;
  beforeImage: string;
  midProcessImage?: string;
  midProcessLabel?: string;
  afterImage: string;
  simulateBeforeWeathered?: boolean;
  prepDetails: string[];
  summary: string;
}

export type FinishFamily =
  | 'Opaque Enamel'
  | 'Stained & Glazed'
  | 'Clear & Natural'
  | 'Specialty & Gloss';

export interface FinishGalleryItem {
  id: string;
  code: string;
  name: string;
  family: FinishFamily;
  sheen: string;
  coatingSystem: string;
  substrate: string;
  swatchHex: string;
  image: string;
  applications: string;
  buildNotes: string;
}

export interface ServiceItem {
  number: string;
  id: string;
  title: string;
  quoteType: string;
  summary: string;
  coatingSpec: string;
  typicalTimeline: string;
  deliverables: string[];
}

export interface ProcessStage {
  step: string;
  title: string;
  shortTitle: string;
  summary: string;
  shopStandard: string;
  materials: string;
  inspectionGate: string;
}

export type JobStage =
  | 'Prep/Washing'
  | 'Filling/Sanding'
  | 'Ready for Spray'
  | 'Completed';

export interface JobMilestone {
  id: string;
  stage: JobStage;
  label: string;
  completed: boolean;
}

export interface FormulaEntry {
  id: string;
  date: string;
  technician: string;
  productName: string;
  tintOrStain: string;
  catalystRatio: string;
  sheen: string;
  notes: string;
}

export interface CrewJob {
  id: string;
  workOrderNumber: string;
  clientName: string;
  projectTitle: string;
  category: ProjectCategory;
  pieceCount: string;
  woodSpecies: string;
  stage: JobStage;
  dueDate: string;
  assignedLead: string;
  location: string;
  milestones: JobMilestone[];
  formulas: FormulaEntry[];
}

export const BRAND_LOGO_URL = '/assets/aistudio/FB_IMG_1796665232196_99dbe79f.jpg';

export const HERO_IMAGE = '/src/assets/images/hero_finishing_kitchen_1796657288004.jpg';

export const SHOP_CONTACT = {
  phoneDisplay: '(312) 555-0198',
  phoneHref: 'tel:+13125550198',
  hours: 'Mon–Sat · 7:00 AM – 6:00 PM',
};

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    id: 'kitchen-cabinetry',
    title: 'Kitchen Cabinet Refinishing & Spray Finishing',
    quoteType: 'Kitchen Cabinetry',
    summary:
      'Factory-smooth, catalyzed conversion varnish and 2K polyurethane coatings applied in our climate-controlled spray booth—zero brush marks, engineered to exceed KCMA moisture and chemical standards.',
    coatingSpec: '2K Catalyzed Conversion Varnish / Waterborne 2K Poly',
    typicalTimeline: '5–7 Business Days',
    deliverables: [
      'Full door & drawer front removal, numbering, and shop booth spraying',
      'Industrial TSP/solvent degreasing and pore grain-filling for open-grain oak',
      'Dust-contained on-site face frame masking and precision HVLP spraying',
    ],
  },
  {
    number: '02',
    id: 'furniture-restoration',
    title: 'Antique & Fine Furniture Restoration',
    quoteType: 'Fine Furniture Restoration',
    summary:
      'Museum-grade stripping, veneer stabilization, custom hand-blended dye & pigment staining, and hand-rubbed satin topcoats for mid-century credenzas, dining tables, and family heirlooms.',
    coatingSpec: 'NGR Dye + Oil Pigment Stain + Catalyzed Satin Lacquer',
    typicalTimeline: '2–3 Weeks',
    deliverables: [
      'Gentle chemical stripping that preserves delicate original veneers and patina',
      'Oxalic acid water-ring extraction and structural hide/PVA joinery clamping',
      'Custom color-matching and rubbed-effect topcoats matched to period sheen',
    ],
  },
  {
    number: '03',
    id: 'commercial-millwork',
    title: 'Architectural Millwork, Staircases & Built-Ins',
    quoteType: 'Commercial Millwork & Staircases',
    summary:
      'High-durability architectural finishing for custom libraries, hotel lobbies, quarter-sawn wall paneling, reception desks, and curved hardwood stair treads built for commercial foot traffic.',
    coatingSpec: 'AWI System 5 Catalyzed Polyurethane / Commercial Urethane',
    typicalTimeline: 'Scheduled by Phase',
    deliverables: [
      'AWI Premium-grade specification compliance and submittal sample boards',
      'After-hours containment booths with negative-air HEPA filtration on-site',
      'Abrasion-resistant multi-coat stair tread and handrail catalyzed systems',
    ],
  },
  {
    number: '04',
    id: 'onsite-touchups',
    title: 'On-Site Surface Prep & Precision Touch-Ups',
    quoteType: 'On-Site Touch-Up & Refinishing',
    summary:
      'Invisible spot repairs, burn-in fill work, sheen blending, and builder punch-list finishing performed on location for architects, custom cabinetmakers, and residential estates.',
    coatingSpec: 'Hard-Wax Burn-In, Graining Inks & Micro-HVLP Blend Coats',
    typicalTimeline: '1–2 Days On-Site',
    deliverables: [
      'Color-matched grain painting over installation dings, chips, and miters',
      'Micro-sanding and sheen-matched spot clearcoating without halo edges',
      'Warranty maintenance kits and annual cabinetry care inspections',
    ],
  },
];

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'oak-to-linen-kitchen',
    title: '1994 Honey Oak to Warm Alabaster Linen',
    location: 'Winnetka Residence',
    category: 'Cabinetry',
    woodSpecies: 'Red Oak Frames · Maple Inset Doors',
    finishSystem: 'Conversion Varnish',
    sheen: 'Satin (30°)',
    turnaround: '6 Business Days',
    beforeImage: '/src/assets/images/before_cabinet_oak_1796657286104.jpg',
    afterImage: '/src/assets/images/after_cabinet_linen_1796657289106.jpg',
    summary:
      'Transformed 38 yellowed, grease-darkened 1990s oak doors into a furniture-grade warm linen kitchen with crisp shadow bevels and zero visible oak pore telegraphing.',
    prepDetails: [
      'Two-pass industrial alkaline degrease + denatured alcohol rinse',
      'Two flood coats of high-build vinyl grain filler, block-sanded 180 → 220 → 320 grit',
      'Stain-blocking pigmented shellac primer + 2 coats catalyzed 2K conversion varnish (4.2 wet mils)',
    ],
  },
  {
    id: 'chipped-console-filler-repair',
    title: 'Chipped & Gouged Console — 2K Filler Rebuild & Respray',
    location: 'Evanston Residence',
    category: 'Furniture',
    woodSpecies: 'Solid Maple & Poplar Painted Casework',
    finishSystem: '2K Wood Filler + Conversion Varnish',
    sheen: 'Satin (30°)',
    turnaround: '4 Business Days',
    beforeImage: '/src/assets/images/repair_before_chipped_1796659753418.jpg',
    midProcessImage: '/src/assets/images/repair_mid_filled_1796659755560.jpg',
    midProcessLabel: 'Stage 2 · 2K Wood Filler Rebuilt & Block-Sanded Smooth',
    afterImage: '/src/assets/images/repair_after_resprayed_1796659770117.jpg',
    summary:
      'Rebuilt a splintered, missing corner and deep drawer scratches using two-part catalyzed wood filler, block-sanded crisp square geometry, and HVLP resprayed to an invisible factory finish.',
    prepDetails: [
      'Stabilized loose splinters and cleaned exposed bare wood edges with denatured alcohol',
      'Built up missing corner and filled deep gouges in layered 2K polyester wood filler, block-sanded 120 → 180 → 220 → 320 grit',
      'High-build catalyzed primer surfacer + 2 fine-atomized coats tinted satin conversion varnish',
    ],
  },
  {
    id: 'knoll-walnut-credenza',
    title: 'Mid-Century American Walnut Credenza',
    location: 'Lincoln Park Private Collection',
    category: 'Furniture',
    woodSpecies: 'Quarter-Sawn American Black Walnut',
    finishSystem: 'Hand-Rubbed Catalyzed Lacquer',
    sheen: 'Rubbed Satin (25°)',
    turnaround: '14 Business Days',
    beforeImage: '/src/assets/images/before_walnut_credenza_1796657290265.jpg',
    afterImage: '/src/assets/images/after_walnut_credenza_1796657287743.jpg',
    summary:
      'Lifted deep moisture rings, pet scratches, and failing 1960s nitrocellulose without sanding through the original 1/42" walnut veneer, restoring luminous amber-chocolate depth.',
    prepDetails: [
      'Hand-stripped with methylene-free gel stripper and brass-bristle grain brushing',
      'Two targeted oxalic acid treatments to neutralize dark iron-tannin water rings',
      'Custom NGR espresso walnut dye wash + 3 fine-atomized HVLP coats wet-rubbed with 0000 wool',
    ],
  },
  {
    id: 'mercer-lobby-millwork',
    title: 'Boutique Hotel Staircase & Reception Millwork',
    location: 'The Mercer Architectural Lobby',
    category: 'Commercial',
    woodSpecies: 'Book-Matched Black Walnut & White Oak',
    finishSystem: 'AWI System 5 Catalyzed Urethane',
    sheen: 'Architectural Satin (35°)',
    turnaround: '10 Nights (Off-Hours)',
    beforeImage: '/src/assets/images/commercial_millwork_after_1796657291292.jpg',
    afterImage: '/src/assets/images/commercial_millwork_after_1796657291292.jpg',
    simulateBeforeWeathered: true,
    summary:
      'Refinished 1,400 sq. ft. of sun-faded, scuffed commercial wall paneling, curved stair treads, and fluted reception desk under negative-air containment with zero guest disruption.',
    prepDetails: [
      'HEPA negative-air containment tenting around curved brass-and-glass balustrade',
      'Mechanical 150 → 220 grit dustless Festool orbital stripping on high-wear stair nosings',
      'UV-stabilized toning coat + 3 passes commercial 2K urethane rated for heavy lobby traffic',
    ],
  },
];

export const FINISH_GALLERY_ITEMS: FinishGalleryItem[] = [
  {
    id: 'dead-flat-white-oak',
    code: 'HP-01',
    name: 'Dead-Flat Raw White Oak',
    family: 'Clear & Natural',
    sheen: '10° Dead Flat',
    coatingSystem: 'Waterborne 2K Polyurethane',
    substrate: 'Rift-Cut White Oak',
    swatchHex: '#C5AC8B',
    image: '/src/assets/images/finish_matte_white_oak_1796666475553.jpg',
    applications: 'Modern Kitchen Cabinetry · Bathroom Vanities · Architectural Wall Cladding',
    buildNotes:
      'Zero-ambering waterborne 2K clear preserves the pale, freshly milled tone of rift-cut white oak while sealing pores against kitchen moisture and oils.',
  },
  {
    id: 'piano-gloss-ebony',
    code: 'HP-02',
    name: 'Hand-Rubbed Piano Gloss Ebony',
    family: 'Specialty & Gloss',
    sheen: '85° Mirror Gloss',
    coatingSystem: 'Rubbed Catalyzed Polyester & Lacquer',
    substrate: 'Closed-Pore Maple & Architectural MDF',
    swatchHex: '#18181A',
    image: '/src/assets/images/finish_high_gloss_ebony_1796666476816.jpg',
    applications: 'Statement Credenzas · Penthouse Wall Paneling · Formal Dining Suites',
    buildNotes:
      'Multi-coat catalyzed build wet-sanded progressively from 800 through 3000 grit and machine-compounded to a deep, distortion-free reflection.',
  },
  {
    id: 'cerused-bronze-ash',
    code: 'HP-03',
    name: 'Cerused Charcoal & Bronze Ash',
    family: 'Specialty & Gloss',
    sheen: '20° Matte Satin',
    coatingSystem: 'Ebonized Stain + Metallic Cerusing + 2K Clear',
    substrate: 'Wire-Brushed White Ash',
    swatchHex: '#4E4335',
    image: '/src/assets/images/finish_cerused_bronze_ash_1796666478446.jpg',
    applications: 'Bespoke Bars · Library Built-Ins · Feature Doors & Custom Millwork',
    buildNotes:
      'Cathedral ash grain is gently wire-brushed open, stained obsidian charcoal, hand-rubbed with antique bronze liming paste, and locked under catalyzed satin clear.',
  },
  {
    id: 'heritage-sage-enamel',
    code: 'HP-04',
    name: 'Heritage Sage Conversion Varnish',
    family: 'Opaque Enamel',
    sheen: '30° Satin',
    coatingSystem: '2K Catalyzed Conversion Varnish',
    substrate: 'Hard Maple & Poplar Inset Cabinetry',
    swatchHex: '#7A8B74',
    image: '/src/assets/images/finish_sage_shaker_enamel_1796666478313.jpg',
    applications: 'Butler Pantries · Inset Shaker Kitchens · Mudroom Lockers',
    buildNotes:
      'Fine-finish HVLP atomized over high-build 2K surfacer for crisp bevel transitions, zero brush texture, and KCMA-exceeding chemical resistance.',
  },
  {
    id: 'glazed-cognac-cherry',
    code: 'HP-05',
    name: 'Hand-Glazed Cognac Cherry',
    family: 'Stained & Glazed',
    sheen: '40° Semi-Gloss',
    coatingSystem: 'NGR Dye + Hand-Wiped Umber Glaze + Lacquer',
    substrate: 'Select American Black Cherry',
    swatchHex: '#7E4725',
    image: '/src/assets/images/finish_glazed_cherry_library_1796666479849.jpg',
    applications: 'Executive Libraries · Fireplace Mantels · Coffered Ceilings & Wainscoting',
    buildNotes:
      'Equalized with penetrating NGR cognac dye to prevent cherry blotching, detailed by hand with antique umber glaze in molding recesses, and sealed in 40° satin-gloss.',
  },
  {
    id: 'midnight-navy-fluted',
    code: 'HP-06',
    name: 'Midnight Navy Fluted Polyurethane',
    family: 'Opaque Enamel',
    sheen: '50° Semi-Gloss',
    coatingSystem: 'Fine-Finish 2K Polyurethane',
    substrate: 'Reeded Hard Maple & Fluted Millwork',
    swatchHex: '#1F2B3A',
    image: '/src/assets/images/finish_navy_lacquer_island_1796666480106.jpg',
    applications: 'Kitchen Islands · Custom Range Hoods · Commercial Reception Desks',
    buildNotes:
      'Low-pressure HVLP passes coat deep reed flutes evenly without bridging or dry spray, delivering velvety color depth and scuff-resistant hardness.',
  },
  {
    id: 'warm-alabaster-linen',
    code: 'HP-07',
    name: 'Warm Alabaster Linen Enamel',
    family: 'Opaque Enamel',
    sheen: '30° Satin',
    coatingSystem: '2K Catalyzed Conversion Varnish',
    substrate: 'Pore-Filled Red Oak & Maple Doors',
    swatchHex: '#DFD7C8',
    image: '/src/assets/images/after_cabinet_linen_1796657289106.jpg',
    applications: 'Full Kitchen Refinishing · Built-In Bookcases · Custom Closets',
    buildNotes:
      'Two flood passes of catalyzed vinyl grain filler level open oak pores completely before pigmented shellac priming and 4.2-mil conversion varnish topcoats.',
  },
  {
    id: 'rubbed-american-walnut',
    code: 'HP-08',
    name: 'Hand-Rubbed American Walnut',
    family: 'Stained & Glazed',
    sheen: '25° Rubbed Satin',
    coatingSystem: 'NGR Walnut Dye + 0000 Rubbed Catalyzed Lacquer',
    substrate: 'Quarter-Sawn American Black Walnut',
    swatchHex: '#593A28',
    image: '/src/assets/images/after_walnut_credenza_1796657287743.jpg',
    applications: 'Mid-Century Credenzas · Heirloom Dining Tables · Architectural Paneling',
    buildNotes:
      'Enhances natural chatoyance and ribbon figure with transparent NGR walnut toning, finished with three fine-atomized coats hand-rubbed to a warm tactile sheen.',
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    step: '01',
    title: 'Degreasing & Washing',
    shortTitle: 'Degrease & Wash',
    summary:
      'Cooking oils, furniture polishes, and silicone residues destroy coating adhesion. Every door, stile, and molding receives a thorough two-stage chemical wash and neutral water/solvent rinse before a single sheet of sandpaper touches the wood.',
    shopStandard: 'Zero silicone or grease fisheye tolerance',
    materials: 'Industrial TSP substitute, Krud Kutter Pro, naphtha & denatured alcohol wipe',
    inspectionGate: 'Water-break test confirms clean, hydrophilic wood surface',
  },
  {
    step: '02',
    title: 'Filling & Multi-Stage Sanding',
    shortTitle: 'Fill & Multi-Sand',
    summary:
      'Open-grain oak pores, nail holes, and dings are leveled using catalyzed wood fillers and high-build primers. Each surface progresses methodically through dustless vacuum sanding from 150 to 320 grit for tactile, glass-flat uniformity.',
    shopStandard: 'Flatness verified under raking LED inspection light',
    materials: '2K polyester pore filler, Festool dust-extracted abrasives (150 → 220 → 320)',
    inspectionGate: 'Tactile & raking-light check before entering the booth',
  },
  {
    step: '03',
    title: 'Controlled HVLP / Airless Spray Finishing',
    shortTitle: 'HVLP Spray Booth',
    summary:
      'Coatings are atomized using precision fine-finish airless and turbine HVLP guns inside our filtered booth. Catalyzed sealers and conversion varnishes are measured with wet-film mil gauges for even build across every profile bevel.',
    shopStandard: '3.5–4.5 wet mils per pass · 68°F / 45% RH booth climate',
    materials: '2K Conversion Varnish, Waterborne 2K Polyurethane, custom NGR stains',
    inspectionGate: 'Wet-film gauge check + 320-grit denibbing between coats',
  },
  {
    step: '04',
    title: 'Final Inspection & Touch-Up',
    shortTitle: 'Inspect & Touch-Up',
    summary:
      'After full cross-link curing, every panel undergoes a multi-angle sheen inspection, hardware alignment, soft-close bumper installation, and micro-detail touch-ups upon reinstallation in your space.',
    shopStandard: 'Matched gloss meter reading within ±2° across all doors',
    materials: '60° gloss meter, micro-mesh buffing pads, custom touch-up vial for client',
    inspectionGate: 'Client walk-through sign-off & care guide handoff',
  },
];

export const INITIAL_CREW_JOBS: CrewJob[] = [
  {
    id: 'job-408',
    workOrderNumber: 'HP-408',
    clientName: 'Margaret & David Henderson',
    projectTitle: 'Full Kitchen Perimeter & Walnut Island Refinish',
    category: 'Cabinetry',
    pieceCount: '34 Doors / 12 Drawers',
    woodSpecies: 'Hard Maple Perimeter · Black Walnut Island',
    stage: 'Ready for Spray',
    dueDate: '2026-12-12',
    assignedLead: 'Carlos M.',
    location: 'Shop Booth A + Winnetka Site',
    milestones: [
      { id: 'm1', stage: 'Prep/Washing', label: 'Hardware removal, door numbering & alkaline degrease', completed: true },
      { id: 'm2', stage: 'Prep/Washing', label: 'Site masking & zip-wall dust containment installed', completed: true },
      { id: 'm3', stage: 'Filling/Sanding', label: 'Dents filled & 180/220 grit dustless sanding complete', completed: true },
      { id: 'm4', stage: 'Filling/Sanding', label: '2K high-build primer sprayed & 320-grit denibbed', completed: true },
      { id: 'm5', stage: 'Ready for Spray', label: 'Topcoat Pass 1 & 2 (Conversion Varnish 30° Satin)', completed: false },
      { id: 'm6', stage: 'Completed', label: 'Rehang doors, align hinges & final walk-through', completed: false },
    ],
    formulas: [
      {
        id: 'f-408-1',
        date: '2026-12-06',
        technician: 'Carlos M.',
        productName: 'Sherwin-Williams Kem Aqua Plus Surfacer',
        tintOrStain: 'White Base (Untinted)',
        catalystRatio: '10:1 (10% Crosslinker)',
        sheen: 'Matte Primer',
        notes: 'Sprayed 4.0 wet mils with 310 fine-finish tip @ 1,450 PSI. Sanded clean at 320 grit.',
      },
      {
        id: 'f-408-2',
        date: '2026-12-07',
        technician: 'Carlos M.',
        productName: 'ML Campbell Krystal Conversion Varnish',
        tintOrStain: 'SW 7008 Alabaster Custom Match (Formula #14B)',
        catalystRatio: '10% Care Catalyst C148',
        sheen: '30° Satin',
        notes: 'Reduced 8% with lacquer thinner #110 for warm flow-out on shaker bevels.',
      },
    ],
  },
  {
    id: 'job-412',
    workOrderNumber: 'HP-412',
    clientName: 'Arthur Pendelton',
    projectTitle: '1962 Mid-Century Walnut Credenza Restoration',
    category: 'Furniture',
    pieceCount: '1 Heirloom Credenza + 4 Drawers',
    woodSpecies: 'Quarter-Sawn American Black Walnut',
    stage: 'Filling/Sanding',
    dueDate: '2026-12-18',
    assignedLead: 'Hannah R.',
    location: 'Bench 3 — Restoration Room',
    milestones: [
      { id: 'm1', stage: 'Prep/Washing', label: 'Chemical strip old failing lacquer & brass-brush pores', completed: true },
      { id: 'm2', stage: 'Prep/Washing', label: 'Oxalic acid water-ring extraction & pH neutralize', completed: true },
      { id: 'm3', stage: 'Filling/Sanding', label: 'Reglue loose miters & grain-fill top veneer checks', completed: true },
      { id: 'm4', stage: 'Filling/Sanding', label: 'Final hand-block 220-grit sand with grain direction', completed: false },
      { id: 'm5', stage: 'Ready for Spray', label: 'NGR Walnut dye wash + 3 coats catalyzed satin clear', completed: false },
      { id: 'm6', stage: 'Completed', label: '0000 steel wool wax rub-out & brass pull polish', completed: false },
    ],
    formulas: [
      {
        id: 'f-412-1',
        date: '2026-12-05',
        technician: 'Hannah R.',
        productName: 'Mohawk Ultra Penetrating NGR Dye',
        tintOrStain: '70% Medium Brown Walnut / 30% Van Dyke Brown',
        catalystRatio: 'N/A (Dye Wash)',
        sheen: 'Flat Base',
        notes: 'Test sample approved by client under warm 3000K gallery light.',
      },
    ],
  },
  {
    id: 'job-415',
    workOrderNumber: 'HP-415',
    clientName: 'The Mercer Boutique Hotel',
    projectTitle: 'Lobby Walnut Paneling & Curved Staircase Treads',
    category: 'Commercial',
    pieceCount: '28 Stair Treads · 1,400 sq ft Paneling',
    woodSpecies: 'Book-Matched Black Walnut',
    stage: 'Prep/Washing',
    dueDate: '2026-12-22',
    assignedLead: 'Devon K.',
    location: 'On-Site Night Crew (10pm–6am)',
    milestones: [
      { id: 'm1', stage: 'Prep/Washing', label: 'Negative-air HEPA containment & brass rail masking', completed: true },
      { id: 'm2', stage: 'Prep/Washing', label: 'Solvent degrease & old wax polish strip on paneling', completed: false },
      { id: 'm3', stage: 'Filling/Sanding', label: 'Strip & level scuffed stair nosings (150 → 220 grit)', completed: false },
      { id: 'm4', stage: 'Ready for Spray', label: 'Toning mist + 3 coats AWI System 5 2K Urethane', completed: false },
      { id: 'm5', stage: 'Completed', label: 'Cure hardness check & hospitality manager sign-off', completed: false },
    ],
    formulas: [
      {
        id: 'f-415-1',
        date: '2026-12-07',
        technician: 'Devon K.',
        productName: 'Renner YO-M848 2K Commercial Waterborne Urethane',
        tintOrStain: 'Clear + 2% Espresso Universal Toner',
        catalystRatio: '10:1 YC-M402 Hardener',
        sheen: '35° Architectural Satin',
        notes: 'Low-VOC commercial lobby spec (< 120 g/L). Zero residual odor by 7am opening.',
      },
    ],
  },
];

export const JOB_STAGES: JobStage[] = [
  'Prep/Washing',
  'Filling/Sanding',
  'Ready for Spray',
  'Completed',
];
