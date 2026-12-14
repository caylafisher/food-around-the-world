import { countriesTried } from './restaurants';
import { BASE_CODES } from './country-codes';


const names = new Intl.DisplayNames(['en'], { type: 'region' });

export interface Country {
  code: string;
  name: string;
  tried: boolean;
}

/**
 * Every country in the base list, plus any tried country outside it
 * (e.g. Taiwan), so nothing you've eaten is ever dropped from the tracker.
 */
export const countries: Country[] = [...new Set([...BASE_CODES, ...countriesTried])]
  .map((code) => ({ code, name: names.of(code) ?? code, tried: countriesTried.has(code) }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const countryName = (code: string) => names.of(code) ?? code;
