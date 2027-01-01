/** Komórka CSV: liczby to kwoty (dwa miejsca po przecinku), reszta to tekst. */
export type CsvCell = string | number;

function format(value: CsvCell): string {
  if (typeof value === 'number') return value.toFixed(2).replace('.', ',');
  // apostrof sprawia, że arkusz nie uruchomi tekstu jako formuły (np. nazwy zaczynającej się od "=")
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${text.replace(/"/g, '""')}"`;
}

/** Pobiera plik CSV, który polski Excel otwiera od razu: średniki, przecinek dziesiętny, UTF-8 z BOM. */
export function downloadCsv(filename: string, rows: CsvCell[][]): void {
  const content = rows.map((row) => row.map(format).join(';')).join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
