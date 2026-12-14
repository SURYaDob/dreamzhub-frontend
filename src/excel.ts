// xlsx (~412KB minified) is loaded on demand: the vendor chunk is only fetched
// the first time the user actually exports or imports a spreadsheet, keeping
// the initial page load light.
type XlsxModule = typeof import("xlsx");

let xlsxModule: Promise<XlsxModule> | null = null;

function loadXlsx(): Promise<XlsxModule> {
  xlsxModule ??= import("xlsx");
  return xlsxModule;
}

export async function exportToExcel<T extends Record<string, unknown>>(
  data: T[],
  filename: string
): Promise<void> {
  const XLSX = await loadXlsx();
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export async function importFromExcel(file: File): Promise<Record<string, unknown>[]> {
  const XLSX = await loadXlsx();
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: "array" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  if (!ws) throw new Error("No sheets found in file");
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
}
