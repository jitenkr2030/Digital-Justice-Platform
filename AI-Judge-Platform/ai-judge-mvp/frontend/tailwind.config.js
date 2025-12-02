/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary (Justice Blue)
        primary: {
          100: '#E6F0FF',
          500: '#0057B7',
          700: '#003D82',
        },
        // Neutral (Grayscale)
        neutral: {
          50: '#F8F9FA',
          100: '#FFFFFF',
          400: '#CED4DA',
          600: '#6C757D',
          900: '#212529',
        },
        // Semantic & Status
        success: '#198754',
        warning: '#FFC107',
        pending: '#6C757D',
        error: '#DC3545',
        // Data Visualization
        'data-viz': {
          light: '#DDEAFB',
          medium: '#80A9DD',
          dark: '#0057B7',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      fontSize: {
        'h1': ['48px', { lineHeight: '1.2', fontWeight: '700' }],
        'h2': ['32px', { lineHeight: '1.3', fontWeight: '700' }],
        'h3': ['24px', { lineHeight: '1.4', fontWeight: '700' }],
        'body': ['16px', { lineHeight: '1.6', fontWeight: '400' }],
        'ui': ['16px', { lineHeight: '1.5', fontWeight: '500' }],
        'small': ['14px', { lineHeight: '1.5', fontWeight: '400' }],
      },
      spacing: {
        'xs': '8px',
        'sm': '16px',
        'md': '24px',
        'lg': '32px',
        'xl': '48px',
        'xxl': '64px',
        'xxxl': '96px',
      },
      borderRadius: {
        'md': '12px',
        'sm': '8px',
      },
      boxShadow: {
        'md': '0 4px 12px rgba(0, 0, 0, 0.06)',
        'lg': '0 8px 24px rgba(0, 87, 183, 0.12)',
      },
      maxWidth: {
        'content': '1280px',
      }
    },
  },
  plugins: [],
}
