import type { ApplicationSector, CategoryMeta, ElementCategory, QuizTopic, TrendMetric } from '../types/chemistry';

export const APP_IMAGES = {
  electronics: `${import.meta.env.BASE_URL}src/assets/images/app_electronics_silicon_1797460632139.jpg`,
  batteries: `${import.meta.env.BASE_URL}src/assets/images/app_energy_battery_1797460634068.jpg`,
  medicine: `${import.meta.env.BASE_URL}src/assets/images/app_medicine_lab_1797460636028.jpg`,
  construction: `${import.meta.env.BASE_URL}src/assets/images/app_materials_metals_1797460636668.jpg`,
  agriculture: `${import.meta.env.BASE_URL}src/assets/images/app_agriculture_soil_1797460635127.jpg`,
  safetyBanner: `${import.meta.env.BASE_URL}src/assets/images/safety_laboratory_ppe_1797460635335.jpg`,
} as const;

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'alkali-metal',
    label: 'Alkali metals',
    shortLabel: 'Alkali metal',
    glyph: '▪',
    description: 'Soft, highly reactive Group 1 metals with a single valence electron (excluding hydrogen).',
    tileClass:
      'bg-rose-50/95 border-rose-300/90 text-rose-950 hover:border-rose-500 hover:bg-rose-100/90 dark:bg-rose-950/55 dark:border-rose-700/70 dark:text-rose-100 dark:hover:border-rose-400',
    tileActiveClass: 'ring-2 ring-rose-700 dark:ring-rose-300 border-rose-700 dark:border-rose-300',
    swatchClass: 'bg-rose-100 border-rose-400 text-rose-900 dark:bg-rose-900/70 dark:border-rose-500 dark:text-rose-100',
    accentHex: '#be123c',
  },
  {
    id: 'alkaline-earth',
    label: 'Alkaline earth metals',
    shortLabel: 'Alkaline earth',
    glyph: '◆',
    description: 'Reactive silvery-white Group 2 metals with two valence electrons that commonly form +2 ions.',
    tileClass:
      'bg-amber-50/95 border-amber-300/90 text-amber-950 hover:border-amber-500 hover:bg-amber-100/90 dark:bg-amber-950/55 dark:border-amber-700/70 dark:text-amber-100 dark:hover:border-amber-400',
    tileActiveClass: 'ring-2 ring-amber-700 dark:ring-amber-300 border-amber-700 dark:border-amber-300',
    swatchClass: 'bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-900/70 dark:border-amber-500 dark:text-amber-100',
    accentHex: '#b45309',
  },
  {
    id: 'transition-metal',
    label: 'Transition metals',
    shortLabel: 'Transition metal',
    glyph: '□',
    description: 'd-block metals generally noted for high density, strength, conductivity, and multiple oxidation states.',
    tileClass:
      'bg-sky-50/90 border-sky-300/85 text-sky-950 hover:border-sky-500 hover:bg-sky-100/90 dark:bg-sky-950/50 dark:border-sky-700/70 dark:text-sky-100 dark:hover:border-sky-400',
    tileActiveClass: 'ring-2 ring-sky-700 dark:ring-sky-300 border-sky-700 dark:border-sky-300',
    swatchClass: 'bg-sky-100 border-sky-400 text-sky-900 dark:bg-sky-900/70 dark:border-sky-500 dark:text-sky-100',
    accentHex: '#0369a1',
  },
  {
    id: 'post-transition',
    label: 'Post-transition metals',
    shortLabel: 'Post-transition',
    glyph: '△',
    description: 'Metallic p-block elements positioned between transition metals and metalloids; often softer with lower melting points.',
    tileClass:
      'bg-teal-50/95 border-teal-300/90 text-teal-950 hover:border-teal-500 hover:bg-teal-100/90 dark:bg-teal-950/55 dark:border-teal-700/70 dark:text-teal-100 dark:hover:border-teal-400',
    tileActiveClass: 'ring-2 ring-teal-700 dark:ring-teal-300 border-teal-700 dark:border-teal-300',
    swatchClass: 'bg-teal-100 border-teal-400 text-teal-900 dark:bg-teal-900/70 dark:border-teal-500 dark:text-teal-100',
    accentHex: '#0f766e',
  },
  {
    id: 'metalloid',
    label: 'Metalloids',
    shortLabel: 'Metalloid',
    glyph: '◇',
    description: 'Elements with properties intermediate between metals and non-metals; several are vital semiconductors.',
    tileClass:
      'bg-emerald-50/95 border-emerald-300/90 text-emerald-950 hover:border-emerald-500 hover:bg-emerald-100/90 dark:bg-emerald-950/55 dark:border-emerald-700/70 dark:text-emerald-100 dark:hover:border-emerald-400',
    tileActiveClass: 'ring-2 ring-emerald-700 dark:ring-emerald-300 border-emerald-700 dark:border-emerald-300',
    swatchClass: 'bg-emerald-100 border-emerald-400 text-emerald-900 dark:bg-emerald-900/70 dark:border-emerald-500 dark:text-emerald-100',
    accentHex: '#047857',
  },
  {
    id: 'nonmetal',
    label: 'Reactive non-metals',
    shortLabel: 'Non-metal',
    glyph: '●',
    description: 'Non-metallic elements (excluding halogens and noble gases) that typically gain or share electrons; central to life.',
    tileClass:
      'bg-blue-50/95 border-blue-300/90 text-blue-950 hover:border-blue-500 hover:bg-blue-100/90 dark:bg-blue-950/55 dark:border-blue-700/70 dark:text-blue-100 dark:hover:border-blue-400',
    tileActiveClass: 'ring-2 ring-blue-700 dark:ring-blue-300 border-blue-700 dark:border-blue-300',
    swatchClass: 'bg-blue-100 border-blue-400 text-blue-900 dark:bg-blue-900/70 dark:border-blue-500 dark:text-blue-100',
    accentHex: '#1d4ed8',
  },
  {
    id: 'halogen',
    label: 'Halogens',
    shortLabel: 'Halogen',
    glyph: '▲',
    description: 'Group 17 elements with seven valence electrons that readily react with metals to form halide salts.',
    tileClass:
      'bg-indigo-50/95 border-indigo-300/90 text-indigo-950 hover:border-indigo-500 hover:bg-indigo-100/90 dark:bg-indigo-950/55 dark:border-indigo-700/70 dark:text-indigo-100 dark:hover:border-indigo-400',
    tileActiveClass: 'ring-2 ring-indigo-700 dark:ring-indigo-300 border-indigo-700 dark:border-indigo-300',
    swatchClass: 'bg-indigo-100 border-indigo-400 text-indigo-900 dark:bg-indigo-900/70 dark:border-indigo-500 dark:text-indigo-100',
    accentHex: '#4338ca',
  },
  {
    id: 'noble-gas',
    label: 'Noble gases',
    shortLabel: 'Noble gas',
    glyph: '◎',
    description: 'Group 18 elements with filled outer electron shells, making them notably unreactive under standard conditions.',
    tileClass:
      'bg-violet-50/95 border-violet-300/90 text-violet-950 hover:border-violet-500 hover:bg-violet-100/90 dark:bg-violet-950/55 dark:border-violet-700/70 dark:text-violet-100 dark:hover:border-violet-400',
    tileActiveClass: 'ring-2 ring-violet-700 dark:ring-violet-300 border-violet-700 dark:border-violet-300',
    swatchClass: 'bg-violet-100 border-violet-400 text-violet-900 dark:bg-violet-900/70 dark:border-violet-500 dark:text-violet-100',
    accentHex: '#6d28d9',
  },
  {
    id: 'lanthanide',
    label: 'Lanthanides',
    shortLabel: 'Lanthanide',
    glyph: '▽',
    description: 'Fifteen Period 6 f-block metals (La–Lu), widely used in magnets, optics, phosphors, and catalysts.',
    tileClass:
      'bg-cyan-50/95 border-cyan-300/90 text-cyan-950 hover:border-cyan-500 hover:bg-cyan-100/90 dark:bg-cyan-950/55 dark:border-cyan-700/70 dark:text-cyan-100 dark:hover:border-cyan-400',
    tileActiveClass: 'ring-2 ring-cyan-700 dark:ring-cyan-300 border-cyan-700 dark:border-cyan-300',
    swatchClass: 'bg-cyan-100 border-cyan-400 text-cyan-900 dark:bg-cyan-900/70 dark:border-cyan-500 dark:text-cyan-100',
    accentHex: '#0e7490',
  },
  {
    id: 'actinide',
    label: 'Actinides',
    shortLabel: 'Actinide',
    glyph: '⬡',
    description: 'Fifteen Period 7 radioactive f-block metals (Ac–Lr); elements beyond uranium are primarily synthetic.',
    tileClass:
      'bg-orange-50/95 border-orange-300/90 text-orange-950 hover:border-orange-500 hover:bg-orange-100/90 dark:bg-orange-950/55 dark:border-orange-700/70 dark:text-orange-100 dark:hover:border-orange-400',
    tileActiveClass: 'ring-2 ring-orange-700 dark:ring-orange-300 border-orange-700 dark:border-orange-300',
    swatchClass: 'bg-orange-100 border-orange-400 text-orange-900 dark:bg-orange-900/70 dark:border-orange-500 dark:text-orange-100',
    accentHex: '#c2410c',
  },
];

