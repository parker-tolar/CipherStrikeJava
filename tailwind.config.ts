import type {Config} from 'tailwindcss';

export default {
  darkMode: ['class'],
  safelist: [
    'bg-green-800/50', 'border-green-400', 'data-[color=green]:bg-green-800/50', 'data-[color=green]:border-green-400', 'data-[color=green]:border-green-500/50', 'data-[color=green]:bg-green-900/80', 'data-[color=green]:text-green-200', 'data-[color=green]:border-green-500', 'data-[color=green]:text-green-500',
    'bg-red-800/50', 'border-red-400', 'data-[color=red]:bg-red-800/50', 'data-[color=red]:border-red-400', 'data-[color=red]:border-red-500/50', 'data-[color=red]:bg-red-900/80', 'data-[color=red]:text-red-200', 'data-[color=red]:border-red-500', 'data-[color=red]:text-red-500',
    'bg-blue-800/50', 'border-blue-400', 'data-[color=blue]:bg-blue-800/50', 'data-[color=blue]:border-blue-400', 'data-[color=blue]:border-blue-500/50', 'data-[color=blue]:bg-blue-900/80', 'data-[color=blue]:text-blue-200', 'data-[color=blue]:border-blue-500', 'data-[color=blue]:text-blue-500',
    'bg-yellow-700/50', 'border-yellow-400', 'data-[color=yellow]:bg-yellow-700/50', 'data-[color=yellow]:border-yellow-400', 'data-[color=yellow]:border-yellow-500/50', 'data-[color=yellow]:bg-yellow-900/80', 'data-[color=yellow]:text-yellow-200', 'data-[color=yellow]:border-yellow-500', 'data-[color=yellow]:text-yellow-500'
  ],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        body: ['"Space Grotesk"', 'sans-serif'],
        headline: ['"Space Grotesk"', 'sans-serif'],
        code: ['monospace'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
