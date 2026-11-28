// Mechanika płynów – statyka. Oznaczenia jak w wykładzie (γ = ρ·g – ciężar właściwy).
export const G = 9.81; // m/s², wartość używana w notatkach

/** Ciśnienie na głębokości z pod zwierciadłem: p = p_b + ρ g z  [Pa] */
export function cisnienieHydrostatyczne(rho: number, z: number, pb = 0): number {
  return pb + rho * G * z;
}

/** Wzór manometryczny (U-rurka): Δp = g h (ρ_m − ρ)  [Pa] */
export function manometrU(h: number, rhoM: number, rho: number): number {
  return G * h * (rhoM - rho);
}

/** Prawo Pascala – podnośnik/układ hamulcowy: F2 = F1 · A2/A1  [N] */
export function pascalSila(F1: number, A1: number, A2: number): number {
  return (F1 * A2) / A1;
}

/** Ściśliwość: skrócenie słupa cieczy w siłowniku Δs = 4 P β s / (π D²)  [m] */
export function skrocenieSilownika(P: number, beta: number, s: number, D: number): number {
  return (4 * P * beta * s) / (Math.PI * D * D);
}

/** Rozszerzalność cieplna: ΔV = β_T · V · ΔT  [m³] */
export function przyrostObjetosci(betaT: number, V: number, dT: number): number {
  return betaT * V * dT;
}

/** Lepkość dynamiczna z kinematycznej: η = ν ρ  [Pa·s] */
export function lepkoscDynamiczna(nu: number, rho: number): number {
  return nu * rho;
}
