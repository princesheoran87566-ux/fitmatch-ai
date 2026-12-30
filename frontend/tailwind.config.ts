import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F1EB',
        surface: '#EAE3D8',
        ivory: '#FFFDF9',
        ink: '#141311',
        muted: '#645D53',
        primary: '#C85A32',
        primaryHover: '#AE4A26',
        accent: '#141311',
        sage: '#2F6F55',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'Times New Roman', 'serif'],
      },
      opacity: {
        '8': '0.08',
        '12': '0.12',
        '65': '0.65',
        '75': '0.75',
        '85': '0.85',
      },
      boxShadow: {
        glass: '0 14px 36px -14px rgba(20, 19, 17, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        glassLg: '0 24px 60px -20px rgba(20, 19, 17, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
        terracottaGlow: '0 12px 30px -10px rgba(200, 90, 50, 0.45)',
      },
      backdropBlur: {
        glass: '22px',
      },
    },
  },
  plugins: [],
};

export default config;
