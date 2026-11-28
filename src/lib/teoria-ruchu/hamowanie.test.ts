import { describe, expect, test } from 'vitest';
import {
  blokowanie, chiZPhi, drogaHamowania, drogaWymaganaM1, k0, kGorne, kp, kt, phiMinPasmo, phiZChi, predkoscHamowania,
  reakcjeHamowanie, sprawdzPasmo, symulujABS, zPrzod, zTyl,
} from './hamowanie';
import { NAWIERZCHNIE } from './przyczepnosc';

// przykładowe auto (ułamki l): b = 0,4, c = 0,6, h = 0,22
const b = 0.4, c = 0.6, h = 0.22;

describe('rozdział sił hamowania', () => {
  test('φ i χ (5.7): φ = 0,7 ↔ χ = 2,333', () => {
    expect(chiZPhi(0.7)).toBeCloseTo(2.3333, 4);
    expect(phiZChi(chiZPhi(0.7))).toBeCloseTo(0.7, 10);
  });
  test('reakcje przy hamowaniu z = 0,8: przód 0,776 G′, tył 0,224 G′', () => {
    const r = reakcjeHamowanie(0.8, b, c, h);
    expect(r.Zp).toBeCloseTo(0.776, 6);
    expect(r.Zt).toBeCloseTo(0.224, 6);
  });
  test('k0 (5.24) dla φ = 0,75: (0,75 − 0,6)/0,22 = 0,682, i k_p = k_t = x w tym punkcie', () => {
    const x0 = k0(0.75, c, h);
    expect(x0).toBeCloseTo(0.6818, 4);
    expect(kp(x0, 0.75, b, c, h)).toBeCloseTo(x0, 10);
    expect(kt(x0, 0.75, b, c, h)).toBeCloseTo(x0, 10);
  });
  test('na mokrym (μ = 0,5 < k0) pierwszy blokuje się przód, ε ≈ 0,94', () => {
    const r = blokowanie(0.5, 0.75, b, c, h);
    expect(r.pierwsza).toBe('przód');
    expect(r.zp).toBeCloseTo(0.46875, 4);
    expect(r.zp).toBeCloseTo(zPrzod(0.5, 0.75, c, h), 10);
    expect(kp(r.zp, 0.75, b, c, h)).toBeCloseTo(0.5, 10);
    expect(r.eps).toBeCloseTo(0.9375, 3);
  });
  test('na suchym (μ = 0,9 > k0) pierwszy blokuje się tył', () => {
    const r = blokowanie(0.9, 0.75, b, c, h);
    expect(r.pierwsza).toBe('tył');
    expect(r.zt).toBeCloseTo(zTyl(0.9, 0.75, b, h), 10);
    expect(r.zt).toBeCloseTo(0.8, 2);
  });
});

describe('pasmo projektowania (EKG ONZ nr 13)', () => {
  test('granica k = (z + 0,07)/0,85', () => {
    expect(kGorne(0.8)).toBeCloseTo(1.0235, 4);
  });
  test('warunek 5.43 dla M1: φ ≥ 0,6 + 0,8·0,22 = 0,776', () => {
    expect(phiMinPasmo('M1', c, h)).toBeCloseTo(0.776, 6);
  });
  test('φ = 0,8 spełnia warunek kolejności, φ = 0,75 (k0 = 0,68 < 0,8) nie', () => {
    expect(sprawdzPasmo('M1', 0.8, b, c, h).kolejnosc).toBe(true);
    expect(sprawdzPasmo('M1', 0.75, b, c, h).kolejnosc).toBe(false);
  });
  test('φ = 0,8 mieści się w całym paśmie M1 (też pod górną granicą)', () => {
    expect(sprawdzPasmo('M1', 0.8, b, c, h).ok).toBe(true);
  });
  test('ten sam samochód na suchym (μ = 0,9) z φ = 0,75: z ≈ 0,80, ε ≈ 0,89', () => {
    const r = blokowanie(0.9, 0.75, b, c, h);
    expect(r.z).toBeCloseTo(0.8036, 4);
    expect(r.eps).toBeCloseTo(0.893, 3);
  });
});

describe('droga hamowania (5.52–5.80)', () => {
  // przykład ze skryptu: v0 = 25 m/s, t_r + t_a + t_n/2 = 1 s, a_m = 7 m/s²
  const p = { v0: 25, tr: 0.8, ta: 0.1, tn: 0.2, am: 7 };
  test('S_h = 25 + 44,64 − 0,01 ≈ 69,6 m; obie postacie (5.65) i (5.66) dają to samo', () => {
    const d = drogaHamowania(p);
    expect(p.v0 * (p.tr + p.ta + p.tn / 2)).toBeCloseTo(25, 10);
    expect(d.Sh).toBeCloseTo(69.631, 3);
    expect(d.Sh66).toBeCloseTo(d.Sh, 10);
  });
  test('średnie opóźnienia: a_s(s) ≈ 4,49 < a_s(t) ≈ 5,47 m/s²', () => {
    const d = drogaHamowania(p);
    expect(d.asS).toBeCloseTo(4.488, 3);
    expect(d.dt).toBeCloseTo(4.5714, 4);
    expect(d.asT).toBeCloseTo(5.469, 3);
  });
  test('prędkość w modelu spada do zera po czasie Δt', () => {
    const d = drogaHamowania(p);
    expect(predkoscHamowania(p, 0.5)).toBe(25);
    expect(predkoscHamowania(p, d.dt + 0.01)).toBe(0);
  });
  test('wymaganie M1 przy 80 km/h: s ≤ 8 + 42,67 = 50,7 m', () => {
    expect(drogaWymaganaM1(80)).toBeCloseTo(50.667, 3);
  });
});

describe('ABS (symulacja poglądowa)', () => {
  const suchy = NAWIERZCHNIE.find((n) => n.id === 'suchy')!;
  test('z ABS droga krótsza niż z zablokowanym kołem', () => {
    const z = symulujABS(suchy, { abs: true }), bez = symulujABS(suchy, { abs: false });
    expect(z.s).toBeLessThan(bez.s);
    expect(Math.min(...bez.vk.slice(-10))).toBeCloseTo(0, 3);
  });
  test('na żwirze (rys. 3.8: koło zablokowane ma większe μ niż szczyt) ABS wydłuża drogę', () => {
    const zwir = NAWIERZCHNIE.find((n) => n.id === 'zwir')!;
    expect(symulujABS(zwir, { abs: true }).s).toBeGreaterThan(symulujABS(zwir, { abs: false }).s);
  });
  test('na suchym asfalcie 25 m/s: z ABS ok. 35 m, bez ABS ok. 37 m', () => {
    expect(symulujABS(suchy, { abs: true }).s).toBeCloseTo(35.3, 0);
    expect(symulujABS(suchy, { abs: false }).s).toBeCloseTo(37.1, 0);
  });
});
