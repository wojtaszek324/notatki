// Kafelek z wynikiem obliczeń pod wizualizacją.
interface Props {
  label: string;
  value: number | string;
  unit?: string;
  digits?: number;
  tone?: 'ok' | 'warn' | 'bad' | 'przyklad';
}
export default function Readout({ label, value, unit, digits = 2, tone }: Props) {
  const v = typeof value === 'number' ? value.toLocaleString('pl-PL', { maximumFractionDigits: digits, minimumFractionDigits: 0 }) : value;
  return (
    <div class={`readout${tone ? ` readout--${tone}` : ''}`}>
      <span class="readout__label">{label}</span>
      <span class="readout__value">
        {v}
        {unit && <span class="readout__unit"> {unit}</span>}
      </span>
    </div>
  );
}
