// Badanie modelu w tunelu: przy tym samym powietrzu równe Re wymaga v_m = k · v_n. Sprawdzamy liczbę Macha.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { kmhNaMs, liczbaMacha, predkoscModelu } from '../../../lib/plyny/aero';

const A_DZWIEKU = 340; // m/s – przybliżenie dla powietrza ok. 15–20 °C (spoza notatek)

export default function WindTunnelModel() {
  const [k, setK] = useState(4);
  const [vkmh, setV] = useState(100);
  const vN = kmhNaMs(vkmh);
  const vM = predkoscModelu(vN, k);
  const Ma = liczbaMacha(vM, A_DZWIEKU);
  const tone = Ma < 0.3 ? 'ok' : Ma < 0.6 ? 'warn' : 'bad';

  const W = 400, Hs = 130, carL = 160, mL = carL / k;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Samochód i jego model w skali">
        <path class="svg-body" d={`M20,90 h${carL} v-18 q-10,-6 -30,-8 l-25,-18 h-55 l-30,24 q-30,2 -40,10 z`} />
        <text class="svg-text" x={20 + carL / 2} y={112} text-anchor="middle">auto: {vkmh} km/h</text>
        <g transform={`translate(250,${90 - 40 / k}) scale(${1 / k})`}>
          <path class="svg-body" d={`M0,40 h${carL} v-18 q-10,-6 -30,-8 l-25,-18 h-55 l-30,24 q-30,2 -40,10 z`} />
        </g>
        <text class="svg-text" x={250 + mL / 2} y={112} text-anchor="middle">model 1:{k}</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Skala modelu 1:k" value={k} min={1} max={10} step={0.5} digits={1} onInput={setK} />
        <Slider label="Prędkość auta" value={vkmh} min={30} max={200} step={5} unit="km/h" onInput={setV} />
      </div>
      <div class="readouts">
        <Readout label="Potrzebna prędkość w tunelu" value={vM} unit="m/s" digits={0} />
        <Readout label="to samo w km/h" value={vM * 3.6} unit="km/h" digits={0} />
        <Readout label="Liczba Macha w tunelu" value={Ma} digits={2} tone={tone} />
      </div>
    </div>
  );
}
