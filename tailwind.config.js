/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        killus: {
          // Brand Primary (Golden Yellow / Amber matching Logo)
          primary: {
            DEFAULT: '#FFB800',
            dark: '#E6A500',
            light: '#FFD147',
            soft: '#FFF8E6',
          },
          gold: {
            DEFAULT: '#FFC107',
            light: '#FFE082',
            dark: '#FFA000',
            vibrant: '#FFD700',
          },
          // Synced with logo yellow/amber
          coral: {
            DEFAULT: '#FF9900',
            dark: '#E68A00',
            light: '#FFB84D',
            soft: '#FFF4E5',
          },
          red: {
            DEFAULT: '#FF9900',
            dark: '#E68A00',
            light: '#FFB84D',
            soft: '#FFF4E5',
          },
          black: {
            DEFAULT: '#1A1A2E',
            pure: '#0F0F1D',
            light: '#262642',
            muted: '#3A3A5E',
          },
          ivory: {
            DEFAULT: '#FFFDF9',
            dark: '#FFF5E6',
            light: '#FFFFFF',
            warm: '#FFF9F0',
          },
          mint: {
            DEFAULT: '#4CAF50',
            dark: '#388E3C',
            light: '#81C784',
          },
          sky: {
            DEFAULT: '#00BCD4',
            dark: '#0097A7',
            light: '#4DD0E1',
          },
          peach: {
            DEFAULT: '#FFA726',
            dark: '#F57C00',
            light: '#FFCC80',
          },
          lavender: {
            DEFAULT: '#AB47BC',
            dark: '#7B1FA2',
            light: '#CE93D8',
          },
        }
      },
      fontFamily: {
        serif: ['"Nunito"', '"Plus Jakarta Sans"', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        display: ['"Nunito"', 'sans-serif'],
      },
      letterSpacing: {
        widest: '.2em',
        ultra: '.15em',
      },
      borderRadius: {
        'xl2': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        '4xl': '3rem',
      },
      boxShadow: {
        'kids': '0 8px 30px -8px rgba(255, 184, 0, 0.35)',
        'kids-hover': '0 20px 50px -12px rgba(255, 184, 0, 0.45)',
        'kids-card': '0 4px 20px rgba(0, 0, 0, 0.06)',
        'kids-card-hover': '0 12px 40px rgba(255, 184, 0, 0.25)',
        'luxury': '0 20px 40px -15px rgba(0, 0, 0, 0.08)',
        'luxury-hover': '0 30px 60px -12px rgba(255, 184, 0, 0.2)',
        'dark-glow': '0 10px 30px -5px rgba(255, 184, 0, 0.3)',
        'amazon': '0 6px 20px -4px rgba(255, 153, 0, 0.45)',
      },
    },
  },
  plugins: [],
}
