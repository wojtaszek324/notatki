import { describe, expect, it } from 'vitest';
import { G, kmhNaMs, oporPowietrza1631 } from './opory';
import {
  biegiGeometryczne, Dbiegu, katZD, mocNaKolach, mocOporow, predkoscAuta, rozpedzanie, SILNIK_ZI, vMaxAuta, vMaxCardano, vMaxPrzybl, type Auto,
} from './osiagi';

const auto: Auto = { m: 1000, cxA: 0.6, r: 0.28, eta: 0.9, f: 0.012, i0: 3.7, ic: biegiGeometryczne(13, 2.6, 4), silnik: SILNIK_ZI };

describe('prędkość maksymalna – Cardano (2.74) a bisekcja bilansu mocy (2.71)', () => {
  it('pierwiastek spełnia N_N η = (c_x F v²/1,631 + m g f) v', () => {
    const v = vMaxCardano(37000, 0.9, 0.6, 1000, 0.012);
    const lewa = 37000 * 0.9, prawa = (oporPowietrza1631(0.6, v) + 1000 * G * 0.012) * v;
    expect(prawa).toBeCloseTo(lewa, 3);
    expect(v * 3.6).toBeCloseTo(153.1, 1);
    expect(vMaxPrzybl(37000, 0.9, 0.6, 1000, 0.012)).toBeCloseTo(v, 0);
  });
});

describe('model auta przykładowego', () => {
  it('przełożenia geometryczne 13 → 2,6', () => {
    expect(auto.ic[0]).toBeCloseTo(13, 9);
    expect(auto.ic[3]).toBeCloseTo(2.6, 9);
    expect(auto.ic[1] / auto.ic[0]).toBeCloseTo(auto.ic[2] / auto.ic[1], 9);
  });
  it('v max na IV biegu – moc na kołach równa mocy oporów', () => {
    const { v, bieg } = vMaxAuta(auto);
    expect(bieg).toBe(3);
    expect(Math.abs(mocNaKolach(auto, 3, v) - mocOporow(auto, v))).toBeLessThan(300);
    expect(v * 3.6).toBeGreaterThan(130);
  });
  it('D na I biegu przy ω_M', () => {
    const v = predkoscAuta(215, 0.28, 13);
    expect(Dbiegu(auto, 0, v)).toBeCloseTo((127 * 13 * 0.9) / 0.28 / (1000 * G) - oporPowietrza1631(0.6, v) / (1000 * G), 9);
  });
  it('kąt z D przy f = 0 to arcsin D', () => expect(katZD(0.3, 0)).toBeCloseTo(Math.asin(0.3), 9));
  it('rozpędzanie 0–100 km/h: czas rośnie z t_z, prędkość monotoniczna', () => {
    const p0 = rozpedzanie(auto, kmhNaMs(100), 0), p1 = rozpedzanie(auto, kmhNaMs(100), 1);
    const t0 = p0[p0.length - 1].t, t1 = p1[p1.length - 1].t;
    expect(t0).toBeGreaterThan(5);
    expect(t0).toBeLessThan(30);
    const zmiany = new Set(p1.map((p) => p.bieg)).size - 1;
    expect(t1 - t0).toBeCloseTo(zmiany, 0);
    for (let i = 1; i < p1.length; i++) expect(p1[i].v).toBeGreaterThanOrEqual(p1[i - 1].v);
  });
});
