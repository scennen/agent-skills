# Agent Skills Collection 🧠

Коллекция профессиональных модульных скиллов (навыков) для современных AI-ассистентов и автономных кодинг-агентов (Google Antigravity, Gemini CLI, Claude Code, Cursor).

Репозиторий спроектирован как расширяемый каталог: каждый скилл изолирован в собственной директории внутри папки `skills/` и содержит готовую базу знаний, исполняемые инструменты, примеры и регламенты качества. Целостность коллекции проверяет валидатор из `skill-forge` — CI гоняет его на каждый push.

---

## 📦 Каталог доступных скиллов

| Скилл | Версия | Описание | Директория |
| :--- | :---: | :--- | :--- |
| **`web-ultimate-builder`** | `2.2.1` | Мастер-скилл: полный пайплайн осознанной сборки лендингов, SaaS-сервисов, дашбордов и веб-приложений без шаблонного AI-слапа. 19 модулей знаний, 13 CSV-каталогов, 5 живых примеров, исполняемый бюджет-контроль. | [`skills/web-ultimate-builder/`](skills/web-ultimate-builder/) |
| **`design-intelligence`** | `1.0.0` | Визуальные исследования: архетипы стиля (триада Безопасный/Смелый/Неожиданный), память стилей, палитры OKLCH с расчетом контраста WCAG AA, типографика с флагом кириллицы, 1934 Google Fonts через офлайн-поисковик. | [`skills/design-intelligence/`](skills/design-intelligence/) |
| **`frontend-craft`** | `1.0.0` | Планка качества кода: формы, состояния UI, бюджеты производительности, доступность, математическая сходимость данных, цикл самопроверки. | [`skills/frontend-craft/`](skills/frontend-craft/) |
| **`motion-tactile`** | `1.1.0` | Физика микровзаимодействий: 20 законов движения, каталог 17 категорий анимаций, CSS-токены движения, prefers-reduced-motion и тач-зоны. | [`skills/motion-tactile/`](skills/motion-tactile/) |
| **`persuade-landing`** | `1.1.0` | Продающие страницы: 34 паттерна структуры лендинга, 4 формулы офферов, пиксельные нормы сниппетов, мета-теги TG/VK и запрет фейковых отзывов. | [`skills/persuade-landing/`](skills/persuade-landing/) |
| **`security-audit`** | `1.1.0` | Предрелизный аудит: 34 проверяемых правила безопасности, консольный сканер с exit 1, автодетектирование стека проекта. | [`skills/security-audit/`](skills/security-audit/) |
| **`skill-forge`** | `1.0.0` | Мета-скилл: генератор каркаса скиллов, валидатор коллекции, синхронизатор дубликатов, оценщик точности триггеров и единый верификатор. | [`skills/skill-forge/`](skills/skill-forge/) |
| **`grill-me`** | `1.1.0` | Жесткое интервью рыхлой идеи: раунды вопросов, профиль --quick, фиксация допущений в отдельный раздел, раунд сбора доказательств. | [`skills/grill-me/`](skills/grill-me/) |
| **`intent-pipeline`** | `1.4.0` | Сквозной оркестратор проекта: 7 стадий (0 — паспорт репозитория: идентичность, стадия, охват, режим; блокирующие ворота), профили quick/standard/full/slice, ворота gate.mjs. | [`skills/intent-pipeline/`](skills/intent-pipeline/) |
| **`operate-app`** | `1.0.0` | SaaS и дашборды: эргономика плотных таблиц, моноширинные числа, Cmd+K, 6 состояний UI, синхронизация URL search params и хоткеи. | [`skills/operate-app/`](skills/operate-app/) |
| **`backend-craft`** | `1.2.0` | Архитектура данных и бэкенда: идемпотентность мутаций, курсорная пагинация, RFC 7807, транзакции SELECT FOR UPDATE, каталоги схем PostgreSQL. | [`skills/backend-craft/`](skills/backend-craft/) |
| **`asset-pipeline`** | `1.0.0` | Подготовка медиа-ресурсов: адаптивные варианты AVIF и WebP (480/960/1600px) через sharp, манифест лицензий и атрибуции `assets/manifest.json`, контроль веса под бюджеты LCP. | [`skills/asset-pipeline/`](skills/asset-pipeline/) |
| **`code-janitor`** | `1.0.0` | Периодическая уборка кодовой базы: мёртвый код, дублирование, избыточная сложность. Автоскан `dead-scan.mjs`, протокол безопасного удаления R0/R1/R2, 12 приёмов упрощения, отчёт до/после. | [`skills/code-janitor/`](skills/code-janitor/) |
| **`prompt-compiler`** | `1.0.0` | Из сырого запроса в боевой промпт: разбирает неоднозначность по 8 классам, задаёт до 4 блокирующих вопросов, компилирует промпт по шаблону из 12 секций с измеримыми критериями приёмки. Линтер `lint-prompt.mjs` в комплекте. | [`skills/prompt-compiler/`](skills/prompt-compiler/) |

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
├── benchmarks/                   # Бенчмарки и эталонные брифы
│   ├── golden-briefs/            # 10 эталонных задач по ключевым доменам
│   └── measure-tokens.mjs        # Замер экономии токенов контекста LLM
└── skills/                       # 13 скиллов коллекции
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
    ├── security-audit/           # Безопасность перед релизом
    └── skill-forge/              # Валидатор и генератор скиллов
```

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

### 1. Установка в Google Antigravity / Gemini CLI
Скопируйте нужный скилл в пользовательскую директорию конфигурации:
```bash
# Windows
xcopy /E /I skills\web-ultimate-builder %USERPROFILE%\.gemini\config\skills\web-ultimate-builder

# macOS / Linux
cp -r skills/web-ultimate-builder ~/.gemini/config/skills/web-ultimate-builder
```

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
