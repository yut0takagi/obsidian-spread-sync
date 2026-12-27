export interface FormatOpts {
  header: boolean;
  transpose?: boolean;
}

export interface TableModel {
  header: string[];
  body: string[][];
}

/** Lay out sheet values as a header row and body rows of plain strings. Null when there is nothing to show. */
export function toTableModel(rows: unknown[][], opts: FormatOpts): TableModel | null {
  if (!rows.length) return null;
  let data = rows.map((r) => r.map((v) => String(v ?? "")));
  if (opts.transpose) {
    const source = data;
    const cols = Math.max(...source.map((r) => r.length));
    data = Array.from({ length: cols }, (_, c) => source.map((r) => r[c] ?? ""));
  }
  const width = Math.max(...data.map((r) => r.length));
  data = data.map((r) => [...r, ...Array.from({ length: width - r.length }, () => "")]);

  if (opts.header) return { header: data[0], body: data.slice(1) };
  return { header: Array.from({ length: width }, (_, i) => `col${i + 1}`), body: data };
}

/**
 * Render sheet values as a table of plain text.
 *
 * Cells are never rendered as Markdown or HTML: anyone who can edit the sheet
 * decides what they hold, so a cell could otherwise load remote images, embed
 * other notes, or run a Dataview query in the reader's vault.
 */
export function renderTableElement(host: HTMLElement, rows: unknown[][], opts: FormatOpts): void {
  const model = toTableModel(rows, opts);
  if (!model) return;
  const table = host.createEl("table");
  const headRow = table.createEl("thead").createEl("tr");
  for (const text of model.header) headRow.createEl("th", { text });
  const tbody = table.createEl("tbody");
  for (const row of model.body) {
    const tr = tbody.createEl("tr");
    for (const text of row) tr.createEl("td", { text });
  }
}
