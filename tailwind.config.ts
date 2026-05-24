import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        clay: '#a4512f',
        ink: '#1f2933',
        cream: '#fff8f0'
      }
    }
  },
  plugins: []
};

export default config;
