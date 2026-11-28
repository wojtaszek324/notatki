// Samochody do wizualizacji osiągów. Dane z podanych źródeł; czego źródło nie podaje, to opisane założenie.
import { ftOsobowy } from './opory';
import { biegiGeometryczne, SILNIK_ZI, type Auto } from './osiagi';
import { obrNaRad } from './silnik';

export interface Samochod {
  id: string;
  nazwa: string;
  auto: Auto;
  zrodlo: string;
  zalozenia: string;
  /** dane katalogowe do porównania z modelem */
  katalog?: { vmaxKmh?: number; t100?: number; t100Opis?: string };
}

const yarisNN = 68 * 745.7; // 68 bhp → W
const yarisWN = obrNaRad(6000), yarisWM = obrNaRad(3600);

// VW Golf 7 GTD Variant DSG (2015, rok modelowy 2016) – auto Wojtka
const golfIs = [3.462, 1.905, 1.125, 0.756, 0.763, 0.622];
const golfI0 = [4.375, 4.375, 4.375, 4.375, 3.333, 3.333];
const golfR = (17 * 25.4) / 2 / 1000 + 0.45 * 0.225; // 225/45 R17 → 0,317 m
const golfA = 0.975 * 1.538 * 1.47; // 2.27: δ = 0,975, B = rozstaw kół przednich, H = wysokość
const rpm = obrNaRad;
const golfPunkty: [number, number][] = [
  [rpm(1750), 380],
  [rpm(3250), 380],
  [rpm(3500), 135000 / rpm(3500)],
  [rpm(4000), 135000 / rpm(4000)],
];

export const SAMOCHODY: Samochod[] = [
  {
    id: 'golf',
    nazwa: 'VW Golf 7 GTD Variant DSG (2016)',
    auto: {
      m: 1475,
      cxA: 0.3 * golfA,
      r: golfR,
      eta: 0.9,
      f: ftOsobowy,
      i0: 4.375,
      is: golfIs,
      ic: golfIs.map((i, k) => i * golfI0[k]),
      silnik: { MM: 380, MN: 135000 / rpm(4000), wM: rpm(3250), wN: rpm(4000), wMin: rpm(1750), wMax: rpm(4000), punkty: golfPunkty },
    },
    zrodlo: 'przełożenia skrzyni DSG i przekładni głównych (4,375 dla biegów 1–4, 3,333 dla 5–6) z tabeli od Wojtka; 135 kW przy 3500–4000 obr/min i 380 Nm przy 1750–3250 obr/min, 1475 kg (masa UE), opony 225/45 R17, rozstaw kół przednich 1538 mm, wysokość 1470 mm (ADAC, auto-data.net); cₓ = 0,30 (VW o poprzedniku Golfa 8 Variant)',
    zalozenia: 'moment stały 380 Nm w 1750–3250 obr/min, dalej spada tak, że moc w 3500–4000 obr/min wynosi 135 kW (liniowo między tymi punktami); poniżej 1750 i powyżej 4000 obr/min model nie liczy. A = 0,975·B·H ≈ 2,20 m² (2.27), r = 0,317 m (promień geometryczny opony), η_c = 0,90, f ze wzoru 2.22',
    katalog: { vmaxKmh: 231, t100: 7.9, t100Opis: '0–100 km/h' },
  },
  {
    id: 'yaris',
    nazwa: 'Toyota Yaris 1.0 (2006)',
    auto: {
      m: 1035,
      cxA: 0.3 * 1.8,
      r: 0.3015,
      eta: 0.88,
      f: ftOsobowy,
      i0: 4.411,
      ic: [3.545, 1.913, 1.31, 1.027, 0.85].map((i) => i * 4.411),
      silnik: { MM: 93, MN: yarisNN / yarisWN, wM: yarisWM, wN: yarisWN, wMin: 0.3 * yarisWN, wMax: 1.05 * yarisWN },
    },
    zrodlo: 'Toyota UK, press pack Yaris 2. generacji (2006): 68 bhp przy 6000 obr/min, 93 Nm przy 3600, przełożenia 3,545 / 1,913 / 1,310 / 1,027 / 0,850, przekładnia główna 4,411, opony 185/60 R15, 980–1035 kg, cₓ = 0,30',
    zalozenia: 'A = 1,8 m² (środek zakresu 1,7–1,9 dla małych aut ze skryptu), r = 0,3015 m (promień geometryczny opony), η_c = 0,88, f ze wzoru 2.22, moment z formuły Hahna, zakres obrotów 0,3–1,05 ω_N',
    katalog: { vmaxKmh: 96 * 1.609, t100: 15.7, t100Opis: '0–62 mph' },
  },
  {
    id: 'skrypt',
    nazwa: 'Auto przykładowe (silnik ZI ze skryptu)',
    auto: { m: 1000, cxA: 0.6, r: 0.28, eta: 0.88, f: ftOsobowy, i0: 3.7, ic: biegiGeometryczne(13, 2.6, 4), silnik: SILNIK_ZI },
    zrodlo: 'silnik z rys. 1.5a skryptu (37 kW przy 365 rad/s, 127 Nm przy 215 rad/s)',
    zalozenia: 'masa, cₓA, promień koła i przełożenia (4 biegi w postępie geometrycznym, i_c od 13 do 2,6) są przykładowe, dobrane przeze mnie',
  },
];
