// Zwężka Venturiego: prędkość i ciśnienie wzdłuż osi, piezometry i linia energii (płyn doskonały).
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { G } from '../../../lib/plyny/statyka';
import { predkoscZQ } from '../../../lib/plyny/przeplyw';

const D1 = 0.2; // m

export default function VenturiTube() {
  const [ratio, setRatio] = useState(0.5);
  const [Qh, setQh] = useState(360);
  const [h1, setH1] = useState(10); // p1/γ – wysokość ciśnienia na wlocie [m]
  const Q = Qh / 3600;

  // geometria: wlot, konfuzor, gardziel, dyfuzor, wylot
  const W = 400, Hs = 280, axisY = 230, r1 = 26;
  const xs = [0, 110, 160, 210, 300, 400];
  const rAt = (x: number) => {
    const r2 = r1 * ratio;
    if (x <= xs[1]) return r1;
    if (x <= xs[2]) return r1 + (r2 - r1) * ((x - xs[1]) / (xs[2] - xs[1]));
    if (x <= xs[3]) return r2;
    if (x <= xs[4]) return r2 + (r1 - r2) * ((x - xs[3]) / (xs[4] - xs[3]));
    return r1;
  };
  const dAt = (x: number) => D1 * (rAt(x) / r1);
  const v = (x: number) => predkoscZQ(Q, dAt(x));
  const hv1 = v(0) ** 2 / (2 * G);
  const E = h1 + hv1; // linia energii (stała dla płynu doskonałego)
  const hp = (x: number) => E - v(x) ** 2 / (2 * G);
  const hpMin = hp(185);
  const scale = Math.min(18, 170 / Math.max(E, 1)); // px na metr słupa
  const yOf = (h: number) => axisY - r1 - 6 - h * scale;

  const top: string[] = [], bot: string[] = [], piezo: string[] = [];
  for (let x = 0; x <= W; x += 5) {
    top.push(`${x},${axisY - rAt(x)}`);
    bot.push(`${x},${axisY + rAt(x)}`);
    piezo.push(`${x},${yOf(hp(x))}`);
  }
  const tubes = [55, 185, 355];
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Zwężka Venturiego z piezometrami i linią energii">
        <polygon class="svg-fluid" points={`${top.join(' ')} ${bot.slice().reverse().join(' ')}`} />
        <polyline class="svg-wall" points={top.join(' ')} />
        <polyline class="svg-wall" points={bot.join(' ')} />
        {tubes.map((x) => {
          const hy = yOf(Math.max(hp(x), 0));
          return (
            <g>
              <rect x={x - 4} y={Math.min(hy, axisY - rAt(x))} width="8" height={Math.max(0, axisY - rAt(x) - hy)} class="svg-fluid" />
              <line class="svg-wall" stroke-width="1.2" x1={x - 5} x2={x - 5} y1={yOf(E) - 8} y2={axisY - rAt(x)} />
              <line class="svg-wall" stroke-width="1.2" x1={x + 5} x2={x + 5} y1={yOf(E) - 8} y2={axisY - rAt(x)} />
            </g>
          );
        })}
        <line x1={0} x2={W} y1={yOf(E)} y2={yOf(E)} class="svg-force" stroke-width="1.5" stroke-dasharray="6 4" />
        <text class="svg-text" x={4} y={yOf(E) - 6}>linia energii</text>
        <polyline points={piezo.join(' ')} class="svg-fluid-line" stroke-dasharray="3 3" />
        <text class="svg-text" x={W - 4} y={yOf(hp(W)) + 14} text-anchor="end">linia ciśnień</text>
        <text class="svg-text-strong" x={185} y={Hs - 6} text-anchor="middle">v₂ = {v(185).toFixed(1)} m/s</text>
        <text class="svg-text-strong" x={55} y={Hs - 6} text-anchor="middle">v₁ = {v(0).toFixed(1)} m/s</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Przewężenie d₂/d₁" value={ratio} min={0.3} max={1} step={0.01} digits={2} onInput={setRatio} />
        <Slider label="Strumień Q" value={Qh} min={50} max={500} step={10} unit="m³/h" onInput={setQh} />
        <Slider label="Wysokość ciśnienia na wlocie p₁/γ" value={h1} min={2} max={15} step={0.1} unit="m" digits={1} onInput={setH1} />
      </div>
      <div class="readouts">
        <Readout label="Spadek ciśnienia Δp" value={((h1 - hpMin) * 1000 * G) / 1000} unit="kPa" digits={1} />
        <Readout label="p₂/γ w gardzieli" value={hpMin} unit="m" digits={2} tone={hpMin < 0 ? 'bad' : undefined} />
        <Readout label="Stan" value={hpMin < 0 ? 'podciśnienie w gardzieli' : 'OK'} tone={hpMin < 0 ? 'warn' : 'ok'} />
      </div>
    </div>
  );
}
