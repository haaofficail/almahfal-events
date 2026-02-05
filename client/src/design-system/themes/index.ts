/**
 * Design System - Themes Index
 * Central export for all themes
 */

export * from './theme.mahfal';
export * from './theme.souq';
export * from './theme.nasaq';

import { mahfalTheme } from './theme.mahfal';
import { souqTheme } from './theme.souq';
import { nasaqTheme } from './theme.nasaq';

export const themes = {
  mahfal: mahfalTheme,
  souq: souqTheme,
  nasaq: nasaqTheme,
} as const;

export type ThemeName = keyof typeof themes;
