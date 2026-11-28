// Hamowanie (rozdz. 5 skryptu): rozdział sił, współczynniki sił stycznych, pasmo projektowania, ABS, droga hamowania.
import { muX, type Nawierzchnia } from './przyczepnosc';

const G = 9.81;

/** Współczynnik rozdziału sił hamowania φ = H_p / H i χ = H_p / H_t (5.5–5.7) */
export const chiZPhi = (phi: number) => phi / (1 - phi);
export const phiZChi = (chi: number) => chi / (chi + 1);

/**
 * Reakcje przy hamowaniu jako ułamki G′ (5.12, 5.13). b – od środka masy do osi przedniej, c – do tylnej, l = 1.
 * alfa > 0 – hamowanie na spadku (jak na rys. 5.1).
 */
export const reakcjeHamowanie = (z: number, b: number, c: number, h: number, alfa = 0) => ({
  Zp: c * Math.cos(alfa) + h * (z + Math.sin(alfa)),
  Zt: b * Math.cos(alfa) - h * (z + Math.sin(alfa)),
});

/** Intensywność hamowania „na spadku” x = z / cos α + tg α (5.20); pod wzniesienie – minus tg α */
export const intensywnoscX = (z: number, alfa = 0) => z / Math.cos(alfa) + Math.tan(alfa);

/** Współczynniki sił stycznych przy hamowaniu (5.21, 5.22), wymiary jako ułamki l */
export const kp = (x: number, phi: number, b: number, c: number, h: number) => (phi * x) / (c + h * x);
export const kt = (x: number, phi: number, b: number, c: number, h: number) => ((1 - phi) * x) / (b - h * x);

/** Punkt k0, gdzie k_p = k_t = x (5.24) */
export const k0 = (phi: number, c: number, h: number) => (phi - c) / h;

/** Intensywność hamowania przy dojściu do poślizgu osi przedniej / tylnej przy przyczepności μ (5.36) */
export const zPrzod = (mu: number, phi: number, c: number, h: number) => (mu * c) / (phi - h * mu);
export const zTyl = (mu: number, phi: number, b: number, h: number) => (mu * b) / (1 - phi + h * mu);

/** Która oś blokuje się pierwsza i jakie z, ε (5.25, 5.37) osiągniemy przy przyczepności μ */
export function blokowanie(mu: number, phi: number, b: number, c: number, h: number) {
  const zp = phi - h * mu > 0 ? zPrzod(mu, phi, c, h) : Infinity;
  const zt = zTyl(mu, phi, b, h);
  const pierwsza: 'przód' | 'tył' | 'obie' = Math.abs(zp - zt) < 1e-9 ? 'obie' : zp < zt ? 'przód' : 'tył';
  const z = Math.min(zp, zt, mu);
  return { pierwsza, z, eps: z / mu, zp, zt };
}

// ——— Pasmo projektowania hamulców wg regulaminu EKG ONZ nr 13 (rys. 5.6–5.8) ———

export type Kategoria = 'M1' | 'N1' | 'inne';

export const PASMO: Record<Kategoria, { z0: number; inwersja: [number, number]; tolerancja: number }> = {
  M1: { z0: 0.8, inwersja: [0.3, 0.45], tolerancja: 0.05 },
  N1: { z0: 0.5, inwersja: [0.15, 0.3], tolerancja: 0.08 },
  inne: { z0: 0.3, inwersja: [0.15, 0.3], tolerancja: 0.08 },
};

/** Górna granica przebiegu k: k = (z + 0,07) / 0,85 (5.27) */
export const kGorne = (z: number) => (z + 0.07) / 0.85;

/**
 * Sprawdzenie pasma dla stałego φ na drodze poziomej (x = z), w krokach z = 0,15 … 0,8:
 * – do z0 pierwsza blokuje się oś przednia (k_p > k_t), poza przedziałem inwersji, gdzie wolno k_t ≥ k_p, jeśli k_t ≤ z + tolerancja,
 * – żaden przebieg nie przekracza k = (z + 0,07)/0,85.
 * Warunki 5.30 i 5.33 dla N1 i innych kategorii nie są tu sprawdzane.
 */
export function sprawdzPasmo(kat: Kategoria, phi: number, b: number, c: number, h: number) {
  const P = PASMO[kat];
  let kolejnosc = true, gorne = true;
  for (let z = 0.15; z <= 0.8 + 1e-9; z += 0.01) {
    const p = kp(z, phi, b, c, h), t = kt(z, phi, b, c, h);
    if (p > kGorne(z) + 1e-9 || (t > 0 && t > kGorne(z) + 1e-9)) gorne = false;
    if (z <= P.z0 && t >= p) {
      const wInwersji = z >= P.inwersja[0] && z <= P.inwersja[1] && t <= z + P.tolerancja;
      if (!wInwersji) kolejnosc = false;
    }
  }
  return { kolejnosc, gorne, ok: kolejnosc && gorne };
}

