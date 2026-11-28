// Charakterystyka dynamiczna: D(v) na biegach i jednostkowy opór drogowy q_d(v).
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import ZrodloDanych from './ZrodloDanych';
import { ladnaSkala, linia, sx, sy, type Plot } from '../chart';
import { katZProcent } from '../../../lib/teoria-ruchu/opory';
import { Dbiegu, fAuta, katZD, oporDrogowyJedn, vMaxAuta } from '../../../lib/teoria-ruchu/osiagi';
import { RZYMSKIE, useSamochod, zakresBieguKmh } from './wyborAuta';

/** Największe D na biegu k i prędkość, przy której występuje */
function DmaxBiegu(a: Parameters<typeof Dbiegu>[0], k: number) {
  const [v0, v1] = zakresBieguKmh(a, k);
  let best = { D: 0, v: v0 };
  for (let i = 0; i <= 200; i++) {
    const v = v0 + ((v1 - v0) * i) / 200;
    const D = Dbiegu(a, k, v / 3.6);
    if (D > best.D) best = { D, v };
  }
  return best;
}

export default function DynamicChart() {
  const [sam, picker] = useSamochod();
  const a = sam.auto;
  const [q, setQ] = useState(0);
  const alfa = katZProcent(q);
  const n = a.ic.length;
  const { max: xMax, ticks: xt } = ladnaSkala(zakresBieguKmh(a, n - 1)[1]);
  const D1 = DmaxBiegu(a, 0), Dn = DmaxBiegu(a, n - 1);
  const { max: yMax, ticks: yt } = ladnaSkala(D1.D * 1.1, 4);
  const p: Plot = { L: 44, T: 22, W: 334, H: 180, xMax, yMax };
  const qd = (v: number) => oporDrogowyJedn(fAuta(a, v / 3.6), alfa);
  const alfaMax = katZD(D1.D, fAuta(a, D1.v / 3.6));
  const vm = vMaxAuta(a, alfa);
  const clip = `dc-${sam.id}`;
  return (
    <div>
      {picker}
      <div class="legend">
        <span><i style={{ background: 'var(--accent)' }} />wskaźnik dynamiczny D na biegach</span>
        <span><i style={{ background: 'var(--warn)' }} />opór drogowy q<sub>d</sub> = f cos α + sin α</span>
      </div>
      <svg viewBox="0 0 400 240" role="img" aria-label={`Charakterystyka dynamiczna: ${sam.nazwa}`}>
        <defs>
          <clipPath id={clip}><rect x={p.L} y={p.T} width={p.W} height={p.H} /></clipPath>
        </defs>
        <Axes p={p} xTicks={xt} yTicks={yt} xLabel="v [km/h]" yLabel="D [–]" fmtY={(y) => y.toLocaleString('pl-PL')} />
        <g clip-path={`url(#${clip})`}>
          {a.ic.map((_, k) => {
            const [v0, v1] = zakresBieguKmh(a, k);
            return <polyline class="svg-fluid-line" points={linia(p, (v) => Dbiegu(a, k, v / 3.6), v0, v1)} />;
          })}
          <polyline class="svg-line-warn" points={linia(p, qd, 0, xMax, 80)} />
        </g>
        {a.ic.map((_, k) => {
          const m = DmaxBiegu(a, k);
          return (
            <text class="svg-text-strong" x={sx(p, m.v)} y={sy(p, m.D) - 6} text-anchor="middle">{RZYMSKIE[k]}</text>
          );
        })}
        {vm.v > 0 && <circle class="svg-force" cx={sx(p, vm.v * 3.6)} cy={sy(p, qd(vm.v * 3.6))} r="4.5" />}
      </svg>
      <div class="viz-controls">
        <Slider label="Wzniesienie q" value={q} min={0} max={30} step={1} unit="%" onInput={setQ} />
      </div>
      <div class="readouts">
        <Readout label="D_max na I biegu" value={D1.D} digits={3} />
        <Readout label={`D_max na ${RZYMSKIE[n - 1]} biegu`} value={Dn.D} digits={3} />
        <Readout
          label="Największe wzniesienie (I bieg)"
          value={Number.isFinite(alfaMax) && D1.D < 1 ? Math.round(Math.tan(alfaMax) * 100) : 'bez limitu'}
          unit={Number.isFinite(alfaMax) && D1.D < 1 ? '%' : undefined}
        />
        <Readout label="v_max na tym wzniesieniu" value={vm.v > 0 ? Math.round(vm.v * 3.6) : '–'} unit={vm.v > 0 ? 'km/h' : undefined} />
      </div>
      {D1.D >= 0.6 && (
        <p class="zrodlo">
          Tak duże D na I biegu oznacza, że silnik dałby więcej siły, niż opony przeniosą na asfalt. Naprawdę ogranicza ją przyczepność (temat 9), a nie silnik.
        </p>
      )}
      <ZrodloDanych zrodlo={sam.zrodlo} zalozenia={sam.zalozenia} />
    </div>
  );
}
