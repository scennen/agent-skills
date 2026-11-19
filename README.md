# Agent Skills Collection 🧠

Коллекция профессиональных скиллов (навыков) для AI-ассистентов и автономных кодинг-агентов: Google Antigravity, Gemini CLI, Claude Code, Cursor.

Репозиторий устроен по профессиям. Верхний уровень задает общий промпт профессии. Внутри лежат подразделения с узкими промптами, знаниями, данными и инструментами. Часть профессий живет одним `SKILL.md` без подразделений. Валидатор из `pipeline/forge` проверяет всю коллекцию на каждый push.

Корневой `PROJECT-STATE.md` хранит служебное состояние для AI-агента. Файл задает стадию, стек, команды, решения, риски и следующий шаг. Передачу сессии держит `HANDOFF.md`. Журнал решений, известные сбои и карту контекста держит папка `docs/`.

---

## 📦 Каталог профессий

### 🎨 `designer` — `2.1.0`

Дизайнер отвечает за лицо, смысл и поведение продукта. Общий промпт: [`skills/designer/SKILL.md`](skills/designer/SKILL.md).

| Подразделение | Версия | Описание | Директория |
| :--- | :---: | :--- | :--- |
| **`ui`** | `1.0.0` | Стиль, архетипы, палитры OKLCH с контрастом WCAG AA, типографика с флагом кириллицы, иконки и 1934 Google Fonts. | [`skills/designer/ui/`](skills/designer/ui/) |
| **`ux`** | `1.0.1` | SaaS, дашборды и CRM: плотные таблицы, моноширинные числа, `Cmd+K`, состояния UI и горячие клавиши. | [`skills/designer/ux/`](skills/designer/ux/) |
| **`research`** | `1.0.0` | UX-исследования: интервью, юзабилити-тесты, таблица доказательств и синтез выводов. | [`skills/designer/research/`](skills/designer/research/) |
| **`ux-writing`** | `1.0.0` | Текст внутри продукта: кнопки, формы, ошибки, пустые состояния, онбординг и глоссарий. | [`skills/designer/ux-writing/`](skills/designer/ux-writing/) |
| **`motion`** | `1.1.0` | Физика микровзаимодействий: 20 законов движения, каталог 17 категорий анимаций, токены движения и `prefers-reduced-motion`. | [`skills/designer/motion/`](skills/designer/motion/) |
| **`communication`** | `1.2.0` | Лендинги и текст: 34 паттерна структуры, формулы офферов, микротексты кнопок, SEO-мета и запрет фейковых отзывов. | [`skills/designer/communication/`](skills/designer/communication/) |
| **`assets`** | `1.0.0` | Медиа: адаптивные AVIF и WebP, три разрешения, манифест лицензий и бюджеты веса под LCP. | [`skills/designer/assets/`](skills/designer/assets/) |

### 🛠️ `engineer` — `2.0.0`

Инженер отвечает за работающий код, надежный API и безопасность. Общий промпт: [`skills/engineer/SKILL.md`](skills/engineer/SKILL.md).

| Подразделение | Версия | Описание | Директория |
| :--- | :---: | :--- | :--- |
| **`frontend`** | `1.0.0` | Планка качества кода: формы, состояния UI, доступность, бюджеты Core Web Vitals, устранение CLS и цикл самопроверки. | [`skills/engineer/frontend/`](skills/engineer/frontend/) |
| **`backend`** | `2.0.0` | Надежный API: идемпотентность, курсорная пагинация, RFC 7807, транзакции и защита от N+1. | [`skills/engineer/backend/`](skills/engineer/backend/) |
| **`security`** | `1.1.0` | Предрелизный аудит: 34 проверяемых правила, консольный сканер с exit 1 и отчет Before/After. | [`skills/engineer/security/`](skills/engineer/security/) |

### ⚙️ `pipeline` — `2.2.0`

Процесс отвечает за порядок работы, когда задача выходит за рамки одной профессии. Общий промпт: [`skills/pipeline/SKILL.md`](skills/pipeline/SKILL.md).

