import Papa from "papaparse";
import XLSX from "xlsx";
const safeValue = v => {
  if (v === undefined || v === null || v === "") return null;
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "number" && !Number.isFinite(v)) return null;
  if (typeof v === "string") return v.slice(0, 2000);
  return v;
};
export function parseDataset(buffer, filename) {
  const ext = filename.toLowerCase().split(".").pop();
  let raw;
  if (ext === "csv") {
    const parsed = Papa.parse(buffer.toString("utf8"), { header: true, skipEmptyLines: true, dynamicTyping: true });
    if (parsed.errors.length) throw Object.assign(new Error("Could not parse CSV"), { status: 400 });
    raw = parsed.data;
  } else if (ext === "xlsx" || ext === "xls") {
    const wb = XLSX.read(buffer, { type: "buffer", cellDates: true, sheetRows: 10001 });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    raw = XLSX.utils.sheet_to_json(sheet, { defval: null, raw: true });
  } else throw Object.assign(new Error("Only CSV and XLSX files are supported"), { status: 400 });
  if (!raw.length) throw Object.assign(new Error("The uploaded file has no data rows"), { status: 400 });
  if (raw.length > 10000) throw Object.assign(new Error("Maximum 10,000 rows per dataset"), { status: 413 });
  const columns = Object.keys(raw[0] || {});
  if (!columns.length || columns.length > 100) throw Object.assign(new Error("Dataset must contain 1–100 columns"), { status: 400 });
  const rows = raw.map(r => Object.fromEntries(columns.map(c => [c, safeValue(r[c])])));
  const types = columns.map(name => {
    const vals = rows.map(r => r[name]).filter(v => v !== null);
    const dtype = vals.length && vals.every(v => typeof v === "number") ? "number" :
      vals.length && vals.every(v => typeof v === "boolean") ? "boolean" : "string";
    return { name, dtype };
  });
  const missing = Object.fromEntries(columns.map(c => [c, rows.filter(r => r[c] === null).length]));
  const duplicateRows = rows.length - new Set(rows.map(r => JSON.stringify(r))).size;
  return { rows, columns: types, rowCount: rows.length, quality: { missing, duplicateRows } };
}
