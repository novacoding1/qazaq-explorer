/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#030712',      // Deep galaxy dark
          panel: '#090d1f',   // Glass card background
          accent: '#06b6d4',  // Cyber cyan
          purple: '#8b5cf6',  // Cyber purple
          gold: '#fbbf24',    // Gold highlight
          emerald: '#10b981', // Neon green/emerald
          rose: '#f43f5e',    // Neon red/rose
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 15px rgba(6, 182, 212, 0.4)',
        'glow-purple': '0 0 15px rgba(139, 92, 246, 0.4)',
        'glow-cyan-lg': '0 0 30px rgba(6, 182, 212, 0.6)',
        'glow-purple-lg': '0 0 30px rgba(139, 92, 246, 0.6)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
        'pulse-marker': 'pulseMarker 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { transform: 'scale(1)', opacity: 0.4, filter: 'drop-shadow(0 0 5px rgba(6, 182, 212, 0.5))' },
          '50%': { transform: 'scale(1.05)', opacity: 0.8, filter: 'drop-shadow(0 0 15px rgba(6, 182, 212, 0.8))' },
        },
        pulseMarker: {
          '0%, 100%': { transform: 'scale(1)', opacity: 1, boxShadow: '0 0 0 0 rgba(6, 182, 212, 0.7)' },
          '50%': { transform: 'scale(1.2)', opacity: 0.6, boxShadow: '0 0 0 10px rgba(6, 182, 212, 0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        slideUp: {
          '0%': { transform: 'translateY(30px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
