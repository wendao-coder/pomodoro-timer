import { useNavigate } from 'react-router-dom'

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 text-[color:var(--pomodoro-tomato)] shadow-[0_2px_10px_rgba(230,36,69,0.10)] ring-1 ring-white/60 backdrop-blur-sm transition-transform active:scale-[0.98]"
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  )
}

function HomeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 11l8-7 8 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10.5V20h12v-9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 19V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M4 19h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 16v-5M12 16V8M16 16v-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function GearIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M19.4 15a8.2 8.2 0 0 0 .1-1l2-1.2-2-3.4-2.2.6a7.7 7.7 0 0 0-1.6-1l-.2-2.3H10.5L10.3 8a7.7 7.7 0 0 0-1.6 1l-2.2-.6-2 3.4 2 1.2a8.2 8.2 0 0 0 0 2l-2 1.2 2 3.4 2.2-.6a7.7 7.7 0 0 0 1.6 1l.2 2.3h3.9l.2-2.3a7.7 7.7 0 0 0 1.6-1l2.2.6 2-3.4-2-1.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FeatureNavIcons() {
  const navigate = useNavigate()
  return (
    <div className="flex items-center justify-end gap-2">
      <IconButton label="首页" onClick={() => navigate('/')}>
        <HomeIcon />
      </IconButton>
      <IconButton label="统计" onClick={() => navigate('/stats')}>
        <ChartIcon />
      </IconButton>
      <IconButton label="设置" onClick={() => navigate('/settings')}>
        <GearIcon />
      </IconButton>
    </div>
  )
}

