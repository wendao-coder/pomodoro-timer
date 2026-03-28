import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { TimerPage } from './pages/TimerPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TimerPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
