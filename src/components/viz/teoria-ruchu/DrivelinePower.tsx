// Przepływ mocy od silnika do kół: sprawność skrzyni i przekładni głównej, straty, siła napędowa.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { silaNapedowa, sprawnoscCalkowita } from '../../../lib/teoria-ruchu/opory';

// Sprawności podzespołów z tabeli w skrypcie (rozdz. 2.6)
const SKRZYNIA = { bezposredni: { nazwa: 'bieg bezpośredni', eta: 0.98 }, posredni: { nazwa: 'bieg pośredni', eta: 0.915 } } as const;
const GLOWNA = { pojedyncza: { nazwa: 'pojedyncza', eta: 0.95 }, podwojna: { nazwa: 'podwójna', eta: 0.91 } } as const;
type Sk = keyof typeof SKRZYNIA;
type Gl = keyof typeof GLOWNA;

export default function DrivelinePower() {
  const [sk, setSk] = useState<Sk>('posredni');
  const [gl, setGl] = useState<Gl>('pojedyncza');
  const [M, setM] = useState(127);
  const [ic, setIc] = useState(12);
  const r = 0.3056; // m – promień toczny 175 R 14 z tabeli w skrypcie
  const eta = sprawnoscCalkowita(SKRZYNIA[sk].eta, GLOWNA[gl].eta);
  const Fn = silaNapedowa(M, ic, eta, r);
  const w = 230; // szerokość paska
  const etaS = SKRZYNIA[sk].eta;
  return (
    <div>
      <div class="legend">Bieg w skrzyni</div>
      <div class="seg" role="group" aria-label="Bieg">
        {(Object.keys(SKRZYNIA) as Sk[]).map((k) => (
          <button type="button" aria-pressed={k === sk} onClick={() => setSk(k)}>{SKRZYNIA[k].nazwa}</button>
        ))}
      </div>
      <div class="legend">Przekładnia główna</div>
      <div class="seg" role="group" aria-label="Przekładnia główna">
        {(Object.keys(GLOWNA) as Gl[]).map((k) => (
          <button type="button" aria-pressed={k === gl} onClick={() => setGl(k)}>{GLOWNA[k].nazwa}</button>
        ))}
      </div>
      <svg viewBox="0 0 310 152" role="img" aria-label="Pasek mocy od silnika do kół ze stratami">
        <text class="svg-text" x={20} y={28}>silnik 100%</text>
        <rect class="svg-area-accent" x={20} y={36} width={w} height={18} />
        <text class="svg-text" x={20} y={74}>za skrzynią {(etaS * 100).toFixed(1).replace('.', ',')}%</text>
        <rect class="svg-area-accent" x={20} y={82} width={w * etaS} height={18} />
        <rect class="svg-area-warn" x={20 + w * etaS} y={82} width={w * (1 - etaS)} height={18} />
        <text class="svg-text" x={20} y={120}>na kołach {(eta * 100).toFixed(1).replace('.', ',')}%</text>
        <rect class="svg-area-accent" x={20} y={128} width={w * eta} height={18} />
        <rect class="svg-area-warn" x={20 + w * eta} y={128} width={w * (1 - eta)} height={18} />
        <text class="svg-text-strong" x={20 + w + 8} y={142}>−{((1 - eta) * 100).toFixed(1).replace('.', ',')}%</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Moment silnika M" value={M} min={50} max={400} step={1} unit="Nm" onInput={setM} />
        <Slider label="Przełożenie całkowite i_c" value={ic} min={3} max={20} step={0.1} digits={1} onInput={setIc} />
      </div>
      <div class="readouts">
        <Readout label="Sprawność η_c" value={eta} digits={3} />
        <Readout label="Siła napędowa F_n" value={Fn} unit="N" digits={0} />
        <Readout label="Moment strat M_st = M (1 − η_c)" value={M * (1 - eta)} unit="Nm" digits={1} />
      </div>
    </div>
  );
}
