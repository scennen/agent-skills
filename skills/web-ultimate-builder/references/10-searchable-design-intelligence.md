# Модуль 10: Локальная база дизайн-интеллекта (Searchable Design Intelligence)

> Локальная база знаний профессионального дизайна: 90 стилей, 190+ палитр, каталоги типографики, графиков и UX-правил с мгновенным локальным поиском.

Вместо того чтобы наугад выдумывать цвета и шрифты, агент или разработчик могут запросить проверенную дизайн-систему через встроенный поисковый движок `scripts/search.mjs`.

---

## ⚡ Как запускать поиск (Zero-Dependency Node.js Engine)

Скрипт работает полностью оффлайн, использует стандартную библиотеку Node.js и выдает результат за 50 миллисекунд:

### 1. Генерация полной дизайн-системы под задачу:
```bash
node scripts/search.mjs "fintech b2b dashboard" --design-system
node scripts/search.mjs "crypto trading app" --design-system
node scripts/search.mjs "luxury e-commerce" --design-system
node scripts/search.mjs "developer tool terminal" --design-system
```
Выдает:
* Рекомендуемый стиль интерфейса (ограничения, эффекты, анимации).
* Точные токены цветов (Primary, Accent, Background, Card, Border, Ring).
* Проверенную шрифтовую пару (Display + Body).
* Подходящие типы графиков и библиотеки визуализации.
* Специфические UX-правила для этого типа продукта.

### 2. Точечный поиск по доменам:
* **Цвета:** `node scripts/search.mjs "healthcare clinic" --domain color`
* **Стили:** `node scripts/search.mjs "brutalism" --domain style`
* **Графики:** `node scripts/search.mjs "revenue comparison" --domain chart`
* **Типографика:** `node scripts/search.mjs "modern editorial serif" --domain typography`
* **UX-правила:** `node scripts/search.mjs "table sorting" --domain ux`

---

## 📁 Структура каталогов данных (`data/`)

В папку `data/` включены структурированные таблицы:
1. `styles.csv` — 90 стилей интерфейсов (Minimalism, Neumorphism, Glassmorphism, Brutalism, Cyberpunk, Aurora UI, Dark Mode OLED...).
2. `colors.csv` — 193 готовые цветовые схемы под конкретные типы продуктов с точными hex-кодами для Tailwind и shadcn.
3. `typography.csv` — шрифтовые пары Google Fonts с назначением и классами.
4. `charts.csv` — выбор типа графика под задачу с ограничениями и библиотеками (Recharts, Chart.js, D3).
5. `ux-guidelines.csv` — 120+ конкретных UX-правил с примерами хорошего и плохого кода.
6. `app-interface.csv` — шаблоны компоновки экранов веб-сервисов.
7. `motion.csv` — параметры анимаций и таймингов.

