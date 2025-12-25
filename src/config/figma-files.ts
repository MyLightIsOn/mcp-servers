/**
 * Atlassian Design System Figma File References
 * 
 * File keys extracted from:
 * Foundations: https://www.figma.com/design/PyCTDDkI4VZLv9JbYaXnpy/ADS-Foundations--Community-
 * Components: https://www.figma.com/design/C3ffSlzDqL2UAKqWaAtrju
 */

export const FIGMA_FILES = {
  ADS_FOUNDATIONS: 'PyCTDDkI4VZLv9JbYaXnpy',
  ADS_COMPONENTS: 'C3ffSlzDqL2UAKqWaAtrju',
} as const;

export type FigmaFileKey = typeof FIGMA_FILES[keyof typeof FIGMA_FILES];