| Подразделение | Версия | Описание | Директория |
| :--- | :---: | :--- | :--- |
| **`intake`** | `1.0.0` | Знакомство с проектом: сканер файлов и Git, черновик `PROJECT-STATE.md`, карта контекста и передача в `intent`. | [`skills/pipeline/intake/`](skills/pipeline/intake/) |
| **`interview`** | `1.1.0` | Жесткое интервью: раунды вопросов, профиль `--quick`, раздел допущений и сбор доказательств. | [`skills/pipeline/interview/`](skills/pipeline/interview/) |
| **`intent`** | `1.4.0` | Сквозной процесс: 7 стадий, 3 профиля, ворота `gate.mjs`, состояние `PROJECT-STATE.md`, передача `HANDOFF.md` и защита от устаревания. | [`skills/pipeline/intent/`](skills/pipeline/intent/) |
| **`builder`** | `2.3.0` | Мастер-сборка: полный цикл веб-продукта, 19 модулей знаний, примеры, бюджет-контроль и обновление состояния. | [`skills/pipeline/builder/`](skills/pipeline/builder/) |
| **`forge`** | `2.0.0` | Станок коллекции: генератор каркасов профессий и подразделений, валидатор, синхронизатор данных и оценщик триггеров. | [`skills/pipeline/forge/`](skills/pipeline/forge/) |

### 📋 Продуктовые и управленческие профессии

| Профессия | Версия | Описание | Директория |
| :--- | :---: | :--- | :--- |
| **`product-manager`** | `1.0.0` | Видение продукта, аудитория, ценность, приоритизация, roadmap, метрики роста, PRD и проверка гипотез. | [`skills/product-manager/`](skills/product-manager/) |
| **`project-manager`** | `1.0.0` | План проекта, владельцы задач, критический путь, ресурсы, журнал рисков и статус из фактов. | [`skills/project-manager/`](skills/project-manager/) |
| **`business-analyst`** | `1.0.0` | Рынок и конкуренты, `TAM/SAM/SOM`, юнит-экономика, финансовая модель, цена и окупаемость. | [`skills/business-analyst/`](skills/business-analyst/) |

### 🧩 Аналитика и данные

| Профессия | Версия | Описание | Директория |
| :--- | :---: | :--- | :--- |
| **`system-analyst`** | `1.0.0` | Требования, пользовательские сценарии, контракты интеграций, `NFR` и трассировка внутри `SPEC.md` и `TICKETS.md`. | [`skills/system-analyst/`](skills/system-analyst/) |
| **`database`** | `1.0.0` | Схема, ключи, индексы, обратимые миграции, RLS, архетипы SaaS-схем и аудит производительности запросов. | [`skills/database/`](skills/database/) |

### 🏗️ Инженерия и качество

| Профессия или подразделение | Версия | Описание | Директория |
| :--- | :---: | :--- | :--- |
| **`architect`** | `1.0.0` | Границы системы, компоненты, потоки данных, стиль интеграций, отказоустойчивость и `ADR`. | [`skills/architect/`](skills/architect/) |
| **`devops`** | `1.1.0` | Инфраструктура кодом, CI/CD, секреты, релизы, откаты, наблюдаемость и восстановление из копий. | [`skills/devops/`](skills/devops/) |
| **`devops/sre`** | `1.0.0` | Надежность: SLI/SLO, бюджет ошибок, алерты, дежурство, инциденты и постмортемы. | [`skills/devops/sre/`](skills/devops/sre/) |
| **`qa-engineer`** | `1.0.0` | Стратегия тестов, тест-план, автотесты, дефекты, регрессия и живой QA-проход перед релизом. | [`skills/qa-engineer/`](skills/qa-engineer/) |
| **`tech-writer`** | `1.0.0` | Документация API, руководства, внутренние регламенты, справки и проверяемые примеры. | [`skills/tech-writer/`](skills/tech-writer/) |

---

## 📁 Архитектура репозитория

