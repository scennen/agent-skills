# Frontend: инженерная планка качества кода

**Frontend** — подразделение профессии `engineer` для инженерной планки качества фронтенда. Превращает дизайн-токены в рабочий интерфейс и удерживает планку: завершенность, согласованность чисел, доступность WCAG AA, скорость.

## 📁 Структура

```
engineer/frontend/
├── PROMPT.md                        # Манифест: 3 закона, навигатор, последовательность
├── README.md                       # Этот файл
├── references/
│   ├── 01-craft-floor.md           # Планка Craft Floor, оптическая геометрия, WCAG AA, мобильная гигиена
│   ├── 02-forms-and-input.md       # Формы: анатомия поля, валидация, автозаполнение, многошаговость
│   ├── 03-performance-budget.md    # Бюджеты Core Web Vitals, изображения, шрифты, JS, сеть
│   ├── 04-ui-states.md             # Таблицы, тосты, модалки, 4 обязательных состояния UI
│   └── 05-self-verification-loop.md # Протокол самопроверки агента до сдачи работы
├── scripts/
│   └── search.mjs                  # Поисковик каталогов (байтовая копия канонического движка)
└── data/
    ├── charts.csv                  # 25 типов графиков: когда что рисовать
    ├── app-interface.csv           # 32 правила продуктовых интерфейсов
    ├── react-performance.csv       # 44 паттерна производительности React
    └── ux-guidelines.csv           # 119 правил UX с good/bad и сниппетами
```

## ⚡ Быстрый старт

```bash
# Почему лагает список? Запрос по React-производительности
node scripts/search.mjs "virtual list scroll" --domain react

# Какой график под мои данные?
node scripts/search.mjs "share categories percentage" --domain chart

# Правила UX (поиск по 119 правилам)
node scripts/search.mjs "sticky navigation" --domain ux
```

## 🔁 Флоу ревью чужого интерфейса

Классический сценарий скилла — правка чужого интерфейса:

1. Прогоните статическую проверку по модулю 05: поиск заглушек и запрещенных `transition: all`.
2. Измерьте Core Web Vitals (модуль 03).
3. Пройдите 15-пунктный дизайн-аудит мастер-скилла (модуль 07) и оформите таблицу правок Before/After.

## 🤝 Соседние скиллы

* Токены и палитры — `designer/ui`.
* Физика движения — `designer/motion`.
* Предрелизная безопасность — `engineer/security`.
* Полный цикл — мастер `pipeline/builder`.

## ⚖️ Синхронность копий

`scripts/search.mjs` байт в байт совпадает с каноном в `skills/pipeline/forge/scripts/lib/search.mjs`. Валидатор (`npm run validate`) сверяет копии.
