// Lista rozwijana do wyboru wariantu (np. pojazdu). Min. 44 px wysokości na dotyk.

interface Props {
  label: string;
  value: string;
  options: { id: string; nazwa: string; grupa?: string }[];
  onChange: (id: string) => void;
}

export default function Picker({ label, value, options, onChange }: Props) {
  const id = `p-${label.replace(/\W+/g, '-')}`;
  const grupy = [...new Set(options.map((o) => o.grupa ?? ''))];
  const opcje = (g: string) =>
    options.filter((o) => (o.grupa ?? '') === g).map((o) => <option value={o.id}>{o.nazwa}</option>);
  return (
    <div class="picker">
      <label for={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange((e.currentTarget as HTMLSelectElement).value)}>
        {grupy.map((g) => (g ? <optgroup label={g}>{opcje(g)}</optgroup> : opcje(g)))}
      </select>
    </div>
  );
}
