// Pojazdy do wykresów oporu powietrza. Dane z internetu (źródła przy każdym aucie) – wszystko do sprawdzenia.
// Pole czołowe liczone wzorem 2.27 (A ≈ δ·B·H), chyba że producent podaje A albo cₓ·A.
import { ftCiezarowy, ftOsobowy } from './opory';

export interface PojazdAero {
  id: string;
  nazwa: string;
  /** krótka etykieta klasy, np. „segment A” */
  klasa: string;
  cx: number;
  /** pole czołowe [m²] */
  A: number;
  /** masa do wykresu oporów [kg] */
  m: number;
  /** opór toczenia: stały albo f_t(v), v w m/s */
  f: number | ((v: number) => number);
  zrodlo: string;
  /** czego źródła nie podają i co przyjąłem */
  zalozenia: string;
}

/** δ dla samochodów osobowych: środek zakresu 0,95–1 ze skryptu (2.27) */
export const DELTA_OSOBOWE = 0.975;

/** Pole czołowe A ≈ δ·B·H (2.27); B i H w mm, wynik w m² */
export const poleZWymiarow = (Bmm: number, Hmm: number, delta = DELTA_OSOBOWE) => (delta * Bmm * Hmm) / 1e6;

const A27 = 'A z wzoru 2.27 (δ = 0,975, B = rozstaw kół przednich, H = wysokość)';
const A27szer = 'A z wzoru 2.27 (δ = 0,975); źródła nie podają rozstawu kół, więc za B podstawiam szerokość nadwozia, przez co A wychodzi trochę za duże';
const fOs = 'f ze wzoru 2.22 dla osobowych';

