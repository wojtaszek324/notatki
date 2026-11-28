// Ciecz w wirującym otwartym walcu: zwierciadło to paraboloida z(r) = z0 + ω²r²/(2g).
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { omegaDoDna, wirujacyWalec } from '../../../lib/plyny/wzgledna';

const R = 0.2; // m
const HZB = 0.6; // m – wysokość zbiornika

export default function RotatingTank() {
  const [h0, setH0] = useState(0.3);
  const [obr, setObr] = useState(80); // obr/min – łatwiej to sobie wyobrazić niż rad/s
  const omega = (obr * 2 * Math.PI) / 60;
  const { z0, zBrzeg, dz, odslonieteDno } = wirujacyWalec(R, h0, omega);
  const wDno = omegaDoDna(R, h0);
  const przelew = zBrzeg > HZB;

  const W = 400, Hs = 260, s = 360; // px/m
  const cx = W / 2, base = 235, half = R * s;
  const y = (z: number) => base - z * s;
  // punkty zwierciadła (ucięte do dna i do górnej krawędzi rysunku)
  const pts: string[] = [];
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const r = -R + (2 * R * i) / n;
    const z = Math.max(0, z0 + (dz * r * r) / (R * R));
    pts.push(`${cx + r * s},${Math.max(4, y(z))}`);
  }
  const fluid = `${cx - half},${base} ${pts.join(' ')} ${cx + half},${base}`;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Przekrój wirującego zbiornika z cieczą">
        <polygon class="svg-fluid" points={fluid} />
        <polyline class="svg-fluid-line" points={pts.join(' ')} />
        <polyline class="svg-wall" points={`${cx - half},${y(HZB)} ${cx - half},${base} ${cx + half},${base} ${cx + half},${y(HZB)}`} />
        <line class="svg-axis" x1={cx} x2={cx} y1={y(HZB) - 8} y2={base + 10} stroke-dasharray="5 4" />
        <line class="svg-axis" x1={cx - half - 30} x2={cx - half} y1={y(h0)} y2={y(h0)} stroke-dasharray="3 3" />
        <text class="svg-text" x={cx - half - 34} y={y(h0) + 4} text-anchor="end">h₀</text>
        <path d={`M${cx - 22},${y(HZB) - 14} a22,8 0 1,0 44,0`} class="svg-fluid-line" />
        <text class="svg-text-strong" x={cx + 28} y={y(HZB) - 10}>ω</text>
        {odslonieteDno && <text class="svg-text" x={cx} y={base - 6} text-anchor="middle">odsłonięte dno</text>}
        {przelew && <text class="svg-text-strong" x={cx} y={20} text-anchor="middle">ciecz się przelewa!</text>}
      </svg>
      <div class="viz-controls">
        <Slider label="Obroty zbiornika n" value={obr} min={0} max={190} step={1} unit="obr/min" onInput={setObr} />
        <Slider label="Poziom w spoczynku h₀" value={h0} min={0.05} max={0.5} step={0.01} unit="m" digits={2} onInput={setH0} />
      </div>
      <div class="readouts">
        <Readout label="Różnica poziomów brzeg – środek" value={dz * 100} unit="cm" digits={1} />
        <Readout label="Poziom w osi z₀" value={Math.max(0, z0) * 100} unit="cm" digits={1} tone={odslonieteDno ? 'warn' : undefined} />
        <Readout label="Obroty, przy których widać dno" value={(wDno * 60) / (2 * Math.PI)} unit="obr/min" digits={0} />
        <Readout label="ω (do wzorów)" value={omega} unit="rad/s" digits={1} />
      </div>
    </div>
  );
}
