// Pływający walec: zanurzenie z warunku pływania i stateczność z wysokości metacentrycznej m = Ix/Vz − a.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { walecPlywajacy } from '../../../lib/plyny/plywanie';

export default function FloatingCylinder() {
  const [ratio, setRatio] = useState(0.75); // ρc/ρ
  const [dh, setDh] = useState(1.0); // d/h
  const h = 1;
  const d = dh * h;
  const r = walecPlywajacy(d, h, ratio * 1000, 1000);

  const W = 400, Hs = 250, s = 120, water = 140;
  const cx = W / 2;
  const top = r.tonie ? water + 20 : water - (h - r.h1) * s; // y górnej podstawy
  const bottom = top + h * s;
  const half = (d * s) / 2;
  const yC = top + (h / 2) * s; // środek ciężkości (walec jednorodny)
  const yS = bottom - (r.h1 / 2) * s; // środek wyporu
  const tilt = r.tonie ? 0 : r.stateczny ? 0 : 12; // niestateczny – lekko przechylony
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Walec pływający w wodzie">
        <g transform={`rotate(${tilt} ${cx} ${water})`}>
          <rect class="svg-body" x={cx - half} y={top} width={2 * half} height={h * s} rx="3" />
          <circle class="svg-dot" cx={cx} cy={yC} r="4" />
          <text class="svg-text-strong" x={cx + 8} y={yC + 4}>C</text>
          {!r.tonie && (
            <g>
              <circle cx={cx} cy={yS} r="4" class="svg-force" />
              <text class="svg-text-strong" x={cx + 8} y={yS + 4}>S</text>
            </g>
          )}
        </g>
        <rect class="svg-fluid" x={0} y={water} width={W} height={Hs - water} />
        <line class="svg-fluid-line" x1={0} x2={W} y1={water} y2={water} />
        <text class="svg-text" x={8} y={water - 6}>zwierciadło wody</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Gęstość ciała / gęstość wody" value={ratio} min={0.1} max={1.2} step={0.01} digits={2} onInput={setRatio} />
        <Slider label="Średnica / wysokość walca d/h" value={dh} min={0.4} max={2.5} step={0.01} digits={2} onInput={setDh} />
      </div>
      <div class="readouts">
        <Readout label="Zanurzenie h₁/h" value={r.tonie ? 'tonie' : r.h1 / h} digits={2} tone={r.tonie ? 'bad' : undefined} />
        <Readout label="Wysokość metacentryczna m/h" value={r.tonie ? '–' : r.m / h} digits={3} />
        <Readout
          label="Pływanie"
          value={r.tonie ? 'ciało tonie' : r.stateczny ? 'stateczne' : 'niestateczne'}
          tone={r.tonie ? 'bad' : r.stateczny ? 'ok' : 'warn'}
        />
      </div>
    </div>
  );
}
