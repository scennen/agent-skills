# Agent Skills Collection 🧠

Коллекция профессиональных модульных скиллов (навыков) для современных AI-ассистентов и автономных кодинг-агентов (Google Antigravity, Gemini CLI, Claude Code, Cursor).

Репозиторий спроектирован как расширяемый каталог: каждый скилл изолирован в собственной директории внутри папки `skills/` и содержит готовую базу знаний, исполняемые инструменты, примеры и регламенты качества. Целостность коллекции проверяет валидатор из `skill-forge` — CI гоняет его на каждый push.

---

## 📦 Каталог доступных скиллов

| Скилл | Версия | Описание | Директория |
| :--- | :---: | :--- | :--- |
| **`web-ultimate-builder`** | `2.3.1` | Мастер-скилл: полный пайплайн осознанной сборки лендингов, SaaS-сервисов, дашбордов и веб-приложений без шаблонного AI-слапа. 19 модулей знаний, 13 CSV-каталогов, 5 живых примеров, исполняемый бюджет-контроль. | [`skills/web-ultimate-builder/`](skills/web-ultimate-builder/) |
| **`design-intelligence`** | `1.0.0` | Визуальные исследования: архетипы стиля (триада Безопасный/Смелый/Неожиданный), память стилей, палитры OKLCH с расчетом контраста WCAG AA, типографика с флагом кириллицы, 1934 Google Fonts через офлайн-поисковик. | [`skills/design-intelligence/`](skills/design-intelligence/) |
| **`frontend-craft`** | `1.0.0` | Планка качества кода: формы, состояния UI, бюджеты производительности, доступность, математическая сходимость данных, цикл самопроверки. | [`skills/frontend-craft/`](skills/frontend-craft/) |
| **`motion-tactile`** | `1.1.0` | Физика микровзаимодействий: 20 законов движения, каталог 17 категорий анимаций, CSS-токены движения, prefers-reduced-motion и тач-зоны. | [`skills/motion-tactile/`](skills/motion-tactile/) |
| **`persuade-landing`** | `1.2.0` | Продающие страницы: 34 паттерна структуры лендинга, 4 формулы офферов, пиксельные нормы сниппетов, мета-теги TG/VK и запрет фейковых отзывов. | [`skills/persuade-landing/`](skills/persuade-landing/) |
| **`security-audit`** | `1.2.0` | Предрелизный аудит: 34 проверяемых правила безопасности, консольный сканер с exit 1, автодетектирование стека проекта. | [`skills/security-audit/`](skills/security-audit/) |
| **`skill-forge`** (maintainer-only) | `1.3.0` | Мета-скилл: генератор каркаса скиллов, валидатор коллекции, синхронизатор дубликатов, оценщик точности триггеров и единый верификатор. | [`skills/skill-forge/`](skills/skill-forge/) |
| **`grill-me`** | `1.1.0` | Жесткое интервью рыхлой идеи: раунды вопросов, профиль --quick, фиксация допущений в отдельный раздел, раунд сбора доказательств. | [`skills/grill-me/`](skills/grill-me/) |
| **`intent-pipeline`** | `1.9.0` | Сквозной оркестратор проекта: 7 стадий (0 — паспорт репозитория: идентичность, стадия, охват, режим; блокирующие ворота), профили quick/standard/full/slice, ворота gate.mjs. | [`skills/intent-pipeline/`](skills/intent-pipeline/) |
| **`operate-app`** | `1.0.0` | SaaS и дашборды: эргономика плотных таблиц, моноширинные числа, Cmd+K, 6 состояний UI, синхронизация URL search params и хоткеи. | [`skills/operate-app/`](skills/operate-app/) |
| **`backend-craft`** | `1.2.0` | Архитектура данных и бэкенда: идемпотентность мутаций, курсорная пагинация, RFC 7807, транзакции SELECT FOR UPDATE, каталоги схем PostgreSQL. | [`skills/backend-craft/`](skills/backend-craft/) |
| **`asset-pipeline`** | `1.0.0` | Подготовка медиа-ресурсов: адаптивные варианты AVIF и WebP (480/960/1600px) через sharp, манифест лицензий и атрибуции `assets/manifest.json`, контроль веса под бюджеты LCP. | [`skills/asset-pipeline/`](skills/asset-pipeline/) |
| **`code-janitor`** | `1.1.0` | Периодическая уборка кодовой базы: мёртвый код, дублирование, избыточная сложность. Автоскан `dead-scan.mjs`, протокол безопасного удаления R0/R1/R2, 12 приёмов упрощения, отчёт до/после. | [`skills/code-janitor/`](skills/code-janitor/) |
| **`prompt-compiler`** | `1.0.0` | Из сырого запроса в боевой промпт: разбирает неоднозначность по 8 классам, задаёт до 4 блокирующих вопросов, компилирует промпт по шаблону из 12 секций с измеримыми критериями приёмки. Линтер `lint-prompt.mjs` в комплекте. | [`skills/prompt-compiler/`](skills/prompt-compiler/) |
| **`test-craft`** | `1.3.0` | Тесты сервисов, кода и дизайна: матрица рисков, пирамиды по типу продукта, `test-scan.mjs` (качество тестов), regression pack, нагрузочный зонд `load-check.mjs`, протокол баг-фикса (repro → fix → регрессия → verify), TDD-цикл (red → green → refactor), ворота перед мержем. | [`skills/test-craft/`](skills/test-craft/) |
| **`release-conductor`** | `1.1.0` | Релиз и CI/CD: ворота `release-check.mjs` (semver/CHANGELOG/дерево), превью-окружения, expand-contract миграции, release notes и план отката. | [`skills/release-conductor/`](skills/release-conductor/) |
| **`observe-ops`** | `1.0.0` | Эксплуатация и наблюдаемость: SLO и error budget, логи/метрики/трейсы по ролям, алерты без шума, runbook'и и postmortem без blame. | [`skills/observe-ops/`](skills/observe-ops/) |
| **`doc-sync`** (maintainer-only) | `1.0.1` | Актуальность документации: `doc-drift.mjs` ловит дрейф (каталог ↔ frontmatter, «# N скиллов», ссылки, CHANGELOG ↔ package.json), exit 1 при дрейфе. | [`skills/doc-sync/`](skills/doc-sync/) |
| **`dep-hygiene`** | `1.0.0` | Гигиена зависимостей: `dep-audit.mjs` (lockfile, exact-пины, расщепление workspaces), свежесть и уязвимости, лицензии, дисциплина новых зависимостей. | [`skills/dep-hygiene/`](skills/dep-hygiene/) |
| **`discovery-scout`** | `1.0.0` | Discovery до интервью: карточка исследования (аудитория, альтернативы, ценовые ориентиры), 6 сигналов жизнеспособности, DISCOVERY.md ≤ 1 экрана. | [`skills/discovery-scout/`](skills/discovery-scout/) |
| **`hypothesis-forge`** | `1.0.0` | Гипотезы и проверка спроса до кода: JTBD-интервью, карточка ценности, эксперименты (fake door, waitlist, concierge, smoke-лендинг), kill/pivot/continue и MVP с критериями. HYPOTHESIS.md в `docs/plans/<slug>/`. | [`skills/hypothesis-forge/`](skills/hypothesis-forge/) |
| **`product-analyst`** | `1.1.0` | Продуктовый аналитик: функциональные и нефункциональные требования (MoSCoW, трассировка), метрики успеха (воронка, retention, CAC/LTV/NPS), ТЗ с критериями приёмки, user stories INVEST, roadmap Now/Next/Later с kill/scale. | [`skills/product-analyst/`](skills/product-analyst/) |
| **`code-review-craft`** | `1.0.0` | Командное код-ревью как гейт перед мержем: риск-зоны первыми (схема/auth/платежи/контракты), шкала Critical/Required/Optional/Nit, вердикты approve / request changes, `diff-risk-scan.mjs`. | [`skills/code-review-craft/`](skills/code-review-craft/) |
| **`context-craft`** | `1.0.0` | Инжиниринг контекста агентных коллекций: progressive disclosure, SKILL.md ≤ 13 КБ, бюджет каталога описаний ≤ 15000 (`budget-check.mjs`), навигатор фаз, разрезание монолитов, eval-дисциплина. | [`skills/context-craft/`](skills/context-craft/) |
| **`git-craft`** | `1.0.0` | Git-дисциплина команды: conventional commits, короткоживущие ветки, PR-гигиена (`pr-size.mjs`), безопасный revert/reflog/bisect, хуки как ворота качества. | [`skills/git-craft/`](skills/git-craft/) |
| **`mcp-builder`** | `1.1.0` | Создание MCP-серверов (Model Context Protocol): stdio/streamable-HTTP, tools/resources/prompts, JSON Schema контракты, безопасность, zero-dep пример сервера с --selftest. | [`skills/mcp-builder/`](skills/mcp-builder/) |
| **`document-craft`** | `1.0.0` | Документы без внешних зависимостей: .xlsx из CSV (формулы), .docx из строк, .pptx 16:9, .pdf (Latin-1; кириллица — честное ограничение). Zero-dep генераторы с --selftest. | [`skills/document-craft/`](skills/document-craft/) |
| **`diagram-craft`** | `1.0.0` | Диаграммы как код (Mermaid): по вопросу читателя — тип (flowchart / sequence / erDiagram / stateDiagram / gantt), ≤ 15–20 узлов, подписанные рёбра, одно направление, связка с intent-pipeline и doc-sync. | [`skills/diagram-craft/`](skills/diagram-craft/) |

---

> **Maintainer-only**: скиллы `skill-forge` и `doc-sync` — инструменты гейтов и поддержки самой коллекции agent-skills. Копировать их в пользовательский проект нет смысла: они валидируют каталог/версии/CHANGELOG репозитория-коллекции, а не ваш проект. Все остальные 25 скиллов автономны.

---

## 📁 Архитектура репозитория

```
agent-skills/
├── AGENTS.md                     # Главные директивы (ASD-STE100, Craft Floor, Безопасность)
├── README.md                     # Этот документ
├── CHANGELOG.md                  # История версий (Keep a Changelog)
├── CONTRIBUTING.md               # Регламент вклада
├── .github/workflows/ci.yml      # CI: тест мастера + валидация коллекции
├── package.json                  # Команды: npm test, npm run validate, npm run ci
├── starters/                     # Готовые стартеры проектов
│   ├── static-starter/           # Статический лендинг (HTML5 + Tailwind)
│   └── app-starter/              # SaaS веб-приложение (React 18 + TS + Tailwind)
├── mcp/                          # agent-skills-mcp: MCP-сервер коллекции + Code Mode доки
├── benchmarks/                   # maintainer-only: бенчмарки и эталонные брифы
│   ├── golden-briefs/            # 10 эталонных задач по ключевым доменам
│   └── measure-tokens.mjs        # Замер экономии токенов контекста LLM
└── skills/                       # 28 скиллов коллекции
    ├── web-ultimate-builder/     # Мастер-пайплайн (модели, примеры, тест)
    ├── grill-me/                 # Интервью рыхлой идеи (первая стадия любой работы)
    ├── intent-pipeline/          # Пайплайн: паспорт → интервью → спека → срезы → сборка → измерение
    ├── operate-app/              # SaaS, дашборды, CRM и плотные рабочие интерфейсы
    ├── backend-craft/            # Архитектура данных, транзакции, RFC 7807 и схемы БД
    ├── asset-pipeline/           # Медиа: AVIF/WebP, манифест лицензий, бюджеты LCP
    ├── code-janitor/             # Уборка: мёртвый код, дублирование, упрощение
    ├── design-intelligence/      # Дизайн-исследования и каталоги
    ├── frontend-craft/           # Инженерная планка кода
    ├── motion-tactile/           # Движение и тактильность
    ├── persuade-landing/         # Лендинги и тексты
    ├── code-review-craft/        # Код-ревью как гейт перед мержем
    ├── context-craft/            # Инжиниринг контекста агентных коллекций
    ├── git-craft/                # Git-дисциплина: коммиты, PR, откат
    ├── mcp-builder/              # MCP-серверы: инструменты для агентов
    ├── document-craft/           # Документы xlsx/docx/pptx/pdf без зависимостей
    ├── security-audit/           # Безопасность перед релизом
    ├── skill-forge/              # Валидатор и генератор скиллов
    ├── prompt-compiler/          # Сырой запрос → боевой промпт из 12 секций + линтер
    ├── test-craft/               # Тесты: пирамиды, регрессия, нагрузка, баг-фикс
    ├── release-conductor/        # Релиз: ворота, превью, expand-contract, откат
    ├── observe-ops/              # Эксплуатация: SLO, алерты, runbook'и, postmortem
    ├── doc-sync/                 # Актуальность документации: doc-drift.mjs
    ├── dep-hygiene/              # Зависимости: инвентарь, лицензии, обновления
    ├── discovery-scout/          # Discovery: карточка исследования до интервью
    ├── hypothesis-forge/         # Гипотезы и спрос: JTBD, эксперименты, MVP
    ├── diagram-craft/            # Диаграммы как код (Mermaid): тип под вопрос, ≤ 20 узлов
    └── product-analyst/          # Требования, метрики, ТЗ и roadmap
```

## 🛠️ Контуры коллекции (для мейнтейнеров, не для исполнительных задач)

`benchmarks/` (эталонные брифы и замер токенов) и `evals/` (триггеры и golden-прогоны) — служебные контуры качества самого репозитория. Исполнительному агенту, решающему пользовательскую задачу, они не нужны и в контекст задачи не загружаются: скиллы берут знания из своего `SKILL.md` и `references/`. Правила для скиллов — в `CONTRIBUTING.md` и `skills/skill-forge/SKILL.md`.

---

## 🗺️ Покрытие цикла разработки

| Фаза цикла | Скилл |
| :--- | :--- |
| Discovery (стоит ли делать) | `discovery-scout` · `hypothesis-forge` |
| Требования и ТЗ | `product-analyst` |
| Сырой запрос → промпт | `prompt-compiler` |
| Идея → бриф | `grill-me` |
| Маршрут, охват, режим | `intent-pipeline` (стадия 0, паспорт) |
| Дизайн и контент | `design-intelligence` · `motion-tactile` · `persuade-landing` · `operate-app` |
| Сборка | `frontend-craft` · `backend-craft` · `web-ultimate-builder` |
| Ревью и уборка | `code-janitor` |
| Код-ревью перед мержем | `code-review-craft` · git-дисциплина — `git-craft` |
| Агентная инженерия | `context-craft` · `mcp-builder` · `mcp/agent-skills-mcp` |
| Документы для людей | `document-craft` |
| Тесты и QA | `test-craft` (функциональные, регрессия, нагрузка, баги) · UI — `verify-browser` · безопасность — `security-audit` |
| Безопасность | `security-audit` |
| Релиз | `release-conductor` |
| Эксплуатация | `observe-ops` |
| Зависимости и медиа-лицензии | `dep-hygiene` · `asset-pipeline` |
| Документация | `doc-sync` |
| Здоровье коллекции | `skill-forge` |

---

Каждый скилл держит одинаковый скелет:

```
<skill>/
├── SKILL.md      # Манифест: frontmatter, центральный вопрос, навигатор
├── README.md     # Документация скилла
├── references/   # Модули базы знаний
├── data/         # CSV-каталоги (RFC4180)
├── templates/    # Готовые артефакты (CSS-токены)
├── scripts/      # Zero-dependency инструменты
└── examples/     # Живые примеры (HTML5 / CSS3)
```

---

## 🚀 Как использовать скиллы

Скиллы автономны: папка скилла — самодостаточный артефакт (знания + zero-dep скрипты + данные). Копировать её можно целиком в любую ИИ-среду — внешние зависимости и сеть не требуются. Исключения — два инструмента мейнтейнеров коллекции (см. пометку «maintainer-only» в каталоге выше): они работают над самим agent-skills.

**Установщик (CLI):**

```bash
# из клонированного репозитория
node scripts/skills-cli.mjs list                                  # каталог 28 скиллов
node scripts/skills-cli.mjs install web-ultimate-builder          # авто-детект среды (Gemini/Claude → иначе .agent/skills)
node scripts/skills-cli.mjs install test-craft operate-app --ide cursor
node scripts/skills-cli.mjs install --all --ide gemini --force
node scripts/skills-cli.mjs doctor test-craft                     # проверить установленный скилл

# из npm (после публикации пакета @scennen/agent-skills)
npx @scennen/agent-skills install web-ultimate-builder
```

`install` копирует скилл в `~/.gemini/config/skills/` / `~/.claude/skills/` / `.cursor/rules/` / `.windsurf/rules/` / `.agent/skills/` (или `--target <dir>`), без перезаписи без `--force`. `doctor` проверяет ссылки и прогоняет `--selftest` установленной копии.

**Тарболлы:** GitHub Releases (тег `v*`) собирают по одному `.tar.gz` на скилл + `agent-skills-all.tar.gz` + `SHA256SUMS.txt` (workflow `.github/workflows/release.yml`, запускается пушем тега мейнтейнером).

### 1. Установка в ИИ-среду (матрица)

| Среда | Куда копировать папку скилла | Команда (macOS / Linux) |
| :--- | :--- | :--- |
| Google Antigravity / Gemini CLI | `~/.gemini/config/skills/<skill>` | `cp -r skills/web-ultimate-builder ~/.gemini/config/skills/web-ultimate-builder` |
| Claude Code | `~/.claude/skills/<skill>` | `cp -r skills/test-craft ~/.claude/skills/test-craft` |
| Cursor (проект) | `.cursor/rules/<skill>` | `cp -r skills/operate-app .cursor/rules/operate-app` |
| Windsurf (проект) | `.windsurf/rules/<skill>` | `cp -r skills/git-craft .windsurf/rules/git-craft` |
| Codex / AGENTS.md-инструменты | `.agent/skills/<skill>` + ссылка в `AGENTS.md` | `cp -r skills/backend-craft .agent/skills/backend-craft` |
| Локально в проект (любой агент) | `.agent/skills/<skill>` | см. «Подключение в проект» |

Windows: `xcopy /E /I skills\web-ultimate-builder %USERPROFILE%\.gemini\config\skills\web-ultimate-builder` (замените целевой каталог под свою среду).

### 2. Подключение в проект (Локальный режим)
Поместите папку скилла в корень вашего проекта в `.agent/skills/` или сошлитесь на него в файле инструкций агента (`AGENTS.md` или `CLAUDE.md`).

### 3. Проверка целостности
```bash
node skills/web-ultimate-builder/scripts/test-skill.mjs   # тест мастер-скилла
node skills/skill-forge/scripts/validate.mjs              # валидация всей коллекции
npm run verify                                            # полный пайплайн качества и безопасности (5 шагов)
npm run ci                                                # запуск в CI
```

---

## 🛠️ Как добавить новый скилл в этот репозиторий

Стандартный путь — генератор из skill-forge:

```bash
node skills/skill-forge/scripts/new-skill.mjs my-new-skill \
  --description "Фокус и назначение скилла (40+ символов)"
```

Генератор создаст каркас по регламенту: `SKILL.md` с frontmatter версии 0.1.0, навигатор, README, директории `references/`, `templates/`, `examples/`. Флаги `--with-data` и `--with-search` добавят каталог данных и канонический поисковик.

Затем:

1. Заполните навигатор реальными модулями в `references/` и README.
2. Пропишите связь с соседями по коллекции.
3. Прогоните валидатор: `node skills/skill-forge/scripts/validate.mjs`.
4. Добавьте скилл в таблицу каталога выше и закоммитьте.

Стандарты quality: текст по **ASD-STE100**, планка **Craft Floor**, без заглушек — валидатор ловит `TODO`, `FIXME` и фейковые данные.

---

## ⚖️ Лицензия

MIT License. Свободно для личного и коммерческого использования.
