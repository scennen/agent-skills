---
project: "agent-skills"
stage: "maintenance"
status: "active"
updated: "2026-12-02"
owner: "Arseniy Obukhov"
plan: "none"
---

# Состояние проекта: agent-skills

> Служебный файл для AI-агента. Прочитайте его первым. Затем прочитайте `HANDOFF.md`, `docs/DECISIONS.md` и `docs/KNOWN-ISSUES.md`. Обновите файл в конце сессии. Секреты и персональные данные не пишите.

## 📌 Назначение

Коллекция профессиональных скиллов для AI-кодинг-агентов. Она держит 12 профессий и 31 подразделение. Агент читает `SKILL.md` профессии, затем нужный `PROMPT.md`. Коллекция задает стандарты текста, дизайна, кода и процесса. Она также держит состояние проекта, передачу сессии, журнал решений, известные сбои и карту контекста.

## 🚦 Стадия

| Поле | Значение |
| :--- | :--- |
| Стадия | `maintenance` |
| Стадия pipeline | после 6 |
| Ворота | релиз `2.5.0` |
| Активный план | `none` |

Current work: merged remote `v1.22.0` into release `2.5.0`, implemented subagents under the Elephant–Goldfish Model (EGM), and documented third-party license notices. Integrated 15 units into professions. Added 7 subagents in `agents/`, the EGM protocol, `THIRD-PARTY-NOTICES.md`, and support in CLI, MCP, and the validator.

## 🧱 Стек

| Слой | Технология | Версия | Зачем |
| :--- | :--- | :--- | :--- |
| Runtime | Node.js | >=18 | Скрипты проверки и генераторы. |
| Модули | ESM | стандарт | Единый формат `import`. |
| Зависимости | нет | 0 | Проверки идут без установки пакетов. |
| Тексты | Markdown | CommonMark | Промпты и документация. |
| Метаданные | YAML frontmatter | — | Имя, версия и описание скилла. |
| Данные | CSV RFC4180 | — | Каталоги лендингов, шрифтов и схем. |
| Примеры | HTML5 и CSS3 | — | Живые демонстрации интерфейсов. |
| CI | GitHub Actions | — | Валидация, состояние, дрейф и карта на каждый push. |

## 🛠️ Команды

| Действие | Команда |
| :--- | :--- |
| Проверить состояние | `npm run state` |
| Строгая проверка состояния | `npm run state:strict` |
| Проверить отставание состояния | `npm run state:drift` |
| Проверить карту контекста | `npm run context:check` |
| Построить карту контекста | `npm run context:write` |
| Создать черновик состояния | `npm run intake -- . --write` |
| Валидировать коллекцию | `npm run validate` |
| Запустить тесты | `npm test` |
| Тест состояния | `npm run test:state` |
| Полный CI | `npm run ci` |
| Полная верификация | `npm run verify` |
| Линтер текстов | `npm run prose -- skills` |
| Замер токенов | `npm run tokens` |
| Оценка триггеров | `npm run eval -- --all` |
| Создать скилл | `npm run new-skill -- <профессия>` |
| Синхронизировать данные | `npm run sync-data` |

## 🗂️ Карта файлов

| Путь | Роль | Владелец |
| :--- | :--- | :--- |
| `AGENTS.md` | Директивы текста, качества, состояния и безопасности. | человек |
| `HANDOFF.md` | Передача текущей сессии. | AI-агент |
| `README.md` | Каталог профессий и правила установки. | человек |
| `CHANGELOG.md` | История версий. | человек |
| `package.json` | Версия, команды и границы Node.js. | человек |
| `skills/` | Промпты 12 профессий и 31 подразделение. | коллекция |
| `agents/` | 7 subagent profiles using the Elephant–Goldfish Model (EGM). | collection |
| `THIRD-PARTY-NOTICES.md` | Third-party MIT notices and methodology attributions. | maintainer |
| `docs/DECISIONS.md` | Журнал устойчивых решений. | коллекция |
| `docs/KNOWN-ISSUES.md` | Реестр известных сбоев. | коллекция |
| `docs/CONTEXT-MAP.md` | Карта контекста коллекции. | коллекция |
| `evals/triggers.json` | 43 набора триггеров и пары `near_miss`. | коллекция |
| `benchmarks/` | Замеры токенов и эталонные брифы. | коллекция |
| `starters/` | Готовые стартеры проектов. | коллекция |
| `scripts/` | Вспомогательные проверки. | коллекция |
| `PROJECT-STATE.md` | Этот файл состояния. | AI-агент |

## 📦 Артефакты

| Артефакт | Путь | Статус |
| :--- | :--- | :--- |
| Каталог профессий | `README.md` | актуален |
| Триггеры | `evals/triggers.json` | 43 набора |
| Шаблон состояния | `skills/pipeline/intent/templates/PROJECT-STATE.md` | готово |
| Шаблон передачи | `skills/pipeline/intent/templates/HANDOFF.md` | готово |
| Шаблон решений | `skills/pipeline/intent/templates/DECISIONS.md` | готово |
| Шаблон сбоев | `skills/pipeline/intent/templates/KNOWN-ISSUES.md` | готово |
| Проверка состояния | `skills/pipeline/intent/scripts/state-check.mjs` | готово |
| Проверка дрейфа | `skills/pipeline/intent/scripts/state-drift.mjs` | готово |
| Сканер проекта | `skills/pipeline/intake/scripts/scan.mjs` | готово |
| Карта контекста | `skills/pipeline/intake/scripts/context-map.mjs` | готово |
| EGM protocol | `skills/pipeline/intent/references/06-egm-and-subagents.md` | ready |
| Subagent catalog | `agents/README.md` | ready |
| Decision log | `docs/DECISIONS.md` | 18 decisions |
| Известные сбои | `docs/KNOWN-ISSUES.md` | 6 записей |
| Карта контекста | `docs/CONTEXT-MAP.md` | актуальна |