export const POJAZDY_AERO: PojazdAero[] = [
  {
    id: 'ami',
    nazwa: 'Citroën Ami',
    klasa: 'mikrosamochód',
    cx: 0.36,
    A: poleZWymiarow(1210, 1525),
    m: 483,
    f: ftOsobowy,
    zrodlo: 'auto-data.net: rozstaw kół 1210 mm, wysokość 1525 mm, masa 483 kg',
    zalozenia: `nie znalazłem cₓ; przyjmuję górną granicę dla małych aut ze skryptu (0,36), a Ami ma kształt pudełka, więc prawdziwe cₓ jest pewnie większe. ${A27}. ${fOs}`,
  },
  {
    id: 'fiat500',
    nazwa: 'Fiat 500 (2007)',
    klasa: 'segment A',
    cx: 0.325,
    A: poleZWymiarow(1627, 1488),
    m: 930,
    f: ftOsobowy,
    zrodlo: 'fiat500usa.com: cₓ „European 500” 0,325; carsguide.com.au: szerokość 1627 mm, wysokość 1488 mm, masa 930 kg (1.4)',
    zalozenia: `${A27szer}. ${fOs}`,
  },
  {
    id: 'yaris',
    nazwa: 'Toyota Yaris Hybrid (2020)',
    klasa: 'segment B',
    cx: 0.31,
    A: poleZWymiarow(1518, 1500),
    m: 1085,
    f: ftOsobowy,
    zrodlo: 'Toyota UK, dane techniczne Yarisa (2021): cₓ 0,31, rozstaw kół przednich 1518 mm, wysokość 1500 mm, masa 1085–1160 kg',
    zalozenia: `${A27}; masa najlżejszej wersji. ${fOs}`,
  },
  {
    id: 'megane',
    nazwa: 'Renault Mégane IV (2016)',
    klasa: 'segment C',
    cx: 0.69 / poleZWymiarow(1591, 1447),
    A: poleZWymiarow(1591, 1447),
    m: 1205,
    f: ftOsobowy,
    zrodlo: 'Renault, dane techniczne nowego Mégane (2015): cₓ·A = 0,69 m² (koła 15–17″); cararac.com: rozstaw kół przednich 1591 mm, wysokość 1447 mm, masa od 1205 kg',
    zalozenia: `Renault podaje tylko iloczyn cₓ·A. ${A27}, a cₓ = 0,69 / A. Masa najlżejszej wersji. ${fOs}`,
  },
  {
    id: 'golf',
    nazwa: 'VW Golf 7 GTD Variant (2016)',
    klasa: 'segment C, kombi',
    cx: 0.3,
    A: poleZWymiarow(1538, 1470),
    m: 1475,
    f: ftOsobowy,
    zrodlo: 'VW (prezentacja Golfa 8 Variant): cₓ poprzednika 0,30; auto-data.net: rozstaw kół przednich 1538 mm, wysokość 1470 mm; ADAC: masa 1475 kg',
    zalozenia: `${A27}. ${fOs}`,
  },
  {
    id: 'superb',
    nazwa: 'Škoda Superb III Combi (2016)',
    klasa: 'segment D',
    cx: 0.285,
    A: poleZWymiarow(1584, 1468),
    m: 1520,
    f: ftOsobowy,
    zrodlo: 'Škoda, dane techniczne Superba Combi (2016): cₓ 0,285 (diesle), masa 1520 kg (2.0 TDI 110 kW DSG); prezentacja prasowa: rozstaw kół przednich 1584 mm; cararac.com: wysokość 1468 mm',
    zalozenia: `w arkuszu Škody cₓ zależy od silnika (0,285–0,310) i nie jest jasne, który dotyczy której wersji. ${A27}. ${fOs}`,
  },
  {
    id: 'bmw5',
    nazwa: 'BMW serii 5 (G30, 2017)',
    klasa: 'segment E',
    cx: 0.22,
    A: 0.52 / 0.22,
    m: 1750,
    f: ftOsobowy,
    zrodlo: 'Wikipedia (lista współczynników oporu): 520d EfficientDynamics cₓ 0,22 i cₓ·A = 0,52 m²; autoevolution.com: masa 520d 1750 kg',
    zalozenia: `A = 0,52 / 0,22 z podanego iloczynu. ${fOs}`,
  },
  {
    id: 'sklasa',
    nazwa: 'Mercedes klasy S (W223, 2021)',
    klasa: 'segment F',
    cx: 0.22,
    A: 2.5,
    m: 1970,
    f: ftOsobowy,
    zrodlo: 'Mercedes-Benz USA, informacja prasowa o nowej klasie S: cₓ od 0,22, A = 2,5 m², cₓ·A = 0,56 m²; autozine.org: masa S500 4matic 1970 kg',
    zalozenia: fOs,
  },
  {
    id: 'lexuslx',
    nazwa: 'Lexus LX 600 (2022)',
    klasa: 'terenówka',
    cx: 0.5,
    A: poleZWymiarow(1646, 1910),
    m: 2630,
    f: ftOsobowy,
    zrodlo: 'conceptcarz.com: rozstaw kół przednich 1646 mm, wysokość 1910 mm, masa 5800 lb (2630 kg)',
    zalozenia: `nie znalazłem cₓ; przyjmuję wartość dla samochodów terenowych ze skryptu (≈ 0,5). ${A27}. ${fOs}`,
  },
  {
    id: 'transit',
    nazwa: 'Ford Transit (laborki)',
    klasa: 'dostawczy',
    cx: 0.342,
    A: 3.64,
    m: 2700,
    f: 0.0153,
    zrodlo: 'arkusz z laborek (próba wybiegu): cₓ 0,342, A = 3,64 m², m = 2700 kg, f = 0,0153',
    zalozenia: 'wszystko z pomiarów na laborkach',
  },
  {
    id: 't6',
    nazwa: 'VW Transporter T6 (blaszak)',
    klasa: 'dostawczy',
    cx: 0.345,
    A: poleZWymiarow(1904, 1990),
    m: 1979,
    f: ftOsobowy,
    zrodlo: 'Wikipedia: szerokość bez lusterek 1904 mm, wysokość 1990 mm (niski dach); ultimatespecs.com: masa 1979 kg (T6.1 2.0 TDI 150 KM)',
    zalozenia: `nie znalazłem cₓ; przyjmuję środek zakresu dla furgonów ze skryptu (0,33–0,36). ${A27szer}. ${fOs}`,
  },
  {
    id: 'ducato',
    nazwa: 'Fiat Ducato furgon (L1H1)',
    klasa: 'dostawczy',
    cx: 0.345,
    A: poleZWymiarow(2050, 2254),
    m: 1905,
    f: ftOsobowy,
    zrodlo: 'vanreviewer.co.uk i carsguide.com.au: szerokość bez lusterek 2050 mm, wysokość 2254 mm, masa 1905 kg (furgon 2020)',
    zalozenia: `nie znalazłem cₓ; przyjmuję środek zakresu dla furgonów ze skryptu (0,33–0,36). Plandeka ma kanciastą skrzynię, więc jej cₓ jest pewnie większe. ${A27szer}. ${fOs}`,
  },
  {
    id: 'ducatoPlandeka',
    nazwa: 'Fiat Ducato z plandeką (10 palet)',
    klasa: 'dostawczy, skrzynia z plandeką',
    cx: 0.7,
    A: 2.2 * (2.35 + 0.8),
    m: 3500 - 1020,
    f: ftOsobowy,
    zrodlo: 'ogłoszenie Mascus (Ducato 2019, 10 palet): ładownia 490 × 220 × 235 cm, DMC 3500 kg, ładowność 1020 kg',
    zalozenia: 'nie znalazłem zmierzonego cₓ dostawczaka z plandeką, więc przyjmuję dolną granicę dla samochodów ciężarowych ze skryptu (0,7). A = szerokość × wysokość plandeki: 2,20 m × (2,35 m + 0,8 m), gdzie 0,8 m to moje założenie o wysokości podłogi skrzyni nad jezdnią (nie znalazłem źródła). Masa własna = DMC − ładowność. f ze wzoru 2.22 dla osobowych',
  },
  {
    id: 'porsche911',
    nazwa: 'Porsche 911 Carrera (992)',
    klasa: 'sportowy',
    cx: 0.31,
    A: poleZWymiarow(1591, 1298),
    m: 1521,
    f: ftOsobowy,
    zrodlo: 'Porsche, dane techniczne 911 Carrera (2020, USA): cₓ 0,31, rozstaw kół przednich 1591 mm, wysokość 1298 mm, masa 3354 lb (1521 kg)',
    zalozenia: `${A27}. ${fOs}`,
  },
  {
    id: 'mustang',
    nazwa: 'Ford Mustang GT Convertible (2015)',
    klasa: 'kabriolet',
    cx: 0.35,
    A: poleZWymiarow(1582, 1394),
    m: 1711,
    f: ftOsobowy,
    zrodlo: 'auto-data.net: cₓ 0,35, rozstaw kół przednich 1582 mm, wysokość 1394 mm; parkers.co.uk: masa 1711 kg',
    zalozenia: `cₓ z zamkniętym dachem; z otwartym będzie większe. ${A27}. ${fOs}`,
  },
  {
    id: 'ciezarowka',
    nazwa: 'Ciężarówka typu Volvo FH16',
    klasa: 'ciągnik z naczepą, 40 t',
    cx: 0.51,
    A: 10.2,
    m: 40000,
    f: ftCiezarowy,
    zrodlo: 'raport ICCT / TU Graz (2018), tab. 4: ciągnik siodłowy z pakietem aero, cₓ 0,51, A = 10,2 m², cₓ·A = 5,21 m²; dopuszczalna masa zespołu ok. 40 t',
    zalozenia: 'Volvo nie podaje cₓ ani pola czołowego FH16, więc to zmierzony anonimowy ciągnik dalekobieżny tej samej klasy. Masa = pełne obciążenie 40 t. f ze wzoru 2.23 dla ciężarowych',
  },
];
