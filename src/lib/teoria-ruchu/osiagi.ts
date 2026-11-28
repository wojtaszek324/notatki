// Teoria ruchu – bilans mocy, wskaźnik dynamiczny, rozpędzanie (skrypt z wykładów, rozdz. 2.8).
import { G, oporPowietrza1631, wspMasWirujacych } from './opory';

export const fAuta = (a: { f: number | ((v: number) => number) }, v: number) => (typeof a.f === 'function' ? a.f(v) : a.f);
import { momentHahn } from './silnik';

/** Prędkość auta z prędkości kątowej silnika v = ω r_t / i_c (2.68) */
export const predkoscAuta = (omega: number, r: number, ic: number) => (omega * r) / ic;
export const omegaSilnika = (v: number, r: number, ic: number) => (v * ic) / r;

/** Jednostkowa siła oporu drogowego q_d = ϑ (f cos α ± sin α) */
export const oporDrogowyJedn = (f: number, alfa: number, theta = 1) => theta * (f * Math.cos(alfa) + Math.sin(alfa));

/** Wskaźnik dynamiczny D = q_n − q_p = (F_n − W_p) / G (2.70) */
export const wskaznikDynamiczny = (Fn: number, Wp: number, ciezar: number) => (Fn - Wp) / ciezar;

/** Maksymalny kąt wzniesienia z D przy pominięciu oporu toczenia: D = sin α (z 2.77, f = 0) */
export const katZD = (D: number, f: number) => {
  // tg α z 2.80 (ϑ = 1)
  const t = (D / (1 - D * D)) * Math.sqrt(1 - D * D + f * f) - f / (1 - D * D);
  return Math.atan(t);
};

/** Przyspieszenie z bilansu jednostkowego a = g (D − q_d)/(ϑ + e) (2.85) */
export const przyspieszenie = (D: number, qd: number, e: number, theta = 1) => (G * (D - qd)) / (theta + e);

/** Prędkość maksymalna ze wzoru 2.74 (f = const, rozwiązanie równania v³ + a v − b = 0) */
export function vMaxCardano(NN: number, eta: number, cxA: number, m: number, f: number, alfa = 0, theta = 1): number {
  const den = cxA; // c_x F
  const a = (1.631 * m * G * theta * (f * Math.cos(alfa) + Math.sin(alfa))) / den;
  const b = (1.631 * NN * eta) / den;
  const s = Math.sqrt((b / 2) ** 2 + (a / 3) ** 3);
  return Math.cbrt(b / 2 + s) + Math.cbrt(b / 2 - s);
}

/** Przybliżenie 2.76: v ≈ ∛b − a / (3 ∛b) */
export function vMaxPrzybl(NN: number, eta: number, cxA: number, m: number, f: number) {
  const a = (1.631 * m * G * f) / cxA, b = (1.631 * NN * eta) / cxA, c = Math.cbrt(b);
  return c - a / (3 * c);
}

// ——— Model przykładowego samochodu (dane silnika z rys. 1.5a skryptu, reszta przykładowa) ———
export interface Auto {
  m: number; // kg
  cxA: number; // m²
  r: number; // m
  eta: number; // sprawność całkowita
  f: number | ((v: number) => number); // opór toczenia: stały albo f_t(v)
  i0: number; // przekładnia główna
  ic: number[]; // przełożenia całkowite biegów
  /** przełożenia samej skrzyni, gdy przekładnia główna nie jest wspólna dla wszystkich biegów (np. DSG) */
  is?: number[];
  silnik: {
    MM: number; MN: number; wM: number; wN: number; wMin: number; wMax: number;
    /** charakterystyka z punktów (ω [rad/s], M [Nm]) – zamiast formuły Hahna, liniowo między punktami */
    punkty?: [number, number][];
  };
}

