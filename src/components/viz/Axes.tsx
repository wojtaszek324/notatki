// Siatka i opisy osi dla prostych wykresów SVG.
import { type Plot, sx, sy } from './chart';

interface Props {
  p: Plot;
  xTicks: number[];
  yTicks: number[];
  xLabel: string;
  yLabel: string;
  fmtX?: (x: number) => string;
  fmtY?: (y: number) => string;
}

export default function Axes({ p, xTicks, yTicks, xLabel, yLabel, fmtX = String, fmtY = String }: Props) {
  return (
    <g>
      {xTicks.map((x) => (
        <g>
          <line class="svg-axis" x1={sx(p, x)} x2={sx(p, x)} y1={p.T} y2={p.T + p.H} />
          <text class="svg-text" x={sx(p, x)} y={p.T + p.H + 14} text-anchor="middle">{fmtX(x)}</text>
        </g>
      ))}
      {yTicks.map((y) => (
        <g>
          <line class="svg-axis" x1={p.L} x2={p.L + p.W} y1={sy(p, y)} y2={sy(p, y)} />
          <text class="svg-text" x={p.L - 4} y={sy(p, y) + 4} text-anchor="end">{fmtY(y)}</text>
        </g>
      ))}
      <text class="svg-text" x={p.L + p.W} y={p.T + p.H + 30} text-anchor="end">{xLabel}</text>
      <text class="svg-text" x={p.L} y={p.T - 10}>{yLabel}</text>
    </g>
  );
}
