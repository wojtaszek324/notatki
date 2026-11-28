// Teoria ruchu – silnik (skrypt z wykładów, rozdz. 1).

/** Moc z momentu: N = M · ω  [W] (1.6) */
export const moc = (M: number, omega: number) => M * omega;

/** Współczynnik elastyczności momentu e_M = M_M / M_N (1.2) */
export const elastycznoscMomentu = (MM: number, MN: number) => MM / MN;

/** Współczynnik elastyczności prędkości kątowej e_ω = ω_M / ω_N (1.3) */
export const elastycznoscPredkosci = (omegaM: number, omegaN: number) => omegaM / omegaN;

/** Warunek stosowania wzoru Hahna: e_H = (3 − e_ω)/2 ≈ e_M (1.5) */
export const eHahna = (eOmega: number) => (3 - eOmega) / 2;

/** Formuła Hahna – moment na charakterystyce zewnętrznej (1.4) */
export function momentHahn(omega: number, MM: number, MN: number, omegaM: number, omegaN: number): number {
  return MM - ((MM - MN) / (omegaN - omegaM) ** 2) * (omega - omegaM) ** 2;
}

/** Moment hamowania silnikiem M_H = V_ss (a ω − b), V_ss w dm³ → [Nm] (1.7) */
export const momentHamowaniaSilnikiem = (Vss: number, a: number, b: number, omega: number) => Vss * (a * omega - b);

/** obr/min → rad/s */
export const obrNaRad = (n: number) => (n * Math.PI) / 30;
