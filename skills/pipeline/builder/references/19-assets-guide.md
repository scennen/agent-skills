# Руководство по ассетам и медиа (Assets & Media Guide)

Этот документ определяет правила выбора, подключения и оптимизации медиа-ресурсов в проектах.

---

## 🎨 1. Иконки: Lucide и Phosphor

Используй один набор иконок на весь проект. Запрещено смешивать разные библиотеки.

### Рекомендуемые библиотеки:
1. **Lucide Icons** — для строгих SaaS, дашбордов и чистых интерфейсов.
2. **Phosphor Icons** — для гибких интерфейсов с поддержкой разных весов (`thin`, `regular`, `bold`, `duotone`).

### Правила подключения:
1. Если используется React, импортируй компоненты иконок явно:
   ```tsx
   import { CheckCircle2, ChevronRight, AlertTriangle } from 'lucide-react';
   ```
2. Если проект собран на чистом HTML, используй встроенный SVG:
   ```html
   <svg class="w-5 h-5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
     <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
     <path d="m9 12 2 2 4-4"/>
   </svg>
   ```
3. Если иконка декоративная, всегда добавляй атрибут `aria-hidden="true"`.
4. Если иконка является кнопкой без текста, всегда добавляй `aria-label="Описание действия"`.

---

## 🖼️ 2. Фотографии: Паттерны Unsplash CDN

Используй оптимизированные URL с параметрами компрессии и обрезки.

### Формат ссылки Unsplash CDN:
```text
https://images.unsplash.com/photo-[PHOTO_ID]?auto=format&fit=crop&w=[WIDTH]&q=80
```

### Отобранные ID фотографий по доменам:

#### Финансы, SaaS и аналитика:
- Современное рабочее пространство: `photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80`
- Архитектура и бизнес-центр: `photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80`
- Аналитика на ноутбуке: `photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80`

#### Разработка и облачные технологии:
- Серверная комната: `photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80`
- Монитор с кодом: `photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80`
- Минималистичная клавиатура: `photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80`

#### Продукты и электронная коммерция:
- Премиальная упаковка: `photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80`
- Рабочий стол дизайнера: `photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=1200&q=80`

### Правила для изображений:
1. Всегда указывай точные атрибуты `width` и `height` в теге `<img>` для предотвращения CLS.
2. Если изображение находится ниже первого экрана, используй `loading="lazy"`.
3. Если изображение в Hero-блоке, используй `fetchpriority="high"`.

---

## 👤 3. Аватары и плейсхолдеры

Не используй случайные внешние картинки для профилей пользователей.

### SVG аватар с инициалами (без внешних зависимостей):
```html
<div class="w-10 h-10 rounded-full bg-slate-800 text-slate-200 font-medium text-sm flex items-center justify-center border border-slate-700 select-none" aria-hidden="true">
  АИ
</div>
```

### Генератор DiceBear API (для детерминированных аватаров):
```text
https://api.dicebear.com/7.x/initials/svg?seed=AlexanderIvanov&backgroundColor=0f172a&textColor=f8fafc
```

---

## 🌌 4. Фоновые паттерны и градиенты

Запрещены тяжелые размытые орбы и фоновые растровые изображения большого веса.

### Легкая сетка на CSS:
```css
.bg-grid-pattern {
  background-size: 32px 32px;
  background-image: 
    linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
}
```

### Точечная матрица (Dot Matrix):
```css
.bg-dot-matrix {
  background-image: radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 20px 20px;
}
```
