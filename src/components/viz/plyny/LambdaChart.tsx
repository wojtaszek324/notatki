// Wykres λ(Re) jak u Nikuradse: zakres laminarny 64/Re, turbulentny ze wzoru Colebrooka-White'a dla kilku ε.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { lambda, lambdaColebrook, lambdaLaminarna, rodzajPrzeplywu, RE_KR_I, RE_KR_II } from '../../../lib/plyny/lepkie';

const EPS = [0, 0.001, 0.004, 0.0163, 0.033];

export default function LambdaChart() {
  const [logRe, setLogRe] = useState(4.5);
  const [epsPct, setEpsPct] = useState(0.4); // ε w %
  const Re = 10 ** logRe;
  const eps = epsPct / 100;
  const rodzaj = rodzajPrzeplywu(Re);
  const lam = lambda(Re, eps);

  const W = 400, Hs = 250, L = 46, T = 14, Wp = 340, Hp = 200;
  const xmin = 2.5, xmax = 7, ymin = Math.log10(0.008), ymax = Math.log10(0.1);
  const X = (lr: number) => L + ((lr - xmin) / (xmax - xmin)) * Wp;
  const Y = (l: number) => T + (1 - (Math.log10(l) - ymin) / (ymax - ymin)) * Hp;
  const line = (f: (re: number) => number, a: number, b: number) => {
    const p: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const lr = a + ((b - a) * i) / 60;
      p.push(`${X(lr).toFixed(1)},${Y(f(10 ** lr)).toFixed(1)}`);
    }
    return p.join(' ');
  };
  const lt = Math.log10(RE_KR_II);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Wykres współczynnika strat λ od liczby Reynoldsa">
        <defs>
          <clipPath id="plot-area">
            <rect x={L} y={T} width={Wp} height={Hp} />
          </clipPath>
        </defs>
        <rect x={X(Math.log10(RE_KR_I))} y={T} width={X(lt) - X(Math.log10(RE_KR_I))} height={Hp} style={{ fill: 'var(--warn-soft)' }} />
        {[3, 4, 5, 6, 7].map((k) => (
          <g>
            <line class="svg-axis" x1={X(k)} x2={X(k)} y1={T} y2={T + Hp} />
            <text class="svg-text" x={X(k)} y={T + Hp + 14} text-anchor="middle">10{['³', '⁴', '⁵', '⁶', '⁷'][k - 3]}</text>
          </g>
        ))}
        {[0.01, 0.02, 0.04, 0.08].map((l) => (
          <g>
            <line class="svg-axis" x1={L} x2={L + Wp} y1={Y(l)} y2={Y(l)} />
            <text class="svg-text" x={L - 4} y={Y(l) + 4} text-anchor="end">{String(l).replace('.', ',')}</text>
          </g>
        ))}
        <polyline clip-path="url(#plot-area)" class="svg-fluid-line" points={line(lambdaLaminarna, xmin, Math.log10(RE_KR_I) + 0.15)} />
        {EPS.map((e) => (
          <polyline class="svg-wall" stroke-width="1.2" opacity={Math.abs(e - eps) < 1e-9 ? 1 : 0.55} points={line((re) => lambdaColebrook(re, e), lt, xmax)} />
        ))}
        <polyline class="svg-force" style={{ fill: 'none' }} stroke-width="2" points={line((re) => lambdaColebrook(re, eps), lt, xmax)} />
        {rodzaj !== 'przejściowy' && <circle class="svg-force" cx={X(logRe)} cy={Y(lam)} r="5.5" />}
        <text class="svg-text" x={L + Wp} y={T + Hp + 30} text-anchor="end">Re</text>
        <text class="svg-text" x={4} y={T + 4}>λ</text>
        <text class="svg-text" x={X(3.05)} y={Y(0.075)}>64/Re</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Liczba Reynoldsa (log)" value={logRe} min={2.6} max={7} step={0.01} digits={2} onInput={setLogRe} />
        <Slider label="Chropowatość względna ε" value={epsPct} min={0} max={3.3} step={0.01} unit="%" digits={2} onInput={setEpsPct} />
      </div>
      <div class="readouts">
        <Readout label="Re" value={Re} digits={0} />
        <Readout label="Rodzaj" value={rodzaj} />
        <Readout label="λ" value={rodzaj === 'przejściowy' ? 'niejednoznaczne' : lam} digits={4} tone={rodzaj === 'przejściowy' ? 'warn' : 'ok'} />
      </div>
    </div>
  );
}
