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
        // Core Fixed Palette (Art Studio & Handmade Scrapbook)
        cream: {
          DEFAULT: '#F7F0E5',
          dark: '#EFE4D2',
          light: '#FBF7F0',
        },
        sage: {
          DEFAULT: '#A9B99C',
          light: '#CAD5C1',
          hover: '#95A687',
          dark: '#7B8E6D',
        },
        burgundy: {
          DEFAULT: '#702F40',
          light: '#8C3C51',
          hover: '#5B2433',
          dark: '#4C1F2B',
        },
        terracotta: {
          DEFAULT: '#D98778',
          light: '#E8ABA0',
          hover: '#C87262',
          dark: '#B96556',
        },
        mustard: {
          DEFAULT: '#E9C66D',
          light: '#F2DA9B',
          hover: '#DCB553',
          dark: '#C9A447',
        },
        ink: {
          DEFAULT: '#292523',
          pure: '#1C1918',
          soft: '#484340',
          muted: '#746C67',
        },
        softwhite: '#FFFDF8',

        // Unified Gallery Mappings
        gallery: {
          DEFAULT: '#F7F0E5',
          paper: '#F7F0E5',
          canvas: '#FFFDF8',
          mat: '#EFE4D2',
          border: '#DED2BE',
        },
        forest: {
          DEFAULT: '#702F40', // Deep burgundy accent
          light: '#8C3C51',
          dark: '#4C1F2B',
        },
        acid: {
          DEFAULT: '#E9C66D', // Mustard yellow highlight
          hover: '#DCB553',
          light: '#F2DA9B',
        },
        tangerine: {
          DEFAULT: '#D98778', // Soft terracotta
          hover: '#C87262',
          light: '#E8ABA0',
        },
        lavender: {
          DEFAULT: '#A9B99C', // Sage green harmony
          hover: '#95A687',
          light: '#CAD5C1',
        },
        rose: {
          DEFAULT: '#D98778',
          hover: '#C87262',
          light: '#E8ABA0',
        },
        charcoal: {
          DEFAULT: '#292523',
          pure: '#1C1918',
          soft: '#484340',
          muted: '#746C67',
        },

        // Backward compatibility mappings
        brand: {
          50: '#FBF7F0',
          100: '#F7F0E5',
          200: '#CAD5C1',
          300: '#A9B99C',
          400: '#7B8E6D',
          500: '#702F40',
          600: '#5B2433',
          700: '#4C1F2B',
          800: '#292523',
          900: '#1C1918',
          950: '#0F0E0D',
        },
      },
      fontFamily: {
        sans: ['Poppins', '"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Bungee', 'Syne', 'sans-serif'],
        bungee: ['Bungee', 'sans-serif'],
        bungeeShade: ['"Bungee Shade"', 'cursive'],
        handwriting: ['Caveat', 'cursive'],
        graffiti: ['"Permanent Marker"', 'cursive'],
        mono: ['"Space Grotesk"', 'monospace'],
      },
      boxShadow: {
        'brutal-sm': '2px 2px 0px #292523',
        'brutal': '4px 4px 0px #292523',
        'brutal-lg': '6px 6px 0px #292523',
        'brutal-xl': '8px 8px 0px #292523',
        'brutal-sage': '4px 4px 0px #A9B99C',
        'brutal-terracotta': '4px 4px 0px #D98778',
        'brutal-burgundy': '4px 4px 0px #702F40',
        'brutal-mustard': '4px 4px 0px #E9C66D',
        'gallery-frame': '0 0 0 2px #292523, 6px 6px 0px #702F40',
      },
      borderRadius: {
        'doodle': '255px 15px 225px 15px/15px 225px 15px 255px',
      }
    },
  },
  plugins: [],
}
