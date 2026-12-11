import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-surface-elevated)',
        diagram: 'var(--bg-diagram)',
        borderSubtle: 'var(--border-subtle)',
        borderStrong: 'var(--border-strong)',
        txtPrimary: 'var(--text-primary)',
        txtSecondary: 'var(--text-secondary)',
        txtMuted: 'var(--text-muted)',
        accent: 'var(--accent-primary)',
      },
    },
  },
  plugins: [],
} satisfies Config;
