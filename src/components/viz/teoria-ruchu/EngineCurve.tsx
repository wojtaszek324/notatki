// Charakterystyka zewnętrzna silnika z formuły Hahna: M(ω) i N(ω), współczynniki elastyczności.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { linia, sx, sy, type Plot } from '../chart';
import { elastycznoscMomentu, elastycznoscPredkosci, eHahna, moc, momentHahn } from '../../../lib/teoria-ruchu/silnik';

// Dane z rys. 1.5a i 1.5b skryptu
const SILNIKI = {
  ZI: { nazwa: 'ZI (rys. 1.5a)', NN: 37000, wN: 365, MM: 127, wM: 215 },
  ZS: { nazwa: 'ZS (rys. 1.5b)', NN: 57500, wN: 240, MM: 255, wM: 170 },
} as const;
type Typ = keyof typeof SILNIKI;

export default function EngineCurve() {
  const [typ, setTyp] = useState<Typ>('ZI');
  const s = SILNIKI[typ];
  const [frac, setFrac] = useState(0.8); // ω / ω_N
  const MN = s.NN / s.wN;
  const M = (w: number) => momentHahn(w, s.MM, MN, s.wM, s.wN);
  const w0 = 0.25 * s.wN, w1 = 1.1 * s.wN;
  const w = frac * s.wN;
  const eM = elastycznoscMomentu(s.MM, MN), eW = elastycznoscPredkosci(s.wM, s.wN);

  const Mmax = Math.ceil((s.MM * 1.15) / 40) * 40;
  const Nmax = Math.ceil(s.NN / 10000) * 10; // kW
  const pM: Plot = { L: 40, T: 22, W: 320, H: 190, xMin: 0, xMax: w1, yMax: Mmax };
  const pN: Plot = { ...pM, yMax: Nmax };
  const xt = typ === 'ZI' ? [0, 100, 200, 300, 400] : [0, 50, 100, 150, 200, 250];
  const yt = [0, 0.25, 0.5, 0.75, 1].map((k) => k * Mmax);
  return (
    <div>
      <div class="seg" role="group" aria-label="Rodzaj silnika">
        {(Object.keys(SILNIKI) as Typ[]).map((k) => (
          <button type="button" aria-pressed={k === typ} onClick={() => setTyp(k)}>{SILNIKI[k].nazwa}</button>
        ))}
      </div>
      <div class="legend">
        <span><i style={{ background: 'var(--accent)' }} />moment M [Nm], oś lewa</span>
        <span><i style={{ background: 'var(--warn)' }} />moc N [kW], oś prawa</span>
      </div>
      <svg viewBox="0 0 400 250" role="img" aria-label="Charakterystyka zewnętrzna silnika: moment i moc od prędkości kątowej">
        <Axes p={pM} xTicks={xt} yTicks={yt} xLabel="ω [rad/s]" yLabel="M [Nm]" fmtY={(y) => y.toFixed(0)} />
        {[0, 0.25, 0.5, 0.75, 1].map((k) => (
          <text class="svg-text" x={pN.L + pN.W + 4} y={sy(pN, k * Nmax) + 4}>{(k * Nmax).toFixed(0)}</text>
        ))}
        <polyline class="svg-fluid-line" points={linia(pM, M, w0, w1)} />
        <polyline class="svg-line-warn" points={linia(pN, (x) => moc(M(x), x) / 1000, w0, w1)} />
        <line class="svg-axis" stroke-dasharray="4 3" x1={sx(pM, s.wM)} x2={sx(pM, s.wM)} y1={pM.T} y2={pM.T + pM.H} />
        <line class="svg-axis" stroke-dasharray="4 3" x1={sx(pM, s.wN)} x2={sx(pM, s.wN)} y1={pM.T} y2={pM.T + pM.H} />
        <text class="svg-text" x={sx(pM, s.wM) + 3} y={pM.T + pM.H - 6}>ω<tspan dy="3" font-size="9">M</tspan></text>
        <text class="svg-text" x={sx(pM, s.wN) + 3} y={pM.T + pM.H - 6}>ω<tspan dy="3" font-size="9">N</tspan></text>
        <circle class="svg-dot" cx={sx(pM, w)} cy={sy(pM, M(w))} r="4" />
        <circle class="svg-force" cx={sx(pN, w)} cy={sy(pN, moc(M(w), w) / 1000)} r="4" />
        <text class="svg-text" x={pN.L + pN.W + 4} y={pN.T - 10} text-anchor="end">N [kW]</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Prędkość kątowa ω / ω_N" value={frac} min={0.25} max={1.1} step={0.01} digits={2} onInput={setFrac} />
      </div>
      <div class="readouts">
        <Readout label="ω" value={w} unit="rad/s" digits={0} />
        <Readout label="obroty" value={(w * 30) / Math.PI} unit="obr/min" digits={0} />
        <Readout label="Moment M" value={M(w)} unit="Nm" digits={0} />
        <Readout label="Moc N" value={moc(M(w), w) / 1000} unit="kW" digits={1} />
        <Readout label="e_M = M_M / M_N" value={eM} digits={2} />
        <Readout label="e_ω = ω_M / ω_N" value={eW} digits={2} />
        <Readout label="e_H = (3 − e_ω)/2" value={eHahna(eW)} digits={2} tone={Math.abs(eHahna(eW) - eM) < 0.1 ? 'ok' : 'warn'} />
      </div>
    </div>
  );
}
