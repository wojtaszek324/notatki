// Próba wybiegu z dużej prędkości: pomiary Forda Transita (dwa kierunki), dopasowane parabole i c_x z układu czterech równań.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { linia, sx, sy, type Plot } from '../chart';
import { dopasujParabole, opoznienieNaParaboli, rozwiazWybieg } from '../../../lib/teoria-ruchu/laboratorium';
import { WYBIEG_AB, WYBIEG_BA } from '../../../lib/teoria-ruchu/transitWybieg';

const TRANSIT = { m: 2700, delta: 1.025, F: 3.64 };
const pAB = dopasujParabole(WYBIEG_AB.map((x) => x[0]), WYBIEG_AB.map((x) => x[1] / 3.6));
const pBA = dopasujParabole(WYBIEG_BA.map((x) => x[0]), WYBIEG_BA.map((x) => x[1] / 3.6));
const vPar = (p: number[], t: number) => p[0] * t * t + p[1] * t + p[2];

export default function CoastDown() {
  const [v1, setV1] = useState(27);
  const [v2, setV2] = useState(13);
  const o = [opoznienieNaParaboli(pAB, v1), opoznienieNaParaboli(pAB, v2), opoznienieNaParaboli(pBA, v1), opoznienieNaParaboli(pBA, v2)];
  const r = rozwiazWybieg({ ...TRANSIT, v1, v2, b1: o[0].b, b2: o[1].b, b1p: o[2].b, b2p: o[3].b });
  const p: Plot = { L: 40, T: 22, W: 340, H: 180, xMax: 65, yMax: 100, yMin: 30 };
  const pts = (d: [number, number][]) => d.map(([t, v]) => `${sx(p, t).toFixed(1)},${sy(p, v).toFixed(1)}`).join(' ');
  const fmt = (x: number) => x.toLocaleString('pl-PL');
  const f3 = (x: number) => x.toLocaleString('pl-PL', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  return (
    <div>
      <div class="legend">
        <span><i style={{ background: 'var(--accent)' }} />kierunek AB</span>
        <span><i style={{ background: 'var(--warn)' }} />kierunek BA</span>
        <span><i style={{ background: 'var(--text-muted)' }} />parabola dopasowana</span>
      </div>
      <svg viewBox="0 0 400 240" role="img" aria-label="Prędkość w czasie wybiegu Forda Transita w dwóch kierunkach">
        <Axes p={p} xTicks={[0, 10, 20, 30, 40, 50, 60]} yTicks={[30, 50, 70, 90]} xLabel="t [s]" yLabel="v [km/h]" fmtY={fmt} />
        <polyline class="svg-fluid-line" points={pts(WYBIEG_AB)} />
        <polyline class="svg-line-warn" points={pts(WYBIEG_BA)} />
        <polyline class="svg-line-muted" stroke-dasharray="5 4" points={linia(p, (t) => vPar(pAB, t) * 3.6, 0, 62.5)} />
        <polyline class="svg-line-muted" stroke-dasharray="5 4" points={linia(p, (t) => vPar(pBA, t) * 3.6, 0, 59.5)} />
        {[v1, v2].map((v) => (
          <line class="svg-axis" stroke-dasharray="3 3" x1={p.L} x2={p.L + p.W} y1={sy(p, v * 3.6)} y2={sy(p, v * 3.6)} />
        ))}
        {o.map((x, i) => (
          <circle class={i < 2 ? 'svg-dot' : 'svg-force'} cx={sx(p, Math.max(0, x.t))} cy={sy(p, (i % 2 ? v2 : v1) * 3.6)} r="4" />
        ))}
      </svg>
      <div class="viz-controls">
        <Slider label="Duża prędkość v₁" value={v1} min={22} max={27} step={0.5} unit="m/s" digits={1} onInput={setV1} />
        <Slider label="Mała prędkość v₂" value={v2} min={12} max={17} step={0.5} unit="m/s" digits={1} onInput={setV2} />
      </div>
      <div class="readouts">
        <Readout label="Opóźnienia AB: b₁, b₂" value={`${f3(o[0].b)}; ${f3(o[1].b)}`} unit="m/s²" />
        <Readout label="Opóźnienia BA: b₁′, b₂′" value={`${f3(o[2].b)}; ${f3(o[3].b)}`} unit="m/s²" />
        <Readout label="Współczynnik oporu powietrza c_x" value={r.cx} digits={3} tone="ok" />
        <Readout label="Opór toczenia f" value={r.f} digits={4} />
        <Readout label="Nachylenie odcinka α" value={r.alfaStopnie} unit="°" digits={2} />
        <Readout label="Prędkość wiatru w" value={r.w} unit="m/s" digits={2} />
      </div>
    </div>
  );
}
