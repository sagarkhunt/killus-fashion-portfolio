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
          red: {
            DEFAULT: '#E60000',
            dark: '#B30000',
            light: '#FF3333',
            soft: '#FFF0F0',
          },
          black: {
            DEFAULT: '#0A0A0A',
            pure: '#000000',
            light: '#1A1A1A',
            muted: '#262626',
          },
          ivory: {
            DEFAULT: '#FAF8F5',
            dark: '#F3EFE6',
            light: '#FFFFFF',
            warm: '#F7F4EE',
          },
          gold: {
            DEFAULT: '#C5A059',
            light: '#E6CA7E',
            dark: '#9E7C3B',
          }
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      letterSpacing: {
        widest: '.2em',
        ultra: '.25em',
      },
      boxShadow: {
        'luxury': '0 20px 40px -15px rgba(0, 0, 0, 0.08)',
        'luxury-hover': '0 30px 60px -12px rgba(230, 0, 0, 0.12)',
        'dark-glow': '0 10px 30px -5px rgba(230, 0, 0, 0.25)',
      }
    },
  },
  plugins: [],
}
