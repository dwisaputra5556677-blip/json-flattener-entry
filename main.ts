import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const IN = process.env.MAKEFUN_INPUT_DIR || "/input";
const OUT = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(OUT, { recursive: true });

function esc(s: string): string {
  if (
    s.indexOf(",") < 0 &&
    s.indexOf('"') < 0 &&
    s.indexOf("\n") < 0 &&
    s.indexOf("\r") < 0
  ) {
    return s;
  }
  return '"' + s.replaceAll('"', '""') + '"';
}

function flattenInto(
  obj: Record<string, unknown>,
  prefix: string,
  row: Map<string, string>,
  cols: Set<string>,
): void {
  for (const k in obj) {
    const v = obj[k];
    const key = prefix ? prefix + "." + k : k;
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      flattenInto(v, key, row, cols);
    } else {
      cols.add(key);
      row.set(
        key,
        v === null ? "" : Array.isArray(v) ? JSON.stringify(v) : String(v),
      );
    }
  }
}

for (const name of readdirSync(IN)) {
  if (!name.endsWith(".in")) continue;
  const data = JSON.parse(readFileSync(IN + "/" + name, "utf8"));
  const cols = new Set();
  const rows = new Array(data.length);
  for (let i = 0; i < data.length; i++) {
    const row = new Map();
    const item = data[i];
    if (item !== null && typeof item === "object" && !Array.isArray(item)) {
      flattenInto(item, "", row, cols);
    }
    rows[i] = row;
  }
  const sorted = [...cols].sort();
  const lines = new Array(rows.length + 1);
  lines[0] = sorted.map(esc).join(",");
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const cells = new Array(sorted.length);
    for (let j = 0; j < sorted.length; j++) {
      const v = row.get(sorted[j]);
      cells[j] = v === undefined ? "" : esc(v);
    }
    lines[i + 1] = cells.join(",");
  }
  writeFileSync(
    OUT + "/" + name.slice(0, -3) + ".out",
    lines.join("\n") + "\n",
  );
}
