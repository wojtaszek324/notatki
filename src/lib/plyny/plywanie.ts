// Wypór i pływanie (wykład: W = γ V, warunek pływania; ćwiczenia: przykład 13–15, metacentrum).

/** Tratwa z n bali: n = 4 m / (π d² L (ρ_w − ρ_d)) – najmniejsza liczba bali (zadanie 13). */
export function liczbaBali(m: number, d: number, L: number, rhoW: number, rhoD: number): number {
  return (4 * m) / (Math.PI * d * d * L * (rhoW - rhoD));
}

/**
 * Walec pionowy (średnica d, wysokość h, gęstość ρc) pływający w cieczy ρ.
 * Zanurzenie h1 = h ρc/ρ, odległość środka ciężkości nad środkiem wyporu a = (h − h1)/2,
 * wysokość metacentryczna m = I_x / V_z − a, gdzie I_x = π d⁴/64, V_z = π d² h1 / 4.
 * Pływa statecznie, gdy m > 0.
 */
export function walecPlywajacy(d: number, h: number, rhoC: number, rho: number) {
  const tonie = rhoC >= rho;
  const h1 = Math.min(h, (h * rhoC) / rho);
  const a = (h - h1) / 2;
  const Ix = (Math.PI * d ** 4) / 64;
  const Vz = (Math.PI * d * d * h1) / 4;
  const m = Ix / Vz - a;
  return { h1, a, m, stateczny: m > 0 && !tonie, tonie };
}
