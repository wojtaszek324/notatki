// Tematy spoza notatek (do sprawdzenia): zasada pędu, podobieństwo, opór aerodynamiczny.
import { G } from './statyka';

/** Siła strugi odchylonej o kąt β na nieruchomej łopatce: F = ρ Q v (1 − cos β)  [N] (β = 90° – płaska płyta) */
export function silaStrugi(rho: number, Q: number, v: number, betaDeg: number): number {
  return rho * Q * v * (1 - Math.cos((betaDeg * Math.PI) / 180));
}

/** Płyta poruszająca się z prędkością u w kierunku strugi: F = ρ A (v − u)²  [N] */
export function silaNaRuchomaPlyte(rho: number, A: number, v: number, u: number): number {
  return rho * A * Math.max(0, v - u) ** 2;
}

/** Liczby kryterialne */
export const liczbaFrouda = (v: number, L: number) => v / Math.sqrt(G * L);
export const liczbaEulera = (dp: number, rho: number, v: number) => dp / (rho * v * v);
export const liczbaMacha = (v: number, a: number) => v / a;

/** Model w skali 1:k przy tym samym płynie i równym Re: v_m = k · v_n */
export function predkoscModelu(vN: number, k: number): number {
  return vN * k;
}

/** Opór aerodynamiczny: F = ½ ρ c_x A v²  [N] */
export function silaOporu(rho: number, cxA: number, v: number): number {
  return 0.5 * rho * cxA * v * v;
}

/** Moc na pokonanie oporu powietrza: P = F v = ½ ρ c_x A v³  [W] */
export function mocOporu(rho: number, cxA: number, v: number): number {
  return silaOporu(rho, cxA, v) * v;
}

export const kmhNaMs = (kmh: number) => kmh / 3.6;
