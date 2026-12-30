/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          50: '#E5F2EF',
          100: '#D9EDE9',
          200: '#BEDED7',
          300: '#8FBDB4',
          400: '#56978E',
          500: '#267B76',
          600: '#1A6663',
          700: '#0F5554',
          800: '#0C4544',
          900: '#093635',
        },
        surface: {
          canvas: '#F5F7F5',
          sidebar: '#EAF0ED',
          secondary: '#EDF3F5',
          card: '#FFFFFF',
          muted: '#EDF3F5',
          mint: '#D9EDE9',
          bluegrey: '#DCEAF7',
          border: '#DFE7E4',
        },
        pastel: {
          sage: '#E5F2EF',
          blue: '#DCEAF7',
          lavender: '#EEE8F8',
          peach: '#F8EDE5',
          mint: '#D9EDE9',
          yellow: '#F7F1DD',
        },
        accent: {
          blue: '#2D689B',
          lavender: '#694FA3',
          peach: '#A9613B',
          mint: '#1E6B62',
          yellow: '#8B6C1D',
        },
        ink: {
          primary: '#253746',
          secondary: '#687781',
          muted: '#89969B',
        },
        slate: {
          50: '#F5F7F5',
          100: '#EDF3F5',
          200: '#DFE7E4',
          300: '#C4D1CE',
          400: '#89969B',
          500: '#687781',
          600: '#4F606B',
          700: '#384A57',
          800: '#2C3F4E',
          900: '#253746',
          950: '#182631',
        },
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(37, 55, 70, 0.04), 0 1px 2px -1px rgba(37, 55, 70, 0.03)',
        'card-hover':
          '0 8px 20px -6px rgba(15, 85, 84, 0.10), 0 2px 6px -2px rgba(37, 55, 70, 0.05)',
      },
    },
  },
  plugins: [],
};
