import { describe, expect, it } from 'vitest';
import { cisnienieHydrostatyczne, lepkoscDynamiczna, manometrU, pascalSila, przyrostObjetosci, skrocenieSilownika } from './statyka';
import { nachylenieZwierciadla, omegaDoDna, silaNaPokrywe, wirujacyWalec } from './wzgledna';
import { glebokoscSrodkaNaporu, naporProstokat, wysokoscOsiKlapy } from './napor';
import { liczbaBali, walecPlywajacy } from './plywanie';

describe('statyka', () => {
  it('ciśnienie 2 m pod wodą', () => expect(cisnienieHydrostatyczne(1000, 2)).toBeCloseTo(19620));
  it('przykład 1: siłownik, Δs ≈ 1,67 mm', () => {
    expect(skrocenieSilownika(30e3, 56e-5 / 1e6, 0.5, 0.08) * 1000).toBeCloseTo(1.671, 2);
  });
  it('zadanie 2: ΔV = 1,056 dm³', () => expect(przyrostObjetosci(0.88e-4, 0.3, 40) * 1000).toBeCloseTo(1.056, 3));
  it('przykład 3: η nafty ≈ 5,97·10⁻³ Pa·s', () => {
    const rho = 7710.66 / 9.81;
    expect(lepkoscDynamiczna(7.6e-6, rho)).toBeCloseTo(5.974e-3, 5);
  });
  it('manometr U: woda/rtęć-like', () => expect(manometrU(0.1, 13600, 1000)).toBeCloseTo(12360.6, 1));
  it('Pascal', () => expect(pascalSila(100, 1, 10)).toBe(1000));
});

describe('równowaga względna', () => {
  it('tg α = a/g', () => expect(nachylenieZwierciadla(9.81)).toBeCloseTo(1));
  it('objętość zachowana: z0 i brzeg symetrycznie wokół h0', () => {
    const r = wirujacyWalec(0.2, 0.3, 10);
    expect((r.z0 + r.zBrzeg) / 2).toBeCloseTo(0.3);
    expect(r.dz).toBeCloseTo((100 * 0.04) / (2 * 9.81));
  });
  it('przy ω do dna z0 = 0', () => {
    const w = omegaDoDna(0.2, 0.3);
    expect(wirujacyWalec(0.2, 0.3, w).z0).toBeCloseTo(0, 10);
  });
  it('siła na pokrywę – całka numeryczna zgodna ze wzorem', () => {
    const rho = 1000, w = 20, R = 0.2;
    let F = 0; const n = 20000;
    for (let i = 0; i < n; i++) { const r = ((i + 0.5) / n) * R; F += ((rho * w * w * r * r) / 2) * 2 * Math.PI * r * (R / n); }
    expect(silaNaPokrywe(rho, w, R)).toBeCloseTo(F, 3);
  });
});

describe('napór', () => {
  it('prostokąt: środek naporu 2/3 h zgadza się ze wzorem ogólnym', () => {
    const h = 3, b = 2;
    const { zA } = naporProstokat(1000, h, b);
    expect(glebokoscSrodkaNaporu((b * h ** 3) / 12, h / 2, b * h)).toBeCloseTo(zA);
  });
  it('przykład 9: oś klapy x ≈ 0,76 m', () => expect(wysokoscOsiKlapy(2, 0.9)).toBeCloseTo(0.7598, 3));
});

describe('pływanie', () => {
  it('zadanie 13: 14,85 → 15 bali', () => {
    const n = liczbaBali(2100, 0.3, 10, 1000, 800);
    expect(n).toBeCloseTo(14.85, 2);
    expect(Math.ceil(n)).toBe(15);
  });
  it('przykład 15: granica stateczności d/h = sqrt(1,5) dla ρc/ρ = 0,75', () => {
    const h = 1, k = Math.sqrt(1.5);
    expect(walecPlywajacy(k * h, h, 750, 1000).m).toBeCloseTo(0, 10);
    expect(walecPlywajacy(1.3, h, 750, 1000).stateczny).toBe(true);
    expect(walecPlywajacy(1.1, h, 750, 1000).stateczny).toBe(false);
  });
});
