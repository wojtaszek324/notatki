// Równowaga względna cieczy (wykład: równowaga względna; ćwiczenia: przykłady 4–6).
import { G } from './statyka';

/** Zbiornik przyspieszający poziomo z a: nachylenie zwierciadła tg α = a/g. */
export function nachylenieZwierciadla(a: number): number {
  return a / G;
}

/**
 * Otwarty walec o promieniu R, początkowo wypełniony do h0, wiruje z ω.
 * Zwierciadło: z(r) = z0 + ω² r² / (2g). Objętość się nie zmienia, więc
 * z0 = h0 − ω² R² / (4g) (paraboloida zajmuje połowę walca opisanego).
 */
export function wirujacyWalec(R: number, h0: number, omega: number) {
  const dz = (omega * omega * R * R) / (2 * G); // różnica wysokości brzeg – środek
  const z0 = h0 - dz / 2;
  const zBrzeg = h0 + dz / 2;
  return { z0, zBrzeg, dz, odslonieteDno: z0 < 0 };
}

/** Prędkość kątowa, przy której zwierciadło dotyka środka dna (z0 = 0): ω = 2·sqrt(g h0) / R */
export function omegaDoDna(R: number, h0: number): number {
  return (2 * Math.sqrt(G * h0)) / R;
}

/** Siła na pokrywę zamkniętego, pełnego walca wirującego z ω (przykład 6): F = π ρ ω² R⁴ / 4 */
export function silaNaPokrywe(rho: number, omega: number, R: number): number {
  return (Math.PI * rho * omega * omega * R ** 4) / 4;
}
