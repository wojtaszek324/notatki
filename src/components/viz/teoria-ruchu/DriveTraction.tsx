// Reakcje na kołach i graniczne przyspieszenie z przyczepności dla napędu przedniego, tylnego i 4×4 (rozdz. 4).
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { aMaxPrzyczepnosc, progPrzodLepszy, reakcjeNaGranicy, tgWzniesieniaMax, type Naped } from '../../../lib/teoria-ruchu/przyczepnosc';

const F = 0.015; // środek zakresu 0,009–0,018 dla asfaltu w dobrym stanie (skrypt, rozdz. 2.2)
const NAPEDY: { id: Naped; nazwa: string }[] = [
  { id: 'przod', nazwa: 'przedni' },
  { id: 'tyl', nazwa: 'tylny' },
  { id: '4x4', nazwa: '4×4' },
];

export default function DriveTraction() {
  const [naped, setNaped] = useState<Naped>('przod');
  const [mu, setMu] = useState(0.8);
  const [bl, setBl] = useState(0.4);
  const [hl, setHl] = useState(0.22);
  const b = bl, c = 1 - bl, h = hl; // wszystko w ułamkach rozstawu osi l = 1
  const r = reakcjeNaGranicy(naped, mu, F, b, c, h);

  // Rysunek: auto bokiem, przód po prawej
  const X0 = 70, X1 = 330, yZ = 150; // osie: tylna X0, przednia X1
  const xS = X1 - b * (X1 - X0);
  const yS = yZ - 20 - h * 260;
  const sk = 70; // długość strzałki dla 100% G
  const strz = (x: number, val: number, kl: string) => (
    <g>
      <line class={kl} stroke-width="3" x1={x} x2={x} y1={yZ + 4 + val * sk} y2={yZ + 6} />
      <polygon class={kl} points={`${x - 5},${yZ + 12} ${x + 5},${yZ + 12} ${x},${yZ + 4}`} />
    </g>
  );
  const napedzane = naped === '4x4' ? [X0, X1] : naped === 'przod' ? [X1] : [X0];
  return (
    <div>
      <div class="seg" role="group" aria-label="Napęd">
        {NAPEDY.map((x) => (
          <button type="button" aria-pressed={x.id === naped} onClick={() => setNaped(x.id)}>napęd {x.nazwa}</button>
        ))}
      </div>
      <svg viewBox="0 0 400 250" role="img" aria-label="Reakcje na kołach przy przyspieszaniu na granicy przyczepności">
        <line class="svg-axis" x1="20" x2="380" y1={yZ} y2={yZ} />
        <path class="svg-body" d={`M ${X0 - 45} ${yZ - 22} L ${X0 - 45} ${yZ - 70} L ${X0 + 60} ${yZ - 72} L ${X0 + 110} ${yZ - 115} L ${X1 - 60} ${yZ - 115} L ${X1 - 10} ${yZ - 75} L ${X1 + 45} ${yZ - 62} L ${X1 + 45} ${yZ - 22} Z`} />
        {[X0, X1].map((x) => <circle class="svg-wall" cx={x} cy={yZ - 22} r="22" fill="var(--bg-elev-2)" />)}
        <circle class="svg-force" cx={xS} cy={yS} r="6" />
        <text class="svg-text" x={xS + 9} y={yS - 6}>S</text>
        {napedzane.map((x) => (
          <g>
            <line class="svg-line-warn" stroke-width="3" x1={x} x2={x + 40} y1={yZ + 2} y2={yZ + 2} />
            <polygon class="svg-line-warn" fill="var(--warn)" points={`${x + 40},${yZ - 3} ${x + 40},${yZ + 7} ${x + 49},${yZ + 2}`} />
          </g>
        ))}
        {strz(X0, r.Zt, 'svg-force')}
        {strz(X1, r.Zp, 'svg-force')}
        <text class="svg-text-strong" x={X0} y={yZ + 22 + r.Zt * sk} text-anchor="middle">Z<tspan font-size="9" dy="3">t</tspan><tspan dy="-3"> = {Math.round(r.Zt * 100)}% G</tspan></text>
        <text class="svg-text-strong" x={X1} y={yZ + 22 + r.Zp * sk} text-anchor="middle">Z<tspan font-size="9" dy="3">p</tspan><tspan dy="-3"> = {Math.round(r.Zp * 100)}% G</tspan></text>
        <text class="svg-text" x="200" y="20" text-anchor="middle">tył ← → przód (jazda w prawo)</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Współczynnik przyczepności μ" value={mu} min={0.1} max={1.1} step={0.05} digits={2} onInput={setMu} />
        <Slider label="Środek masy od osi przedniej b/l" value={bl} min={0.3} max={0.7} step={0.01} digits={2} onInput={setBl} />
        <Slider label="Wysokość środka masy h/l" value={hl} min={0.15} max={0.35} step={0.01} digits={2} onInput={setHl} />
      </div>
      <div class="readouts">
        {NAPEDY.map((x) => (
          <Readout
            label={`a_max, napęd ${x.nazwa}`}
            value={aMaxPrzyczepnosc(x.id, mu, F, b, c, h)}
            unit="m/s²"
            digits={2}
            tone={x.id === naped ? 'ok' : undefined}
          />
        ))}
        <Readout label="Największe wzniesienie (wybrany napęd)" value={tgWzniesieniaMax(naped, mu, F, b, c, h) * 100} unit="%" digits={0} />
        <Readout label="Przód lepszy od tyłu, gdy b/l ≤" value={progPrzodLepszy(mu, F, hl)} digits={3} />
      </div>
    </div>
  );
}
