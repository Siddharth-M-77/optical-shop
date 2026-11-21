/**
 * Minimal RFC 4180 CSV builder.
 * Values starting with = + - @ are prefixed with ' to prevent spreadsheet formula injection.
 */
const escapeCell = (value) => {
  if (value === null || value === undefined) return '';
  let str = value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  if (/[",\n\r]/.test(str)) str = `"${str.replace(/"/g, '""')}"`;
  return str;
};

/**
 * @param {Array<{ header: string, value: (row) => any }>} columns
 * @param {Array<object>} rows
 */
export const toCsv = (columns, rows) => {
  const head = columns.map((c) => escapeCell(c.header)).join(',');
  const body = rows.map((row) => columns.map((c) => escapeCell(c.value(row))).join(',')).join('\r\n');
  // BOM so Excel opens UTF-8 (e.g. ₹ symbol, Hindi names) correctly
  return `﻿${head}\r\n${body}`;
};
