// Kalkulatory do sprawozdania z laboratorium TRS. Puste pole liczy się z wyszarzonym przykładem (dane Forda Transita albo ze skryptu).
import { useState } from 'preact/hooks';
import Readout from '../../ui/Readout';
import Axes from '../Axes';
import { linia, pole, sx, sy, type Plot } from '../chart';
import {
  bladLicznika, bladPredkosciomierza, CECHOWANIE, fZWybieguMalego, promienToczny, rozwiazWybieg, wskazanieMax,
} from '../../../lib/teoria-ruchu/laboratorium';

const G = 9.81;

/** Liczba z pola tekstowego: przyjmuje przecinek albo kropkę; puste albo błędne → null */
function parsuj(s: string): number | null {
  const t = s.trim().replace(',', '.');
  if (t === '') return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

const fmtPrzyklad = (v: number) => v.toLocaleString('pl-PL', { maximumFractionDigits: 6 });

interface Pole { klucz: string; etykieta: string; jedn?: string; przyklad: number }

/** Zestaw pól; zwraca wartości (wpisane albo przykładowe) i to, czy wszystko jest z przykładu */
function usePola(pola: Pole[]) {
  const [tekst, setTekst] = useState<Record<string, string>>({});
  const wartosci: Record<string, number> = {};
  let wpisane = 0;
  for (const p of pola) {
    const v = parsuj(tekst[p.klucz] ?? '');
    if (v !== null) wpisane++;
    wartosci[p.klucz] = v ?? p.przyklad;
  }
  const widok = (
    <div class="pola">
      {pola.map((p) => {
        const id = `lab-${p.klucz}`;
        return (
          <label class="pole" for={id}>
            <span>{p.etykieta}</span>
            <span class="pole__wejscie">
              <input
                id={id}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder={fmtPrzyklad(p.przyklad)}
                value={tekst[p.klucz] ?? ''}
                onInput={(e) => setTekst({ ...tekst, [p.klucz]: (e.currentTarget as HTMLInputElement).value })}
              />
              {p.jedn && <span class="pole__jedn">{p.jedn}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
  const czysc = wpisane > 0 ? <button type="button" class="wyczysc" onClick={() => setTekst({})}>Wyczyść pola</button> : null;
  return { w: wartosci, przyklad: wpisane === 0, czesciowo: wpisane > 0 && wpisane < pola.length, widok, czysc };
}

function Info({ przyklad, czesciowo, zrodlo }: { przyklad: boolean; czesciowo: boolean; zrodlo: string }) {
  if (przyklad) return <p class="przyklad-info">Wyniki dla wyszarzonego przykładu ({zrodlo}). Wpisz swoje dane w pola.</p>;
  if (czesciowo) return <p class="przyklad-info">Puste pola liczą się z wartości przykładowych.</p>;
  return null;
}

// ——— 1. Promień toczny ———
export function LabPromien() {
  const { w, przyklad, czesciowo, widok, czysc } = usePola([
    { klucz: 'L', etykieta: 'Odcinek pomiarowy L_p', jedn: 'm', przyklad: 100 },
    { klucz: 'x', etykieta: 'Odcinek dodatkowy x', jedn: 'm', przyklad: 1.8 },
    { klucz: 'n', etykieta: 'Liczba obrotów koła n_k', przyklad: 51 },
  ]);
  const r = promienToczny(w.L + w.x, w.n);
  return (
    <div>
      {widok}
      <Info przyklad={przyklad} czesciowo={czesciowo} zrodlo="Transit, koło przednie" />
      <div class="readouts">
        <Readout label="Promień toczny r_t" value={r} unit="m" digits={3} tone={przyklad ? 'przyklad' : 'ok'} />
        <Readout label="Obwód toczenia 2π·r_t" value={2 * Math.PI * r} unit="m" digits={3} tone={przyklad ? 'przyklad' : undefined} />
      </div>
      {czysc}
    </div>
  );
}

// ——— 2. Wybieg z małej prędkości ———
export function LabWybiegMaly() {
  const { w, przyklad, czesciowo, widok, czysc } = usePola([
    { klucz: 'b', etykieta: 'Opóźnienie A→B: b', jedn: 'm/s²', przyklad: 0.16 },
    { klucz: 'bp', etykieta: 'Opóźnienie B→A: b′', jedn: 'm/s²', przyklad: 0.14 },
    { klucz: 'd', etykieta: 'Współczynnik δ', przyklad: 1.025 },
  ]);
  const f = fZWybieguMalego(w.b, w.bp, w.d);
  const sinA = (w.d * (w.b - w.bp)) / (2 * G);
  return (
    <div>
      {widok}
      <Info przyklad={przyklad} czesciowo={czesciowo} zrodlo="liczby przykładowe, nie z pomiaru" />
      <div class="readouts">
        <Readout label="Opór toczenia f" value={f} digits={4} tone={przyklad ? 'przyklad' : 'ok'} />
        <Readout label="Nachylenie odcinka α (z różnicy b − b′)" value={(Math.asin(sinA) * 180) / Math.PI} unit="°" digits={3} tone={przyklad ? 'przyklad' : undefined} />
      </div>
      {czysc}
    </div>
  );
}

// ——— 3. Błąd prędkościomierza ———
export function LabPredkosciomierz() {
  const [tekst, setTekst] = useState<string[]>(CECHOWANIE.map(() => ''));
  const vRz = CECHOWANIE.map((x, i) => parsuj(tekst[i]) ?? x.vRz);
  const przyklad = tekst.every((t) => parsuj(t) === null);
  const bledy = CECHOWANIE.map((x, i) => bladPredkosciomierza(x.vWsk, vRz[i]));
  const ok = CECHOWANIE.map((x, i) => x.vWsk <= wskazanieMax(vRz[i]) && x.vWsk >= vRz[i]);
  const p: Plot = { L: 40, T: 22, W: 340, H: 180, xMin: 10, xMax: 100, yMin: Math.min(-10, Math.floor(Math.min(...bledy) / 10) * 10), yMax: Math.max(40, Math.ceil(Math.max(...bledy) / 10) * 10) };
  const vRzMin = (vw: number) => (vw - 4) / 1.1;
  const bladMax = (vw: number) => ((vw - vRzMin(vw)) / vRzMin(vw)) * 100;
  const lam = CECHOWANIE.map((x, i) => `${sx(p, x.vWsk).toFixed(1)},${sy(p, bledy[i]).toFixed(1)}`).join(' ');
  const yt: number[] = [];
  for (let y = p.yMin ?? 0; y <= p.yMax; y += 10) yt.push(y);
  const fmt = (x: number) => x.toLocaleString('pl-PL');
  return (
    <div>
      <table class="lab-tabela">
        <thead>
          <tr><th>v_wsk [km/h]</th><th>v_rz [km/h]</th><th>Δv [%]</th></tr>
        </thead>
        <tbody>
          {CECHOWANIE.map((x, i) => (
            <tr>
              <td>{x.vWsk}</td>
              <td>
                <input
                  type="text"
                  inputMode="decimal"
                  aria-label={`Prędkość rzeczywista przy wskazaniu ${x.vWsk} km/h`}
                  placeholder={x.vRz.toLocaleString('pl-PL', { maximumFractionDigits: 1 })}
                  value={tekst[i]}
                  onInput={(e) => setTekst(tekst.map((t, k) => (k === i ? (e.currentTarget as HTMLInputElement).value : t)))}
                />
              </td>
              <td style={{ color: ok[i] ? undefined : 'var(--danger)' }}>{bledy[i].toLocaleString('pl-PL', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Info przyklad={przyklad} czesciowo={!przyklad && tekst.some((t) => parsuj(t) === null)} zrodlo="Transit, pliki CP20–CP100" />
      <div class="legend">
        <span><i style={{ background: 'var(--accent)' }} />błąd Δv</span>
        <span><i style={{ background: 'color-mix(in srgb, var(--accent) 20%, transparent)' }} />dopuszczalny wg dyrektywy 75/443</span>
      </div>
      <svg viewBox="0 0 400 240" role="img" aria-label="Błąd wskazań prędkościomierza w funkcji wskazania">
        <polygon class="svg-band" points={pole(p, () => 0, bladMax, 10, 100, 40)} />
        <Axes p={p} xTicks={[20, 40, 60, 80, 100]} yTicks={yt} xLabel="wskazanie v_wsk [km/h]" yLabel="Δv [%]" fmtX={fmt} fmtY={fmt} />
        <polyline class="svg-fluid-line" points={lam} />
        {CECHOWANIE.map((x, i) => <circle class={ok[i] ? 'svg-dot' : 'svg-force'} cx={sx(p, x.vWsk)} cy={sy(p, bledy[i])} r="4" />)}
      </svg>
      <div class="readouts">
        <Readout label="Największy błąd" value={Math.max(...bledy)} unit="%" digits={1} tone={przyklad ? 'przyklad' : undefined} />
        <Readout label="Zgodność z dyrektywą" value={ok.every(Boolean) ? 'wszystkie punkty' : `${ok.filter((x) => !x).length} poza granicą`} tone={ok.every(Boolean) ? 'ok' : 'bad'} />
      </div>
      {!przyklad && <button type="button" class="wyczysc" onClick={() => setTekst(CECHOWANIE.map(() => ''))}>Wyczyść pola</button>}
    </div>
  );
}

// ——— 4. Wybieg z dużej prędkości ———
export function LabWybiegDuzy() {
  const { w, przyklad, czesciowo, widok, czysc } = usePola([
    { klucz: 'm', etykieta: 'Masa m', jedn: 'kg', przyklad: 2700 },
    { klucz: 'd', etykieta: 'Współczynnik δ', przyklad: 1.025 },
    { klucz: 'F', etykieta: 'Powierzchnia czołowa F', jedn: 'm²', przyklad: 3.64 },
    { klucz: 'v1', etykieta: 'Duża prędkość v₁', jedn: 'm/s', przyklad: 27 },
    { klucz: 'v2', etykieta: 'Mała prędkość v₂', jedn: 'm/s', przyklad: 13 },
    { klucz: 'b1', etykieta: 'A→B przy v₁: b₁', jedn: 'm/s²', przyklad: 0.34749 },
    { klucz: 'b2', etykieta: 'A→B przy v₂: b₂', jedn: 'm/s²', przyklad: 0.18293 },
    { klucz: 'b1p', etykieta: 'B→A przy v₁: b₁′', jedn: 'm/s²', przyklad: 0.3489 },
    { klucz: 'b2p', etykieta: 'B→A przy v₂: b₂′', jedn: 'm/s²', przyklad: 0.2037 },
  ]);
  const r = rozwiazWybieg({ m: w.m, delta: w.d, F: w.F, v1: w.v1, v2: w.v2, b1: w.b1, b2: w.b2, b1p: w.b1p, b2p: w.b2p });
  const sensowny = Number.isFinite(r.cx) && r.cx > 0 && r.cx < 3 && Math.abs(r.sinA) < 0.2;
  const t = przyklad ? 'przyklad' : 'ok';
  return (
    <div>
      {widok}
      <Info przyklad={przyklad} czesciowo={czesciowo} zrodlo="Transit, arkusz grupy" />
      {sensowny ? (
        <div class="readouts">
          <Readout label="Współczynnik oporu powietrza c_x" value={r.cx} digits={3} tone={t} />
          <Readout label="Opór toczenia f" value={r.f} digits={4} tone={t} />
          <Readout label="Nachylenie odcinka α" value={r.alfaStopnie} unit="°" digits={3} tone={przyklad ? 'przyklad' : undefined} />
          <Readout label="Prędkość wiatru w (wieje z B do A, gdy w > 0)" value={r.w} unit="m/s" digits={2} tone={przyklad ? 'przyklad' : undefined} />
        </div>
      ) : (
        <p class="przyklad-info">Z tych liczb układ równań nie ma sensownego rozwiązania. Sprawdź jednostki: prędkości w m/s, opóźnienia w m/s² i dodatnie.</p>
      )}
      {czysc}
    </div>
  );
}

// ——— 5. Błąd licznika kilometrów ———
export function LabLicznik() {
  const { w, przyklad, czesciowo, widok, czysc } = usePola([
    { klucz: 'sw', etykieta: 'Droga wg licznika S_wsk', jedn: 'km', przyklad: 10.2 },
    { klucz: 'sr', etykieta: 'Droga rzeczywista S_rz', jedn: 'km', przyklad: 10 },
  ]);
  return (
    <div>
      {widok}
      <Info przyklad={przyklad} czesciowo={czesciowo} zrodlo="liczby przykładowe, nie z pomiaru" />
      <div class="readouts">
        <Readout label="Błąd licznika ΔS" value={bladLicznika(w.sw, w.sr)} unit="%" digits={2} tone={przyklad ? 'przyklad' : 'ok'} />
      </div>
      {czysc}
    </div>
  );
}

// ——— 6. Średnie przyspieszenie na biegu ———
export function LabPrzyspieszenie() {
  const { w, przyklad, czesciowo, widok, czysc } = usePola([
    { klucz: 'v1', etykieta: 'Prędkość na początku', jedn: 'km/h', przyklad: 40 },
    { klucz: 'v2', etykieta: 'Prędkość na końcu', jedn: 'km/h', przyklad: 50 },
    { klucz: 't1', etykieta: 'Czas na początku', jedn: 's', przyklad: 0 },
    { klucz: 't2', etykieta: 'Czas na końcu', jedn: 's', przyklad: 6.5 },
  ]);
  const a = (w.v2 - w.v1) / 3.6 / (w.t2 - w.t1);
  return (
    <div>
      {widok}
      <Info przyklad={przyklad} czesciowo={czesciowo} zrodlo="ciągnik MAN na biegu 10, przykład ze skryptu" />
      <div class="readouts">
        <Readout label="Średnie przyspieszenie" value={Number.isFinite(a) ? a : '–'} unit="m/s²" digits={3} tone={przyklad ? 'przyklad' : 'ok'} />
      </div>
      {czysc}
    </div>
  );
}

// ——— 7. Hamowanie ———
export function LabHamowanie() {
  const { w, przyklad, czesciowo, widok, czysc } = usePola([
    { klucz: 'v0', etykieta: 'Prędkość początkowa v₀', jedn: 'km/h', przyklad: 76.5 },
    { klucz: 's', etykieta: 'Droga hamowania', jedn: 'm', przyklad: 35.8 },
    { klucz: 't', etykieta: 'Czas hamowania', jedn: 's', przyklad: 3.15 },
  ]);
  const v0 = w.v0 / 3.6;
  return (
    <div>
      {widok}
      <Info przyklad={przyklad} czesciowo={czesciowo} zrodlo="próba HAM 1 ze skryptu, s. 63" />
      <div class="readouts">
        <Readout label="Średnie opóźnienie z czasu v₀/t" value={v0 / w.t} unit="m/s²" digits={2} tone={przyklad ? 'przyklad' : 'ok'} />
        <Readout label="Średnie opóźnienie z drogi v₀²/(2s)" value={(v0 * v0) / (2 * w.s)} unit="m/s²" digits={2} tone={przyklad ? 'przyklad' : 'ok'} />
        <Readout label="Wymaganie M1 przy tej prędkości" value={0.1 * w.v0 + w.v0 ** 2 / 150} unit="m" digits={1} tone={przyklad ? 'przyklad' : undefined} />
      </div>
      {czysc}
    </div>
  );
}
