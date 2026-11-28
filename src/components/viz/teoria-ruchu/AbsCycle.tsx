// Praca ABS z kryterium poślizgu względnego (rys. 5.19): prędkość auta, prędkość obwodowa koła i ciśnienie w hamulcu.
import { useMemo, useState } from 'preact/hooks';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { ladnaSkala, sx, sy, type Plot } from '../chart';
import { symulujABS } from '../../../lib/teoria-ruchu/hamowanie';
import { NAWIERZCHNIE } from '../../../lib/teoria-ruchu/przyczepnosc';

const V0 = 25; // m/s = 90 km/h

export default function AbsCycle() {
  const [id, setId] = useState('mokry');
  const [abs, setAbs] = useState(true);
  const n = NAWIERZCHNIE.find((x) => x.id === id) ?? NAWIERZCHNIE[0];
  const z = useMemo(() => symulujABS(n, { v0: V0, abs: true }), [id]);
  const bez = useMemo(() => symulujABS(n, { v0: V0, abs: false }), [id]);
  const w = abs ? z : bez;
  // pokazujemy pierwsze 1,5 s, żeby było widać pojedyncze cykle
  const T = 1.5;
  const idx = w.t.findIndex((t) => t > T);
  const k = idx < 0 ? w.t.length : idx;
  const pv: Plot = { L: 40, T: 22, W: 340, H: 140, xMax: T, yMax: 100 };
  const pp: Plot = { L: 40, T: 186, W: 340, H: 36, xMax: T, yMax: 1 };
  const pts = (arr: number[], p: Plot, sk = 1) => w.t.slice(0, k).map((t, i) => `${sx(p, t).toFixed(1)},${sy(p, arr[i] * sk).toFixed(1)}`).join(' ');
  const { ticks: xt } = ladnaSkala(T, 3);
  const fmt = (v: number) => v.toLocaleString('pl-PL');
  return (
    <div>
      <div class="seg" role="group" aria-label="Nawierzchnia">
        {NAWIERZCHNIE.map((x) => (
          <button type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.nazwa}</button>
        ))}
      </div>
      <div class="seg" role="group" aria-label="ABS">
        <button type="button" aria-pressed={abs} onClick={() => setAbs(true)}>z ABS</button>
        <button type="button" aria-pressed={!abs} onClick={() => setAbs(false)}>bez ABS</button>
      </div>
      <div class="legend">
        <span><i style={{ background: 'var(--accent)' }} />auto v<sub>s</sub></span>
        <span><i style={{ background: 'var(--warn)' }} />koło v<sub>k</sub> = rω</span>
        <span><i style={{ background: 'var(--text-muted)' }} />0,8 v<sub>s</sub></span>
        <span><i style={{ background: 'var(--info)' }} />ciśnienie p</span>
      </div>
      <svg viewBox="0 0 400 262" role="img" aria-label={`Prędkość auta i koła oraz ciśnienie w hamulcu ${abs ? 'z ABS' : 'bez ABS'}: ${n.nazwa}`}>
        <Axes p={pv} xTicks={xt} yTicks={[0, 25, 50, 75, 100]} xLabel="" yLabel="v [km/h]" fmtX={() => ''} />
        <polyline class="svg-line-muted" stroke-dasharray="5 4" points={pts(w.vs, pv, 3.6 * 0.8)} />
        <polyline class="svg-line-warn" points={pts(w.vk, pv, 3.6)} />
        <polyline class="svg-fluid-line" points={pts(w.vs, pv, 3.6)} />
        <Axes p={pp} xTicks={xt} yTicks={[0, 1]} xLabel="t [s]" yLabel="" fmtX={fmt} fmtY={(y) => (y ? 'max' : '0')} />
        <polyline class="svg-line-info" points={pts(w.p, pp)} />
        <text class="svg-text" x={pp.L + 4} y={pp.T - 3}>p</text>
      </svg>
      <div class="readouts">
        <Readout label="Droga z ABS (od 90 km/h)" value={z.s} unit="m" digits={1} tone={z.s <= bez.s ? 'ok' : 'warn'} />
        <Readout label="Droga bez ABS (koło zablokowane)" value={bez.s} unit="m" digits={1} />
        <Readout label="Różnica" value={((z.s / bez.s - 1) * 100).toLocaleString('pl-PL', { maximumFractionDigits: 0, signDisplay: 'exceptZero' })} unit="%" />
      </div>
    </div>
  );
}
