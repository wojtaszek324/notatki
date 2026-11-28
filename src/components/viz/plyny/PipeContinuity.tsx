// Równanie ciągłości: ten sam strumień Q przez szeroki i wąski przekrój → w wąskim płyn płynie szybciej.
import { useEffect, useRef, useState } from 'preact/hooks';
import Slider from '../../ui/Slider';
import Readout from '../../ui/Readout';
import { predkoscZQ } from '../../../lib/plyny/przeplyw';

const D1 = 0.2; // m

export default function PipeContinuity() {
  const [ratio, setRatio] = useState(0.5); // d2/d1
  const [Qh, setQh] = useState(360); // m³/h
  const Q = Qh / 3600;
  const d2 = D1 * ratio;
  const v1 = predkoscZQ(Q, D1);
  const v2 = predkoscZQ(Q, d2);

  // animacja kropek (wyłączona przy prefers-reduced-motion)
  const [phase, setPhase] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = performance.now();
    const tick = (t: number) => {
      setPhase((p) => (p + ((t - last) / 1000) * 0.15) % 1);
      last = t;
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const W = 400, Hs = 170, cy = 80, h1 = 110, h2 = h1 * ratio;
  const xA = 150, xB = 230; // przejście
  const halfAt = (x: number) => (x < xA ? h1 / 2 : x > xB ? h2 / 2 : h1 / 2 + ((h2 - h1) / 2) * ((x - xA) / (xB - xA)));
  const top = [0, xA, xB, W].map((x) => `${x},${cy - halfAt(x)}`).join(' ');
  const bot = [W, xB, xA, 0].map((x) => `${x},${cy + halfAt(x)}`).join(' ');
  // kropki: położenie przesuwa się proporcjonalnie do lokalnej prędkości (∝ 1/przekrój)
  const dots: { x: number; y: number }[] = [];
  for (let lane = -2; lane <= 2; lane++) {
    for (let k = 0; k < 6; k++) {
      // „czas” t ∈ [0,1) → położenie przez całkowanie dx/dt ∝ 1/half²
      const s = (k / 6 + phase) % 1;
      // odwzorowanie s → x z zachowaniem strumienia: x rośnie szybciej tam, gdzie wąsko
      const total = xA / h1 ** 2 + (W - xB) / h2 ** 2 + (xB - xA) / ((h1 * h2));
      let rem = s * total, x: number;
      if (rem < xA / h1 ** 2) x = rem * h1 ** 2;
      else if ((rem -= xA / h1 ** 2) < (xB - xA) / (h1 * h2)) x = xA + rem * h1 * h2;
      else x = xB + (rem - (xB - xA) / (h1 * h2)) * h2 ** 2;
      dots.push({ x, y: cy + (lane / 2.6) * halfAt(x) });
    }
  }
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label="Rura z przewężeniem i przepływającymi cząstkami">
        <polygon class="svg-fluid" points={`${top} ${bot}`} />
        <polyline class="svg-wall" points={top} />
        <polyline class="svg-wall" points={bot} />
        {dots.map((d) => (
          <circle cx={d.x} cy={d.y} r="2.6" class="svg-dot" opacity="0.7" />
        ))}
        <text class="svg-text-strong" x={70} y={Hs - 8} text-anchor="middle">v₁ = {v1.toFixed(2)} m/s</text>
        <text class="svg-text-strong" x={320} y={Hs - 8} text-anchor="middle">v₂ = {v2.toFixed(2)} m/s</text>
      </svg>
      <div class="viz-controls">
        <Slider label="Średnica przewężenia d₂/d₁" value={ratio} min={0.25} max={1} step={0.01} digits={2} onInput={setRatio} />
        <Slider label="Strumień objętości Q" value={Qh} min={50} max={600} step={10} unit="m³/h" onInput={setQh} />
      </div>
      <div class="readouts">
        <Readout label="v₂ / v₁" value={v2 / v1} digits={2} />
        <Readout label="Q" value={Q} unit="m³/s" digits={3} />
      </div>
    </div>
  );
}
