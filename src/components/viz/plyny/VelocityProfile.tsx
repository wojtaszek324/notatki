// Profil prędkości w rurze: laminarny (paraboloida z wykładu) albo turbulentny (spłaszczony, poglądowo).
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { reynolds, rodzajPrzeplywu } from '../../../lib/plyny/lepkie';

export default function VelocityProfile() {
  const [v, setV] = useState(0.05); // m/s – prędkość średnia
  const [dmm, setDmm] = useState(20);
  const [nu, setNu] = useState(1); // mm²/s
  const d = dmm / 1000;
  const Re = reynolds(v, d, nu * 1e-6);
  const rodzaj = rodzajPrzeplywu(Re);

  // kształt profilu u(r)/u_max: laminarny 1 − (r/R)², turbulentny (1 − r/R)^(1/7) – poglądowo
  const lam = (x: number) => 1 - x * x;
  const turb = (x: number) => Math.pow(Math.max(0, 1 - Math.abs(x)), 1 / 7);
  const shape = rodzaj === 'laminarny' ? lam : rodzaj === 'turbulentny' ? turb : (x: number) => 0.5 * (lam(x) + turb(x));

  const W = 400, Hs = 220, x0 = 60, len = 270, cy = 110, R = 80;
  const pts: string[] = [], arrows: { y: number; l: number }[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = -1 + (2 * i) / 40;
    pts.push(`${x0 + shape(x) * len},${cy + x * R}`);
  }
  for (let i = -4; i <= 4; i++) arrows.push({ y: cy + (i / 4.5) * R, l: shape(i / 4.5) * len });
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Profil prędkości w przekroju rury">
        <rect class="svg-fluid" x={x0 - 20} y={cy - R} width={len + 60} height={2 * R} />
        <line class="svg-wall" x1={x0 - 20} x2={x0 + len + 40} y1={cy - R} y2={cy - R} />
        <line class="svg-wall" x1={x0 - 20} x2={x0 + len + 40} y1={cy + R} y2={cy + R} />
        <line class="svg-axis" x1={x0} x2={x0} y1={cy - R} y2={cy + R} />
        {arrows.map((a) => a.l > 6 && <line class="svg-force" stroke-width="1.5" x1={x0} x2={x0 + a.l - 2} y1={a.y} y2={a.y} marker-end="url(#arr3)" />)}
        <polyline class="svg-fluid-line" stroke-width="2.5" points={pts.join(' ')} />
        <text class="svg-text-strong" x={W / 2} y={18} text-anchor="middle">przepływ {rodzaj}</text>
        <defs>
          <marker id="arr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" class="svg-force" />
          </marker>
        </defs>
      </svg>
      <div class="viz-controls">
        <Slider label="Prędkość średnia v" value={v} min={0.01} max={1} step={0.01} unit="m/s" digits={2} onInput={setV} />
        <Slider label="Średnica rury d" value={dmm} min={5} max={100} step={1} unit="mm" onInput={setDmm} />
        <Slider label="Lepkość kinematyczna ν" value={nu} min={0.5} max={100} step={0.5} unit="mm²/s" digits={1} onInput={setNu} />
      </div>
      <div class="readouts">
        <Readout label="Liczba Reynoldsa" value={Re} digits={0} tone={rodzaj === 'laminarny' ? 'ok' : rodzaj === 'turbulentny' ? 'warn' : undefined} />
        <Readout label="Rodzaj przepływu" value={rodzaj} />
        <Readout label="v_max / v_śr" value={rodzaj === 'laminarny' ? '2 (dokładnie)' : rodzaj === 'turbulentny' ? 'ok. 1,2 (poglądowo)' : '–'} />
      </div>
    </div>
  );
}
