// Współczynniki sił stycznych k_p i k_t przy hamowaniu ze stałym rozdziałem sił (rys. 5.4–5.5): która oś blokuje się pierwsza.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { linia, sx, sy, type Plot } from '../chart';
import { blokowanie, k0, kp, kt } from '../../../lib/teoria-ruchu/hamowanie';

export default function BrakeSplit() {
  const [phi, setPhi] = useState(0.75);
  const [bl, setBl] = useState(0.4);
  const [hl, setHl] = useState(0.22);
  const [mu, setMu] = useState(0.5);
  const b = bl, c = 1 - bl, h = hl;
  const p: Plot = { L: 40, T: 22, W: 340, H: 180, xMax: 1, yMax: 1.2 };
  const x0 = k0(phi, c, h);
  const r = blokowanie(mu, phi, b, c, h);
  const zKt = Math.min(1, (b / h) * 0.98); // k_t → ∞ gdy tył całkiem się odciąża
  const fmt = (v: number) => v.toLocaleString('pl-PL');
  return (
    <div>
      <div class="legend">
        <span><i style={{ background: 'var(--accent)' }} />oś przednia k<sub>p</sub></span>
        <span><i style={{ background: 'var(--warn)' }} />oś tylna k<sub>t</sub></span>
        <span><i style={{ background: 'var(--info)' }} />przyczepność μ</span>
      </div>
      <svg viewBox="0 0 400 240" role="img" aria-label="Współczynniki sił stycznych osi przy hamowaniu w funkcji intensywności hamowania">
        <defs><clipPath id="bs-clip"><rect x={p.L} y={p.T} width={p.W} height={p.H} /></clipPath></defs>
        <Axes p={p} xTicks={[0, 0.2, 0.4, 0.6, 0.8, 1]} yTicks={[0, 0.2, 0.4, 0.6, 0.8, 1, 1.2]} xLabel="intensywność z = a/g" yLabel="k" fmtX={fmt} fmtY={fmt} />
        <g clip-path="url(#bs-clip)">
          <polyline class="svg-line-muted" stroke-dasharray="4 4" points={linia(p, (z) => z, 0, 1, 2)} />
          <line class="svg-line-info" stroke-dasharray="6 4" x1={p.L} x2={p.L + p.W} y1={sy(p, mu)} y2={sy(p, mu)} />
          <polyline class="svg-line-warn" points={linia(p, (z) => kt(z, phi, b, c, h), 0, zKt, 120)} />
          <polyline class="svg-fluid-line" points={linia(p, (z) => kp(z, phi, b, c, h), 0, 1, 120)} />
          {x0 > 0 && x0 < 1 && <circle class="svg-dot" cx={sx(p, x0)} cy={sy(p, x0)} r="4" />}
          {r.z < 1 && <circle class="svg-force" cx={sx(p, r.z)} cy={sy(p, mu)} r="5" />}
        </g>
        {x0 > 0 && x0 < 1 && <text class="svg-text" x={sx(p, x0) + 6} y={sy(p, x0) + 14}>k₀</text>}
        <text class="svg-text" x={sx(p, 0.97)} y={sy(p, 0.97) + 14} text-anchor="end">k = z</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Rozdział sił φ = H_p / H" value={phi} min={0.5} max={0.9} step={0.01} digits={2} onInput={setPhi} />
        <Slider label="Współczynnik przyczepności μ" value={mu} min={0.1} max={1.1} step={0.05} digits={2} onInput={setMu} />
        <Slider label="Środek masy od osi przedniej b/l" value={bl} min={0.3} max={0.6} step={0.01} digits={2} onInput={setBl} />
        <Slider label="Wysokość środka masy h/l" value={hl} min={0.15} max={0.35} step={0.01} digits={2} onInput={setHl} />
      </div>
      <div class="readouts">
        <Readout label="Punkt k₀ (obie osie naraz)" value={x0 > 0 ? x0 : 'brak'} digits={2} />
        <Readout label="Pierwsza blokuje się oś" value={r.pierwsza === 'przód' ? 'przednia' : r.pierwsza === 'tył' ? 'tylna' : 'obie'} tone={r.pierwsza === 'tył' ? 'bad' : 'ok'} />
        <Readout label="Największe z bez blokowania" value={r.z} digits={2} />
        <Readout label="Wykorzystanie przyczepności ε = z/μ" value={r.eps * 100} unit="%" digits={0} />
      </div>
    </div>
  );
}
