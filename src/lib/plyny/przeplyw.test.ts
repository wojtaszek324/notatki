import { describe, expect, it } from 'vitest';
import {
  czasOproznianiaKuli, czasOproznianiaWalca, modulZwezki, poleKola, poziomWCzasie, predkoscZQ,
  spadekWZwezce, torricelli, wydatekZwezki, wysokoscManometru, cisnienieWLewarze,
} from './przeplyw';

describe('ciągłość i zwężka (przykład 17)', () => {
  const Q = 360 / 3600, d1 = 0.2, d2 = 0.1;
  it('v2 = 12,73 m/s, v1 = 3,18 m/s', () => {
    expect(predkoscZQ(Q, d2)).toBeCloseTo(12.732, 2);
    expect(predkoscZQ(Q, d1)).toBeCloseTo(3.183, 2);
  });
  it('m = 1/4', () => expect(modulZwezki(d1, d2)).toBe(0.25));
  it('h rtęci ≈ 0,61 m', () => {
    const dp = spadekWZwezce(Q, d1, d2, 1000);
    expect(wysokoscManometru(dp, 13600, 1000)).toBeCloseTo(0.615, 2);
  });
  it('wzór na wydatek odwraca spadek ciśnienia', () => {
    const dp = spadekWZwezce(Q, d1, d2, 1000);
    expect(wydatekZwezki(dp, d1, d2, 1000)).toBeCloseTo(Q, 10);
  });
});

describe('wypływ', () => {
  it('Torricelli H = 2 m', () => expect(torricelli(2)).toBeCloseTo(6.264, 3));
  it('lewar: H + h = 10 m wody daje spadek ≈ 98,1 kPa', () => expect(cisnienieWLewarze(0, 1000, 8, 2)).toBeCloseTo(-98100));
  it('walec: h(T) = 0 i h(0) = H', () => {
    const H = 2, S = 1, f = poleKola(0.05), mu = 1;
    const T = czasOproznianiaWalca(H, S, f, mu);
    expect(poziomWCzasie(H, S, f, mu, 0)).toBeCloseTo(H);
    expect(poziomWCzasie(H, S, f, mu, T)).toBeCloseTo(0, 10);
  });
  it('walec: wzór zgodny z całką numeryczną z wykładu', () => {
    const H = 2, S = 0.5, f = 1e-3, mu = 0.8, n = 200000; let T = 0;
    for (let i = 0; i < n; i++) { const z = ((i + 0.5) / n) * H; T += (S * (H / n)) / (mu * f * Math.sqrt(2 * 9.81 * z)); }
    expect(czasOproznianiaWalca(H, S, f, mu)).toBeCloseTo(T, 0);
  });
  it('przykład 18: kula – wzór zgodny z całką numeryczną', () => {
    const R = 0.5, f = 1e-3, mu = 1, n = 400000; let T = 0;
    for (let i = 0; i < n; i++) { const z = ((i + 0.5) / n) * 2 * R; const S = Math.PI * (2 * R * z - z * z); T += (S * ((2 * R) / n)) / (mu * f * Math.sqrt(2 * 9.81 * z)); }
    expect(czasOproznianiaKuli(R, f, mu) / T).toBeCloseTo(1, 3);
  });
});
