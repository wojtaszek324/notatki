// Pomocnicze funkcje do prostych wykresów SVG w wizualizacjach.
export interface Plot {
  L: number; // lewy margines
  T: number; // górny margines
  W: number; // szerokość pola wykresu
  H: number; // wysokość pola wykresu
  xMax: number;
  yMax: number;
  xMin?: number;
  yMin?: number;
}

export const sx = (p: Plot, x: number) => p.L + ((x - (p.xMin ?? 0)) / (p.xMax - (p.xMin ?? 0))) * p.W;
export const sy = (p: Plot, y: number) => p.T + p.H - ((y - (p.yMin ?? 0)) / (p.yMax - (p.yMin ?? 0))) * p.H;

/** Punkty polilinii dla funkcji y(x) na przedziale [x0, x1] */
export function linia(p: Plot, f: (x: number) => number, x0: number, x1: number, n = 60): string {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    pts.push(`${sx(p, x).toFixed(1)},${sy(p, f(x)).toFixed(1)}`);
  }
  return pts.join(' ');
}

/** Pole między dwiema funkcjami (dolna, górna) jako punkty wielokąta */
export function pole(p: Plot, dol: (x: number) => number, gora: (x: number) => number, x0: number, x1: number, n = 60): string {
  const g: string[] = [], d: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    g.push(`${sx(p, x).toFixed(1)},${sy(p, gora(x)).toFixed(1)}`);
    d.push(`${sx(p, x).toFixed(1)},${sy(p, dol(x)).toFixed(1)}`);
  }
  return [...g, ...d.reverse()].join(' ');
}
