// Charakterystyka mocy na kołach: moc na każdym biegu i moc oporów ruchu, v_max z przecięcia.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import ZrodloDanych from './ZrodloDanych';
import { ladnaSkala, linia, sx, sy, type Plot } from '../chart';
import { katZProcent } from '../../../lib/teoria-ruchu/opory';
import { mocNaKolach, mocOporow, vMaxAuta, predkoscAuta } from '../../../lib/teoria-ruchu/osiagi';
import { RZYMSKIE, useSamochod, zakresBieguKmh } from './wyborAuta';

export default function WheelPower() {
  const [sam, picker] = useSamochod();
  const a = sam.auto;
  const [q, setQ] = useState(0);
  const alfa = katZProcent(q);
  const n = a.ic.length;
  const { max: xMax, ticks: xt } = ladnaSkala(zakresBieguKmh(a, n - 1)[1]);
  const Nmax = Math.max(...a.ic.map((_, k) => mocNaKolach(a, k, predkoscAuta(a.silnik.wN, a.r, a.ic[k]))));
  const { max: yMax, ticks: yt } = ladnaSkala(Nmax / 1000 * 1.1, 4);
  const p: Plot = { L: 44, T: 22, W: 334, H: 180, xMax, yMax };
  const vm = vMaxAuta(a, alfa);
  const vmKmh = vm.v * 3.6;
  const Nkol = vm.v > 0 ? mocNaKolach(a, vm.bieg, vm.v) / 1000 : 0;
  const clip = `wp-${sam.id}`;
  return (
    <div>
      {picker}
      <div class="legend">
        <span><i style={{ background: 'var(--accent)' }} />moc na kołach N<sub>n</sub> na biegach</span>
        <span><i style={{ background: 'var(--warn)' }} />moc oporów N<sub>t</sub> + N<sub>w</sub> + N<sub>p</sub></span>
      </div>
      <svg viewBox="0 0 400 240" role="img" aria-label={`Charakterystyka mocy na kołach: ${sam.nazwa}`}>
        <defs>
          <clipPath id={clip}><rect x={p.L} y={p.T} width={p.W} height={p.H} /></clipPath>
        </defs>
        <Axes p={p} xTicks={xt} yTicks={yt} xLabel="v [km/h]" yLabel="N [kW]" />
        <g clip-path={`url(#${clip})`}>
          {a.ic.map((_, k) => {
            const [v0, v1] = zakresBieguKmh(a, k);
            return <polyline class="svg-fluid-line" points={linia(p, (v) => mocNaKolach(a, k, v / 3.6) / 1000, v0, v1)} />;
          })}
          <polyline class="svg-line-warn" points={linia(p, (v) => Math.max(0, mocOporow(a, v / 3.6, alfa) / 1000), 0, xMax, 80)} />
        </g>
        {a.ic.map((_, k) => {
          const vN = predkoscAuta(a.silnik.wN, a.r, a.ic[k]) * 3.6;
          return (
            <text class="svg-text-strong" x={sx(p, vN)} y={sy(p, mocNaKolach(a, k, vN / 3.6) / 1000) - 6} text-anchor="middle">
              {RZYMSKIE[k]}
            </text>
          );
        })}
        {vm.v > 0 && (
          <g>
            <line class="svg-axis" stroke-dasharray="4 3" x1={sx(p, vmKmh)} x2={sx(p, vmKmh)} y1={sy(p, Nkol)} y2={p.T + p.H} />
            <circle class="svg-force" cx={sx(p, vmKmh)} cy={sy(p, Nkol)} r="4.5" />
          </g>
        )}
      </svg>
      <div class="viz-controls">
        <Slider label="Wzniesienie q" value={q} min={0} max={30} step={1} unit="%" onInput={setQ} />
      </div>
      <div class="readouts">
        <Readout label="Prędkość maksymalna" value={vmKmh} unit="km/h" digits={0} />
        <Readout label="Na biegu" value={vm.v > 0 ? RZYMSKIE[vm.bieg] : '–'} />
        <Readout label="Moc na kołach przy v_max" value={Nkol} unit="kW" digits={0} />
      </div>
      {vm.v === 0 && <p class="zrodlo">Na takie wzniesienie to auto nie wjedzie: moc oporów jest większa od mocy na kołach na każdym biegu.</p>}
      {sam.katalog?.vmaxKmh && (
        <p class="zrodlo">Katalog: v_max = {Math.round(sam.katalog.vmaxKmh)} km/h na płaskiej drodze.</p>
      )}
      <ZrodloDanych zrodlo={sam.zrodlo} zalozenia={sam.zalozenia} />
    </div>
  );
}
