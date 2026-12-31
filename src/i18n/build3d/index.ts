/* build3dTexts: The texts of the 3D assembly page for a locale. */
import type { Locale } from '../config';
import { build3dEn } from './en.ts';
import { build3dPl } from './pl.ts';

export type Build3dTexts = typeof build3dPl;

const texts: Record<Locale, Build3dTexts> = { pl: build3dPl, en: build3dEn };

export function build3dTexts(locale: Locale): Build3dTexts {
  return texts[locale];
}
