import type { ElementData } from '../types/chemistry';
import { buildElement } from './elementFactory';
import { ELEMENTS_PART_1 } from './elementsPart1';
import { ELEMENTS_PART_2 } from './elementsPart2';
import { ELEMENTS_PART_3 } from './elementsPart3';
import { ELEMENTS_PART_4 } from './elementsPart4';

const RAW_ALL = [
  ...ELEMENTS_PART_1,
  ...ELEMENTS_PART_2,
  ...ELEMENTS_PART_3,
  ...ELEMENTS_PART_4,
];

export const ELEMENTS: ElementData[] = RAW_ALL.map((raw) => {
  const el = buildElement(raw);
  // Th (90), Pa (91), and U (92) are radioactive yet possess terrestrial CIAAW standard atomic weights
  if (el.isRadioactive && !el.atomicMassDisplay.startsWith('[')) {
    el.massQualifier =
      'Conventional standard atomic weight (CIAAW); naturally radioactive element with characteristic terrestrial isotopic composition.';
  }
  return el;
});

export const ELEMENT_BY_NUMBER: Record<number, ElementData> = ELEMENTS.reduce(
  (acc, el) => {
    acc[el.number] = el;
    return acc;
  },
  {} as Record<number, ElementData>,
);

export const ELEMENT_BY_SYMBOL: Record<string, ElementData> = ELEMENTS.reduce(
  (acc, el) => {
    acc[el.symbol.toLowerCase()] = el;
    return acc;
  },
  {} as Record<string, ElementData>,
);

export function getElement(atomicNumber: number): ElementData {
  return ELEMENT_BY_NUMBER[atomicNumber] ?? ELEMENT_BY_NUMBER[1];
}
