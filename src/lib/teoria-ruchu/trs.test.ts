import { describe, expect, it } from 'vitest';
import { elastycznoscMomentu, elastycznoscPredkosci, eHahna, momentHahn, moc } from './silnik';
import {
  ftOsobowy, katZProcent, kmhNaMs, oporBezwladnosci, oporPowietrza, oporPowietrza1631, oporToczenia, oporWzniesienia,
  silaNapedowa, sprawnoscCalkowita, wspMasWirujacych, wzniesienieProcent,
} from './opory';

describe('silnik – charakterystyki z rys. 1.5', () => {
  it('ZI: N_N = 37 kW przy 365 rad/s, M_M = 127 Nm przy 215 rad/s', () => {
    const MN = 37000 / 365;
    expect(MN).toBeCloseTo(101.4, 1);
    expect(elastycznoscMomentu(127, MN)).toBeCloseTo(1.253, 3);
    expect(elastycznoscPredkosci(215, 365)).toBeCloseTo(0.589, 3);
    expect(eHahna(215 / 365)).toBeCloseTo(1.205, 3);
  });
  it('ZS: N_N = 57,5 kW przy 240 rad/s, M_M = 255 Nm przy 170 rad/s', () => {
    const MN = 57500 / 240;
    expect(elastycznoscMomentu(255, MN)).toBeCloseTo(1.064, 3);
    expect(elastycznoscPredkosci(170, 240)).toBeCloseTo(0.708, 3);
  });
  it('Hahn przechodzi przez M_M w ω_M i przez M_N w ω_N', () => {
    const MN = 37000 / 365;
    expect(momentHahn(215, 127, MN, 215, 365)).toBeCloseTo(127, 9);
    expect(momentHahn(365, 127, MN, 215, 365)).toBeCloseTo(MN, 9);
    expect(moc(momentHahn(365, 127, MN, 215, 365), 365)).toBeCloseTo(37000, 6);
  });
});

describe('opory – Ford Transit z laborek (m = 2700 kg, A = 3,64 m², c_x = 0,342, f = 0,0153)', () => {
  const m = 2700, Gc = 26487, v = kmhNaMs(100);
  it('opór toczenia', () => expect(oporToczenia(Gc, 0.0153)).toBeCloseTo(405.3, 1));
  it('opór powietrza przy 100 km/h – oba wzory', () => {
    expect(oporPowietrza(0.342, 3.64, v)).toBeCloseTo(589.0, 0);
    expect(oporPowietrza1631(0.342 * 3.64, v)).toBeCloseTo(oporPowietrza(0.342, 3.64, v), 0);
  });
  it('wzniesienie 10 %', () => {
    const a = katZProcent(10);
    expect((a * 180) / Math.PI).toBeCloseTo(5.71, 2);
    expect(wzniesienieProcent(a)).toBeCloseTo(10, 9);
    expect(oporWzniesienia(m, a)).toBeCloseTo(2635.5, 0);
  });
  it('bezwładność przy a = 1 m/s², δ = 1,025', () => expect(oporBezwladnosci(m, 1, 1.025)).toBeCloseTo(2767.5, 1));
});

describe('f_t ze wzoru 2.22 (v w m/s)', () => {
  it('100 km/h → ok. 0,0106', () => expect(ftOsobowy(kmhNaMs(100))).toBeCloseTo(0.01058, 4));
  it('w km/h wyszłoby absurdalnie dużo', () => expect(ftOsobowy(100)).toBeGreaterThan(0.2));
});

describe('masy wirujące i siła napędowa', () => {
  it('e ≈ 0,025 i_s² + 0,02', () => {
    expect(wspMasWirujacych(1)).toBeCloseTo(0.045, 9);
    expect(wspMasWirujacych(3.5)).toBeCloseTo(0.326, 3);
  });
  it('η_c = 0,98 · 0,95', () => expect(sprawnoscCalkowita(0.98, 0.95)).toBeCloseTo(0.931, 3));
  it('F_n = 127 · 12 · 0,88 / 0,3056', () => expect(silaNapedowa(127, 12, 0.88, 0.3056)).toBeCloseTo(4388.5, 0));
});

describe('przyspieszenie z przykładu w temacie 5', () => {
  it('a ≈ 2,1 m/s²', () => {
    const Fn = silaNapedowa(127, 12, 0.88, 0.3056), Wt = oporToczenia(1500 * 9.81, 0.01), delta = 1 + wspMasWirujacych(3.5);
    expect(Wt).toBeCloseTo(147.2, 1);
    expect((Fn - Wt) / (delta * 1500)).toBeCloseTo(2.13, 2);
  });
});
