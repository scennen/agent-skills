/**
 * agent-skills: shared CSV parser for the collection (RFC4180).
 * The validator and tests import this module. Rules:
 * - delimiter is comma;
 * - a quoted field may contain commas, line breaks, and "" (escaped double quotes);
 * - line breaks: \n, \r\n, \r;
 * - the parser reads character by character, so a quoted field
 *   correctly survives internal line breaks.
 */

/**
 * Splits CSV content into logical records respecting quoted fields.
 * @param {string} content - CSV file contents
 * @returns {string[]} array of records; each record is a raw field line
 */
function splitRecords(content) {
  const records = [];
  let record = '';
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const char = content[i];

    if (inQuotes) {
      if (char === '"' && content[i + 1] === '"') {
        record += '""';
        i++;
      } else if (char === '"') {
        inQuotes = false;
        record += char;
      } else {
        record += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      record += char;
      continue;
    }

    if (char === '\n' || char === '\r') {
      // Treats \r\n and \r as a single record delimiter.
      if (char === '\r' && content[i + 1] === '\n') i++;
      if (record.trim().length > 0) records.push(record);
      record = '';
      continue;
    }

    record += char;
  }

  if (record.trim().length > 0) records.push(record);
  return records;
}

/**
 * Parses a CSV record (one logical line) into an array of fields per RFC4180.
 * @param {string} line - one CSV record
 * @returns {string[]} array of fields (content not trimmed)
 */
export function splitCSVLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields;
}

/**
 * Parses CSV file contents into headers and row objects.
 * @param {string} content - CSV file contents
 * @returns {{headers: string[], rows: object[]}}
 */
export function parseCSV(content) {
  const records = splitRecords(content);
  if (records.length === 0) return { headers: [], rows: [] };

  const headers = splitCSVLine(records[0]).map(header => header.trim());
  const rows = [];

  for (let i = 1; i < records.length; i++) {
    const values = splitCSVLine(records[i]);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = (values[index] ?? '').trim();
    });
    // Internal field: make non-enumerable so it doesn't conflict with CSV columns.
    Object.defineProperty(row, '__fieldCount', { value: values.length, enumerable: false });
    rows.push(row);
  }

  return { headers, rows };
}
