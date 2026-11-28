// Współczynnik mas wirujących δ = 1 + e w zależności od przełożenia skrzyni (wzór 2.54).
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { linia, pole, sx, sy, type Plot } from '../chart';
import { oporBezwladnosci, wspMasWirujacych } from '../../../lib/teoria-ruchu/opory';

export default function InertiaFactor() {
  const [is, setIs] = useState(3.5);
  const [a, setA] = useState(1);
  const [m, setM] = useState(1500);
  const delta = 1 + wspMasWirujacych(is);
  const p: Plot = { L: 44, T: 22, W: 330, H: 170, xMin: 0.6, xMax: 4.5, yMin: 1, yMax: 1.6 };
  return (
    <div>
      <div class="legend">
        <span><i style={{ background: 'color-mix(in srgb, var(--accent) 25%, transparent)' }} />zakres dla k = 0,02–0,03</span>
        <span><i style={{ background: 'var(--accent)' }} />k = 0,025</span>
      </div>
      <svg viewBox="0 0 400 230" role="img" aria-label="Współczynnik mas wirujących w funkcji przełożenia skrzyni biegów">
        <Axes p={p} xTicks={[1, 2, 3, 4]} yTicks={[1, 1.2, 1.4, 1.6]} xLabel="przełożenie skrzyni i_s" yLabel="δ = 1 + e" fmtY={(y) => y.toFixed(1).replace('.', ',')} />
        <polygon class="svg-band" points={pole(p, (x) => 1 + wspMasWirujacych(x, 0.02), (x) => 1 + wspMasWirujacych(x, 0.03), 0.6, 4.5)} />
        <polyline class="svg-fluid-line" points={linia(p, (x) => 1 + wspMasWirujacych(x), 0.6, 4.5)} />
        <circle class="svg-force" cx={sx(p, is)} cy={sy(p, delta)} r="5" />
      </svg>
      <div class="viz-controls">
        <Slider label="Przełożenie skrzyni i_s" value={is} min={0.6} max={4.5} step={0.05} digits={2} onInput={setIs} />
        <Slider label="Przyspieszenie a" value={a} min={0.2} max={4} step={0.1} unit="m/s²" digits={1} onInput={setA} />
        <Slider label="Masa m" value={m} min={800} max={3500} step={50} unit="kg" onInput={setM} />
      </div>
      <div class="readouts">
        <Readout label="δ" value={delta} digits={3} />
        <Readout label="Opór bezwładności W_b = δ m a" value={oporBezwladnosci(m, a, delta)} unit="N" digits={0} />
        <Readout label="w tym masy wirujące" value={oporBezwladnosci(m, a, delta) - m * a} unit="N" digits={0} />
      </div>
    </div>
  );
}