## 🧠 Решения

| Номер | Дата | Решение | Причина | Статус |
| :--- | :--- | :--- | :--- | :--- |
| Р-01 | 2026-11-19 | Держать профессии и подразделения в одном дереве. | Агент читает общий промпт, затем узкий. | действует |
| Р-02 | 2026-11-19 | Разрешить профессии без подразделений. | Одного `SKILL.md` хватает узкой роли. | действует |
| Р-03 | 2026-11-19 | Хранить состояние в `PROJECT-STATE.md` в корне. | Файл виден агенту в любой сессии. | действует |
| Р-04 | 2026-11-19 | Держать скрипты без зависимостей. | Проверки идут без установки пакетов. | действует |
| Р-05 | 2026-11-19 | Проверять состояние в `npm run ci`. | Файл не устареет молча. | действует |
| Р-06 | 2026-11-19 | Создать подразделение `pipeline/intake`. | Знакомство с проектом отличается от ведения стадий. | действует |
| Р-07 | 2026-11-19 | Хранить состязательные пары в поле `near_miss`. | Соседние скиллы получают отдельную проверку. | действует |
| Р-08 | 2026-11-19 | Сравнивать свежесть состояния с коммитом кода. | Git дает точную дату без ручных меток. | действует |
| Р-09 | 2026-11-19 | Генерировать карту контекста скриптом. | Ручная карта быстро устаревает. | действует |
| Р-10 | 2026-11-19 | Хранить передачу сессии в `HANDOFF.md`. | Новая сессия видит текущую задачу и шаг. | действует |
| Р-11 | 2026-11-19 | Вести известные сбои в `docs/KNOWN-ISSUES.md`. | Ограничения не теряются в обсуждениях. | действует |
| Р-12 | 2026-11-19 | Проверять карту командой `npm run context:check`. | Устаревшая карта ломает навигацию агента. | действует |
| Р-13 | 2026-11-19 | Отправлять релиз `2.5.0` через ветку `release/2.4.0`. | Remote `main` ушел вперед, force push уничтожил бы работу. | действует |
| Р-14 | 2026-11-19 | Переносить скиллы remote в существующие профессии. | Пользователь исключил новые профессии. | действует |
| Р-15 | 2026-11-19 | Сливать remote стратегией `ours`, затем переносить файлы. | Конфликты 34 файлов дешевле перенести по карте. | действует |
| Р-17 | 2026-12-02 | Store EGM subagents in the root `agents/` directory. | Preserves profession structure and `SKILL.md` description budgets. | active |
| Р-18 | 2026-12-02 | Maintain third-party MIT notices in `THIRD-PARTY-NOTICES.md`. | Complies with MIT license terms for data catalogs and process references. | active |

Полный журнал: `docs/DECISIONS.md`.

## ⚠️ Риски и известные сбои

| Риск или сбой | Влияние | Мера | Владелец |
| :--- | :--- | :--- | :--- |
| Рост числа скиллов раздувает контекст. | Агент тратит окно на выбор. | Держать таблицу маршрутизации и замер `npm run tokens`. | человек |
| Триггеры соседних скиллов пересекаются. | Агент открывает лишний промпт. | Проверять `npm run eval -- --all` и пары `near_miss`. | коллекция |
| Документация отстает от кода. | Агент читает неверные команды. | Проверять ссылки в `npm run validate` и карту. | коллекция |
| Локальный Node.js ниже версии 18. | Скрипты с `node:` и ESM падают. | Запускать проверки на Node.js 18 или 20. | человек |
| Состояние отстает от кода. | Новая сессия видит старую картину. | Проверять `npm run state:drift`. | коллекция |
| CI не запускает `npm run verify`. | Часть проверок идет только локально. | Запускать `npm run verify` перед релизом. | коллекция |
| Remote `main` ушел на `v1.22.0`. | Push отклонен, 34 конфликта при слиянии. | Слияние `ours` выполнено, файлы перенесены. | человек |

Известные сбои: `docs/KNOWN-ISSUES.md`.

## ▶️ Следующий шаг

1. Открыть pull request из `release/2.4.0` в `main`.
2. Провести ревью и слить ветку.
3. Подтвердить релиз `2.5.0` после слияния.

## 🕘 Журнал сессий

| Дата | Агент | Задача | Результат | Дальше |
| :--- | :--- | :--- | :--- | :--- |
| 2026-11-19 | AI-агент | Добавить `pipeline/intake`, решения, передачу, сбои, карту и `near_miss`. | Протоколы и проверки готовы, коммит `2.4.0` создан. | Открыть PR из `release/2.4.0` в `main`. |
| 2026-11-19 | AI-агент | Слить remote `v1.22.0` с релизом и перенести содержимое. | 15 подразделений, MCP, CLI и golden-тесты перенесены. Версия `2.5.0`. | Прогнать CI и открыть PR. |
| 2026-12-02 | AI Agent | Add subagents, EGM protocol, and third-party license notices. | Created `agents/` (7 profiles), `06-egm-and-subagents.md`, `THIRD-PARTY-NOTICES.md`, and CLI, MCP, validator, and map support. | Run CI/verify checks and open PR. |
