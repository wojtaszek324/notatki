import { describe, expect, it } from 'vitest';
import { kmhNaMs, liczbaMacha, mocOporu, predkoscModelu, silaNaRuchomaPlyte, silaOporu, silaStrugi } from './aero';
import { poleKola, predkoscZQ } from './przeplyw';
import { reynolds } from './lepkie';

describe('pęd', () => {
  it('płaska płyta (β=90°): F = ρ Q v = ρ A v²', () => {
    const d = 0.0015, Q = 8 / 1000 / 60, v = predkoscZQ(Q, d);
    expect(silaStrugi(1000, Q, v, 90)).toBeCloseTo(1000 * poleKola(d) * v * v, 8);
    expect(v).toBeCloseTo(75.45, 1);
    expect(silaStrugi(1000, Q, v, 90)).toBeCloseTo(10.06, 1);
  });
  it('łopatka 180° daje dwa razy więcej', () => expect(silaStrugi(1000, 1, 1, 180)).toBeCloseTo(2000));
  it('płyta uciekająca z prędkością strugi – zero', () => expect(silaNaRuchomaPlyte(1000, 1, 5, 5)).toBe(0));
});

describe('podobieństwo', () => {
  it('model 1:4, auto 100 km/h → 111 m/s, Ma ≈ 0,33, Re równe', () => {
    const vN = kmhNaMs(100), vM = predkoscModelu(vN, 4);
    expect(vM).toBeCloseTo(111.1, 1);
    expect(liczbaMacha(vM, 340)).toBeCloseTo(0.327, 2);
    expect(reynolds(vM, 4.5 / 4, 1.5e-5)).toBeCloseTo(reynolds(vN, 4.5, 1.5e-5), 6);
  });
});

describe('opór aerodynamiczny', () => {
  it('cxA = 0,65 m², ρ = 1,2: 100 → 140 km/h', () => {
    const p100 = mocOporu(1.2, 0.65, kmhNaMs(100)), p140 = mocOporu(1.2, 0.65, kmhNaMs(140));
    expect(p100 / 1000).toBeCloseTo(8.36, 2);
    expect(p140 / 1000).toBeCloseTo(22.94, 2);
    expect(p140 / p100).toBeCloseTo(2.744, 3); // (1,4)³
    expect(silaOporu(1.2, 0.65, kmhNaMs(100))).toBeCloseTo(300.9, 1);
  });
});
