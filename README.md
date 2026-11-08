# Agent Skills Collection 🧠

Коллекция профессиональных модульных скиллов (навыков) для современных AI-ассистентов и автономных кодинг-агентов (Google Antigravity, Gemini CLI, Claude Code, Cursor).

Репозиторий спроектирован как расширяемый каталог: каждый скилл изолирован в собственной директории внутри папки `skills/` и содержит готовую базу знаний, исполняемые инструменты, примеры и регламенты качества. Целостность коллекции проверяет валидатор из `skill-forge` — CI гоняет его на каждый push.

---

## 📦 Каталог доступных скиллов

| Скилл | Версия | Описание | Директория |
| :--- | :---: | :--- | :--- |
| **`web-ultimate-builder`** | `2.2.0` | Мастер-скилл: полный пайплайн осознанной сборки лендингов, SaaS-сервисов, дашбордов и веб-приложений без шаблонного AI-слапа. 18 модулей знаний, 13 CSV-каталогов, 4 живых примера, исполняемый бюджет-контроль. | [`skills/web-ultimate-builder/`](skills/web-ultimate-builder/) |
| **`design-intelligence`** | `1.0.0` | Визуальные исследования: архетипы стиля, палитры OKLCH, типографика, иконки, 1934 Google Fonts через офлайн-поисковик. | [`skills/design-intelligence/`](skills/design-intelligence/) |
| **`frontend-craft`** | `1.0.0` | Планка качества кода: формы, состояния UI, бюджеты производительности, доступность, цикл самопроверки. | [`skills/frontend-craft/`](skills/frontend-craft/) |
| **`motion-tactile`** | `1.0.0` | Физика микровзаимодействий: 20 законов движения, каталог 17 категорий анимаций, CSS-токены движения. | [`skills/motion-tactile/`](skills/motion-tactile/) |
| **`persuade-landing`** | `1.0.0` | Продающие страницы: 34 паттерна структуры лендинга, движок текста, SEO-мета и CTA. | [`skills/persuade-landing/`](skills/persuade-landing/) |
| **`security-audit`** | `1.0.0` | Предрелизный аудит: 27 проверяемых правил безопасности, двойной аудит и отчет Before/After. | [`skills/security-audit/`](skills/security-audit/) |
| **`skill-forge`** | `1.0.0` | Мета-скилл: генератор каркаса скиллов, валидатор коллекции, регламенты экономии токенов. | [`skills/skill-forge/`](skills/skill-forge/) |
| **`grill-me`** | `1.0.0` | Жесткое интервью рыхлой идеи: раунды вопросов с рекомендациями, поддержка незнающего пользователя, выход в прототип. | [`skills/grill-me/`](skills/grill-me/) |
| **`intent-pipeline`** | `1.0.0` | Пайплайн «сначала вопросы, потом работа»: интервью → бриф → прототип → спека → срезы → сборка. | [`skills/intent-pipeline/`](skills/intent-pipeline/) |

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
└── skills/                       # 9 скиллов коллекции
    ├── web-ultimate-builder/     # Мастер-пайплайн (модели, примеры, тест)
    ├── grill-me/                 # Интервью рыхлой идеи (первая стадия любой работы)
    ├── intent-pipeline/          # Пайплайн: интервью → спека → срезы → сборка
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
npm run ci                                                # оба шага (как в CI)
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
