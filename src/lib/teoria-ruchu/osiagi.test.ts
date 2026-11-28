import { describe, expect, it, test } from 'vitest';
import { G, ftOsobowy, kmhNaMs, oporPowietrza1631 } from './opory';
import { SAMOCHODY } from './samochody';
import {
  biegiGeometryczne, Dbiegu, katZD, mocNaKolach, mocOporow, predkoscAuta, przyspieszenieNaBiegu, rozpedzanie, silaNaBiegu, SILNIK_ZI, vMaxAuta, vMaxCardano, vMaxPrzybl, type Auto,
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

describe('przykłady z tematów 6–8 (liczby ze stron)', () => {
  const golf = SAMOCHODY.find((s) => s.id === 'golf')!.auto;
  const yaris = SAMOCHODY.find((s) => s.id === 'yaris')!.auto;

  test('temat 6: Golf przy 130 km/h potrzebuje ok. 26 kW na kołach, 29 kW z silnika', () => {
    const v = 130 / 3.6;
    expect(ftOsobowy(v)).toBeCloseTo(0.0133, 4);
    const Nt = golf.m * 9.81 * ftOsobowy(v) * v, Np = oporPowietrza1631(golf.cxA, v) * v;
    expect(Nt / 1000).toBeCloseTo(6.95, 2);
    expect(Np / 1000).toBeCloseTo(19.09, 2);
    expect((Nt + Np) / 1000 / golf.eta).toBeCloseTo(28.94, 2);
    expect((oporPowietrza1631(golf.cxA, 100 / 3.6) * 100) / 3.6 / 1000).toBeCloseTo(8.69, 2);
  });

  test('temat 7: Yaris na V biegu przy ω_M: D ≈ 0,070, wzniesienie ≈ 5,9%', () => {
    const v = predkoscAuta(yaris.silnik.wM, yaris.r, yaris.ic[4]);
    expect(v * 3.6).toBeCloseTo(109.1, 1);
    expect(silaNaBiegu(yaris, 4, v)).toBeCloseTo(1017.7, 1);
    expect(oporPowietrza1631(yaris.cxA, v)).toBeCloseTo(304.3, 1);
    const D = Dbiegu(yaris, 4, v);
    expect(D).toBeCloseTo(0.0703, 4);
    expect(Math.tan(katZD(D, ftOsobowy(v))) * 100).toBeCloseTo(5.9, 1);
  });

  test('temat 8: Yaris na II biegu 40→60 km/h metodą trapezów ≈ 3,01 s', () => {
    const a = [40, 50, 60].map((v) => przyspieszenieNaBiegu(yaris, 1, v / 3.6));
    expect(a[0]).toBeCloseTo(1.862, 3);
    expect(a[1]).toBeCloseTo(1.858, 3);
    expect(a[2]).toBeCloseTo(1.799, 3);
    const dv = 10 / 3.6;
    const t = dv * ((1 / a[0] + 1 / a[1]) / 2 + (1 / a[1] + 1 / a[2]) / 2);
    expect(t).toBeCloseTo(3.01, 2);
  });
});
