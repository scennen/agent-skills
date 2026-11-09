/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        bg: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        'surface-subtle': 'var(--color-surface-subtle)',
        'surface-active': 'var(--color-surface-active)',
        border: 'var(--color-border)',
        'text-main': 'var(--color-text-main)',
        'text-muted': 'var(--color-text-muted)',
        accent: {
          DEFAULT: 'var(--color-accent)',
          hover: 'var(--color-accent-hover)',
          contrast: 'var(--color-accent-contrast)'
        },
        status: {
          success: 'var(--color-status-success)',
          warning: 'var(--color-status-warning)',
          error: 'var(--color-status-error)'
        }
      },
      borderRadius: {
        inner: 'var(--radius-inner)',
        outer: 'var(--radius-outer)'
      },
      height: {
        row: 'var(--row-height)'
      },
      minHeight: {
        touch: 'var(--touch-target-min)'
      },
      minWidth: {
        touch: 'var(--touch-target-min)'
      }
    }
  },
  plugins: []
};
