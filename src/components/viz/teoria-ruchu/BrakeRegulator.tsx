// Charakterystyki regulatorów siły hamowania p_wy(p_we) (rys. 5.13–5.18). Rysunki w skrypcie nie mają skali, więc to szkice.
import { useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Axes from '../Axes';
import { linia, sx, sy, type Plot } from '../chart';

type Typ = 'ogranicznik' | 'przesuniety' | 'promieniowy' | 'nieliniowyTyl' | 'liniowyPrzod' | 'nieliniowyPrzod';

const TYPY: { id: Typ; nazwa: string; rys: string; opis: string }[] = [
  { id: 'ogranicznik', nazwa: 'ogranicznik ciśnienia', rys: '5.13', opis: 'Do progu ciśnienie przechodzi bez zmian, potem na wyjściu już nie rośnie. Próg zależy np. od obciążenia osi tylnej.' },
  { id: 'przesuniety', nazwa: 'liniowy z przesuniętym włączaniem', rys: '5.14', opis: 'Do progu ciśnienie przechodzi bez zmian, potem rośnie wolniej. Tak powstaje łamany rozdział sił, bliższy krzywej idealnej.' },
  { id: 'promieniowy', nazwa: 'promieniowy (tył)', rys: '5.16', opis: 'Na wyjściu jest stała część ciśnienia, p_wy = r·p_we. Przy r = 1 regulator nic nie zmienia, a r < 1 zmniejsza siłę na tylnej osi.' },
  { id: 'nieliniowyTyl', nazwa: 'nieliniowy (tył)', rys: '5.17', opis: 'Wraz z ciśnieniem wejściowym coraz mniejsza część trafia do tylnej osi, tak jak maleje jej nacisk przy mocniejszym hamowaniu.' },
  { id: 'liniowyPrzod', nazwa: 'liniowy (przód)', rys: '5.15', opis: 'Przy słabym hamowaniu przód dostaje mniej ciśnienia, potem więcej, aż od progu ciśnienie przechodzi bez zmian.' },
  { id: 'nieliniowyPrzod', nazwa: 'nieliniowy (przód)', rys: '5.18', opis: 'To samo co liniowy dla przodu, ale z płynnym przejściem.' },
];

function charakterystyka(typ: Typ, prog: number, r: number) {
  switch (typ) {
    case 'ogranicznik': return (x: number) => Math.min(x, prog);
    case 'przesuniety': return (x: number) => (x <= prog ? x : prog + r * (x - prog));
    case 'promieniowy': return (x: number) => r * x;
    case 'nieliniowyTyl': return (x: number) => x - (1 - r) * x * x;
    case 'liniowyPrzod': return (x: number) => {
      const xk = prog * 0.5, yk = prog * 0.25 * (1 + r); // punkt załamania pod przekątną
      if (x <= xk) return (yk / xk) * x;
      if (x <= prog) return yk + ((prog - yk) / (prog - xk)) * (x - xk);
      return x;
    };
    case 'nieliniowyPrzod': return (x: number) => (x >= prog ? x : prog * (r * (x / prog) + (1 - r) * (x / prog) ** 3));
  }
}

export default function BrakeRegulator() {
  const [typ, setTyp] = useState<Typ>('przesuniety');
  const [prog, setProg] = useState(0.45);
  const [r, setR] = useState(0.4);
  const t = TYPY.find((x) => x.id === typ)!;
  const f = charakterystyka(typ, prog, r);
  const p: Plot = { L: 40, T: 22, W: 340, H: 180, xMax: 1, yMax: 1 };
  const maProg = typ !== 'promieniowy' && typ !== 'nieliniowyTyl';
  const maR = typ !== 'ogranicznik';
  return (
    <div>
      <div class="seg" role="group" aria-label="Rodzaj regulatora">
        {TYPY.map((x) => (
          <button type="button" aria-pressed={x.id === typ} onClick={() => setTyp(x.id)}>{x.nazwa}</button>
        ))}
      </div>
      <svg viewBox="0 0 400 240" role="img" aria-label={`Charakterystyka regulatora: ${t.nazwa}`}>
        <Axes p={p} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xLabel="ciśnienie na wejściu p_we" yLabel="p_wy" fmtX={() => ''} fmtY={() => ''} />
        <polyline class="svg-line-muted" stroke-dasharray="5 4" points={linia(p, (x) => x, 0, 1, 2)} />
        <polyline class="svg-fluid-line" points={linia(p, f, 0, 1, 150)} />
        {maProg && <circle class="svg-dot" cx={sx(p, prog)} cy={sy(p, f(prog))} r="4" />}
        <text class="svg-text" x={sx(p, 0.98)} y={sy(p, 0.98) + 16} text-anchor="end">bez regulatora</text>
      </svg>
      <p class="zrodlo">Rys. {t.rys}. {t.opis}</p>
      <div class="viz-controls">
        {maProg && <Slider label="Ciśnienie przełączania (część p_we max)" value={prog} min={0.2} max={0.8} step={0.05} digits={2} onInput={setProg} />}
        {maR && <Slider label={typ === 'promieniowy' ? 'Przełożenie r' : 'Kształt (nachylenie) r'} value={r} min={0.2} max={1} step={0.05} digits={2} onInput={setR} />}
      </div>
    </div>
  );
}
