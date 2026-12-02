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
        // Strict Cyber Brutalism Palette
        white: '#FFFFFF',
        offwhite: '#F7F7F7',
        black: '#111111',
        cyberpurple: {
          DEFAULT: '#8655FF',
          hover: '#6F3DE8',
        },
        cyberlime: {
          DEFAULT: '#D7FF38',
          hover: '#C5ED24',
        },
        cyberline: '#E5E5E5',
        cybermuted: '#888888',

        // Global Compatibility Mappings Locked Strictly to Cyber Brutalism Palette
        cream: {
          DEFAULT: '#FFFFFF',
          dark: '#F7F7F7',
          light: '#FFFFFF',
        },
        sage: {
          DEFAULT: '#F7F7F7',
          light: '#F7F7F7',
          hover: '#E5E5E5',
          dark: '#111111',
        },
        burgundy: {
          DEFAULT: '#8655FF',
          light: '#8655FF',
          hover: '#6F3DE8',
          dark: '#111111',
        },
        terracotta: {
          DEFAULT: '#8655FF',
          light: '#F7F7F7',
          hover: '#6F3DE8',
          dark: '#111111',
        },
        mustard: {
          DEFAULT: '#D7FF38',
          light: '#F7F7F7',
          hover: '#C5ED24',
          dark: '#111111',
        },
        ink: {
          DEFAULT: '#111111',
          pure: '#111111',
          soft: '#111111',
          muted: '#888888',
        },
        softwhite: '#FFFFFF',
        gallery: {
          DEFAULT: '#FFFFFF',
          paper: '#FFFFFF',
          canvas: '#FFFFFF',
          mat: '#F7F7F7',
          border: '#E5E5E5',
        },
        forest: {
          DEFAULT: '#111111',
          light: '#8655FF',
          dark: '#111111',
        },
        acid: {
          DEFAULT: '#D7FF38',
          hover: '#C5ED24',
          light: '#F7F7F7',
        },
        tangerine: {
          DEFAULT: '#8655FF',
          hover: '#6F3DE8',
          light: '#F7F7F7',
        },
        lavender: {
          DEFAULT: '#F7F7F7',
          hover: '#E5E5E5',
          light: '#F7F7F7',
        },
        rose: {
          DEFAULT: '#8655FF',
          hover: '#6F3DE8',
          light: '#F7F7F7',
        },
        charcoal: {
          DEFAULT: '#111111',
          pure: '#111111',
          soft: '#111111',
          muted: '#888888',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Anton', 'Impact', 'sans-serif'],
        anton: ['Anton', 'Impact', 'sans-serif'],
        editorial: ['Anton', 'Impact', 'sans-serif'],
        bungee: ['Anton', 'Impact', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
        handwriting: ['"Space Mono"', 'monospace'],
      },
      boxShadow: {
        'brutal-sm': 'none',
        'brutal': 'none',
        'brutal-lg': 'none',
        'brutal-xl': '0 4px 20px rgba(17, 17, 17, 0.08)',
        'brutal-sage': 'none',
        'brutal-terracotta': 'none',
        'brutal-burgundy': 'none',
        'brutal-mustard': 'none',
      },
    },
  },
  plugins: [],
};