/** Interpolacja liniowa po punktach (ω, M) posortowanych rosnąco; poza zakresem – wartość skrajna */
export function interpolacja(pkt: [number, number][], x: number): number {
  if (x <= pkt[0][0]) return pkt[0][1];
  for (let i = 1; i < pkt.length; i++) {
    const [x0, y0] = pkt[i - 1], [x1, y1] = pkt[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pkt[pkt.length - 1][1];
}

export const SILNIK_ZI = { MM: 127, MN: 37000 / 365, wM: 215, wN: 365, wMin: 100, wMax: 400 };

/** Przełożenia biegów w postępie geometrycznym od i_c1 do i_cn */
export function biegiGeometryczne(ic1: number, icn: number, n: number): number[] {
  const q = (icn / ic1) ** (1 / (n - 1));
  return Array.from({ length: n }, (_, k) => ic1 * q ** k);
}

export const momentAuta = (a: Auto, omega: number) =>
  a.silnik.punkty ? interpolacja(a.silnik.punkty, omega) : momentHahn(omega, a.silnik.MM, a.silnik.MN, a.silnik.wM, a.silnik.wN);

/** Czy na biegu k przy prędkości v silnik jest w zakresie obrotów */
export function wZakresie(a: Auto, k: number, v: number) {
  const w = omegaSilnika(v, a.r, a.ic[k]);
  return w >= a.silnik.wMin && w <= a.silnik.wMax;
}

/** Siła napędowa na biegu k przy prędkości v (2.58) */
export function silaNaBiegu(a: Auto, k: number, v: number) {
  const w = omegaSilnika(v, a.r, a.ic[k]);
  return (momentAuta(a, w) * a.ic[k] * a.eta) / a.r;
}

/** Moc na kołach na biegu k [W] (2.63: N_n = N_e η_c) */
export const mocNaKolach = (a: Auto, k: number, v: number) => silaNaBiegu(a, k, v) * v;

/** Moc oporów ruchu (toczenia, wzniesienia, powietrza) [W] (2.64–2.66) */
export const mocOporow = (a: Auto, v: number, alfa = 0) =>
  (a.m * G * (fAuta(a, v) * Math.cos(alfa) + Math.sin(alfa)) + oporPowietrza1631(a.cxA, v)) * v;

export const Dbiegu = (a: Auto, k: number, v: number) => wskaznikDynamiczny(silaNaBiegu(a, k, v), oporPowietrza1631(a.cxA, v), a.m * G);

/** e dla biegu k ze wzoru 2.54 (i_s = i_c / i_0) */
export const eBiegu = (a: Auto, k: number) => wspMasWirujacych(a.is ? a.is[k] : a.ic[k] / a.i0);

export const przyspieszenieNaBiegu = (a: Auto, k: number, v: number, alfa = 0) =>
  przyspieszenie(Dbiegu(a, k, v), oporDrogowyJedn(fAuta(a, v), alfa), eBiegu(a, k));

/** Prędkość maksymalna – największe v, przy którym na którymś biegu a ≥ 0 (szukanie numeryczne) */
export function vMaxAuta(a: Auto, alfa = 0): { v: number; bieg: number } {
  let best = { v: 0, bieg: 0 };
  for (let k = 0; k < a.ic.length; k++) {
    const v0 = predkoscAuta(a.silnik.wMin, a.r, a.ic[k]), v1 = predkoscAuta(a.silnik.wMax, a.r, a.ic[k]);
    for (let i = 0; i <= 2000; i++) {
      const v = v0 + ((v1 - v0) * i) / 2000;
      if (przyspieszenieNaBiegu(a, k, v, alfa) >= 0 && v > best.v) best = { v, bieg: k };
    }
  }
  return best;
}

export interface PunktRozpedzania { t: number; v: number; s: number; bieg: number }

/**
 * Rozpędzanie ze zmianą biegów (2.103, 2.106): start na I biegu od v01 (ω_min) ze stałym a01,
 * potem całkowanie dt = dv / a(v) na biegu o największym przyspieszeniu, każda zmiana biegu dodaje t_z (v bez zmian).
 */
export function rozpedzanie(a: Auto, vKonc: number, tz: number, alfa = 0, dv = 0.05): PunktRozpedzania[] {
  const v01 = predkoscAuta(a.silnik.wMin, a.r, a.ic[0]);
  const a01 = przyspieszenieNaBiegu(a, 0, v01, alfa);
  let t = v01 / a01, s = (v01 * v01) / (2 * a01), v = v01, bieg = 0;
  const pts: PunktRozpedzania[] = [{ t: 0, v: 0, s: 0, bieg: 0 }, { t, v, s, bieg }];
  while (v < vKonc) {
    let kBest = -1, aBest = 0;
    for (let k = 0; k < a.ic.length; k++) {
      if (!wZakresie(a, k, v) || !wZakresie(a, k, v + dv)) continue;
      const ak = przyspieszenieNaBiegu(a, k, v + dv / 2, alfa);
      if (ak > aBest) { aBest = ak; kBest = k; }
    }
    if (kBest < 0) break; // nie da się już przyspieszać
    if (kBest !== bieg) { t += tz; s += v * tz; bieg = kBest; pts.push({ t, v, s, bieg }); }
    const dt = dv / aBest;
    t += dt; s += (v + dv / 2) * dt; v += dv;
    pts.push({ t, v, s, bieg });
  }
  return pts;
}
