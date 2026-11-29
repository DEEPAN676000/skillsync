/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./client/index.html",
    "./client/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Art Gallery & Street Art Palette
        gallery: {
          DEFAULT: '#F5F0E8',
          paper: '#F5F0E8',
          canvas: '#FAF7F2',
          mat: '#EFE8DC',
          border: '#E2D9C8',
        },
        forest: {
          DEFAULT: '#263D32',
          light: '#355244',
          dark: '#1A2B23',
        },
        acid: {
          DEFAULT: '#D5F15D',
          hover: '#C2E241',
          light: '#E6F898',
        },
        tangerine: {
          DEFAULT: '#FF7547',
          hover: '#FA5F2C',
          light: '#FFA687',
        },
        lavender: {
          DEFAULT: '#B9A5D6',
          hover: '#A993C9',
          light: '#DDD1ED',
        },
        rose: {
          DEFAULT: '#F0B5A8',
          hover: '#E8A091',
          light: '#F8D4CC',
        },
        charcoal: {
          DEFAULT: '#242424',
          pure: '#181818',
          soft: '#383838',
          muted: '#666666',
        },

        // Backward compatibility mappings so existing components retain color harmony
        brand: {
          50: '#F5F0E8',
          100: '#FAF7F2',
          200: '#DDD1ED',
          300: '#B9A5D6',
          400: '#A993C9',
          500: '#263D32',
          600: '#263D32',
          700: '#1A2B23',
          800: '#242424',
          900: '#181818',
          950: '#0F1713',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
        graffiti: ['"Permanent Marker"', 'cursive'],
        mono: ['"Space Grotesk"', 'monospace'],
      },
      boxShadow: {
        'brutal-sm': '2px 2px 0px #242424',
        'brutal': '4px 4px 0px #242424',
        'brutal-lg': '6px 6px 0px #242424',
        'brutal-xl': '8px 8px 0px #263D32',
        'brutal-acid': '4px 4px 0px #D5F15D',
        'brutal-tangerine': '4px 4px 0px #FF7547',
        'brutal-lavender': '4px 4px 0px #B9A5D6',
        'gallery-frame': '0 0 0 2px #242424, 6px 6px 0px #263D32',
      },
      borderRadius: {
        'doodle': '255px 15px 225px 15px/15px 225px 15px 255px',
      }
    },
  },
  plugins: [],
}
