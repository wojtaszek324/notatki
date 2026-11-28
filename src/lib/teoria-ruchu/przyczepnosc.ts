// Przyczepność koła ogumionego (rozdz. 3 skryptu) i reakcje na kołach (rozdz. 4).

/** Poślizg względny wg Mitschke (3.1): s = (rω − v0) / max(|rω|, |v0|); ujemny przy hamowaniu */
export function poslizg(rOmega: number, v0: number): number {
  const m = Math.max(Math.abs(rOmega), Math.abs(v0));
  return m === 0 ? 0 : (rOmega - v0) / m;
}

export interface Nawierzchnia {
  id: string;
  nazwa: string;
  /** szczyt μ (przyczepność przylgowa) */
  mp: number;
  /** poślizg przy szczycie */
  sp: number;
  /** μ przy pełnym poślizgu s = 1 (zablokowane koło) */
  m1: number;
}

/**
 * Przebiegi μ(s) odczytane z rys. 3.8 skryptu (z wykresu, więc przybliżone).
 * Kształt między punktami jest moim przybliżeniem: parabola do szczytu, dalej linia prosta.
 */
export const NAWIERZCHNIE: Nawierzchnia[] = [
  { id: 'suchy', nazwa: 'suchy asfalt', mp: 1.03, sp: 0.2, m1: 0.9 },
  { id: 'mokry', nazwa: 'mokry asfalt', mp: 0.87, sp: 0.2, m1: 0.7 },
  { id: 'zwir', nazwa: 'sypki żwir', mp: 0.47, sp: 0.25, m1: 0.52 },
  { id: 'snieg', nazwa: 'sypki śnieg', mp: 0.2, sp: 0.2, m1: 0.21 },
  { id: 'lod', nazwa: 'gołoledź', mp: 0.1, sp: 0.2, m1: 0.08 },
];

/** Współczynnik przyczepności wzdłużnej μ_x przy poślizgu s (0…1, wartość bezwzględna) */
export function muX(n: Nawierzchnia, s: number): number {
  const x = Math.min(1, Math.max(0, Math.abs(s)));
  if (x <= n.sp) return n.mp * (1 - (1 - x / n.sp) ** 2);
  return n.mp + ((n.m1 - n.mp) * (x - n.sp)) / (1 - n.sp);
}

/** μ_y przy poślizgu wzdłużnym – przebieg poglądowy jak na rys. 3.5 (rysunek nie ma skali) */
export const muYPogladowo = (n: Nawierzchnia, s: number) => n.mp * Math.exp(-Math.abs(s) / 0.25);

/** Zakres pracy ABS odczytany z rys. 3.5 (poślizg ok. 13–23%) */
export const ZAKRES_ABS: [number, number] = [0.13, 0.23];

/** Elipsa przyczepności (rys. 3.6): ile μ_y zostaje przy wykorzystanym μ_x */
export const muYzElipsy = (muXwyk: number, muXmax: number, muYmax: number) =>
  muYmax * Math.sqrt(Math.max(0, 1 - (muXwyk / muXmax) ** 2));

/** Prędkość aquaplaningu wg Horne'a (3.2) [km/h]; p w kPa, w i l w m */
export const aquaplaningOsobowy = (p: number, w: number, l: number) => 5.55 * Math.sqrt(p / (w / l));
export const aquaplaningCiezarowy = (p: number, w: number, l: number) => 4.88 * Math.sqrt(p / (w / l));

// ——— Reakcje na kołach (rozdz. 4); b – od środka masy do osi przedniej, c – do tylnej, l = b + c ———

/** Reakcje statyczne na wzniesieniu (4.3), jako ułamki ciężaru G′ */
export const reakcjeStatyczne = (b: number, c: number, h: number, alfa = 0) => {
  const l = b + c;
  return { Zp: (c / l) * Math.cos(alfa) - (h / l) * Math.sin(alfa), Zt: (b / l) * Math.cos(alfa) + (h / l) * Math.sin(alfa) };
};

/** Współczynniki obciążenia osi przy przyspieszaniu (4.7): β_p = 1 − (a/g)(h/c), β_t = 1 + (a/g)(h/b) */
export const wspObciazenia = (aPrzezG: number, b: number, c: number, h: number) => ({
  bp: 1 - aPrzezG * (h / c),
  bt: 1 + aPrzezG * (h / b),
});

export type Naped = 'przod' | 'tyl' | '4x4';

/** Graniczna siła styczna na jednostkę G′cos α (4.29–4.31, postać przybliżona) */
export function silaGraniczna(naped: Naped, mu: number, f: number, b: number, c: number, h: number): number {
  const l = b + c;
  if (naped === 'przod') return (c * mu) / (l + (mu + f) * h);
  if (naped === 'tyl') return (b * mu) / (l - (mu + f) * h);
  return mu;
}

/** Największe wzniesienie tg α z warunku przyczepności (4.40–4.42) */
export const tgWzniesieniaMax = (naped: Naped, mu: number, f: number, b: number, c: number, h: number) =>
  silaGraniczna(naped, mu, f, b, c, h);

/** Największe przyspieszenie z warunku przyczepności (4.48–4.51) [m/s²] */
export function aMaxPrzyczepnosc(naped: Naped, mu: number, f: number, b: number, c: number, h: number, alfa = 0, g = 9.81) {
  return g * Math.cos(alfa) * (silaGraniczna(naped, mu, f, b, c, h) - Math.tan(alfa));
}

/** Reakcje przy przyspieszaniu na granicy przyczepności (4.6 dla α = 0, W_p = 0, bez f·r_d), jako ułamki G′ */
export function reakcjeNaGranicy(naped: Naped, mu: number, f: number, b: number, c: number, h: number) {
  const aPrzezG = silaGraniczna(naped, mu, f, b, c, h);
  const l = b + c;
  return { aPrzezG, Zp: c / l - aPrzezG * (h / l), Zt: b / l + aPrzezG * (h / l) };
}

/**
 * Kiedy przedni napęd pokona większe wzniesienie niż tylny (z nierówności 4.44).
 * Z 4.44 wychodzi l − (μ+f)h ≥ 2b, czyli b/l ≤ 1/2 − (μ+f)·h/(2l).
 * Skrypt w 4.45 pisze b/l ≤ 1/2 − (μ+f)·h/l (bez dzielenia przez 2) – do sprawdzenia.
 */
export const progPrzodLepszy = (mu: number, f: number, hPrzezL: number) => 0.5 - ((mu + f) * hPrzezL) / 2;
export const przodLepszyOdTylu = (mu: number, f: number, bPrzezL: number, hPrzezL: number) => bPrzezL <= progPrzodLepszy(mu, f, hPrzezL);
