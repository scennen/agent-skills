# Модуль 03: PPTX — анатомия и пределы

PPTX — zip+XML (PresentationML), 16:9 (12192000×6858000 EMU). Минимум: мастер + пустой layout + тема + слайды-textbox'ы.

## Части контейнера

`[Content_Types].xml` → `_rels/.rels` → `ppt/presentation.xml` → `ppt/_rels/presentation.xml.rels` → `ppt/slideMasters/slideMaster1.xml` (+rels к layout и theme) → `ppt/slideLayouts/slideLayout1.xml` → `ppt/theme/theme1.xml` → `ppt/slides/slideN.xml` (+rels к layout на каждый слайд).

Слайды используют textbox-элементы (не плейсхолдеры), поэтому layout может быть пустым — PowerPoint и LibreOffice открывают контейнер без вопросов.

## Формат входа

Один слайд на строку: `Заголовок|пункт1;пункт2;пункт3`. Без «|» — слайд только с заголовком. Кириллица поддерживается (UTF-8 XML).

## Пределы

Нет: изображения, графики, диаграммы, заметки докладчика, переходы, мастер-темы на выбор (одна тёмная-голубая палитра «Minimal»). Для «картинок-слайдов» — LibreOffice headless или внешняя библиотека.

## Проверка

Открытие в PowerPoint/LibreOffice; структурная сверка XML-частей (well-formedness). Selftest: `node scripts/build-pptx.mjs --selftest`.
