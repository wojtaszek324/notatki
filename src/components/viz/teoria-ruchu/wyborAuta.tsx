// Wspólne dla wykresów osiągów: wybór samochodu, zakres prędkości biegu, numery biegów.
import { useState } from 'preact/hooks';
import Picker from '../../ui/Picker';
import { predkoscAuta, type Auto } from '../../../lib/teoria-ruchu/osiagi';
import { SAMOCHODY, type Samochod } from '../../../lib/teoria-ruchu/samochody';

export const RZYMSKIE = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

/** Zakres prędkości na biegu k [km/h] przy obrotach ω_min…ω_max */
export const zakresBieguKmh = (a: Auto, k: number): [number, number] => [
  predkoscAuta(a.silnik.wMin, a.r, a.ic[k]) * 3.6,
  predkoscAuta(a.silnik.wMax, a.r, a.ic[k]) * 3.6,
];

export function useSamochod(): [Samochod, preact.JSX.Element] {
  const [id, setId] = useState(SAMOCHODY[0].id);
  const sam = SAMOCHODY.find((s) => s.id === id) ?? SAMOCHODY[0];
  const picker = <Picker label="Samochód" value={id} options={SAMOCHODY.map((s) => ({ id: s.id, nazwa: s.nazwa }))} onChange={setId} />;
  return [sam, picker];
}
