/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        pomodoro: {
          soft: '#FDE9E9',
          primary: '#E62445',
          'primary-hover': '#C91F3C',
          'tab-inactive': '#333333',
          caption: '#888888',
          /** 任务「x/x 番茄钟」：略浅的番茄红 */
          'task-sub': '#E35D73',
          muted: '#888888',
          status: '#C4A8AE',
        },
      },
      borderRadius: {
        card: '40px',
      },
      boxShadow: {
        card: '0 12px 40px rgba(230, 36, 69, 0.08), 0 10px 30px rgba(0, 0, 0, 0.05)',
        fab: '0 12px 32px rgba(230, 36, 69, 0.22), 0 6px 16px rgba(230, 36, 69, 0.14)',
        pill: '0 8px 24px rgba(230, 36, 69, 0.12), 0 4px 12px rgba(0, 0, 0, 0.04)',
        tabActive: '0 8px 22px rgba(230, 36, 69, 0.16), 0 3px 10px rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
}