```
agent-skills/
├── AGENTS.md                     # Главные директивы (ASD-STE100, Craft Floor, Безопасность)
├── README.md                     # Этот документ
├── PROJECT-STATE.md              # Служебное состояние проекта для AI-агента
├── HANDOFF.md                    # Передача текущей сессии
├── CHANGELOG.md                  # История версий (Keep a Changelog)
├── CONTRIBUTING.md               # Регламент вклада
├── docs/
│   ├── DECISIONS.md              # Журнал устойчивых решений
│   ├── KNOWN-ISSUES.md           # Реестр известных сбоев
│   ├── CONTEXT-MAP.md            # Карта контекста коллекции
│   └── plans/                    # Брифы, спеки и планы срезов
├── .github/workflows/ci.yml      # CI: тест, валидация, состояние, дрейф и карта
├── package.json                  # Команды: npm test, npm run validate, npm run state
├── starters/                     # Готовые стартеры проектов
├── benchmarks/                   # Бенчмарки, эталонные брифы и замер токенов
└── skills/                       # 12 профессий и 16 подразделений
    ├── designer/                 # 7 подразделений
    │   ├── SKILL.md              # Общий промпт профессии
    │   ├── README.md
    │   ├── ui/PROMPT.md          # Подразделение визуальной системы
    │   ├── ux/PROMPT.md          # Подразделение рабочих интерфейсов
    │   ├── research/PROMPT.md    # Подразделение UX-исследований
    │   ├── ux-writing/PROMPT.md  # Подразделение текста в продукте
    │   ├── motion/PROMPT.md      # Подразделение движения
    │   ├── communication/        # Подразделение текста и лендинга
    │   └── assets/               # Подразделение медиа
    ├── engineer/                 # 3 подразделения
    │   ├── SKILL.md              # Общий промпт профессии
    │   ├── README.md
    │   ├── frontend/PROMPT.md    # Подразделение интерфейса
    │   ├── backend/PROMPT.md     # Подразделение API и транзакций
    │   └── security/PROMPT.md    # Подразделение аудита
    ├── pipeline/                 # 5 подразделений
    │   ├── SKILL.md              # Общий промпт процесса
    │   ├── README.md
    │   ├── intake/PROMPT.md      # Подразделение знакомства
    │   ├── interview/PROMPT.md   # Подразделение интервью
    │   ├── intent/PROMPT.md      # Подразделение процесса
    │   ├── builder/PROMPT.md     # Подразделение сборки
    │   └── forge/PROMPT.md       # Подразделение мета-инструментов
    ├── product-manager/          # Один SKILL.md без подразделений
    ├── project-manager/          # Один SKILL.md без подразделений
    ├── business-analyst/         # Один SKILL.md без подразделений
    ├── system-analyst/           # Один SKILL.md без подразделений
    ├── architect/                # Один SKILL.md без подразделений
    ├── database/                 # Один SKILL.md, references/, data/, scripts/
    ├── devops/                   # 1 подразделение
    │   ├── SKILL.md              # Общий промпт профессии
    │   ├── README.md
    │   └── sre/PROMPT.md         # Подразделение надежности
    ├── qa-engineer/              # Один SKILL.md без подразделений
    └── tech-writer/              # Один SKILL.md без подразделений
```

Каждое подразделение держит одинаковый скелет:

```
<профессия>/<подразделение>/
├── PROMPT.md     # Промпт: frontmatter, центральный вопрос, навигатор
├── README.md     # Документация подразделения
├── references/   # Модули базы знаний
├── data/         # CSV-каталоги (RFC4180, опционально)
├── templates/    # Готовые артефакты (опционально)
├── scripts/      # Zero-dependency инструменты (опционально)
└── examples/     # Живые примеры HTML5 / CSS3 (опционально)
```

---

## 🧭 Служебное состояние проекта

AI-агент создает `PROJECT-STATE.md` при первом знакомстве с проектом. Сканер `pipeline/intake` собирает черновик. Файл лежит в корне проекта. Он хранит факты, которые нужны агенту в новой сессии.

| Раздел | Что хранит |
| :--- | :--- |
| Назначение | Что делает проект и для кого. |
| Стадия | Текущая стадия, ворота и активный план. |
| Стек | Язык, версии, зависимости и назначение слоев. |
| Команды | Запуск, тесты, сборка и проверки. |
| Карта файлов | Путь, роль и владелец ключевых файлов. |
| Артефакты | Бриф, спека, план и их статус. |
| Решения | Устойчивые решения с причиной и статусом. |
| Риски и известные сбои | Влияние, мера и владелец. |
| Следующий шаг | Конкретные действия после сессии. |
| Журнал сессий | Дата, задача, результат и следующий шаг. |

