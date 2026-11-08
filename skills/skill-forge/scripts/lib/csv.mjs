/**
 * agent-skills: общий CSV-парсер коллекции (RFC4180).
 * Валидатор и тесты импортируют этот модуль. Правила:
 * - разделитель — запятая;
 * - поле в кавычках может содержать запятые, переносы строк и "" (двойные кавычки);
 * - переносы строк: \n, \r\n, \r;
 * - парсер читает поток посимвольно, поэтому поле в кавычках
 *   корректно переживает внутренние переносы строк.
 */

/**
 * Разбивает CSV-контент на логические записи с учетом кавычек.
 * @param {string} content - содержимое CSV-файла
 * @returns {string[]} массив записей; каждая запись — исходная строка полей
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
      // Трактует \r\n и \r как один разделитель записей.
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
 * Парсит CSV-запись (одну логическую строку) в массив полей по RFC4180.
 * @param {string} line - одна запись CSV
 * @returns {string[]} массив полей (без обрезки содержимого)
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
 * Парсит содержимое CSV-файла в заголовки и строки-объекты.
 * @param {string} content - содержимое CSV-файла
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
    // Поле служебное: делаем неперечисляемым, чтобы не конфликтовало с колонкой CSV.
    Object.defineProperty(row, '__fieldCount', { value: values.length, enumerable: false });
    rows.push(row);
  }

  return { headers, rows };
}
