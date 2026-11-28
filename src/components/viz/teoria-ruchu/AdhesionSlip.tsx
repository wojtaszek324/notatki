// Współczynnik przyczepności w funkcji poślizgu (rys. 3.5 i 3.8 skryptu) z zakresem pracy ABS.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { linia, sx, sy, type Plot } from '../chart';
import { muX, muYPogladowo, NAWIERZCHNIE, ZAKRES_ABS } from '../../../lib/teoria-ruchu/przyczepnosc';

export default function AdhesionSlip() {
  const [id, setId] = useState('suchy');
  const [s, setS] = useState(20);
  const n = NAWIERZCHNIE.find((x) => x.id === id) ?? NAWIERZCHNIE[0];
  const p: Plot = { L: 40, T: 16, W: 340, H: 190, xMax: 100, yMax: 1.2 };
  const mx = muX(n, s / 100);
  return (
    <div>
      <div class="seg" role="group" aria-label="Nawierzchnia">
        {NAWIERZCHNIE.map((x) => (
          <button type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.nazwa}</button>
        ))}
      </div>
      <div class="legend">
        <span><i style={{ background: 'var(--accent)' }} />wzdłużny μ<sub>x</sub></span>
        <span><i style={{ background: 'var(--warn)' }} />boczny μ<sub>y</sub> (poglądowo)</span>
        <span><i style={{ background: 'color-mix(in srgb, var(--accent) 20%, transparent)' }} />zakres ABS</span>
      </div>
      <svg viewBox="0 0 400 236" role="img" aria-label={`Współczynnik przyczepności w funkcji poślizgu: ${n.nazwa}`}>
        <rect class="svg-band" x={sx(p, ZAKRES_ABS[0] * 100)} y={p.T} width={sx(p, ZAKRES_ABS[1] * 100) - sx(p, ZAKRES_ABS[0] * 100)} height={p.H} />
        <Axes p={p} xTicks={[0, 20, 40, 60, 80, 100]} yTicks={[0, 0.2, 0.4, 0.6, 0.8, 1, 1.2]} xLabel="poślizg s [%]" yLabel="μ" fmtY={(y) => y.toLocaleString('pl-PL')} />
        {NAWIERZCHNIE.filter((x) => x.id !== id).map((x) => (
          <polyline class="svg-line-muted" points={linia(p, (v) => muX(x, v / 100), 0, 100, 80)} />
        ))}
        <polyline class="svg-line-warn" stroke-dasharray="5 4" points={linia(p, (v) => muYPogladowo(n, v / 100), 0, 100, 80)} />
        <polyline class="svg-fluid-line" points={linia(p, (v) => muX(n, v / 100), 0, 100, 80)} />
        <text class="svg-text" x={sx(p, (ZAKRES_ABS[0] + ZAKRES_ABS[1]) * 50)} y={p.T + 12} text-anchor="middle">ABS</text>
        <circle class="svg-force" cx={sx(p, s)} cy={sy(p, mx)} r="4.5" />
      </svg>
      <div class="viz-controls">
        <Slider label="Poślizg s" value={s} min={0} max={100} step={1} unit="%" onInput={setS} />
      </div>
      <div class="readouts">
        <Readout label="μ_x przy tym poślizgu" value={mx} digits={2} />
        <Readout label="Szczyt μ (przylgowy)" value={n.mp} digits={2} />
        <Readout label="Koło zablokowane (s = 100%)" value={n.m1} digits={2} />
        <Readout label="Zysk z trzymania szczytu" value={(n.mp / n.m1 - 1) * 100} unit="%" digits={0} tone={n.mp > n.m1 ? 'ok' : undefined} />
      </div>
    </div>
  );
}