Стадии файла: `route`, `brief`, `prototype`, `spec`, `plan`, `build`, `measure`, `maintenance`.

Связанные артефакты:

| Артефакт | Путь | Назначение |
| :--- | :--- | :--- |
| Передача сессии | `HANDOFF.md` | Текущая задача, блокировки и следующий шаг. |
| Журнал решений | `docs/DECISIONS.md` | Устойчивые решения, причины и альтернативы. |
| Известные сбои | `docs/KNOWN-ISSUES.md` | Подтвержденные сбои, обходы и владельцы. |
| Карта контекста | `docs/CONTEXT-MAP.md` | Роли, промпты, скрипты и данные. |

```bash
# Создать черновик сканером
node skills/pipeline/intake/scripts/scan.mjs . --write

# Создать файл из шаблона
node skills/pipeline/intent/scripts/state-check.mjs --init .

# Проверить файл
npm run state

# Строгая проверка перед релизом
npm run state:strict

# Проверить отставание состояния от кода
npm run state:drift

# Построить и проверить карту контекста
npm run context:write
npm run context:check
```

Строгая проверка ловит пустые разделы, неизвестную стадию, битые пути и секреты. Шаблоны: [`skills/pipeline/intent/templates/`](skills/pipeline/intent/templates/).

---

## 🚀 Как использовать скиллы

### 1. Установка в Google Antigravity / Gemini CLI

Копируйте профессию целиком. Подразделение ссылается на родительский `SKILL.md`.

```bash
# macOS / Linux
cp -r skills/designer ~/.gemini/config/skills/designer

# Windows
xcopy /E /I skills\designer %USERPROFILE%\.gemini\config\skills\designer
```

### 2. Подключение в проект

Поместите папку профессии в `.agent/skills/` или сошлитесь на нее в файле инструкций агента (`AGENTS.md` или `CLAUDE.md`).

Агент сначала читает `SKILL.md` профессии. Затем агент открывает только нужный `PROMPT.md` подразделения.

### 3. Проверка целостности

```bash
node skills/pipeline/forge/scripts/validate.mjs   # валидация всей коллекции
node skills/pipeline/builder/scripts/test-skill.mjs  # тест мастер-подразделения
npm run state                                     # проверка PROJECT-STATE.md
npm run state:drift                               # отставание состояния от кода
npm run context:check                             # актуальность карты контекста
npm run test:state                                # тест проверки состояния
npm run verify                                    # полный пайплайн качества и безопасности
npm run ci                                        # запуск в CI
npm run tokens                                    # замер токенов по профессиям
```

---

## 🛠️ Как добавить новый скилл

### Новая профессия

```bash
node skills/pipeline/forge/scripts/new-skill.mjs data-science \
  --description "Фокус профессии и назначение (40+ символов)"
```

Генератор создаст `skills/data-science/SKILL.md` и `README.md`.

Профессия может жить одним `SKILL.md` без подразделений. Добавляйте подразделение только тогда, когда нужен отдельный узкий промпт.

### Новое подразделение

```bash
node skills/pipeline/forge/scripts/new-skill.mjs designer/branding \
  --description "Фокус подразделения и назначение (40+ символов)"
```

Генератор создаст `skills/designer/branding/PROMPT.md`, `README.md` и рабочие директории. Флаги `--with-data` и `--with-search` добавят CSV-каталог и канонический поисковик.

Затем:

1. Заполните навигатор реальными модулями в `references/` и README.
2. Зарегистрируйте триггеры в `evals/triggers.json`. Добавьте поля `should`, `should_not` и `near_miss`.
3. Добавьте подразделение в таблицу каталога выше и в `SKILL.md` профессии.
4. Обновите карту командой `npm run context:write`.
5. Прогоните валидатор и оценки: `npm run validate` и `npm run evals`.

Стандарты качества: текст по **ASD-STE100**, планка **Craft Floor**, без заглушек. Валидатор ловит `TODO`, `FIXME` и фейковые данные.

---

## ⚖️ Лицензия

MIT License. Свободно для личного и коммерческого использования.
