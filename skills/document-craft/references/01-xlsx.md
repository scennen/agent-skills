# Модуль 01: XLSX — анатомия и пределы

XLSX — zip+XML (OOXML SpreadsheetML). Генератор скилла пишет минимальный контейнер: один лист, inline-строки, формулы.

## Части контейнера

`[Content_Types].xml` → `_rels/.rels` → `xl/workbook.xml` → `xl/_rels/workbook.xml.rels` → `xl/worksheets/sheet1.xml`.

Ключевые решения: inline-строки (без sharedStrings.xml), dimension из фактических данных, числа — `<v>`, текст — `t="inlineStr"`, формулы — `<f>` (пересчёт — на стороне приложения при открытии).

## Что поддерживается

Кириллица (UTF-8), числа/даты-строками, формулы (`=SUM(B2:B10)`), имя листа до 31 символа, значения с запятыми в CSV через кавычки (RFC 4180).

## Пределы

Нет: стили ячеек, объединения, несколько листов, charts, pivot, условное форматирование. Это сознательный минимум «данные для людей и сверки». Сложные отчёты — LibreOffice headless, Excel, внешние библиотеки (SheetJS) в изолированном пакете.

## Проверка

`unzip -l file.xlsx` + открыть в LibreOffice/Excel. Selftest: `node scripts/build-xlsx.mjs --selftest`.