/** Warunek kolejności blokowania (5.43): φ ≥ c/l + z0·h/l */
export const phiMinPasmo = (kat: Kategoria, c: number, h: number) => c + PASMO[kat].z0 * h;

// ——— Droga hamowania (5.52–5.80); v0 w m/s, czasy w s, a_m w m/s² ———

export interface ParametryHamowania { v0: number; tr: number; ta: number; tn: number; am: number }

export function drogaHamowania({ v0, tr, ta, tn, am }: ParametryHamowania) {
  const Sa = v0 * (tr + ta); // (5.54)
  const Sn = v0 * tn - (am * tn ** 2) / 6; // (5.61)
  const v0p = v0 - (am * tn) / 2; // (5.63)
  const Sp = (v0p * v0p) / (2 * am); // (5.62)
  const Sh = Sa + Sn + Sp; // (5.65)
  const Sh66 = v0 * (tr + ta + tn / 2) + (v0 * v0) / (2 * am) - (am * tn ** 2) / 24; // (5.66)
  const tp = v0 / am - tn / 2; // (5.75)
  const dt = tr + ta + tn + tp; // (5.71)
  return { Sa, Sn, Sp, Sh, Sh66, tp, dt, asS: (v0 * v0) / (2 * Sh), asT: v0 / dt };
}

/** Prędkość w chwili t przy modelu z rys. 5.24 (reakcja, zwłoka, narastanie, pełne opóźnienie) [m/s] */
export function predkoscHamowania(p: ParametryHamowania, t: number): number {
  const { v0, tr, ta, tn, am } = p;
  const t1 = tr + ta;
  if (t <= t1) return v0;
  if (t <= t1 + tn) return v0 - (am / tn) * ((t - t1) ** 2) / 2;
  return Math.max(0, v0 - (am * tn) / 2 - am * (t - t1 - tn));
}

/** Wymagana droga hamowania M1, badanie typu 0 z odłączonym silnikiem: s ≤ 0,1 v + v²/150, v w km/h (tab. 5.5) */
export const drogaWymaganaM1 = (vKmh: number) => 0.1 * vKmh + vKmh ** 2 / 150;

// ——— ABS: poglądowa symulacja ćwiartki auta z kryterium poślizgu względnego (rys. 5.19) ———

export interface WynikABS { t: number[]; vs: number[]; vk: number[]; p: number[]; s: number; czas: number }

/**
 * Ćwiartka auta (masa mq, nacisk koła mq·g) i jedno koło (J, r). Ciśnienie rośnie i maleje ze stałą szybkością.
 * Kryterium: gdy v_k < próg·v_s – odhamowanie, gdy v_k > próg·v_s – ponowny wzrost ciśnienia.
 * Sterownik reaguje z opóźnieniem (czujnik, obliczenia, zawór), co wyznacza częstotliwość cykli.
 * Gdy abs = false, ciśnienie tylko rośnie (koło się blokuje).
 */
export function symulujABS(
  n: Nawierzchnia,
  { v0 = 25, abs = true, prog = 0.8, mq = 400, J = 1.2, r = 0.3, MhMax = 3000, narost = 8000, spadek = 6000, opoznienie = 0.01, dt = 0.0005 } = {},
): WynikABS {
  const Z = mq * G;
  let vs = v0, w = v0 / r, M = 0, s = 0, t = 0, luzowanie = false;
  const out: WynikABS = { t: [], vs: [], vk: [], p: [], s: 0, czas: 0 };
  // sterownik widzi stan koła z opóźnieniem (czujnik, obliczenia, zawór)
  const bufor: boolean[] = Array(Math.max(1, Math.round(opoznienie / dt))).fill(false);
  let k = 0;
  while (vs > 0.3 && t < 60) {
    const vk = w * r;
    const slip = vs > 0 ? Math.max(0, (vs - vk) / vs) : 0;
    bufor.push(vk < prog * vs);
    const zaWolno = bufor.shift()!;
    if (abs) luzowanie = zaWolno;
    M = Math.min(MhMax, Math.max(0, M + (luzowanie ? -spadek : narost) * dt));
    const Fx = muX(n, slip) * Z;
    vs -= (Fx / mq) * dt;
    w = Math.max(0, w + ((Fx * r - (w > 0 ? M : Math.min(M, Fx * r))) / J) * dt);
    s += vs * dt;
    t += dt;
    if (k++ % 20 === 0) { out.t.push(t); out.vs.push(vs); out.vk.push(w * r); out.p.push(M / MhMax); }
  }
  out.s = s; out.czas = t;
  return out;
}
