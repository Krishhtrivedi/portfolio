module.exports = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'bg-primary': 'var(--bg-primary)',
            'bg-secondary': 'var(--bg-secondary)',
            'text-primary': 'var(--text-primary)',
            'text-secondary': 'var(--text-secondary)',
            'accent-primary': 'var(--accent-primary)',
            'accent-secondary': 'var(--accent-secondary)',
            'accent-spark': 'var(--accent-spark)',
            paper: 'var(--bg-primary)',
            graphite: 'var(--text-primary)',
            secondary: 'var(--text-secondary)',
            cobalt: 'var(--accent-secondary)',
            obsidian: 'var(--bg-primary)',
          },
          fontFamily: {
            display: ['"Plus Jakarta Sans"', 'sans-serif'],
            sans: ['"Plus Jakarta Sans"', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace'],
          }
        }
      }
    , content: ['./*.html','./projects/*.html','./js/*.js'] };