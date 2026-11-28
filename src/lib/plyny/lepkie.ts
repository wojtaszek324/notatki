// Płyn rzeczywisty: liczba Reynoldsa, przepływ laminarny (Hagen-Poiseuille), straty (Darcy-Weisbach).
import { G } from './statyka';

export const RE_KR_I = 2100; // wykład: koniec przepływu laminarnego
export const RE_KR_II = 3100; // wykład: początek przepływu turbulentnego

/** Re = v d / ν */
export function reynolds(v: number, d: number, nu: number): number {
  return (v * d) / nu;
}

export type Rodzaj = 'laminarny' | 'przejściowy' | 'turbulentny';
export function rodzajPrzeplywu(Re: number): Rodzaj {
  if (Re < RE_KR_I) return 'laminarny';
  if (Re <= RE_KR_II) return 'przejściowy';
  return 'turbulentny';
}

/** Profil laminarny: v(r) = Δp/(4 L η) (R² − r²) */
export function profilLaminarny(r: number, R: number, dp: number, L: number, eta: number): number {
  return (dp / (4 * L * eta)) * (R * R - r * r);
}

/** Hagen-Poiseuille: Q = π Δp D⁴ / (128 L η) */
export function hagenPoiseuille(dp: number, D: number, L: number, eta: number): number {
  return (Math.PI * dp * D ** 4) / (128 * L * eta);
}

/** Wiskozymetr kapilarny (przykład 22): η = π h ρ g d⁴ / (128 Q L) */
export function lepkoscZKapilary(hStr: number, rho: number, d: number, Q: number, L: number): number {
  return (Math.PI * hStr * rho * G * d ** 4) / (128 * Q * L);
}

/** λ laminarne: 64/Re */
export const lambdaLaminarna = (Re: number) => 64 / Re;

/** Blasius (3100 < Re < 3·10⁵): λ = 0,3164 / Re^0,25 */
export const lambdaBlasius = (Re: number) => 0.3164 / Re ** 0.25;

/** Colebrook-White w postaci z wykładu: 1/√λ = −2 lg(2,51/(Re √λ) + 0,27 ε); rozwiązanie iteracyjne */
export function lambdaColebrook(Re: number, eps: number): number {
  let x = 1 / Math.sqrt(0.02); // x = 1/√λ
  for (let i = 0; i < 50; i++) x = -2 * Math.log10((2.51 * x) / Re + 0.27 * eps);
  return 1 / (x * x);
}

/** λ dla dowolnego Re: laminarnie 64/Re, turbulentnie Colebrook (w strefie przejściowej 2100–3100 – brak jednoznacznej wartości) */
export function lambda(Re: number, eps: number): number {
  return Re < RE_KR_I ? lambdaLaminarna(Re) : lambdaColebrook(Re, eps);
}

/** Darcy-Weisbach: wysokość strat h = λ (L/D) v²/(2g)  [m] */
export function wysokoscStrat(lam: number, L: number, D: number, v: number): number {
  return lam * (L / D) * ((v * v) / (2 * G));
}

/** Strata miejscowa: h = ξ v²/(2g)  [m] */
export function strataMiejscowa(xi: number, v: number): number {
  return (xi * v * v) / (2 * G);
}

/** Średnica zastępcza: D_z = 4 S / U (S – pole przekroju strugi, U – obwód zwilżony) */
export function srednicaZastepcza(S: number, U: number): number {
  return (4 * S) / U;
}
