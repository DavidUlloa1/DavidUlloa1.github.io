import type { Config } from "tailwindcss";
import containerQueries from "@tailwindcss/container-queries";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'selector',
  theme: {
    extend: {
      fontSize: {
        "4xl": "2em"
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",

        "dv-gold": "var(--gold)",
        "dv-yellow": "var(--yellow)",
        "dv-pink": "var(--pink)",
        "dv-light-blue": "var(--light-blue)",
        "dv-orange": "var(--orange)",
        "dv-green": "var(--green)",
        "dv-purple": "var(--purple)",
        "dv-red": "var(--red)",
        "dv-silver": "var(--silver)",
        "dv-blue": "var(--blue)",
        "dv-sand": "var(--sand)",
        "dv-teal": "var(--teal)",

        "dark-bg": "var(--dark-bg)",
        "dark-quote": "var(--dark-quote)",
        "dark-text-main": "var(--dark-text-main)",
        "dark-text-2": "var(--dark-text-2)",

        "light-bg": "var(--light-bg)",
        "light-quote": "var(--light-quote)",
        "light-text-main": "var(--light-text-main)",
        "light-text-2": "var(--light-text-2)"
      },
      keyframes: {
        shake1: {
          '0%': { transform: 'translateX(0px)' },
          '25%': { transform: 'translateX(15px)' },
          '50%': { transform: 'translateX(0px)' },
          '75%': { transform: 'translateY(15px)' },
          '100%': { transform: 'translateY(0px)' },
        },
        shake2: {
          '0%': { transform: 'translateX(0px)' },
          '25%': { transform: 'translateX(15px)' },
          '50%': { transform: 'translateX(0px)' },
          '75%': { transform: 'translateY(15px)' },
          '100%': { transform: 'translateY(0px)' },
        },

        fall1: {'0%': { transform: 'translateY(-100%)'}, '100%': { transform: 'translateY(0)'}},
        fall2: {'0%': { transform: 'translateY(-200%)'}, '100%': { transform: 'translateY(0)'}},
        fall3: {'0%': { transform: 'translateY(-300%)'}, '100%': { transform: 'translateY(0)'}},
        fall4: {'0%': { transform: 'translateY(-400%)'}, '100%': { transform: 'translateY(0)'}},
        fall5: {'0%': { transform: 'translateY(-500%)'}, '100%': { transform: 'translateY(0)'}},
        fall6: {'0%': { transform: 'translateY(-600%)'}, '100%': { transform: 'translateY(0)'}},
        fall7: {'0%': { transform: 'translateY(-700%)'}, '100%': { transform: 'translateY(0)'}},
        fall8: {'0%': { transform: 'translateY(-800%)'}, '100%': { transform: 'translateY(0)'}},
        fall9: {'0%': { transform: 'translateY(-900%)'}, '100%': { transform: 'translateY(0)'}},
        fall10: {'0%': { transform: 'translateY(-1000%)'}, '100%': { transform: 'translateY(0)'}},
        fall11: {'0%': { transform: 'translateY(-1100%)'}, '100%': { transform: 'translateY(0)'}},

        slide5: {'0%': { transform: 'translateX(-500%)'}, '100%': { transform: 'translateX(0)'}},
        slide4: {'0%': { transform: 'translateX(-400%)'}, '100%': { transform: 'translateX(0)'}},
        slide3: {'0%': { transform: 'translateX(-300%)'}, '100%': { transform: 'translateX(0)'}},
        slide2: {'0%': { transform: 'translateX(-200%)'}, '100%': { transform: 'translateX(0)'}},
        slide1: {'0%': { transform: 'translateX(-100%)'}, '100%': { transform: 'translateX(0)'}},
        slide1n: {'0%': { transform: 'translateX(100%)'}, '100%': { transform: 'translateX(0)'}},
        slide2n: {'0%': { transform: 'translateX(200%)'}, '100%': { transform: 'translateX(0)'}},
        slide3n: {'0%': { transform: 'translateX(300%)'}, '100%': { transform: 'translateX(0)'}},
        slide4n: {'0%': { transform: 'translateX(400%)'}, '100%': { transform: 'translateX(0)'}},
        slide5n: {'0%': { transform: 'translateX(500%)'}, '100%': { transform: 'translateX(0)'}},

        pop: {'0%': { transform: 'rotate(0deg) scale(0.5)', opacity: '0.6'}, '100%': { transform: 'rotate(var(--pop-rotate, 30deg)) scale(0.1)', opacity: '0'}},
        blast: {'0%': { transform: 'scale(0.5)', opacity: '1'}, '100%': { transform: 'scale(0.1)', opacity: '0'}},
        explode: {
          '0%': { transform: 'translate(calc(-50% + var(--sx)), calc(-50% + var(--sy))) scale(0.3)', opacity: '1'},
          '45%': { transform: 'translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1)', opacity: '1'},
          '100%': { transform: 'translate(calc(-50% + var(--dx) * 1.25), calc(-50% + var(--dy) * 1.25)) scale(0.1)', opacity: '0'},
        },

        trophyEnter: {'0%': { transform: 'translateX(-50%) translateY(-20px) scale(0.8)', opacity: '0'}, '100%': { transform: 'translateX(-50%) translateY(0) scale(1)', opacity: '1'}},
        trophyExit: {'0%': { transform: 'translateX(-50%) translateY(0) scale(1)', opacity: '1'}, '100%': { transform: 'translateX(-50%) translateY(-20px) scale(0.8)', opacity: '0'}},
      },
      animation: {
        shake1: 'shake1 0.2s 1',
        shake2: 'shake2 0.2s 1',

        fall1: 'fall1 0.05s linear forwards',
        fall2: 'fall2 0.1s linear forwards',
        fall3: 'fall3 0.15s linear forwards',
        fall4: 'fall4 0.2s linear forwards',
        fall5: 'fall5 0.25s linear forwards',
        fall6: 'fall5 0.3s linear forwards',
        fall7: 'fall5 0.35s linear forwards',
        fall8: 'fall5 0.4s linear forwards',
        fall9: 'fall5 0.45s linear forwards',
        fall10: 'fall5 0.5s linear forwards',
        fall11: 'fall5 0.55s linear forwards',

        slide5: 'slide5 0.25s linear both',
        slide4: 'slide4 0.2s linear both',
        slide3: 'slide3 0.15s linear both',
        slide2: 'slide2 0.1s linear both',
        slide1: 'slide1 0.05s linear both',
        slide1n: 'slide1n 0.05s linear both',
        slide2n: 'slide2n 0.1s linear both',
        slide3n: 'slide3n 0.15s linear both',
        slide4n: 'slide4n 0.2s linear both',
        slide5n: 'slide5n 0.25s linear both',

        pop: 'pop 0.35s ease-out forwards',
        blast: 'blast 0.3s ease-out forwards',
        explode: 'explode 0.6s ease-out forwards',

        'trophy-enter': 'trophyEnter 0.5s ease-out forwards',
        'trophy-exit': 'trophyExit 1.5s ease-in forwards'
      }
    },
  },
  plugins: [
    containerQueries,
  ],
} satisfies Config;
