import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import AdminDashboard from './pages/AdminDashboard'
import SetupScreen from './components/SetupScreen'
import { isSupabaseConfigured } from './lib/supabase'

export default function App() {
  // A production build without Supabase settings shows only the setup screen
  // (demo mode with sample data stays development-only).
  if (import.meta.env.PROD && !isSupabaseConfigured) return <SetupScreen />

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/*" element={<AdminDashboard />} />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
