// Moc potrzebna na pokonanie oporu powietrza P(v) = ½ ρ c_x A v³ – wykres dla wybranego c_x·A.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { kmhNaMs, mocOporu, silaOporu } from '../../../lib/plyny/aero';

const RHO = 1.2; // kg/m³ – przybliżona gęstość powietrza (spoza notatek)
const VMAX = 220; // km/h
const PMAX = 120; // kW – górna granica osi

export default function DragPower() {
  const [cxA, setCxA] = useState(0.65);
  const [vkmh, setV] = useState(120);
  const P = mocOporu(RHO, cxA, kmhNaMs(vkmh)) / 1000;
  const F = silaOporu(RHO, cxA, kmhNaMs(vkmh));

  const W = 400, Hs = 252, L = 44, T = 26, Wp = 340, Hp = 190;
  const X = (kmh: number) => L + (kmh / VMAX) * Wp;
  const Y = (kw: number) => T + Hp - (kw / PMAX) * Hp; // krzywe przycina clipPath
  const curve = (c: number) => {
    const p: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const kmh = (VMAX * i) / 60;
      p.push(`${X(kmh).toFixed(1)},${Y(mocOporu(RHO, c, kmhNaMs(kmh)) / 1000).toFixed(1)}`);
    }
    return p.join(' ');
  };
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Wykres mocy oporu powietrza od prędkości">
        <defs>
          <clipPath id="drag-area">
            <rect x={L} y={T} width={Wp} height={Hp} />
          </clipPath>
        </defs>
        {[0, 50, 100, 150, 200].map((k) => (
          <g>
            <line class="svg-axis" x1={X(k)} x2={X(k)} y1={T} y2={T + Hp} />
            <text class="svg-text" x={X(k)} y={T + Hp + 14} text-anchor="middle">{k}</text>
          </g>
        ))}
        {[0, 30, 60, 90, 120].map((kw) => (
          <g>
            <line class="svg-axis" x1={L} x2={L + Wp} y1={Y(kw)} y2={Y(kw)} />
            <text class="svg-text" x={L - 4} y={Y(kw) + 4} text-anchor="end">{kw}</text>
          </g>
        ))}
        {[0.4, 0.8, 1.2].map((c) => (
          <polyline clip-path="url(#drag-area)" class="svg-wall" stroke-width="1" opacity="0.5" points={curve(c)} />
        ))}
        <polyline clip-path="url(#drag-area)" class="svg-fluid-line" stroke-width="2.5" points={curve(cxA)} />
        <line class="svg-force" stroke-width="1" stroke-dasharray="4 3" x1={X(vkmh)} x2={X(vkmh)} y1={T + Hp} y2={Y(Math.min(P, PMAX))} />
        <circle class="svg-force" cx={X(vkmh)} cy={Y(Math.min(P, PMAX))} r="5" />
        <text class="svg-text" x={L + Wp} y={T + Hp + 30} text-anchor="end">v [km/h]</text>
        <text class="svg-text" x={L} y={12}>P [kW]</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Prędkość v" value={vkmh} min={0} max={VMAX} step={5} unit="km/h" onInput={setV} />
        <Slider label="Iloczyn cₓ·A" value={cxA} min={0.3} max={1.4} step={0.01} unit="m²" digits={2} onInput={setCxA} />
      </div>
      <div class="readouts">
        <Readout label="Siła oporu" value={F} unit="N" digits={0} />
        <Readout label="Moc na opór powietrza" value={P} unit="kW" digits={1} />
        <Readout label="Moc ×2 przy prędkości" value={vkmh * Math.cbrt(2)} unit="km/h" digits={0} />
      </div>
    </div>
  );
}
