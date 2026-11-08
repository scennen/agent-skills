# Design Intelligence Skill 🎨 (v1.0.0)

**Design Intelligence** — фокусный скилл визуальных исследований интерфейса. Отвечает на вопрос «каким лицом выглядит продукт» и собирает фундамент дизайн-системы: архетип, палитру, типографику.

## 📁 Структура

```
design-intelligence/
├── SKILL.md                     # Манифест: протокол исследования, карта каталогов
├── README.md                    # Этот файл
├── references/
│   ├── 01-style-archetypes.md   # 4 архетипа, шрифтовые решения, инвентаризация, анти-штампы
│   ├── 02-color-tokens.md       # Правило 60-30-10, OKLCH, контраст, темная/светлая темы
│   ├── 03-typography-system.md  # Пары шрифтов, трекинг по кеглю, шкала кеглей, кириллица
│   └── 04-inventory-method.md   # Форма брифа на 8 фактов + шпаргалка команд поиска
├── templates/
│   └── design-tokens.css        # Стартовый файл токенов (OKLCH, скругления, пружины, тени)
├── scripts/
│   └── search.mjs               # Поисковик по каталогам (байтовая копия канонического движка)
└── data/
    ├── styles.csv               # 90 стилей интерфейсов
    ├── colors.csv               # 192 палитры в shadcn-формате
    ├── typography.csv           # 74 пары шрифтов
    ├── icons.csv                # 105 иконок с импорт-кодами
    └── google-fonts.csv         # 1934 записи Google Fonts
```

## ⚡ Быстрый старт

```bash
# Полный дизайн-проход по одному запросу
node scripts/search.mjs "fintech dashboard" --design-system

# Точечные домены
node scripts/search.mjs "queue tracking museum" --domain icon
node scripts/search.mjs "editorial serif" --domain font
```

## 🤝 Соседние скиллы

* **`frontend-craft`** — превращает токены в рабочий код и проверяет качество.
* **`motion-tactile`** — подбирает физику микровзаимодействий.
* **`web-ultimate-builder`** — мастер-пайплайн полного цикла, этот скилл вынесен из его фазы 1.

## ⚖️ Синхронность копий

Файл `scripts/search.mjs` идентичен байт в байт копии в `frontend-craft/scripts/`. Валидатор репозитория (`npm run validate`) сравнивает хэши и останавливает сборку при расхождении.
