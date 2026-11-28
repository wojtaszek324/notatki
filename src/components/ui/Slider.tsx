// Suwak z widoczną wartością i jednostką. Min. 44 px wysokości na dotyk.
import type { JSX } from 'preact';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  /** liczba miejsc po przecinku przy wyświetlaniu */
  digits?: number;
  onInput: (v: number) => void;
}

export default function Slider({ label, value, min, max, step = 1, unit = '', digits = 0, onInput }: Props) {
  const id = `s-${label.replace(/\W+/g, '-')}-${Math.round(min)}-${Math.round(max)}`;
  const handle = (e: JSX.TargetedEvent<HTMLInputElement>) => onInput(Number(e.currentTarget.value));
  return (
    <div class="slider">
      <label for={id} class="slider__label">
        <span>{label}</span>
        <output for={id} class="slider__value">
          {value.toLocaleString('pl-PL', { minimumFractionDigits: digits, maximumFractionDigits: digits })}
          {unit && <span class="slider__unit"> {unit}</span>}
        </output>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onInput={handle} />
    </div>
  );
}
