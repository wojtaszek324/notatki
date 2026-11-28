import { describe, expect, test } from 'vitest';
import {
  bladPredkosciomierza, CECHOWANIE, dopasujParabole, fZWybieguMalego, opoznienieNaParaboli, promienToczny, rozwiazWybieg, wskazanieMax,
} from './laboratorium';
import { WYBIEG_AB, WYBIEG_BA } from './transitWybieg';

const TRANSIT = { m: 2700, delta: 1.025, F: 3.64 };

describe('promień toczny (5.1)', () => {
  test('przednie koło: 51 obrotów na 101,80 m → 0,318 m; tylne: 50 na 100,90 m → 0,321 m', () => {
    expect(promienToczny(101.8, 51)).toBeCloseTo(0.3177, 4);
    expect(promienToczny(100.9, 50)).toBeCloseTo(0.3212, 4);
  });
});

describe('wybieg z małej prędkości (5.5)', () => {
  test('b = 0,16 i b′ = 0,14 m/s², δ = 1,025 → f ≈ 0,0157', () => {
    expect(fZWybieguMalego(0.16, 0.14, 1.025)).toBeCloseTo(0.01567, 5);
  });
});

describe('prędkościomierz', () => {
  test('wskazanie 20 km/h przy 16,3 km/h: błąd wg skryptu 22,7%, a nie 18,5% jak w arkuszu', () => {
    const p = CECHOWANIE[0];
    expect(bladPredkosciomierza(p.vWsk, p.vRz)).toBeCloseTo(22.73, 2);
    expect(((p.vRz - p.vWsk) / p.vWsk) * 100).toBeCloseTo(p.bladArkusz, 1);
  });
  test('wszystkie wskazania mieszczą się w granicy 1,1·v + 4 km/h i nie są mniejsze od rzeczywistej', () => {
    for (const p of CECHOWANIE) {
      expect(p.vWsk).toBeLessThanOrEqual(wskazanieMax(p.vRz));
      expect(p.vWsk).toBeGreaterThanOrEqual(p.vRz);
    }
    expect(wskazanieMax(30)).toBeCloseTo(37, 10);
  });
});

describe('wybieg z dużej prędkości (s. 54)', () => {
  test('opóźnienia z arkusza grupy dają c_x ≈ 0,343, f ≈ 0,0153, α ≈ −0,12°, w ≈ 1,25 m/s', () => {
    const r = rozwiazWybieg({ ...TRANSIT, v1: 27, v2: 13, b1: 0.34749, b2: 0.18293, b1p: 0.3489, b2p: 0.2037 });
    expect(r.cx).toBeCloseTo(0.343, 3);
    expect(r.f).toBeCloseTo(0.0153, 4);
    expect(r.alfaStopnie).toBeCloseTo(-0.116, 2);
    expect(r.w).toBeCloseTo(1.25, 2);
  });
  test('parabola dopasowana do danych AB (co 0,2 s) jest prawie taka jak w arkuszu', () => {
    const p = dopasujParabole(WYBIEG_AB.map((x) => x[0]), WYBIEG_AB.map((x) => x[1] / 3.6));
    expect(p[0]).toBeCloseTo(0.0017, 4);
    expect(p[1]).toBeCloseTo(-0.353, 2);
  });
  test('w arkuszu dla AB punkt x₂ = 50,05 s to ok. 14 m/s, nie 13 m/s; z opóźnieniami przy 27 i 13 m/s wychodzi c_x ≈ 0,37', () => {
    const pAB = dopasujParabole(WYBIEG_AB.map((x) => x[0]), WYBIEG_AB.map((x) => x[1] / 3.6));
    const pBA = dopasujParabole(WYBIEG_BA.map((x) => x[0]), WYBIEG_BA.map((x) => x[1] / 3.6));
    const vAt = (p: number[], t: number) => p[0] * t * t + p[1] * t + p[2];
    expect(vAt(pAB, 50.05)).toBeCloseTo(14.0, 1);
    const r = rozwiazWybieg({
      ...TRANSIT, v1: 27, v2: 13,
      b1: opoznienieNaParaboli(pAB, 27).b, b2: opoznienieNaParaboli(pAB, 13).b,
      b1p: opoznienieNaParaboli(pBA, 27).b, b2p: opoznienieNaParaboli(pBA, 13).b,
    });
    expect(r.cx).toBeCloseTo(0.37, 2);
    expect(r.f).toBeCloseTo(0.014, 3);
  });
});

describe('przykłady w kalkulatorach', () => {
  test('średnie przyspieszenie MAN na biegu 10: 40→50 km/h w 6,5 s → 0,427 m/s²', () => {
    expect((50 - 40) / 3.6 / 6.5).toBeCloseTo(0.4274, 4);
  });
  test('próba HAM 1 ze skryptu: 76,5 km/h w 3,15 s → 6,75 m/s² (jak podaje program toru)', () => {
    expect(76.5 / 3.6 / 3.15).toBeCloseTo(6.75, 2);
  });
});
