import { countriesTried } from './restaurants';

/** UN member states plus Vatican City and Palestine (ISO 3166-1 alpha-2). */
const BASE_CODES = (
  'AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM ' +
  'CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS ' +
  'IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD ' +
  'MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN ' +
  'RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN ' +
  'YE ZM ZW VA PS'
).split(/\s+/);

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
