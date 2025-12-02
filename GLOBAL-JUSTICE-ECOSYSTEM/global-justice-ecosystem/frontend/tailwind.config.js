/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'mono': ['JetBrains Mono', 'ui-monospace', 'monospace']
      },
      colors: {
        // Primary Blue
        primary: {
          500: '#3B82F6',
          400: '#60A5FA',
          600: '#2563EB'
        },
        // Neutral Gray Scale
        neutral: {
          1000: '#000000',
          900: '#111111',
          800: '#1D1D1D',
          400: '#A3A3A3',
          100: '#E4E4E7'
        },
        // Semantic Colors
        success: {
          500: '#22C55E'
        },
        warning: {
          500: '#F97316'
        },
        error: {
          500: '#EF4444'
        },
        info: {
          500: '#6366F1'
        }
      },
      spacing: {
        'xs': '8px',
        'sm': '16px',
        'md': '24px',
        'lg': '32px',
        'xl': '48px',
        'xxl': '64px'
      },
      borderRadius: {
        'lg': '12px',
        'md': '8px'
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'glow': 'glow 0.25s ease-out'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        glow: {
          '0%': { boxShadow: '0 0 0 0 rgba(59, 130, 246, 0.4)' },
          '100%': { boxShadow: '0 0 24px -4px rgba(59, 130, 246, 0.15)' }
        }
      },
      boxShadow: {
        'focus': '0 0 0 3px rgba(59, 130, 246, 0.4)',
        'hover': '0 0 24px -4px rgba(59, 130, 246, 0.15)'
      }
    },
  },
  plugins: [],
}