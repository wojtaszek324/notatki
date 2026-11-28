// Rozpędzanie: przebieg v(t) ze zmianami biegów albo charakterystyka 1/a(v), której pole to czas rozpędzania.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import ZrodloDanych from './ZrodloDanych';
import { ladnaSkala, linia, pole, sx, sy, type Plot } from '../chart';
import { przyspieszenieNaBiegu, predkoscAuta, rozpedzanie, wZakresie } from '../../../lib/teoria-ruchu/osiagi';
import { RZYMSKIE, useSamochod, zakresBieguKmh } from './wyborAuta';

type Widok = 'vt' | 'odwrotnosc';
const VK = 100; // km/h – prędkość końcowa

export default function Acceleration() {
  const [sam, picker] = useSamochod();
  const a = sam.auto;
  const [widok, setWidok] = useState<Widok>('vt');
  const [tz, setTz] = useState(0.3);
  const pts = rozpedzanie(a, VK / 3.6, tz);
  const t100 = pts[pts.length - 1].t;
  const s100 = pts[pts.length - 1].s;
  const zmiany = pts.filter((x, i) => i > 1 && x.bieg !== pts[i - 1].bieg);

  // Obwiednia 1/a(v): najlepszy bieg przy danej prędkości; poniżej v01 stałe a01 (jak w 2.103)
  const v01 = predkoscAuta(a.silnik.wMin, a.r, a.ic[0]) * 3.6;
  const a01 = przyspieszenieNaBiegu(a, 0, v01 / 3.6);
  const odwr = (v: number) => {
    if (v <= v01) return 1 / a01;
    let best = 0;
    for (let k = 0; k < a.ic.length; k++) if (wZakresie(a, k, v / 3.6)) best = Math.max(best, przyspieszenieNaBiegu(a, k, v / 3.6));
    return best > 0 ? 1 / best : NaN;
  };

  const vt = () => {
    const { max: xMax, ticks: xt } = ladnaSkala(t100 * 1.05, 5);
    const p: Plot = { L: 44, T: 22, W: 334, H: 180, xMax, yMax: 100 };
    const pkt = pts.map((x) => `${sx(p, x.t).toFixed(1)},${sy(p, x.v * 3.6).toFixed(1)}`).join(' ');
    return (
      <svg viewBox="0 0 400 240" role="img" aria-label={`Prędkość w czasie rozpędzania do 100 km/h: ${sam.nazwa}`}>
        <Axes p={p} xTicks={xt} yTicks={[0, 20, 40, 60, 80, 100]} xLabel="t [s]" yLabel="v [km/h]" fmtX={(x) => x.toLocaleString('pl-PL')} />
        <polyline class="svg-fluid-line" points={pkt} />
        {zmiany.map((z) => (
          <g>
            <circle class="svg-force" cx={sx(p, z.t)} cy={sy(p, z.v * 3.6)} r="3.5" />
            <text class="svg-text" x={sx(p, z.t) + 5} y={sy(p, z.v * 3.6) + 12}>{RZYMSKIE[z.bieg]}</text>
          </g>
        ))}
      </svg>
    );
  };

  const wykresOdwr = () => {
    const probki = Array.from({ length: 101 }, (_, i) => odwr(i)).filter((x) => Number.isFinite(x));
    const { max: yMax, ticks: yt } = ladnaSkala(Math.max(...probki) * 1.1, 4);
    const p: Plot = { L: 44, T: 22, W: 334, H: 180, xMax: VK, yMax };
    return (
      <svg viewBox="0 0 400 240" role="img" aria-label={`Odwrotność przyspieszenia w funkcji prędkości: ${sam.nazwa}`}>
        <defs>
          <clipPath id={`odwr-${sam.id}`}><rect x={p.L} y={p.T} width={p.W} height={p.H} /></clipPath>
        </defs>
        <Axes p={p} xTicks={[0, 20, 40, 60, 80, 100]} yTicks={yt} xLabel="v [km/h]" yLabel="1/a [s²/m]" fmtY={(y) => y.toLocaleString('pl-PL')} />
        <polygon class="svg-area-accent" points={pole(p, () => 0, (v) => odwr(v) || 0, 0, VK, 200)} />
        {a.ic.map((_, k) => {
          const [v0, v1] = zakresBieguKmh(a, k);
          if (v0 > VK) return null;
          return (
            <polyline clip-path={`url(#odwr-${sam.id})`} class="svg-line-muted" points={linia(p, (v) => Math.min(10 * yMax, 1 / Math.max(1e-3, przyspieszenieNaBiegu(a, k, v / 3.6))), v0, Math.min(v1, VK))} />
          );
        })}
        <polyline class="svg-fluid-line" points={linia(p, (v) => odwr(v) || 0, 0, VK, 200)} />
      </svg>
    );
  };

  return (
    <div>
      {picker}
      <div class="seg" role="group" aria-label="Rodzaj wykresu">
        <button type="button" aria-pressed={widok === 'vt'} onClick={() => setWidok('vt')}>prędkość v(t)</button>
        <button type="button" aria-pressed={widok === 'odwrotnosc'} onClick={() => setWidok('odwrotnosc')}>odwrotność przyspieszenia 1/a(v)</button>
      </div>
      {widok === 'vt' ? vt() : wykresOdwr()}
      <div class="viz-controls">
        <Slider label="Czas zmiany biegu t_z" value={tz} min={0} max={1.5} step={0.1} unit="s" digits={1} onInput={setTz} />
      </div>
      <div class="readouts">
        <Readout label="Czas 0–100 km/h (model)" value={t100} unit="s" digits={1} />
        <Readout label="Droga rozpędzania" value={s100} unit="m" digits={0} />
        <Readout label="Zmian biegów" value={zmiany.length} digits={0} />
        {sam.katalog?.t100 && <Readout label={`Katalog (${sam.katalog.t100Opis})`} value={sam.katalog.t100} unit="s" digits={1} />}
      </div>
      <ZrodloDanych zrodlo={sam.zrodlo} zalozenia={sam.zalozenia} />
    </div>
  );
}
