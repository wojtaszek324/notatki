// Współczynnik oporu toczenia f_t(v) ze wzorów 2.22 i 2.23 oraz siła oporu toczenia.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { linia, sx, sy, type Plot } from '../chart';
import { ftCiezarowy, ftOsobowy, G, kmhNaMs, oporToczenia } from '../../../lib/teoria-ruchu/opory';

const VMAX = 200;
export default function RollingResistance() {
  const [vkmh, setV] = useState(100);
  const [m, setM] = useState(1500);
  const fo = ftOsobowy(kmhNaMs(vkmh)), fc = ftCiezarowy(kmhNaMs(vkmh));
  const p: Plot = { L: 48, T: 22, W: 330, H: 180, xMax: VMAX, yMax: 0.04 };
  return (
    <div>
      <div class="legend">
        <span><i style={{ background: 'var(--accent)' }} />osobowy (2.22)</span>
        <span><i style={{ background: 'var(--info)' }} />ciężarowy (2.23)</span>
        <span><i style={{ background: 'var(--warn)' }} />Ford Transit z laborek: 0,0153</span>
      </div>
      <svg viewBox="0 0 400 240" role="img" aria-label="Współczynnik oporu toczenia w funkcji prędkości">
        <Axes p={p} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 0.01, 0.02, 0.03, 0.04]} xLabel="v [km/h]" yLabel="f_t" fmtY={(y) => y.toFixed(2).replace('.', ',')} />
        <polyline class="svg-fluid-line" points={linia(p, (v) => ftOsobowy(kmhNaMs(v)), 0, VMAX)} />
        <polyline class="svg-line-info" points={linia(p, (v) => ftCiezarowy(kmhNaMs(v)), 0, VMAX)} />
        <line class="svg-line-warn" stroke-dasharray="5 4" x1={p.L} x2={p.L + p.W} y1={sy(p, 0.0153)} y2={sy(p, 0.0153)} />
        <line class="svg-axis" stroke-dasharray="4 3" x1={sx(p, vkmh)} x2={sx(p, vkmh)} y1={p.T} y2={p.T + p.H} />
        <circle class="svg-dot" cx={sx(p, vkmh)} cy={sy(p, fo)} r="4" />
      </svg>
      <div class="viz-controls">
        <Slider label="Prędkość v" value={vkmh} min={0} max={VMAX} step={5} unit="km/h" onInput={setV} />
        <Slider label="Masa samochodu m" value={m} min={800} max={3500} step={50} unit="kg" onInput={setM} />
      </div>
      <div class="readouts">
        <Readout label="f_t osobowy" value={fo} digits={4} />
        <Readout label="f_t ciężarowy" value={fc} digits={4} />
        <Readout label="Opór toczenia W_t (osobowy, płasko)" value={oporToczenia(m * G, fo)} unit="N" digits={0} />
      </div>
    </div>
  );
}
