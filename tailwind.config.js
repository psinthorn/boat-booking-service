/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    // Mobile-first approach: Start from mobile and expand
    screens: {
      'xs': '375px',   // Small phones
      'sm': '640px',   // Large phones
      'md': '768px',   // Tablets
      'lg': '1024px',  // Small laptops
      'xl': '1280px',  // Large laptops
      '2xl': '1536px', // Desktops
      
      // Custom breakpoints for specific use cases
      'mobile': {'max': '767px'}, // Mobile-only styles
      'tablet': {'min': '768px', 'max': '1023px'}, // Tablet-only styles
      'desktop': {'min': '1024px'}, // Desktop and up
      
      // Portrait and landscape orientations
      'portrait': {'raw': '(orientation: portrait)'},
      'landscape': {'raw': '(orientation: landscape)'},
      
      // Touch devices
      'touch': {'raw': '(hover: none) and (pointer: coarse)'},
      'no-touch': {'raw': '(hover: hover) and (pointer: fine)'},
    },
    extend: {
      // Mobile-optimized spacing scale
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
        '144': '36rem',
        // Touch-friendly minimum sizes
        'touch': '44px', // Minimum touch target size
        'touch-lg': '48px',
        'touch-xl': '56px',
      },
      
      // Mobile-friendly typography
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        
        // Mobile-specific font sizes
        'mobile-xs': ['0.7rem', { lineHeight: '1rem' }],
        'mobile-sm': ['0.8rem', { lineHeight: '1.125rem' }],
        'mobile-base': ['0.9rem', { lineHeight: '1.375rem' }],
        'mobile-lg': ['1rem', { lineHeight: '1.5rem' }],
        'mobile-xl': ['1.125rem', { lineHeight: '1.625rem' }],
      },
      
      // Enhanced colors for mobile visibility
      colors: {
        // Primary blue theme
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        
        // Touch feedback colors
        touch: {
          'active': '#f3f4f6',
          'hover': '#f9fafb',
          'pressed': '#e5e7eb',
        },
        
        // Status colors optimized for mobile displays
        success: {
          50: '#f0fdf4',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        },
        warning: {
          50: '#fffbeb',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        },
        error: {
          50: '#fef2f2',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
      },
      
      // Mobile-optimized animations
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'bounce-subtle': 'bounceSubtle 0.6s ease-in-out',
        'pulse-slow': 'pulse 3s infinite',
        
        // Touch feedback animations
        'tap': 'tap 0.1s ease-in-out',
        'ripple': 'ripple 0.4s ease-out',
      },
      
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        bounceSubtle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        tap: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(0.95)' },
          '100%': { transform: 'scale(1)' },
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '0' },
        },
      },
      
      // Mobile-friendly border radius
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
        'mobile': '0.5rem',
        'mobile-lg': '0.75rem',
      },
      
      // Enhanced shadows for mobile depth perception
      boxShadow: {
        'mobile': '0 2px 8px 0 rgba(0, 0, 0, 0.1)',
        'mobile-lg': '0 4px 16px 0 rgba(0, 0, 0, 0.1)',
        'mobile-xl': '0 8px 24px 0 rgba(0, 0, 0, 0.15)',
        'touch': '0 2px 4px 0 rgba(0, 0, 0, 0.1)',
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'card-hover': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      },
      
      // Mobile-optimized z-index scale
      zIndex: {
        'modal': '1000',
        'overlay': '999',
        'dropdown': '100',
        'header': '50',
        'footer': '40',
        'fab': '90', // Floating Action Button
      },
      
      // Custom utilities for mobile
      maxWidth: {
        'mobile': '100vw',
        'container-mobile': '100%',
        'container-sm': '640px',
        'container-md': '768px',
        'container-lg': '1024px',
      },
      
      minHeight: {
        'screen-mobile': '100dvh', // Dynamic viewport height for mobile
        'touch': '44px',
        'touch-lg': '48px',
      },
    },
  },
  plugins: [
    // Add custom utilities for mobile-first development
    function({ addUtilities, theme }) {
      const newUtilities = {
        // Touch-friendly utilities
        '.touch-target': {
          minHeight: theme('spacing.touch'),
          minWidth: theme('spacing.touch'),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        },
        
        '.touch-target-lg': {
          minHeight: theme('spacing.touch-lg'),
          minWidth: theme('spacing.touch-lg'),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        },
        
        // Mobile-specific scrolling
        '.scroll-mobile': {
          overflowX: 'auto',
          scrollbarWidth: 'none',
          '-ms-overflow-style': 'none',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
        },
        
        // Safe area utilities for notched devices
        '.safe-top': {
          paddingTop: 'env(safe-area-inset-top)',
        },
        
        '.safe-bottom': {
          paddingBottom: 'env(safe-area-inset-bottom)',
        },
        
        '.safe-left': {
          paddingLeft: 'env(safe-area-inset-left)',
        },
        
        '.safe-right': {
          paddingRight: 'env(safe-area-inset-right)',
        },
        
        // Mobile viewport units
        '.h-screen-mobile': {
          height: '100dvh',
        },
        
        '.min-h-screen-mobile': {
          minHeight: '100dvh',
        },
        
        // Touch feedback
        '.touch-feedback': {
          transition: 'all 0.1s ease-in-out',
          '&:active': {
            transform: 'scale(0.98)',
            backgroundColor: theme('colors.touch.active'),
          },
        },
        
        // Text overflow utilities for mobile
        '.text-truncate-mobile': {
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: '20ch',
        },
        
        // Backdrop utilities for mobile modals
        '.backdrop-mobile': {
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
        },
      };
      
      addUtilities(newUtilities);
    },
  ],
};