# Статический стартер лендингов (Static Starter)

Готовый эталонный стартер на базе чистого семантического HTML5, Tailwind CSS и дизайн-токенов в цветовом пространстве OKLCH.

## 🚀 Возможности
- **Доступность WCAG AA:** фокус-кольца, тач-зоны от 44x44px через `@media (pointer: coarse)`.
- **Оптическая геометрия:** вложенные скругления по формуле $R_{\text{outer}} = R_{\text{inner}} + \text{Padding}$.
- **Бюджет производительности:** отсутствие `transition: all`, защита от iOS Zoom (кегль от 16px).
- **Кросс-платформенные хоткеи:** поддержка `Cmd+K` / `Ctrl+K` через `event.code === 'KeyK'`.

## 🛠️ Запуск проекта

```bash
# Установка зависимостей
npm install

# Запуск локального сервера разработки
npm run dev

# Проверка инженерного бюджета утилитой budget-check
node ../../skills/web-ultimate-builder/scripts/budget-check.mjs index.html
```
