import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDF9',
          100: '#FAF6F0',
          200: '#F3ECE1',
          300: '#E5DAC8',
        },
        sage: {
          50: '#F1F7F4',
          100: '#E6F0EA',
          200: '#C7DFD1',
          500: '#5C8D75',
          600: '#4E7A65',
          700: '#3F6653',
          800: '#2F4D3F',
        },
        warmamber: {
          50: '#FEF7EE',
          100: '#FDF1E2',
          200: '#F9DFC0',
          500: '#D98A3C',
          600: '#BF742B',
        },
        ink: {
          DEFAULT: '#2C332E',
          muted: '#5C665E',
        },
      },
      fontFamily: {
        sans: [
          'ui-rounded',
          '"SF Pro Rounded"',
          '"Hiragino Maru Gothic ProN"',
          'Nunito',
          'Quicksand',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(44, 51, 46, 0.06)',
        card: '0 12px 36px rgba(44, 51, 46, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
