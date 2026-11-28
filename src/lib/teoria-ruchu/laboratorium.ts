// Badania drogowe (skrypt do laboratorium z TRS, rozdz. 5): promień toczny, próby wybiegu, błąd prędkościomierza.
const G = 9.81;

/** Promień toczny z przejazdu (5.1): r_t = (L_p + x) / (2π n_k) [m] */
export const promienToczny = (droga: number, obroty: number) => droga / (2 * Math.PI * obroty);

/** Współczynnik oporu toczenia z wybiegu z małej prędkości w dwóch kierunkach (5.5): f = δ(b + b′)/(2g) */
export const fZWybieguMalego = (b: number, bPrim: number, delta: number) => (delta * (b + bPrim)) / (2 * G);

/** Błąd wskazań prędkościomierza wg skryptu (s. 57): Δv = (v_wsk − v_rz)/v_rz · 100% */
export const bladPredkosciomierza = (vWsk: number, vRz: number) => ((vWsk - vRz) / vRz) * 100;

/** Największe dopuszczalne wskazanie wg dyrektywy 75/443/EWG (s. 56): v_wsk ≤ 1,1·v_rz + 4 km/h, i nigdy mniej niż v_rz */
export const wskazanieMax = (vRz: number) => 1.1 * vRz + 4;

/** Błąd licznika kilometrów (s. 59): ΔS = (S_wsk − S_rz)/S_rz · 100% */
export const bladLicznika = (sWsk: number, sRz: number) => ((sWsk - sRz) / sRz) * 100;

/**
 * Cechowanie prędkościomierza Forda Transita – średnie prędkości rzeczywiste z plików CP20…CP100 (arkusz grupy).
 * W arkuszu błąd liczono jako (v_rz − v_wsk)/v_wsk, a nie wzorem ze skryptu.
 */
export const CECHOWANIE: { vWsk: number; vRz: number; bladArkusz: number }[] = [
  { vWsk: 20, vRz: 16.296, bladArkusz: -18.5 },
  { vWsk: 30, vRz: 26.892, bladArkusz: -10.4 },
  { vWsk: 40, vRz: 37.346, bladArkusz: -6.6 },
  { vWsk: 50, vRz: 45.913, bladArkusz: -8.2 },
  { vWsk: 60, vRz: 56.826, bladArkusz: -5.3 },
  { vWsk: 70, vRz: 66.497, bladArkusz: -5.0 },
  { vWsk: 80, vRz: 74.115, bladArkusz: -7.4 },
  { vWsk: 90, vRz: 85.589, bladArkusz: -4.9 },
  { vWsk: 100, vRz: 93.854, bladArkusz: -6.1 },
];

/** Dopasowanie wielomianu 2. stopnia v(t) = a t² + b t + c metodą najmniejszych kwadratów; zwraca [a, b, c] */
export function dopasujParabole(t: number[], v: number[]): [number, number, number] {
  // Układ równań normalnych 3×3
  const S = [0, 0, 0, 0, 0];
  const R = [0, 0, 0];
  for (let i = 0; i < t.length; i++) {
    let p = 1;
    for (let k = 0; k < 5; k++) {
      S[k] += p;
      if (k < 3) R[k] += p * v[i];
      p *= t[i];
    }
  }
  // macierz [[S4,S3,S2],[S3,S2,S1],[S2,S1,S0]] · [a,b,c] = [R2,R1,R0]
  const A = [
    [S[4], S[3], S[2], R[2]],
    [S[3], S[2], S[1], R[1]],
    [S[2], S[1], S[0], R[0]],
  ];
  const x = gauss(A);
  return [x[0], x[1], x[2]];
}

function gauss(M: number[][]): number[] {
  const n = M.length;
  const A = M.map((r) => r.slice());
  for (let i = 0; i < n; i++) {
    let piv = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[piv][i])) piv = r;
    [A[i], A[piv]] = [A[piv], A[i]];
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = A[r][i] / A[i][i];
      for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c];
    }
  }
  return A.map((r, i) => r[n] / r[i]);
}

/** Opóźnienie przy prędkości v z dopasowanej paraboli (v w tych samych jednostkach co dopasowanie): b = −dv/dt */
export function opoznienieNaParaboli([a, b, c]: [number, number, number], v: number): { t: number; b: number } {
  // pierwszy (wcześniejszy) czas, w którym parabola ma prędkość v
  const d = b * b - 4 * a * (c - v);
  const t = (-b - Math.sqrt(Math.max(0, d))) / (2 * a);
  return { t, b: -(2 * a * t + b) };
}

export interface DaneWybiegu { m: number; delta: number; F: number; v1: number; v2: number; b1: number; b2: number; b1p: number; b2p: number }

/**
 * Układ czterech równań z próby wybiegu z dużej prędkości (skrypt lab., s. 54), wiatr w w kierunku BA:
 *   m δ b = G′ f cos α ± G′ sin α + c_x F (v ± w)² / 1,631.
 * Niewiadome: c_x, f, sin α, w. Rozwiązanie metodą Newtona.
 */
export function rozwiazWybieg(d: DaneWybiegu) {
  const Gp = d.m * G;
  const r = (x: number[]) => {
    const [cx, f, s, w] = x;
    const cosA = Math.sqrt(1 - s * s);
    const pow = (v: number) => (cx * d.F * v * v) / 1.631;
    return [
      d.m * d.delta * d.b1 - (Gp * f * cosA + Gp * s + pow(d.v1 + w)),
      d.m * d.delta * d.b2 - (Gp * f * cosA + Gp * s + pow(d.v2 + w)),
      d.m * d.delta * d.b1p - (Gp * f * cosA - Gp * s + pow(d.v1 - w)),
      d.m * d.delta * d.b2p - (Gp * f * cosA - Gp * s + pow(d.v2 - w)),
    ];
  };
  let x = [0.35, 0.015, 0, 1];
  for (let it = 0; it < 60; it++) {
    const e = r(x);
    const J = [0, 1, 2, 3].map(() => [0, 0, 0, 0, 0]);
    for (let k = 0; k < 4; k++) {
      const h = 1e-7;
      const xp = x.slice();
      xp[k] += h;
      const ep = r(xp);
      for (let i = 0; i < 4; i++) J[i][k] = (ep[i] - e[i]) / h;
    }
    for (let i = 0; i < 4; i++) J[i][4] = -e[i];
    const dx = gauss(J);
    x = x.map((v, i) => v + dx[i]);
    if (dx.every((v) => Math.abs(v) < 1e-12)) break;
  }
  const [cx, f, sinA, w] = x;
  return { cx, f, sinA, alfaStopnie: (Math.asin(sinA) * 180) / Math.PI, w };
}
