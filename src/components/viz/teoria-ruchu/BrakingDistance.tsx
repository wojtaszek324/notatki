// Przebieg prędkości przy hamowaniu (rys. 5.24): reakcja kierowcy, zwłoka układu, narastanie i pełne opóźnienie.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { ladnaSkala, linia, pole, sx, type Plot } from '../chart';
import { drogaHamowania, drogaWymaganaM1, predkoscHamowania } from '../../../lib/teoria-ruchu/hamowanie';

export default function BrakingDistance() {
  const [vKmh, setV] = useState(90);
  const [tr, setTr] = useState(0.8);
  const [ta, setTa] = useState(0.1);
  const [tn, setTn] = useState(0.2);
  const [am, setAm] = useState(7);
  const par = { v0: vKmh / 3.6, tr, ta, tn, am };
  const d = drogaHamowania(par);
  const { max: xMax, ticks: xt } = ladnaSkala(d.dt * 1.05, 5);
  const { max: yMax, ticks: yt } = ladnaSkala(vKmh, 4);
  const p: Plot = { L: 40, T: 22, W: 340, H: 170, xMax, yMax };
  const v = (t: number) => predkoscHamowania(par, t) * 3.6;
  const fazy: [number, number, string][] = [
    [0, tr, 'svg-area-muted'],
    [tr, tr + ta, 'svg-area-warn'],
    [tr + ta, tr + ta + tn, 'svg-area-info'],
    [tr + ta + tn, d.dt, 'svg-area-accent'],
  ];
  // droga bez czasu reakcji kierowcy – to porównuje się z wymaganiem dla badania typu 0
  const sUkladu = d.Sh - par.v0 * tr;
  const sWym = drogaWymaganaM1(vKmh);
  const fmt = (x: number) => x.toLocaleString('pl-PL');
  return (
    <div>
      <div class="legend">
        <span><i style={{ background: 'color-mix(in srgb, var(--text-muted) 25%, transparent)' }} />reakcja t<sub>r</sub></span>
        <span><i style={{ background: 'color-mix(in srgb, var(--warn) 30%, transparent)' }} />zwłoka t<sub>a</sub></span>
        <span><i style={{ background: 'color-mix(in srgb, var(--info) 30%, transparent)' }} />narastanie t<sub>n</sub></span>
        <span><i style={{ background: 'color-mix(in srgb, var(--accent) 30%, transparent)' }} />pełne hamowanie</span>
      </div>
      <svg viewBox="0 0 400 230" role="img" aria-label="Prędkość w czasie hamowania z podziałem na fazy">
        {fazy.map(([a, b, kl]) => b > a && <polygon class={kl} points={pole(p, () => 0, v, a, b, 40)} />)}
        <Axes p={p} xTicks={xt} yTicks={yt} xLabel="t [s]" yLabel="v [km/h]" fmtX={fmt} />
        <polyline class="svg-fluid-line" points={linia(p, v, 0, d.dt, 200)} />
        <line class="svg-line-muted" stroke-dasharray="4 4" x1={sx(p, d.dt)} x2={sx(p, d.dt)} y1={p.T} y2={p.T + p.H} />
      </svg>
      <p class="zrodlo">Pole pod wykresem v(t) to droga. Każda faza ma swój kolor.</p>
      <div class="viz-controls">
        <Slider label="Prędkość początkowa v₀" value={vKmh} min={30} max={140} step={5} unit="km/h" onInput={setV} />
        <Slider label="Czas reakcji kierowcy t_r" value={tr} min={0.3} max={2} step={0.1} unit="s" digits={1} onInput={setTr} />
        <Slider label="Czas zwłoki układu t_a" value={ta} min={0.02} max={0.5} step={0.02} unit="s" digits={2} onInput={setTa} />
        <Slider label="Czas narastania opóźnienia t_n" value={tn} min={0.1} max={0.8} step={0.05} unit="s" digits={2} onInput={setTn} />
        <Slider label="Opóźnienie ustalone a_m" value={am} min={2} max={10} step={0.5} unit="m/s²" digits={1} onInput={setAm} />
      </div>
      <div class="readouts">
        <Readout label="Droga zatrzymania S_h" value={d.Sh} unit="m" digits={1} />
        <Readout label="w tym w czasie reakcji" value={par.v0 * tr} unit="m" digits={1} />
        <Readout label="Średnie opóźnienie z drogi a_s(s)" value={d.asS} unit="m/s²" digits={2} />
        <Readout label="Średnie opóźnienie z czasu a_s(t)" value={d.asT} unit="m/s²" digits={2} />
        <Readout label="Droga bez reakcji kierowcy" value={sUkladu} unit="m" digits={1} tone={sUkladu <= sWym ? 'ok' : 'bad'} />
        <Readout label={`Wymaganie M1 przy ${vKmh} km/h`} value={sWym} unit="m" digits={1} />
      </div>
    </div>
  );
}
