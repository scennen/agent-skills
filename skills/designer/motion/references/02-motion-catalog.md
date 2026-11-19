# Модуль 02: Работа с каталогом motion.csv и токены движения

> Каталог `data/motion.csv` — реестр отработанных паттернов движения. Токены — стартовый файл CSS-переменных.

## 📊 Структура каталога

Колонки каждой из 17 строк:

| Колонка | Смысл |
| :--- | :--- |
| `Category` | Категория паттерна (Hover, Scroll Reveal, Click и др.) |
| `Intensity Tier` | Subtle / Standard / Complex |
| `Keywords` | Слова поиска |
| `Trigger` | Причина анимации (hover, press, scroll, state change) |
| `Duration` | Диапазон времени |
| `Easing` | Кривая (переносится в CSS/JS как есть) |
| `GSAP Snippet` | Готовый рабочий код |
| `Framework Notes` | Подключение в React/Vue + reduced-motion |
| `Do` / `Don't` | Пограничные правила |
| `Performance Notes` | Композитные причины и оптимизации |

**Как выбирать уровень интенсивности:**

* Subtle — микроответы (<= 2px смещения) для рабочих дашбордов и плотных списков.
* Standard — обычные поверхности (карточки, тосты, модалки).
* Complex — фокальные элементы (магнитные кнопки, живые лендинги), не более 1–2 на экран.

---

## 🔎 Запросы к каталогу

```bash
# Интерактив карточки
node scripts/search.mjs "card hover tilt" --domain motion

# Сложный магнитный курсор
node scripts/search.mjs "magnetic cursor follow" --domain motion

# Появление секций при скролле
node scripts/search.mjs "scroll fade reveal stagger" --domain motion

# Анимация числа (счетчик KPI)
node scripts/search.mjs "counter number animation" --domain motion
```

---

## ⌨️ Подключение в стеках

**Чистый CSS (без библиотек):**

```css
.card { transition: transform 150ms cubic-bezier(0.16, 1, 0.3, 1), opacity 150ms ease-out; }
.card:hover { transform: translateY(-4px); }
.card:active { transform: scale(0.97); }
```

**React + GSAP:** сниппеты из строк каталога переносятся в `useEffect`/`useGSAP` с очисткой слушателей (см. колонку `Framework Notes`). Центральный принцип: `gsap.quickTo()` для частых обновлений значений.

**Framer Motion:** пружины берите из модуля 01 (`stiffness: 400`, `damping: 32`, `mass: 0.8`).

---

## 🧾 Токены движения (templates/motion-tokens.css)

Файл содержит 4 группы переменных:

1. **Длительности:** `--duration-instant` (0ms), `--duration-micro` (120ms), `--duration-fast` (180ms), `--duration-base` (250ms), `--duration-story` (400ms).
2. **Выходы:** `--exit-ratio: 0.8` — время выхода = вход × 0.8 (закон №15).
3. **Кривые:** `--ease-snappy: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-standard: cubic-bezier(0.4, 0, 0.2, 1)`.
4. **Тактильность:** `--press-scale: 0.97`, `--stagger-step: 30ms` + блок `@media (prefers-reduced-motion: reduce)`.

Использование:

```css
.my-panel {
  transition:
    transform var(--duration-fast) var(--ease-snappy),
    opacity var(--duration-fast) var(--ease-snappy);
}
.my-panel:active { transform: scale(var(--press-scale)); }
```

---

## ♟️ Частые ошибки внедрения анимаций (из колонок Don't)

1. Магнитный эффект на 5+ элементах — экран шумит. Максимум 1–2 фокальных цели.
2. Stagger больше ~8 детей — хвост списка выглядит лагующим.
3. ScrollTrigger на весь документ — пере-сканирование при каждом скролле. Scope на секцию.
4. Твин hover без обратного — состояние «залипает» при быстром выходе курсора.
5. Отсутствие cleanup у `addEventListener` в React — утечка API listener'ов.
