// Rozkład ciśnienia na pionowej ścianie zbiornika i wypadkowy napór N w środku naporu.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { naporProstokat } from '../../../lib/plyny/napor';
import { cisnienieHydrostatyczne } from '../../../lib/plyny/statyka';

const HW = 4; // m – wysokość ściany

export default function WallPressure() {
  const [h, setH] = useState(3);
  const [b, setB] = useState(1);
  const rho = 1000;
  const { N, zA } = naporProstokat(rho, h, b);
  const pMax = cisnienieHydrostatyczne(rho, h);

  const W = 400, Hs = 250, s = 52, base = 228, wallX = 230;
  const y = (z: number) => base - z * s; // z od dna w górę
  const surf = y(h);
  const pScale = 110 / cisnienieHydrostatyczne(rho, HW); // px na Pa (max szer. 110 px)
  const yA = surf + zA * s;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Trójkątny rozkład ciśnienia na ścianie zbiornika">
        <rect class="svg-fluid" x={20} y={surf} width={wallX - 20} height={base - surf} />
        <line class="svg-fluid-line" x1={20} x2={wallX} y1={surf} y2={surf} />
        <line class="svg-wall" x1={wallX} x2={wallX} y1={y(HW)} y2={base} />
        <line class="svg-wall" x1={14} x2={wallX} y1={base} y2={base} />
        {/* trójkąt ciśnienia po suchej stronie ściany */}
        <polygon class="svg-pressure" points={`${wallX},${surf} ${wallX},${base} ${wallX + pMax * pScale},${base}`} />
        {[0.25, 0.5, 0.75].map((f) => {
          const yy = surf + f * (base - surf);
          return <line class="svg-force" stroke-width="1.2" x1={wallX + pMax * f * pScale} x2={wallX + 4} y1={yy} y2={yy} marker-end="url(#arr2)" />;
        })}
        {h > 0.05 && (
          <g>
            <line class="svg-force" x1={wallX - 70} x2={wallX - 6} y1={yA} y2={yA} marker-end="url(#arr2)" />
            <text class="svg-text-strong" x={wallX - 74} y={yA + 4} text-anchor="end">N</text>
            <text class="svg-text" x={wallX - 74} y={yA + 20} text-anchor="end">środek naporu</text>
          </g>
        )}
        <text class="svg-text" x={wallX + pMax * pScale + 4} y={base - 4}>p = ρgh</text>
        <defs>
          <marker id="arr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" class="svg-force" />
          </marker>
        </defs>
      </svg>
      <div class="viz-controls">
        <Slider label="Poziom wody h" value={h} min={0} max={HW} step={0.05} unit="m" digits={2} onInput={setH} />
        <Slider label="Szerokość ściany b" value={b} min={0.5} max={5} step={0.1} unit="m" digits={1} onInput={setB} />
      </div>
      <div class="readouts">
        <Readout label="Napór N" value={N / 1000} unit="kN" digits={1} />
        <Readout label="Głębokość środka naporu" value={zA} unit="m" digits={2} />
        <Readout label="Ciśnienie przy dnie" value={pMax / 1000} unit="kPa" digits={1} />
      </div>
    </div>
  );
}
