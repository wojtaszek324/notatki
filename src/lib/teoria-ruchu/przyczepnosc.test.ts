import { describe, expect, test } from 'vitest';
import {
  aMaxPrzyczepnosc, aquaplaningOsobowy, muX, muYzElipsy, NAWIERZCHNIE, poslizg, progPrzodLepszy, przodLepszyOdTylu, reakcjeNaGranicy,
  reakcjeStatyczne, silaGraniczna, wspObciazenia,
} from './przyczepnosc';

const suchy = NAWIERZCHNIE.find((n) => n.id === 'suchy')!;

describe('przyczepność', () => {
  test('poślizg (3.1): koło hamowane kręci się wolniej niż jedzie auto', () => {
    expect(poslizg(20, 25)).toBeCloseTo(-0.2, 6);
    expect(poslizg(0, 25)).toBe(-1);
    expect(poslizg(25, 20)).toBeCloseTo(0.2, 6);
  });
  test('μ(s): szczyt przy s_p, przy zablokowanym kole mniej', () => {
    expect(muX(suchy, 0)).toBe(0);
    expect(muX(suchy, 0.2)).toBeCloseTo(1.03, 6);
    expect(muX(suchy, 1)).toBeCloseTo(0.9, 6);
    expect(muX(suchy, 0.1)).toBeCloseTo(0.7725, 4);
  });
  test('elipsa: przy pełnym wykorzystaniu wzdłużnym nie zostaje nic na boki', () => {
    expect(muYzElipsy(0, 1, 0.9)).toBeCloseTo(0.9, 6);
    expect(muYzElipsy(0.6, 1, 1)).toBeCloseTo(0.8, 6);
    expect(muYzElipsy(1, 1, 1)).toBe(0);
  });
  test('Horne (3.2): p = 220 kPa, w/l = 1,4 → ok. 69,6 km/h', () => {
    expect(aquaplaningOsobowy(220, 0.21, 0.15)).toBeCloseTo(69.57, 1);
  });
});

describe('reakcje na kołach', () => {
  test('statycznie, poziomo: rozkład jak odległości od osi', () => {
    const r = reakcjeStatyczne(1.1, 1.5, 0.55);
    expect(r.Zp).toBeCloseTo(1.5 / 2.6, 6);
    expect(r.Zp + r.Zt).toBeCloseTo(1, 6);
  });
  test('przy przyspieszaniu tył się dociąża (4.7)', () => {
    const w = wspObciazenia(0.3, 1.25, 1.25, 0.625);
    expect(w.bp).toBeCloseTo(0.85, 6);
    expect(w.bt).toBeCloseTo(1.15, 6);
  });
  test('przykład ze skryptu (4.33): b = c = 0,5 l, h = 0,25 l, μ + f = 0,6 → 0,435 : 0,588 : 1', () => {
    const mu = 0.585, f = 0.015;
    const x4 = silaGraniczna('4x4', mu, f, 0.5, 0.5, 0.25);
    expect(silaGraniczna('przod', mu, f, 0.5, 0.5, 0.25) / x4).toBeCloseTo(0.435, 3);
    expect(silaGraniczna('tyl', mu, f, 0.5, 0.5, 0.25) / x4).toBeCloseTo(0.588, 3);
  });
  test('przyspieszenie z przyczepności: przód μ = 0,8, f = 0,015, b = 1,0, c = 1,6, h = 0,55', () => {
    const a = aMaxPrzyczepnosc('przod', 0.8, 0.015, 1.0, 1.6, 0.55);
    expect(a).toBeCloseTo(4.119, 3);
    const r = reakcjeNaGranicy('przod', 0.8, 0.015, 1.0, 1.6, 0.55);
    expect(r.Zp + r.Zt).toBeCloseTo(1, 6);
    expect(r.Zp).toBeCloseTo(0.5266, 4);
    expect(aMaxPrzyczepnosc('4x4', 0.8, 0.015, 1.0, 1.6, 0.55)).toBeCloseTo(7.848, 3);
  });
  test('próg z 4.44: dla μ + f = 0,6 i h/l = 0,25 przód wygrywa, gdy b/l ≤ 0,425 (skrypt w 4.45 podaje 0,35)', () => {
    expect(progPrzodLepszy(0.585, 0.015, 0.25)).toBeCloseTo(0.425, 6);
    expect(przodLepszyOdTylu(0.585, 0.015, 0.42, 0.25)).toBe(true);
    expect(przodLepszyOdTylu(0.585, 0.015, 0.43, 0.25)).toBe(false);
    // sprawdzenie wprost siłami granicznymi przy b/l = 0,4 (między 0,35 a 0,425): przód daje więcej
    expect(silaGraniczna('przod', 0.585, 0.015, 0.4, 0.6, 0.25)).toBeCloseTo(0.3052, 4);
    expect(silaGraniczna('tyl', 0.585, 0.015, 0.4, 0.6, 0.25)).toBeCloseTo(0.2753, 4);
  });
});
