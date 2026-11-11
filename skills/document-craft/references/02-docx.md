# Модуль 02: DOCX — анатомия и пределы

DOCX — zip+XML (WordprocessingML). Минимальный контейнер: документ + стили Title/Heading2.

## Части контейнера

`[Content_Types].xml` → `_rels/.rels` → `word/document.xml` → `word/styles.xml`.

## Что поддерживается

Заголовок документа (аргумент `--title`), `# ` → Title, `## ` → Heading2, `- ` → маркер списка, обычные абзацы, кириллица (UTF-8), A4 + поля.

## Пределы

Нет: таблицы, изображения, колонтитулы, track changes, стили кроме Title/Heading2, нумерованные списки. Документ «из markdown-структуры» — не WYSIWYG-редактор.

## Шаблоны использования

Отчёты для заказчика, протоколы, сводки из CI (`--out report.docx` из пайплайна). Для docx с таблицами — генерация через LibreOffice headless или docx-lib в изолированном пакете.

## Проверка

`unzip -l`, открытие в LibreOffice. Selftest: `node scripts/build-docx.mjs --selftest`.
