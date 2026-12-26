/** One value for a spreadsheet. A text that starts like a formula gets an apostrophe, so that nothing is calculated. */
const cell = (value: string | number) => {
  const text = typeof value === "string" && /^[=+\-@\t]/.test(value) ? `'${value}` : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Saves a table as a file that Excel, Numbers and Google Sheets open */
export function downloadCsv(name: string, rows: (string | number)[][]) {
  // The mark at the start tells Excel that the file is UTF-8
  const url = URL.createObjectURL(new Blob([`\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
