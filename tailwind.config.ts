import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          50:  '#f6f8f5',
          100: '#eaf0e7',
          200: '#d2e0cc',
          300: '#afc7a7',
          400: '#84a87b',
          500: '#618c58',
          600: '#4c7044',
          700: '#3d5938',
          800: '#33482f',
          900: '#2a3c27',
        },
        warm: {
          50:  '#fdf8f2',
          100: '#faeede',
          200: '#f4dcbc',
          300: '#ebc38e',
          400: '#e0a55e',
          500: '#d68b3a',
          600: '#c0732e',
          700: '#9f5d28',
          800: '#814c26',
          900: '#6a3f22',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
