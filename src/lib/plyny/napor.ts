// Napór hydrostatyczny na ściany płaskie (wykład: N = γ z_C S, środek naporu z twierdzenia Varignona).
import { G } from './statyka';

/**
 * Pionowa prostokątna ściana o szerokości b, ciecz do wysokości h nad dolną krawędzią.
 * N = γ · (h/2) · (b h), środek naporu na głębokości 2h/3 (czyli h/3 nad dnem).
 */
export function naporProstokat(rho: number, h: number, b: number) {
  const gamma = rho * G;
  const N = gamma * (h / 2) * b * h;
  const zA = (2 * h) / 3;
  return { N, zA, nadDnem: h - zA };
}

/** Ogólnie: z_A = J_C sin²α / (z_C S) + z_C */
export function glebokoscSrodkaNaporu(JC: number, zC: number, S: number, alfa = Math.PI / 2): number {
  return (JC * Math.sin(alfa) ** 2) / (zC * S) + zC;
}

/**
 * Klapa obrotowa z wodą po obu stronach (przykład 9): woda h1 z jednej, h2 z drugiej.
 * Klapa otworzy się, gdy oś obrotu leży wyżej niż x = (h1³ − h2³) / (3 (h1² − h2²)) nad dnem.
 */
export function wysokoscOsiKlapy(h1: number, h2: number): number {
  return (h1 ** 3 - h2 ** 3) / (3 * (h1 ** 2 - h2 ** 2));
}