export const CATEGORY_MAP: Record<ElementCategory, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ElementCategory, CategoryMeta>,
);

/** Alternate English, IUPAC, and Latin root names so learners always find elements */
export const ELEMENT_SEARCH_ALIASES: Record<number, string[]> = {
  11: ['natrium'],
  13: ['aluminum'],
  16: ['sulphur'],
  19: ['kalium'],
  26: ['ferrum'],
  29: ['cuprum'],
  47: ['argentum'],
  50: ['stannum'],
  51: ['stibium'],
  55: ['cesium'],
  74: ['wolfram'],
  79: ['aurum'],
  80: ['hydrargyrum', 'quicksilver'],
  82: ['plumbum'],
};

/** Exact stable mass numbers for Z = 1..20 (used in Atom & Ion Builder simulator) */
export const STABLE_ISOTOPES_1_TO_20: Record<number, number[]> = {
  1: [1, 2],
  2: [3, 4],
  3: [6, 7],
  4: [9],
  5: [10, 11],
  6: [12, 13],
  7: [14, 15],
  8: [16, 17, 18],
  9: [19],
  10: [20, 21, 22],
  11: [23],
  12: [24, 25, 26],
  13: [27],
  14: [28, 29, 30],
  15: [31],
  16: [32, 33, 34, 36],
  17: [35, 37],
  18: [36, 38, 40],
  19: [39, 41],
  20: [40, 42, 43, 44, 46, 48], // Ca-48 is observationally stable (half-life > 10^19 y)
};

