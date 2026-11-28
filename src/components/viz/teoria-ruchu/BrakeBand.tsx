// Pasmo projektowania hamulców wg regulaminu EKG ONZ nr 13 (rys. 5.6–5.8) dla stałego rozdziału sił φ.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { linia, pole, sx, sy, type Plot } from '../chart';
import { kGorne, kp, kt, PASMO, phiMinPasmo, sprawdzPasmo, type Kategoria } from '../../../lib/teoria-ruchu/hamowanie';

const KATEGORIE: { id: Kategoria; nazwa: string }[] = [
  { id: 'M1', nazwa: 'M1 (osobowe)' },
  { id: 'N1', nazwa: 'N1 (dostawcze)' },
  { id: 'inne', nazwa: 'pozostałe' },
];

export default function BrakeBand() {
  const [kat, setKat] = useState<Kategoria>('M1');
  const [phi, setPhi] = useState(0.75);
  const [bl, setBl] = useState(0.4);
  const [hl, setHl] = useState(0.22);
  const b = bl, c = 1 - bl, h = hl;
  const P = PASMO[kat];
  const wynik = sprawdzPasmo(kat, phi, b, c, h);
  const pMin = phiMinPasmo(kat, c, h);
  const p: Plot = { L: 40, T: 22, W: 340, H: 180, xMax: 1, yMax: 1.2 };
  const zKt = Math.min(1, (b / h) * 0.98);
  const fmt = (v: number) => v.toLocaleString('pl-PL');
  const [i0, i1] = P.inwersja;
  return (
    <div>
      <div class="seg" role="group" aria-label="Kategoria pojazdu">
        {KATEGORIE.map((x) => (
          <button type="button" aria-pressed={x.id === kat} onClick={() => setKat(x.id)}>{x.nazwa}</button>
        ))}
      </div>
      <div class="legend">
        <span><i style={{ background: 'var(--accent)' }} />k<sub>p</sub></span>
        <span><i style={{ background: 'var(--warn)' }} />k<sub>t</sub></span>
        <span><i style={{ background: 'color-mix(in srgb, var(--text-muted) 25%, transparent)' }} />zabronione</span>
        <span><i style={{ background: 'color-mix(in srgb, var(--accent) 20%, transparent)' }} />tył może być pierwszy</span>
      </div>
      <svg viewBox="0 0 400 240" role="img" aria-label={`Pasmo projektowania hamulców dla kategorii ${kat}`}>
        <defs><clipPath id="bb-clip"><rect x={p.L} y={p.T} width={p.W} height={p.H} /></clipPath></defs>
        <g clip-path="url(#bb-clip)">
          <polygon class="svg-area-muted" points={pole(p, (z) => kGorne(z), () => 1.2, 0.15, 0.8, 20)} />
          <polygon class="svg-band" points={pole(p, () => 0, (z) => z + P.tolerancja, i0, i1, 10)} />
        </g>
        <Axes p={p} xTicks={[0, 0.2, 0.4, 0.6, 0.8, 1]} yTicks={[0, 0.2, 0.4, 0.6, 0.8, 1, 1.2]} xLabel="intensywność z = a/g" yLabel="k" fmtX={fmt} fmtY={fmt} />
        <g clip-path="url(#bb-clip)">
          <polyline class="svg-line-muted" stroke-dasharray="4 4" points={linia(p, (z) => z, 0, 1, 2)} />
          <polyline class="svg-line-muted" points={linia(p, kGorne, 0.15, 0.8, 2)} />
          <line class="svg-line-info" stroke-dasharray="6 4" x1={sx(p, P.z0)} x2={sx(p, P.z0)} y1={p.T} y2={p.T + p.H} />
          <polyline class="svg-line-warn" points={linia(p, (z) => kt(z, phi, b, c, h), 0, zKt, 120)} />
          <polyline class="svg-fluid-line" points={linia(p, (z) => kp(z, phi, b, c, h), 0, 1, 120)} />
        </g>
        <text class="svg-text" x={sx(p, P.z0) + 4} y={p.T + 12}>z₀ = {fmt(P.z0)}</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Rozdział sił φ = H_p / H" value={phi} min={0.5} max={0.9} step={0.01} digits={2} onInput={setPhi} />
        <Slider label="Środek masy od osi przedniej b/l" value={bl} min={0.3} max={0.6} step={0.01} digits={2} onInput={setBl} />
        <Slider label="Wysokość środka masy h/l" value={hl} min={0.15} max={0.35} step={0.01} digits={2} onInput={setHl} />
      </div>
      <div class="readouts">
        <Readout label="Potrzebne φ ≥ c/l + z₀·h/l (5.43)" value={pMin} digits={3} tone={phi >= pMin ? 'ok' : 'bad'} />
        <Readout label="Przód blokuje się pierwszy do z₀" value={wynik.kolejnosc ? 'tak' : 'nie'} tone={wynik.kolejnosc ? 'ok' : 'bad'} />
        <Readout label="Poniżej górnej granicy" value={wynik.gorne ? 'tak' : 'nie'} tone={wynik.gorne ? 'ok' : 'bad'} />
        <Readout label="Wynik" value={wynik.ok ? 'mieści się' : 'nie mieści się'} tone={wynik.ok ? 'ok' : 'bad'} />
      </div>
    </div>
  );
}
