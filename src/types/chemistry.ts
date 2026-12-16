export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide';

export type PhysicalState = 'Solid' | 'Liquid' | 'Gas' | 'Unknown';

export type ElectronBlock = 's' | 'p' | 'd' | 'f';

export type HazardLevel = 'Low' | 'Moderate' | 'High' | 'Extreme';

export type TemperatureUnit = 'C' | 'K' | 'F';

export type DetailLevel = 'simple' | 'scientific';

export type AppView =
  | 'periodic-table'
  | 'element-explorer'
  | 'compare'
  | 'trends'
  | 'applications'
  | 'reactions'
  | 'simulator'
  | 'safety'
  | 'assessment'
  | 'settings';

export type TrendMetric =
  | 'atomicRadius'
  | 'electronegativity'
  | 'ionisationEnergy'
  | 'electronAffinity'
  | 'metallicCharacter'
  | 'meltingPointK'
  | 'density';

export interface ElementSafety {
  level: HazardLevel;
  summary: string;
  keyHazards: string[];
  elementVsCompoundNote?: string;
}

export interface ElementData {
  number: number;
  symbol: string;
  name: string;
  category: ElementCategory;
  group: number | null;
  period: number;
  block: ElectronBlock;
  /** 1-based display row in standard 18-col periodic table (1-7 main, 9 lanthanides, 10 actinides) */
  gridRow: number;
  /** 1-based display column (1-18) */
  gridCol: number;
  atomicMass: number;
  atomicMassDisplay: string;
  isRadioactive: boolean;
  massQualifier: string;
  referenceIsotopeMass: number;
  isotopeNote: string;
  shells: number[];
  electronConfig: string;
  valenceElectrons: number;
  phase: PhysicalState;
  meltingPointK: number | null;
  meltingPointNote?: string;
  boilingPointK: number | null;
  density: number | null;
  densityUnit: 'g/cm³' | 'g/L';
  densityNote?: string;
  electronegativity: number | null;
  ionisationEnergy: number | null;
  electronAffinity: number | null;
  atomicRadius: number | null;
  radiusType: 'Empirical' | 'Calculated' | 'Not established';
  oxidationStates: string;
  discoveredBy: string;
  yearDiscovered: string;
  simpleSummary: string;
  simpleWhyItMatters: string;
  scientificSummary: string;
  occurrence: string;
  uses: string[];
  safety: ElementSafety;
  source: string;
}

export interface CategoryMeta {
  id: ElementCategory;
  label: string;
  shortLabel: string;
  glyph: string;
  description: string;
  tileClass: string;
  tileActiveClass: string;
  swatchClass: string;
  accentHex: string;
}

export interface ApplicationSector {
  id:
    | 'electronics'
    | 'batteries'
    | 'construction'
    | 'medicine'
    | 'agriculture'
    | 'manufacturing'
    | 'transport'
    | 'food'
    | 'renewable';
  label: string;
  summary: string;
  image?: string;
  imageAlt?: string;
}

export interface ApplicationEntry {
  id: string;
  sector: ApplicationSector['id'];
  title: string;
  elements: number[];
  roleSummary: string;
  whySuitable: string;
  whereFound: string;
}

export interface BondingTypeInfo {
  id: 'ionic' | 'covalent' | 'metallic';
  title: string;
  subtitle: string;
  participants: string;
  electronBehaviour: string;
  exampleFormula: string;
  exampleName: string;
  simpleExplanation: string;
  scientificExplanation: string;
  properties: { label: string; value: string }[];
}

export interface MoleculeDiagramSpec {
  id: string;
  formula: string;
  name: string;
  bondType: 'Ionic crystal' | 'Polar covalent' | 'Non-polar covalent';
  geometry: string;
  bondAngle: string;
  polarity: string;
  elements: number[];
  summary: string;
  everydayContext: string;
  atoms: { id: string; symbol: string; x: number; y: number; r: number; fill: string; text: string; charge?: string }[];
  bonds: { from: string; to: string; order: 1 | 2 | 3 | 'ionic' }[];
}

export interface ReactionSpecies {
  formula: string;
  name: string;
  state: '(s)' | '(l)' | '(g)' | '(aq)';
  coefficient: number;
  atomCounts: Record<string, number>;
  role: string;
}

export interface ReactionData {
  id: string;
  title: string;
  equation: string;
  type: string;
  energyChange: 'Exothermic' | 'Endothermic';
  elements: number[];
  reactants: ReactionSpecies[];
  products: ReactionSpecies[];
  simpleSummary: string;
  whyItOccurs: string;
  stepDescriptions: [string, string, string];
  realWorldExample: string;
  safetyNote: string;
  modelLimitation: string;
}

export interface HazardSymbolInfo {
  id: string;
  code: string;
  name: string;
  system: 'UN GHS' | 'ISO 7010';
  shortMeaning: string;
  description: string;
  examples: string[];
  primaryRisks: string[];
  precautions: string[];
}

export interface HazardTopicInfo {
  id: string;
  title: string;
  shortLabel: string;
  overview: string;
  keyFactors: string[];
  examples: string;
  controlMeasures: string[];
}

export interface ElementVsCompoundCase {
  id: string;
  title: string;
  elementSide: { label: string; formula: string; symbolNumbers: number[]; hazard: string; detail: string };
  compoundSide: { label: string; formula: string; hazard: string; detail: string };
  takeaway: string;
}

export interface StorageClassInfo {
  id: string;
  name: string;
  examples: string;
  containerAndPlace: string;
  keepAwayFrom: string[];
  keyTip: string;
}

export interface SafetyScenario {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type QuizTopic =
  | 'element-identification'
  | 'atomic-structure'
  | 'periodic-trends'
  | 'bonding-reactions'
  | 'applications'
  | 'safety';

export type QuizDifficulty = 'foundation' | 'intermediate' | 'advanced';

export type QuizFormat = 'multiple-choice' | 'true-false' | 'identification';

export interface QuizQuestion {
  id: string;
  topic: QuizTopic;
  difficulty: QuizDifficulty;
  format: QuizFormat;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  relatedElement?: number;
  /** Optional visual stimulus rendered cleanly above options */
  stimulus?:
    | { type: 'atom-mystery'; shells: number[]; protons: number; neutrons: number }
    | { type: 'tile-clue'; atomicNumber: number; massDisplay: string; category: ElementCategory; hint: string }
    | { type: 'ghs'; symbolId: string };
}

export interface QuizAttempt {
  id: string;
  completedAt: string;
  topic: QuizTopic | 'all';
  difficulty: QuizDifficulty | 'all';
  score: number;
  total: number;
  durationSec: number;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  temperatureUnit: TemperatureUnit;
  defaultDetailLevel: DetailLevel;
  showCategoryGlyphs: boolean;
  reduceMotion: boolean;
}

export interface UserProgress {
  exploredElements: number[];
  quizAttempts: QuizAttempt[];
  lastElementNumber: number;
}