export interface TrendMeta {
  id: TrendMetric;
  label: string;
  unit: string;
  simpleSummary: string;
  acrossPeriod: string;
  downGroup: string;
  exceptions: string;
  methodNote: string;
}

export const TREND_META: Record<TrendMetric, TrendMeta> = {
  atomicRadius: {
    id: 'atomicRadius',
    label: 'Atomic radius',
    unit: 'pm',
    simpleSummary: 'A measure of the typical size of an atom, from the centre of its nucleus to its outer electron boundary.',
    acrossPeriod: 'Generally decreases from left to right. Added protons pull electrons in the same shell more tightly inward.',
    downGroup: 'Increases from top to bottom. Each new period adds an extra electron shell further from the nucleus, shielded by inner electrons.',
    exceptions: 'Across the lanthanides, radius shrinks more steeply than expected (lanthanide contraction), making hafnium nearly the same size as zirconium.',
    methodNote: 'Values show empirical atomic radii (Slater, pm) where available and calculated atomic radii otherwise. Noble gases and superheavy elements without comparable values are left unshaded.',
  },
  electronegativity: {
    id: 'electronegativity',
    label: 'Electronegativity',
    unit: 'Pauling',
    simpleSummary: 'How strongly an atom attracts shared electrons when it forms a chemical bond with another atom.',
    acrossPeriod: 'Increases from left to right (excluding most noble gases). Smaller atoms with higher nuclear charge attract bonding electrons more strongly, peaking at fluorine (3.98).',
    downGroup: 'Decreases from top to bottom. Outer bonding electrons sit farther from the nucleus and experience stronger inner-shell shielding.',
    exceptions: 'Transition metals show only gentle variation across a row. Helium, neon, and argon have no standard Pauling values because they rarely form stable bonds.',
    methodNote: 'Pauling scale (dimensionless relative values, IUPAC/Allred). Elements without established Pauling values are shown as not established.',
  },
  ionisationEnergy: {
    id: 'ionisationEnergy',
    label: 'First ionisation energy',
    unit: 'kJ/mol',
    simpleSummary: 'The energy needed to remove one outer electron from a neutral gaseous atom.',
    acrossPeriod: 'Generally increases from left to right. Stronger nuclear attraction holds valence electrons more tightly; noble gases require the most energy.',
    downGroup: 'Decreases from top to bottom. The outermost electron is farther from the nucleus and easier to remove.',
    exceptions: 'Small dips occur between Group 2 and 13 (e.g. Be to B, moving into a slightly higher-energy p subshell) and between Group 15 and 16 (e.g. N to O, due to electron-pair repulsion).',
    methodNote: 'First ionisation energy converted from NIST spectroscopic values (kJ/mol). Hatched cells denote elements without experimentally established values.',
  },
  electronAffinity: {
    id: 'electronAffinity',
    label: 'Electron affinity',
    unit: 'kJ/mol',
    simpleSummary: 'The energy released when a neutral gaseous atom gains an extra electron to become a negative ion.',
    acrossPeriod: 'Generally increases toward the halogens (Group 17), which sit just one electron short of a filled outer shell.',
    downGroup: 'Generally decreases downward as larger atomic size weakens attraction for an incoming electron.',
    exceptions: 'Chlorine (349 kJ/mol) releases slightly more energy than fluorine (328 kJ/mol) because fluorine’s compact 2p shell causes stronger electron-electron repulsion. Noble gases and some Group 2/15 elements do not readily release energy.',
    methodNote: 'Positive values indicate energy released (exothermic attachment, kJ/mol). Values near zero or endothermic are marked as ≤ 0 or not established where no stable negative ion exists.',
  },
  metallicCharacter: {
    id: 'metallicCharacter',
    label: 'Metallic character',
    unit: 'Index (1–4)',
    simpleSummary: 'How strongly an element behaves like a typical metal—losing electrons readily, conducting heat and electricity, and being malleable.',
    acrossPeriod: 'Decreases from left to right, transitioning from metals through metalloids to non-metals and noble gases.',
    downGroup: 'Increases from top to bottom, because larger atoms lose outer electrons more easily (for example, Group 14 shifts from non-metal carbon to metallic lead).',
    exceptions: 'Hydrogen sits in Group 1 because it has one valence electron, yet behaves as a non-metal under ordinary surface conditions. Superheavy elements (113–118) remain unconfirmed in bulk.',
    methodNote: 'Categorical educational scale: 1 = Noble gas, 2 = Non-metal / Halogen, 3 = Metalloid, 4 = Metal (darker shading indicates stronger metallic classification).',
  },
  meltingPointK: {
    id: 'meltingPointK',
    label: 'Melting point',
    unit: 'K',
    simpleSummary: 'The temperature at which a solid element turns into a liquid at standard atmospheric pressure.',
    acrossPeriod: 'Rises from Group 1 to a peak around giant covalent structures (carbon) or mid-row transition metals (tungsten), then drops sharply for molecular non-metals.',
    downGroup: 'Decreases down Group 1 and 2 (weaker metallic bonding in larger atoms), but increases down Group 17 and 18 (stronger dispersion forces between larger molecules).',
    exceptions: 'Mercury melts at 234.3 K (−38.8 °C) due to relativistic stabilisation of its 6s electrons. Carbon sublimes near 3915 K at atmospheric pressure rather than melting.',
    methodNote: 'Displayed in your selected temperature unit. Sublimation or elevated-pressure notes appear in individual element profiles; unmeasured superheavy elements are left blank.',
  },
  density: {
    id: 'density',
    label: 'Density (solids & liquids)',
    unit: 'g/cm³',
    simpleSummary: 'How much mass is packed into a given volume of the pure element near standard room conditions.',
    acrossPeriod: 'Peaks near the middle-to-late d-block transition metals (osmium and iridium are the densest naturally occurring elements at ~22.6 g/cm³).',
    downGroup: 'Generally increases down a group because atomic mass grows faster than atomic volume.',
    exceptions: 'Gases are measured in g/L at 0 °C (roughly a thousand times less dense than solids) and are excluded from the solid/liquid colour scale to preserve readable contrast.',
    methodNote: 'Solid and liquid densities near 20–25 °C in g/cm³. Gases and unmeasured synthetic elements are indicated with hatched cells.',
  },
};

