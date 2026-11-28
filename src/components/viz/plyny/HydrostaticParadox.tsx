// Paradoks hydrostatyczny: trzy naczynia o różnych kształtach, ten sam poziom cieczy
// i to samo dno → ten sam napór na dno N = γ h S.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { cisnienieHydrostatyczne } from '../../../lib/plyny/statyka';

export default function HydrostaticParadox() {
  const [h, setH] = useState(1.5); // m
  const [rho, setRho] = useState(1000); // kg/m³
  const S = 0.1; // m² – pole dna, takie samo w każdym naczyniu
  const p = cisnienieHydrostatyczne(rho, h);
  const N = p * S;

  const W = 420, Hs = 240, base = 200, scale = 70; // px na metr
  const lvl = base - h * scale;
  const vessels = [
    { x: 20, top: 40, bot: 40, label: 'walec' }, // prostokąt
    { x: 160, top: 100, bot: 40, label: 'rozszerzone' },
    { x: 300, top: 14, bot: 40, label: 'zwężone' },
  ];
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Trzy naczynia o różnym kształcie z tym samym poziomem cieczy">
        {vessels.map((v) => {
          const cx = v.x + 50;
          const topY = base - 2.6 * scale;
          // ściany: od dna (szer. bot) do góry (szer. top)
          const xl = (y: number) => cx - (v.bot / 2 + ((v.top - v.bot) / 2) * ((base - y) / (base - topY)));
          const xr = (y: number) => 2 * cx - xl(y);
          return (
            <g key={v.label}>
              <polygon class="svg-fluid" points={`${xl(base)},${base} ${xr(base)},${base} ${xr(lvl)},${lvl} ${xl(lvl)},${lvl}`} />
              <line class="svg-fluid-line" x1={xl(lvl)} y1={lvl} x2={xr(lvl)} y2={lvl} />
              <polyline class="svg-wall" points={`${xl(topY)},${topY} ${xl(base)},${base} ${xr(base)},${base} ${xr(topY)},${topY}`} />
              <line class="svg-force" x1={cx} y1={base + 2} x2={cx} y2={base + 16} marker-end="url(#arrow)" />
              <text class="svg-text" x={cx} y={Hs - 4} text-anchor="middle">{v.label}</text>
            </g>
          );
        })}
        <line class="svg-axis" x1={8} x2={W - 8} y1={lvl} y2={lvl} stroke-dasharray="4 4" />
        <text class="svg-text" x={W - 10} y={lvl - 6} text-anchor="end">h = {h.toFixed(2)} m</text>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" class="svg-force" />
          </marker>
        </defs>
      </svg>
      <div class="viz-controls">
        <Slider label="Wysokość cieczy h" value={h} min={0.2} max={2.5} step={0.05} unit="m" digits={2} onInput={setH} />
        <Slider label="Gęstość cieczy ρ" value={rho} min={600} max={1600} step={10} unit="kg/m³" onInput={setRho} />
      </div>
      <div class="readouts">
        <Readout label="Ciśnienie na dnie (nad pb)" value={p / 1000} unit="kPa" />
        <Readout label="Napór na dno (S = 0,1 m²)" value={N} unit="N" digits={0} />
      </div>
    </div>
  );
}
