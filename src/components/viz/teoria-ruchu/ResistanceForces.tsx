// Opory ruchu w funkcji prędkości: toczenia, wzniesienia, powietrza (skumulowane) dla Forda Transita z laborek.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { pole, sx, sy, type Plot } from '../chart';
import { G, katZProcent, kmhNaMs, oporPowietrza, oporToczenia, oporWzniesienia } from '../../../lib/teoria-ruchu/opory';

// Ford Transit z laborek (arkusz z próby wybiegu)
const M = 2700, A = 3.64, CX = 0.342, F = 0.0153;
const VMAX = 140;

export default function ResistanceForces() {
  const [vkmh, setV] = useState(90);
  const [q, setQ] = useState(0);
  const [cx, setCx] = useState(CX);
  const alfa = katZProcent(q);
  const Wt = () => oporToczenia(M * G, F, alfa);
  const Ww = () => oporWzniesienia(M, alfa);
  const Wp = (v: number) => oporPowietrza(cx, A, kmhNaMs(v));
  const szczyt = Wt() + Math.max(0, Ww()) + Wp(VMAX);
  const yMax = Math.max(2000, Math.ceil((szczyt * 1.05) / 1000) * 1000);
  const krok = yMax <= 4000 ? 1000 : 2000;
  const yt = Array.from({ length: Math.floor(yMax / krok) + 1 }, (_, i) => i * krok);
  const p: Plot = { L: 48, T: 22, W: 330, H: 180, xMax: VMAX, yMax };
  const kl = (x: number) => Math.max(0, Math.min(yMax, x));
  const c1 = (v: number) => kl(Wt());
  const c2 = (v: number) => kl(Wt() + Ww());
  const c3 = (v: number) => kl(Wt() + Ww() + Wp(v));
  const suma = Wt() + Ww() + Wp(vkmh);
  return (
    <div>
      <div class="legend">
        <span><i style={{ background: 'color-mix(in srgb, var(--text-muted) 45%, transparent)' }} />toczenia</span>
        <span><i style={{ background: 'color-mix(in srgb, var(--info) 55%, transparent)' }} />wzniesienia</span>
        <span><i style={{ background: 'color-mix(in srgb, var(--accent) 55%, transparent)' }} />powietrza</span>
      </div>
      <svg viewBox="0 0 400 240" role="img" aria-label="Skumulowane siły oporów ruchu w funkcji prędkości">
        <Axes p={p} xTicks={[0, 20, 40, 60, 80, 100, 120, 140]} yTicks={yt} xLabel="v [km/h]" yLabel="W [N]" />
        <polygon class="svg-area-muted" points={pole(p, () => 0, c1, 0, VMAX)} />
        <polygon class="svg-area-info" points={pole(p, c1, c2, 0, VMAX)} />
        <polygon class="svg-area-accent" points={pole(p, c2, c3, 0, VMAX)} />
        <line class="svg-axis" stroke-dasharray="4 3" x1={sx(p, vkmh)} x2={sx(p, vkmh)} y1={p.T} y2={p.T + p.H} />
        <circle class="svg-force" cx={sx(p, vkmh)} cy={sy(p, kl(suma))} r="4" />
      </svg>
      <div class="viz-controls">
        <Slider label="Prędkość v" value={vkmh} min={0} max={VMAX} step={5} unit="km/h" onInput={setV} />
        <Slider label="Wzniesienie q" value={q} min={-10} max={15} step={1} unit="%" onInput={setQ} />
        <Slider label="Współczynnik oporu c_x" value={cx} min={0.25} max={0.6} step={0.01} digits={2} onInput={setCx} />
      </div>
      <div class="readouts">
        <Readout label="Toczenia W_t" value={Wt()} unit="N" digits={0} />
        <Readout label="Wzniesienia W_w" value={Ww()} unit="N" digits={0} />
        <Readout label="Powietrza W_p" value={Wp(vkmh)} unit="N" digits={0} />
        <Readout label="Suma" value={suma} unit="N" digits={0} tone={suma < 0 ? 'warn' : undefined} />
      </div>
    </div>
  );
}