export const APPLICATION_SECTORS: ApplicationSector[] = [
  {
    id: 'electronics',
    label: 'Electronics & smartphones',
    summary: 'Semiconductors, conductive interconnects, touchscreens, and micro-capacitors inside modern computing devices.',
    image: APP_IMAGES.electronics,
    imageAlt: 'Polished silicon semiconductor wafer beside a copper microchip circuit die on cool stone',
  },
  {
    id: 'batteries',
    label: 'Batteries & energy storage',
    summary: 'Light charge carriers and electrode metals powering rechargeable cells from laptops to grid storage.',
    image: APP_IMAGES.batteries,
    imageAlt: 'Cylindrical brushed aluminium lithium-ion battery cells beside a dark silicon solar panel',
  },
  {
    id: 'medicine',
    label: 'Medicine & healthcare',
    summary: 'Biocompatible implants, diagnostic imaging agents, medical gases, and essential trace pharmaceuticals.',
    image: APP_IMAGES.medicine,
    imageAlt: 'Clear borosilicate volumetric flasks, glass pipette, and matte titanium orthopaedic implant',
  },
  {
    id: 'construction',
    label: 'Construction & infrastructure',
    summary: 'Structural alloys, cement minerals, corrosion-resistant coatings, and electrical wiring for buildings and bridges.',
    image: APP_IMAGES.construction,
    imageAlt: 'Overhead specimens of pure copper wire coil, titanium block, aluminium chunk, and steel I-beam section',
  },
  {
    id: 'agriculture',
    label: 'Agriculture & fertilisers',
    summary: 'Primary plant macronutrients and soil minerals essential for healthy crop growth and global harvests.',
    image: APP_IMAGES.agriculture,
    imageAlt: 'Green wheat seedlings in dark soil beside a glass beaker filled with white mineral granules',
  },
  {
    id: 'transport',
    label: 'Transport & automotive',
    summary: 'Lightweight structural frames, catalytic converters, high-temperature turbine alloys, and electric drive magnets.',
  },
  {
    id: 'manufacturing',
    label: 'Manufacturing',
    summary: 'Hardened cutting tools, industrial catalysts, protective plating, and precision specialty glass.',
  },
  {
    id: 'food',
    label: 'Food production',
    summary: 'Essential dietary minerals, protective packaging gases, preservation compounds, and safe water treatment.',
  },
  {
    id: 'renewable',
    label: 'Renewable energy',
    summary: 'Photovoltaic absorbers, permanent magnets for wind turbines, and clean hydrogen fuel-cell catalysts.',
  },
];

