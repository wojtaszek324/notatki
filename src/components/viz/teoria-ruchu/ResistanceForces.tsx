// Opory ruchu w funkcji prędkości: toczenia, wzniesienia, powietrza (skumulowane) dla wybranego pojazdu.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Picker from '../../ui/Picker';
import Axes from '../Axes';
import ZrodloDanych from './ZrodloDanych';
import { ladnaSkala, pole, sx, sy, type Plot } from '../chart';
import { G, katZProcent, kmhNaMs, oporPowietrza, oporToczenia, oporWzniesienia } from '../../../lib/teoria-ruchu/opory';
import { POJAZDY_AERO } from '../../../lib/teoria-ruchu/pojazdyAero';

const VMAX = 140;

export default function ResistanceForces() {
  const [id, setId] = useState('transit');
  const poj = POJAZDY_AERO.find((p) => p.id === id) ?? POJAZDY_AERO[0];
  const [vkmh, setV] = useState(90);
  const [q, setQ] = useState(0);
  const [cx, setCx] = useState(poj.cx);
  const wybierz = (nowy: string) => {
    setId(nowy);
    setCx(POJAZDY_AERO.find((p) => p.id === nowy)?.cx ?? cx);
  };
  const alfa = katZProcent(q);
  const f = (v: number) => (typeof poj.f === 'function' ? poj.f(kmhNaMs(v)) : poj.f);
  const Wt = (v: number) => oporToczenia(poj.m * G, f(v), alfa);
  const Ww = oporWzniesienia(poj.m, alfa);
  const Wp = (v: number) => oporPowietrza(cx, poj.A, kmhNaMs(v));
  const { max: yMax, ticks: yt } = ladnaSkala(Math.max(1000, Wt(VMAX) + Math.max(0, Ww) + Wp(VMAX)));
  const kN = yMax >= 10000;
  const p: Plot = { L: 48, T: 22, W: 330, H: 180, xMax: VMAX, yMax };
  const kl = (x: number) => Math.max(0, Math.min(yMax, x));
  const c1 = (v: number) => kl(Wt(v));
  const c2 = (v: number) => kl(Wt(v) + Ww);
  const c3 = (v: number) => kl(Wt(v) + Ww + Wp(v));
  const suma = Wt(vkmh) + Ww + Wp(vkmh);
  return (
    <div>
      <Picker
        label="Pojazd"
        value={id}
        options={POJAZDY_AERO.map((x) => ({ id: x.id, nazwa: x.nazwa }))}
        onChange={wybierz}
      />
      <div class="legend">
        <span><i style={{ background: 'color-mix(in srgb, var(--text-muted) 45%, transparent)' }} />toczenia</span>
        <span><i style={{ background: 'color-mix(in srgb, var(--info) 55%, transparent)' }} />wzniesienia</span>
        <span><i style={{ background: 'color-mix(in srgb, var(--accent) 55%, transparent)' }} />powietrza</span>
      </div>
      <svg viewBox="0 0 400 240" role="img" aria-label={`Skumulowane siły oporów ruchu w funkcji prędkości: ${poj.nazwa}`}>
        <Axes p={p} xTicks={[0, 20, 40, 60, 80, 100, 120, 140]} yTicks={yt} xLabel="v [km/h]" yLabel={kN ? "W [kN]" : "W [N]"} fmtY={(y) => String(kN ? y / 1000 : y)} />
        <polygon class="svg-area-muted" points={pole(p, () => 0, c1, 0, VMAX)} />
        <polygon class="svg-area-info" points={pole(p, c1, c2, 0, VMAX)} />
        <polygon class="svg-area-accent" points={pole(p, c2, c3, 0, VMAX)} />
        <line class="svg-axis" stroke-dasharray="4 3" x1={sx(p, vkmh)} x2={sx(p, vkmh)} y1={p.T} y2={p.T + p.H} />
        <circle class="svg-force" cx={sx(p, vkmh)} cy={sy(p, kl(suma))} r="4" />
      </svg>
      <div class="viz-controls">
        <Slider label="Prędkość v" value={vkmh} min={0} max={VMAX} step={5} unit="km/h" onInput={setV} />
        <Slider label="Wzniesienie q" value={q} min={-10} max={15} step={1} unit="%" onInput={setQ} />
        <Slider label="Współczynnik oporu c_x" value={cx} min={0.2} max={0.8} step={0.005} digits={3} onInput={setCx} />
      </div>
      <div class="readouts">
        <Readout label="Toczenia W_t" value={Wt(vkmh)} unit="N" digits={0} />
        <Readout label="Wzniesienia W_w" value={Ww} unit="N" digits={0} />
        <Readout label="Powietrza W_p" value={Wp(vkmh)} unit="N" digits={0} />
        <Readout label="Suma" value={suma} unit="N" digits={0} tone={suma < 0 ? 'warn' : undefined} />
      </div>
      <p class="zrodlo">
        {poj.klasa}: m = {poj.m.toLocaleString('pl-PL')} kg, A = {poj.A.toLocaleString('pl-PL', { maximumFractionDigits: 2 })} m²
      </p>
      <ZrodloDanych zrodlo={poj.zrodlo} zalozenia={poj.zalozenia} />
    </div>
  );
}
