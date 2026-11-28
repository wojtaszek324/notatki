// Nieustalony wypływ ze zbiornika walcowego przez mały otwór: poziom h(t) i prędkość wypływu.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { czasOproznianiaWalca, poleKola, poziomWCzasie, torricelli } from '../../../lib/plyny/przeplyw';

const D = 1; // m – średnica zbiornika

export default function TankDrain() {
  const [H, setH] = useState(2);
  const [dmm, setDmm] = useState(40);
  const [mu, setMu] = useState(1);
  const [frac, setFrac] = useState(0); // t / T
  const S = poleKola(D), f = poleKola(dmm / 1000);
  const T = czasOproznianiaWalca(H, S, f, mu);
  const t = frac * T;
  const h = poziomWCzasie(H, S, f, mu, t);
  const v = torricelli(h);

  // wykres h(t)
  const W = 400, Hs = 220, px = 210, py = 30, pw = 175, ph = 145;
  const pts: string[] = [];
  for (let i = 0; i <= 50; i++) {
    const tt = (i / 50) * T;
    pts.push(`${px + (i / 50) * pw},${py + ph - (poziomWCzasie(H, S, f, mu, tt) / H) * ph}`);
  }
  // zbiornik
  const tx = 30, tw = 120, tTop = 20, tBot = 170, Hmax = 4;
  const yLvl = tBot - (h / Hmax) * (tBot - tTop);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Opróżniany zbiornik i wykres poziomu cieczy w czasie">
        <rect class="svg-fluid" x={tx} y={yLvl} width={tw} height={tBot - yLvl} />
        <line class="svg-fluid-line" x1={tx} x2={tx + tw} y1={yLvl} y2={yLvl} />
        <polyline class="svg-wall" points={`${tx},${tTop} ${tx},${tBot} ${tx + tw / 2 - 6},${tBot}`} />
        <polyline class="svg-wall" points={`${tx + tw / 2 + 6},${tBot} ${tx + tw},${tBot} ${tx + tw},${tTop}`} />
        {h > 0.001 && <path class="svg-fluid-line" d={`M${tx + tw / 2},${tBot} q 2,${20 + v * 3} ${4 + v * 2},${30 + v * 3}`} />}
        <text class="svg-text" x={tx + tw / 2} y={Hs - 6} text-anchor="middle">h = {h.toFixed(2)} m</text>
        {/* wykres */}
        <line class="svg-axis" x1={px} x2={px} y1={py} y2={py + ph} />
        <line class="svg-axis" x1={px} x2={px + pw} y1={py + ph} y2={py + ph} />
        <polyline class="svg-fluid-line" points={pts.join(' ')} />
        <circle class="svg-force" cx={px + frac * pw} cy={py + ph - (h / H) * ph} r="4" />
        <text class="svg-text" x={px - 4} y={py + 8} text-anchor="end">H</text>
        <text class="svg-text" x={px + pw} y={py + ph + 16} text-anchor="end">t → T = {T.toFixed(0)} s</text>
        <text class="svg-text" x={px + 4} y={py - 14}>poziom h(t)</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Czas t / T" value={frac} min={0} max={1} step={0.01} digits={2} onInput={setFrac} />
        <Slider label="Poziom początkowy H" value={H} min={0.5} max={4} step={0.1} unit="m" digits={1} onInput={setH} />
        <Slider label="Średnica otworu d" value={dmm} min={10} max={100} step={1} unit="mm" onInput={setDmm} />
        <Slider label="Współczynnik wydatku μ" value={mu} min={0.5} max={1} step={0.01} digits={2} onInput={setMu} />
      </div>
      <div class="readouts">
        <Readout label="Czas t" value={t} unit="s" digits={0} />
        <Readout label="Czas opróżnienia T" value={T / 60} unit="min" digits={1} />
        <Readout label="Prędkość wypływu teraz" value={torricelli(h)} unit="m/s" digits={2} />
      </div>
    </div>
  );
}
