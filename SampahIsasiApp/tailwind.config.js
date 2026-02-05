/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
        colors: {
            "primary": "#10b981", // Vibrant eco-green
            "primary-dark": "#059669",
            "accent-blue": "#10b981", // Changed to match eco theme as requested
            "background-light": "#ffffff",
            "text-dark": "#1e293b", // Dark grey for high legibility
            "text-light": "#64748b",
            "card-bg": "#ffffff",
        },
        fontFamily: {
            "display": ["Inter", "sans-serif"]
        },
        borderRadius: {
            "DEFAULT": "0.375rem",
            "lg": "0.5rem",
            "xl": "0.75rem",
            "2xl": "1rem",
            "3xl": "1.5rem",
            "full": "9999px"
        },
        backgroundImage: {
            'eco-gradient': 'radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.12) 0%, rgba(255, 255, 255, 0) 60%), radial-gradient(circle at 85% 90%, rgba(16, 185, 129, 0.08) 0%, rgba(255, 255, 255, 0) 50%)',
        },
        boxShadow: {
            'soft': '0 10px 40px -10px rgba(0, 0, 0, 0.08)',
            'input': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
            'glow': '0 0 15px rgba(16, 185, 129, 0.3)',
        }
    },
  },
  plugins: [],
}
