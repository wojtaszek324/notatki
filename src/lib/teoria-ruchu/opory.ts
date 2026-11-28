// Teoria ruchu – opory ruchu, sprawność, siła napędowa (skrypt z wykładów, rozdz. 2.1–2.7).
export const G = 9.81;
export const RHO_POWIETRZA = 1.226; // kg/m³ – warunki normalne ze skryptu (T = 293 K, b = 1,013 bar)

/** Promień dynamiczny r_d = v1000 · i_c / 377  (v1000 w km/h) [m] (2.2) */
export const promienDynamiczny = (v1000: number, ic: number) => (v1000 * ic) / 377;

/** Siła napędowa na granicy przyczepności dla ruchu jednostajnego: X ≤ Z μ (2.13) */
export const maxSilaStyczna = (Z: number, mu: number) => Z * mu;

/** f_t dla samochodów osobowych (2.22). Prędkość w m/s – patrz uwaga na stronie tematu. */
export const ftOsobowy = (v: number) => 0.008 + 4.8e-5 * v + 2.1e-9 * v ** 4;

/** f_t dla samochodów ciężarowych (2.23), v w m/s */
export const ftCiezarowy = (v: number) => 0.007 + 1.1e-4 * v;

/** Opór toczenia W_t = G' f cos α [N] (2.20) */
export const oporToczenia = (Gc: number, f: number, alfa = 0) => Gc * f * Math.cos(alfa);

/** Opór wzniesienia W_w = m' g sin α [N] (2.24) */
export const oporWzniesienia = (m: number, alfa: number) => m * G * Math.sin(alfa);

/** Wzniesienie w procentach q = 100 tg α (2.25) i odwrotnie */
export const wzniesienieProcent = (alfa: number) => 100 * Math.tan(alfa);
export const katZProcent = (q: number) => Math.atan(q / 100);

/** Opór powietrza W_p = c_x A ρ/2 · v² [N] (2.28) */
export const oporPowietrza = (cx: number, A: number, v: number, rho = RHO_POWIETRZA) => cx * A * (rho / 2) * v * v;

/** Uproszczenie W_p = c_x A v² / 1,631 (2.29) */
export const oporPowietrza1631 = (cxA: number, v: number) => (cxA * v * v) / 1.631;

/** Pole czołowe A ≈ δ B H (2.27) */
export const poleCzolowe = (delta: number, B: number, H: number) => delta * B * H;

/** Przybliżony współczynnik mas wirujących e = e_s + e_k ≈ k · i_s² + 0,02, k = 0,02–0,03 (2.54) */
export const wspMasWirujacych = (is: number, k = 0.025) => k * is * is + 0.02;

/** Opór bezwładności W_b = δ m a, δ = 1 + e [N] (2.52, przy ϑ = m′/m = 1) */
export const oporBezwladnosci = (m: number, a: number, delta: number) => delta * m * a;

/** Sprawność całkowita – iloczyn sprawności podzespołów (2.45) */
export const sprawnoscCalkowita = (...eta: number[]) => eta.reduce((p, e) => p * e, 1);

/** Stały moment strat M_st = M_M (1 − η_c) (2.55) */
export const momentStrat = (MM: number, etaC: number) => MM * (1 - etaC);

/** Siła napędowa F_n = M i_c η_c / r [N] (2.56) */
export const silaNapedowa = (M: number, ic: number, etaC: number, r: number) => (M * ic * etaC) / r;

export const kmhNaMs = (kmh: number) => kmh / 3.6;
