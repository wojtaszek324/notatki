import { describe, expect, test } from 'vitest';
import { POJAZDY_AERO, poleZWymiarow } from './pojazdyAero';
import { SAMOCHODY } from './samochody';
import { rozpedzanie, vMaxAuta } from './osiagi';

describe('pojazdy do wykresów aerodynamiki', () => {
  test('pole czołowe ze wzoru 2.27: Golf 0,975 · 1,538 · 1,47 ≈ 2,20 m²', () => {
    expect(poleZWymiarow(1538, 1470)).toBeCloseTo(2.204, 3);
  });
  test('Mégane: cₓ wyliczone z cₓ·A = 0,69 m² od Renault', () => {
    const m = POJAZDY_AERO.find((p) => p.id === 'megane')!;
    expect(m.cx * m.A).toBeCloseTo(0.69, 6);
    expect(m.cx).toBeCloseTo(0.307, 3);
  });
  test('ciężarówka: cₓ·A ≈ 5,2 m² jak w raporcie ICCT', () => {
    const c = POJAZDY_AERO.find((p) => p.id === 'ciezarowka')!;
    expect(c.cx * c.A).toBeCloseTo(5.2, 1);
  });
  test('każdy pojazd ma rozsądne cₓ, A, masę i opis źródeł', () => {
    for (const p of POJAZDY_AERO) {
      expect(p.cx).toBeGreaterThan(0.2);
      expect(p.cx).toBeLessThanOrEqual(0.7);
      expect(p.A).toBeGreaterThan(1.3);
      expect(p.A).toBeLessThan(11);
      expect(p.m).toBeGreaterThan(400);
      expect(p.zrodlo.length).toBeGreaterThan(10);
    }
    expect(new Set(POJAZDY_AERO.map((p) => p.id)).size).toBe(POJAZDY_AERO.length);
  });
});

describe('Golf 7 GTD Variant DSG', () => {
  const golf = SAMOCHODY.find((s) => s.id === 'golf')!.auto;
  test('przełożenia całkowite z tabeli: 15,146 … 2,073', () => {
    expect(golf.ic[0]).toBeCloseTo(15.146, 2);
    expect(golf.ic[3]).toBeCloseTo(3.308, 2);
    expect(golf.ic[4]).toBeCloseTo(2.543, 2);
    expect(golf.ic[5]).toBeCloseTo(2.073, 2);
  });
  test('model: v_max ok. 217 km/h na VI biegu (katalog 231), 0–100 ok. 7,3 s (katalog 7,9)', () => {
    const v = vMaxAuta(golf);
    expect(v.bieg).toBe(5);
    expect(v.v * 3.6).toBeCloseTo(216.7, 0);
    const r = rozpedzanie(golf, 100 / 3.6, 0.3);
    expect(r[r.length - 1].t).toBeCloseTo(7.31, 1);
  });
});

describe('Ducato: furgon a plandeka', () => {
  test('plandeka ma ok. 3 razy większe cₓ·A niż furgon', () => {
    const f = POJAZDY_AERO.find((p) => p.id === 'ducato')!, p = POJAZDY_AERO.find((x) => x.id === 'ducatoPlandeka')!;
    expect(p.A).toBeCloseTo(6.93, 2);
    expect(p.m).toBe(2480);
    expect(f.cx * f.A).toBeCloseTo(1.554, 3);
    expect(p.cx * p.A).toBeCloseTo(4.851, 3);
    expect((p.cx * p.A) / (f.cx * f.A)).toBeCloseTo(3.12, 2);
  });
});
