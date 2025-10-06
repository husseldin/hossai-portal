/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ['class'],
    content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
  	extend: {
  		colors: {
  			// HossAI Tangerine Theme Palette (Updated per UI Fix Instructions)
  			primary: "#f59e0b", // Tangerine Primary
  			accent: "#f97316", // Tangerine Accent
  			'primary-700': "#d97706", // Darker primary
  			'primary-600': "#f59e0b", // Primary
  			'primary-500': "#fbbf24", // Lighter primary
  			'primary-400': "#fcd34d", // Even lighter
  			'primary-300': "#fde68a", // Lightest
  			'primary-100': "#fef3c7", // Very light
  			'primary-50': "#fffbeb", // Lightest
  			bg: {
  				dark: "#1f1f1f", // Dark background
  				light: "#f8fafc", // Light background
  				DEFAULT: "#1f1f1f" // Default dark
  			},
  			panel: {
  				dark: "#2d2d2d", // Dark panel
  				light: "#ffffff", // Light panel
  				DEFAULT: "#2d2d2d" // Default dark
  			},
  			text: {
  				dark: "#e2e8f0", // Dark mode text
  				light: "#1e293b", // Light mode text
  				DEFAULT: "#e2e8f0" // Default dark
  			},
  			tangerine: {
  				50: "#fffbeb",
  				100: "#fef3c7",
  				200: "#fde68a",
  				300: "#fcd34d",
  				400: "#fbbf24",
  				500: "#f59e0b",
  				600: "#d97706",
  				700: "#b45309",
  				800: "#92400e",
  				900: "#78350f"
  			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)',
  			// HossAI Design Rules
  			'card': '12px',
  			'input': '8px'
  		},
  		fontFamily: {
  			sans: ["Inter", "system-ui", "sans-serif"],
  		},
  		fontSize: {
  			base: ['16px', '1.5'], // body text
  			lg: ['18px', '1.6'],
  			xl: ['20px', '1.6'],
  			'2xl': ['24px', '1.6']
  		},
  		boxShadow: {
  			ai: "0 0 20px rgba(249,115,22,0.28)",
  			// HossAI Design Rules
  			'tangerine': "0 0 20px rgba(249,115,22,0.28)"
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}
