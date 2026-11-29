/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          // Amarelo principal (botões, destaques)
          yellow: '#FACC15',
          // Amarelo mais forte (hover, bordas ativas)
          'yellow-strong': '#EAB308',
          // Amarelo bem claro (fundos de seção, chips)
          soft: '#FEF9C3',
          // Off-white quente (fundo da página)
          cream: '#FFFDF5',
          // Texto principal (quase preto quente, contraste AA sobre amarelo e branco)
          ink: '#1C1917',
          // Texto secundário
          muted: '#78716C',
          // Alias legado
          dark: '#1C1917',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(28,25,23,0.04), 0 8px 24px -8px rgba(28,25,23,0.10)',
        'card-hover': '0 2px 4px rgba(28,25,23,0.06), 0 20px 40px -12px rgba(202,138,4,0.30)',
      },
    },
  },
  plugins: [],
}