export const QUIZ_TOPIC_LABELS: Record<QuizTopic | 'all', string> = {
  all: 'All topics',
  'element-identification': 'Element identification',
  'atomic-structure': 'Atomic structure',
  'periodic-trends': 'Periodic trends',
  'bonding-reactions': 'Bonding & reactions',
  applications: 'Real-world applications',
  safety: 'Safety awareness',
};

export const SHELL_NAMES = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'] as const;

export const SOURCES_LIST = [
  {
    name: 'IUPAC & CIAAW',
    detail: 'Official element names, symbols, atomic numbers (1–118), group numbering (1–18), and standard atomic weights (Commission on Isotopic Abundances and Atomic Weights).',
  },
  {
    name: 'NIST Atomic Spectra Database',
    detail: 'Ground-state electron configurations, first ionisation energies, and reference physical constants.',
  },
  {
    name: 'Royal Society of Chemistry (RSC)',
    detail: 'Discovery histories, natural occurrence context, everyday applications, and standard reference state summaries.',
  },
  {
    name: 'PubChem (NCBI)',
    detail: 'Cross-checked physical properties, melting/boiling points, electronegativity (Pauling scale), and oxidation states.',
  },
  {
    name: 'UN GHS (Rev. 10) & ISO 7010',
    detail: 'Globally Harmonized System hazard pictograms (GHS01–GHS09) and standard ionising radiation warning symbol.',
  },
];
