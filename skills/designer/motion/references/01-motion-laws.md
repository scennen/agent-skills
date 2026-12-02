# Модуль 01: 20 законов движения и таблица запретов

> Полная кинематика из мастер-модуля 05. Правила работают для любого стека: CSS transitions, Framer Motion, GSAP.

## 🎯 20 законов движения интерфейса (Motion Axioms)

| № | Принцип | Правило в коде | Назначение |
| :-: | :--- | :--- | :--- |
| **1** | Ease-out для появления | `cubic-bezier(0.16, 1, 0.3, 1)` | Вход резкий, тормозит плавно |
| **2** | Длительность меню 150–250ms | `transition: 180ms ease-out` | Меню открываются без задержки |
| **3** | Каскад строк шагом 30ms | `staggerChildren: 0.03` | Список появляется поочередно |
| **4** | Сжатие кнопок до 0.97 | `active:scale-[0.97]` | Тактильное ощущение нажатия |
| **5** | Растяжение переключателя 12% | `scaleX(1.12)` при движении | Бегунок тянется вдоль оси |
| **6** | Оседание деталей после каркаса | Задержка 50ms на бейджах | Вторичные данные приходят позже |
| **7** | Движение по дуге | `offset-path: path(...)` | Естественные физические дуги |
| **8** | Пульс для подтверждения | `scale: [1, 1.05, 1]` за 200ms | Успех оплаты/сохранения |
| **9** | Ease-in-out внутри экрана | `cubic-bezier(0.4, 0, 0.2, 1)` | Разгон и торможение перемещения |
| **10** | Старт поповеров с scale(0.95) | `scale: 0.95, opacity: 0` | Окно растет с 95% до 100% |
| **11** | Вход из точки триггера | `transform-origin: trigger` | Меню растет из нажатой кнопки |
| **12** | Выход обратно в триггер | exit: `scale: 0.95 → trigger` | Окно сворачивается в кнопку |
| **13** | Без отскока для частых окон | `damping: 35, stiffness: 400` | Рабочие окна без «желе» |
| **14** | Прямое следование за жестом | `touch-action: none`, follow 1:1 | Палец управляет мгновенно |
| **15** | Выход на 20% быстрее входа | Вход 250ms → выход 180ms | Закрытие не заставляет ждать |
| **16** | Вход нового при уходе старого | `mode="popLayout"` | Переход без пустого кадра |
| **17** | Маски для смены цвета/формы | `clip-path`, `mask-image` | Проявление без сдвига верстки |
| **18** | Кроссфейд иконок с зумом | `opacity + scale(0.8) + blur(2px)` | Плавная смена (день/ночь) |
| **19** | Резиновое натяжение границ | `damping: 0.5 * deltaY` | Упругое сопротивление оверс-скролла |
| **20** | Общий layoutId для связанных форм | `layoutId="active-pill"` | Плашка перелетает между табами |

---

## 🚫 Таблица запретов и замен (Motion Review)

| Плохо (AI-default) | Профессионально (Craft) | Почему |
| :--- | :--- | :--- |
| `transition: all 300ms` | `transition: transform 150ms cubic-bezier(0.16,1,0.3,1), opacity 150ms ease-out` | `all` пересчитывает геометрию (layout thrashing) и роняет FPS |
| `transform: scale(0)` при появлении | `scale(0.95); opacity: 0` | Физические объекты не возникают из точки |
| Нет `:active` на кнопках | `active:scale-[0.97] transition-transform` | Кнопка без отдачи «деревянная» |
| `ease-in` на всплывающих | `cubic-bezier(0.16, 1, 0.3, 1)` или `ease-out` | `ease-in` создаёт чувство залипания |
| Одинаковое время вход/выход | Выход на 20–30% быстрее | Пользователь уже решил закрыть |
| Поповер из центра экрана | `transform-origin` от триггера | Меню растет из кнопки |

---

## ⚡ Производительность: Composite-правило

GPU анимирует без перерисовки макета:

* ✅ **Анимировать можно:** `transform` (translate, scale, rotate) и `opacity`.
* ❌ **Запрещено анимировать:** `height`, `width`, `max-height`, `top`, `left`, `margin`, `padding`, `box-shadow`.

Высоту аккордеона раскрывайте через CSS Grid: `grid-template-rows: 0fr → 1fr`. Тень — псевдоэлемент `::after` с анимированным `opacity` самой тени.

---

## 🧲 Кривые и пружины

```css
/* Snappy Out — диалоги, списки, тултипы */
transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
```

```tsx
/* Framer Motion: пружина без жлейности */
<motion.div
  initial={{ opacity: 0, scale: 0.95, y: 8 }}
  animate={{ opacity: 1, scale: 1, y: 0 }}
  exit={{ opacity: 0, scale: 0.95, y: 4 }}
  transition={{ type: "spring", stiffness: 400, damping: 32, mass: 0.8 }}
/>
```

Готовые значения движения (длительности, кривые, степень нажатия) — файл [templates/motion-tokens.css](../templates/motion-tokens.css).

---

## 🌊 Скролл-хореография (Scroll Storytelling)

1. Секция-контейнер: `h-[250vh]`, внутри закреплен `sticky top-20 h-[80vh]`.
2. Прогресс скролла интерполирует состояние:

```tsx
const { scrollYProgress } = useScroll({ target: containerRef });
const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 1]);
const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.6, 1, 1, 0.4]);
```

---

## 💎 Материал: слои света и стекло

```css
/* Двойная тень: внутренний блик + диффузная внешняя тень */
box-shadow:
  inset 0 1px 0 0 rgba(255, 255, 255, 0.12),
  0 12px 24px -4px rgba(0, 0, 0, 0.2);
```

```css
background: rgba(18, 20, 26, 0.75);
backdrop-filter: blur(16px);
border: 1px solid rgba(255, 255, 255, 0.08);
```

---

## ♿ Доступность движения

```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

В Tailwind: `motion-safe:transition-transform motion-reduce:transition-none`. Действия с клавиатуры анимируются 0ms — окно появляется мгновенно.
