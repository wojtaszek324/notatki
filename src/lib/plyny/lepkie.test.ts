import { describe, expect, it } from 'vitest';
import {
  hagenPoiseuille, lambdaBlasius, lambdaColebrook, lambdaLaminarna, lepkoscZKapilary, profilLaminarny,
  reynolds, rodzajPrzeplywu, srednicaZastepcza, wysokoscStrat,
} from './lepkie';
import { predkoscZQ } from './przeplyw';

describe('Reynolds', () => {
  it('laboratorium 8: Re ≈ 8489, przepływ turbulentny', () => {
    const v = predkoscZQ(60 / 1000 / 60, 0.06);
    const Re = reynolds(v, 0.06, 0.002 / 800);
    expect(Re).toBeCloseTo(8488, -1);
    expect(rodzajPrzeplywu(Re)).toBe('turbulentny');
  });
  it('granice', () => {
    expect(rodzajPrzeplywu(2000)).toBe('laminarny');
    expect(rodzajPrzeplywu(2500)).toBe('przejściowy');
  });
});

describe('przepływ laminarny', () => {
  it('Q z całki profilu = Hagen-Poiseuille, v_śr = v_max/2', () => {
    const R = 0.01, dp = 100, L = 1, eta = 1e-3, n = 10000;
    let Q = 0;
    for (let i = 0; i < n; i++) { const r = ((i + 0.5) / n) * R; Q += profilLaminarny(r, R, dp, L, eta) * 2 * Math.PI * r * (R / n); }
    expect(hagenPoiseuille(dp, 2 * R, L, eta)).toBeCloseTo(Q, 8);
    const vsr = Q / (Math.PI * R * R);
    expect(vsr / profilLaminarny(0, R, dp, L, eta)).toBeCloseTo(0.5, 5);
  });
  it('przykład 22: η ≈ 2,78·10⁻³ Pa·s, Re ≈ 383', () => {
    const Q = (17 / 6) * 1e-6;
    const eta = lepkoscZKapilary(0.455, 888, 0.003, Q, 1);
    expect(eta).toBeCloseTo(2.78e-3, 5);
    expect(reynolds(predkoscZQ(Q, 0.003), 0.003, eta / 888)).toBeCloseTo(384, 0);
  });
  it('Darcy z λ=64/Re daje to samo Δp co Hagen-Poiseuille', () => {
    const D = 0.02, L = 2, eta = 0.05, rho = 900, dp = 2000;
    const Q = hagenPoiseuille(dp, D, L, eta);
    const v = predkoscZQ(Q, D);
    const Re = reynolds(v, D, eta / rho);
    expect(wysokoscStrat(lambdaLaminarna(Re), L, D, v) * rho * 9.81).toBeCloseTo(dp, 6);
  });
});

describe('straty', () => {
  it('przykład 23: rurociąg, h ≈ 128 m', () => {
    const v = predkoscZQ(0.0208, 0.15);
    const Re = reynolds(v, 0.15, 1.5e-4);
    expect(Re).toBeCloseTo(1177, 0);
    expect(wysokoscStrat(lambdaLaminarna(Re), 5000, 0.15, v)).toBeCloseTo(128, 0);
  });
  it('Colebrook dla rury gładkiej ≈ Blasius przy Re = 10⁵', () => {
    expect(lambdaColebrook(1e5, 0) / lambdaBlasius(1e5)).toBeCloseTo(1, 1);
  });
  it('Colebrook spełnia własne równanie', () => {
    const Re = 2e5, eps = 0.004, l = lambdaColebrook(Re, eps);
    expect(1 / Math.sqrt(l)).toBeCloseTo(-2 * Math.log10(2.51 / (Re * Math.sqrt(l)) + 0.27 * eps), 8);
  });
  it('średnica zastępcza koła = D', () => {
    const D = 0.1;
    expect(srednicaZastepcza((Math.PI * D * D) / 4, Math.PI * D)).toBeCloseTo(D);
  });
});
