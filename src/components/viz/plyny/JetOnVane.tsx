// Siła strugi na nieruchomą łopatkę odchylającą strugę o kąt β (zasada pędu).
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { silaStrugi } from '../../../lib/plyny/aero';
import { predkoscZQ } from '../../../lib/plyny/przeplyw';

export default function JetOnVane() {
  const [beta, setBeta] = useState(90);
  const [Qlmin, setQ] = useState(8);
  const [dmm, setD] = useState(1.5);
  const Q = Qlmin / 1000 / 60;
  const v = predkoscZQ(Q, dmm / 1000);
  const F = silaStrugi(1000, Q, v, beta);

  const W = 400, Hs = 220, cx = 250, cy = 110, R = 60;
  const b = (beta * Math.PI) / 180;
  // struga dochodzi z lewej poziomo, łopatka zakręca ją o β (łuk), wylot pod kątem β od kierunku wlotu
  const startA = Math.PI; // punkt wejścia na łuku (lewa strona)
  const arc: string[] = [];
  for (let i = 0; i <= 30; i++) {
    const a = startA - (b * i) / 30; // obrót w lewo (w górę ekranu ↔ odbicie do tyłu przy 180°)
    arc.push(`${cx + R * Math.cos(a) + R},${cy - R * Math.sin(a)}`);
  }
  const end = arc[arc.length - 1].split(',').map(Number);
  const ox = Math.cos(b), oy = -Math.sin(b);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Struga cieczy odchylana przez łopatkę">
        <line class="svg-fluid-line" stroke-width="6" x1={30} x2={cx} y1={cy} y2={cy} />
        <polyline class="svg-fluid-line" stroke-width="6" points={arc.join(' ')} />
        <line class="svg-fluid-line" stroke-width="6" x1={end[0]} y1={end[1]} x2={end[0] + 70 * ox} y2={end[1] + 70 * oy} />
        <polyline class="svg-wall" stroke-width="4" points={arc.map((p) => { const [x, y] = p.split(',').map(Number); const dx = x - (cx + R), dy = y - cy; const k = (R + 7) / R; return `${cx + R + dx * k},${cy + dy * k}`; }).join(' ')} />
        <line class="svg-force" x1={cx} y1={cy + 50} x2={cx + Math.min(110, 4 + F * 4)} y2={cy + 50} marker-end="url(#arr4)" />
        <text class="svg-text-strong" x={cx} y={cy + 72}>F = {F.toFixed(1)} N</text>
        <text class="svg-text" x={30} y={cy - 10}>v = {v.toFixed(1)} m/s</text>
        <text class="svg-text" x={20} y={Hs - 8}>kąt odchylenia β = {beta}°</text>
        <defs>
          <marker id="arr4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" class="svg-force" />
          </marker>
        </defs>
      </svg>
      <div class="viz-controls">
        <Slider label="Kąt odchylenia strugi β" value={beta} min={0} max={180} step={1} unit="°" onInput={setBeta} />
        <Slider label="Strumień Q" value={Qlmin} min={1} max={20} step={0.5} unit="l/min" digits={1} onInput={setQ} />
        <Slider label="Średnica dyszy d" value={dmm} min={0.8} max={5} step={0.1} unit="mm" digits={1} onInput={setD} />
      </div>
      <div class="readouts">
        <Readout label="Siła w kierunku strugi" value={F} unit="N" digits={1} />
        <Readout label="Prędkość strugi" value={v} unit="m/s" digits={1} />
      </div>
    </div>
  );
}
