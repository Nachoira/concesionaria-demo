export function descargarCsv(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escapar = (val: string | number) => {
    const str = String(val ?? '');
    const needsQuotes = str.includes(';') || str.includes(',') || str.includes('"') || str.includes('\n');
    const clean = str.replace(/"/g, '""');
    return needsQuotes ? `"${clean}"` : clean;
  };

  const lines = [
    headers.map(escapar).join(';'),
    ...rows.map((r) => r.map(escapar).join(';')),
  ];

  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
