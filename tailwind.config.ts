import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: '#e63946',
        secondary: '#f8d3c5',
        accent: '#5f6ad4',
        muted: '#6b7280'
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'serif'],
        body: ['"Source Sans 3"', 'sans-serif']
      },
      boxShadow: {
        card: '0 18px 40px rgba(0,0,0,0.08)'
      }
    }
  },
  plugins: []
};

export default config;
