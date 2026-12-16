import type {
  ElectronBlock,
  ElementCategory,
  ElementData,
  HazardLevel,
  PhysicalState,
} from '../types/chemistry';

export interface RawElementInput {
  n: number;
  s: string;
  name: string;
  cat: ElementCategory;
  g: number | null;
  p: number;
  b: ElectronBlock;
  mass: number;
  massStr?: string;
  rad?: boolean;
  iso: number;
  isoNote: string;
  shells: number[];
  cfg: string;
  val: number;
  phase: PhysicalState;
  mp: number | null;
  mpNote?: string;
  bp: number | null;
  den: number | null;
  denUnit?: 'g/cm³' | 'g/L';
  denNote?: string;
  en: number | null;
  ie: number | null;
  ea: number | null;
  r: number | null;
  rType?: 'Empirical' | 'Calculated' | 'Not established';
  ox: string;
  by: string;
  yr: string;
  simple: string;
  why: string;
  sci: string;
  occ: string;
  uses: string[];
  hz: HazardLevel;
  hzSum: string;
  hzList: string[];
  evc?: string;
  src?: string;
}

export function buildElement(raw: RawElementInput): ElementData {
  let gridRow = raw.p;
  let gridCol = raw.g ?? 3;

  if (raw.n >= 57 && raw.n <= 71) {
    gridRow = 9;
    gridCol = raw.n - 57 + 4; // cols 4..18
  } else if (raw.n >= 89 && raw.n <= 103) {
    gridRow = 10;
    gridCol = raw.n - 89 + 4; // cols 4..18
  }

  const isRad = Boolean(raw.rad);
  const atomicMassDisplay = raw.massStr ?? (isRad ? `[${raw.mass}]` : String(raw.mass));
  const massQualifier = isRad
    ? 'Mass number of longest-lived known isotope; no standard atomic weight.'
    : 'Conventional standard atomic weight (CIAAW / IUPAC).';

  const densityUnit: 'g/cm³' | 'g/L' = raw.denUnit ?? (raw.phase === 'Gas' ? 'g/L' : 'g/cm³');
  const radiusType =
    raw.r === null ? 'Not established' : raw.rType ?? 'Empirical';

  return {
    number: raw.n,
    symbol: raw.s,
    name: raw.name,
    category: raw.cat,
    group: raw.g,
    period: raw.p,
    block: raw.b,
    gridRow,
    gridCol,
    atomicMass: raw.mass,
    atomicMassDisplay,
    isRadioactive: isRad,
    massQualifier,
    referenceIsotopeMass: raw.iso,
    isotopeNote: raw.isoNote,
    shells: raw.shells,
    electronConfig: raw.cfg,
    valenceElectrons: raw.val,
    phase: raw.phase,
    meltingPointK: raw.mp,
    meltingPointNote: raw.mpNote,
    boilingPointK: raw.bp,
    density: raw.den,
    densityUnit,
    densityNote: raw.denNote ?? (raw.den === null ? undefined : densityUnit === 'g/L' ? 'at 0 °C, 101.3 kPa' : 'near 20 °C'),
    electronegativity: raw.en,
    ionisationEnergy: raw.ie,
    electronAffinity: raw.ea,
    atomicRadius: raw.r,
    radiusType,
    oxidationStates: raw.ox,
    discoveredBy: raw.by,
    yearDiscovered: raw.yr,
    simpleSummary: raw.simple,
    simpleWhyItMatters: raw.why,
    scientificSummary: raw.sci,
    occurrence: raw.occ,
    uses: raw.uses,
    safety: {
      level: raw.hz,
      summary: raw.hzSum,
      keyHazards: raw.hzList,
      elementVsCompoundNote: raw.evc,
    },
    source: raw.src ?? 'IUPAC (CIAAW), NIST, RSC, PubChem',
  };
}
