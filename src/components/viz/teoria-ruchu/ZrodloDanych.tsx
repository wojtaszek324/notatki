// Rozwijana notka „Skąd te dane” pod wykresem z wybranym pojazdem.

export default function ZrodloDanych({ zrodlo, zalozenia }: { zrodlo: string; zalozenia: string }) {
  return (
    <details class="zrodlo">
      <summary>Skąd te dane (z internetu, do sprawdzenia)</summary>
      <p><strong>Źródła:</strong> {zrodlo}.</p>
      <p><strong>Założenia:</strong> {zalozenia}.</p>
    </details>
  );
}
