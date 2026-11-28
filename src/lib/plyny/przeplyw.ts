// Płyn doskonały w ruchu: równanie ciągłości, Bernoulli, zwężka, wypływ ze zbiornika.
import { G } from './statyka';

export const poleKola = (d: number) => (Math.PI * d * d) / 4;

/** Równanie ciągłości (ciecz): v = Q / S  [m/s] */
export function predkoscZQ(Q: number, d: number): number {
  return Q / poleKola(d);
}

/** Zwężka Venturiego: moduł m = S2/S1 = (d2/d1)² */
export function modulZwezki(d1: number, d2: number): number {
  return (d2 / d1) ** 2;
}

/** Spadek ciśnienia w zwężce dla danego Q: Δp = ρ v2² (1 − m²) / 2  [Pa] */
export function spadekWZwezce(Q: number, d1: number, d2: number, rho: number): number {
  const v2 = predkoscZQ(Q, d2);
  const m = modulZwezki(d1, d2);
  return (rho * v2 * v2 * (1 - m * m)) / 2;
}

/** Wydatek z pomiaru Δp: Q = 1/sqrt(1 − m²) · π d2²/4 · sqrt(2 Δp / ρ)  [m³/s] */
export function wydatekZwezki(dp: number, d1: number, d2: number, rho: number): number {
  const m = modulZwezki(d1, d2);
  return (1 / Math.sqrt(1 - m * m)) * poleKola(d2) * Math.sqrt((2 * dp) / rho);
}

/** Wysokość słupa cieczy manometrycznej dla Δp: h = Δp / (g (ρm − ρ))  [m] */
export function wysokoscManometru(dp: number, rhoM: number, rho: number): number {
  return dp / (G * (rhoM - rho));
}

/** Rurka Pitota/Prandtla: v0 = sqrt(2 (p1 − p0) / ρ)  [m/s] */
export function predkoscPitot(pd: number, rho: number): number {
  return Math.sqrt((2 * pd) / rho);
}

/** Torricelli: v = sqrt(2 g H)  [m/s] */
export function torricelli(H: number): number {
  return Math.sqrt(2 * G * H);
}

/** Lewar: ciśnienie w najwyższym punkcie p1 = p0 − γ (H + h)  [Pa] */
export function cisnienieWLewarze(p0: number, rho: number, H: number, h: number): number {
  return p0 - rho * G * (H + h);
}

/**
 * Opróżnianie walca o polu przekroju S przez otwór f (bez dopływu, q = 0):
 * h(t) = (sqrt(H) − μ f/S · sqrt(g/2) · t)², czas całkowity T = S/(μ f) · sqrt(2H/g).
 */
export function poziomWCzasie(H: number, S: number, f: number, mu: number, t: number): number {
  const k = ((mu * f) / S) * Math.sqrt(G / 2);
  const r = Math.sqrt(H) - k * t;
  return r > 0 ? r * r : 0;
}
export function czasOproznianiaWalca(H: number, S: number, f: number, mu: number): number {
  return (S / (mu * f)) * Math.sqrt((2 * H) / G);
}

/** Przykład 18: zbiornik kulisty (pełny) – T = 16 π R² sqrt(R) / (15 μ f sqrt(g)) */
export function czasOproznianiaKuli(R: number, f: number, mu: number): number {
  return (16 * Math.PI * R * R * Math.sqrt(R)) / (15 * mu * f * Math.sqrt(G));
}
