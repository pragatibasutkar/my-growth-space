import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Routine from './pages/Routine.jsx'
import Goals from './pages/Goals.jsx'
import Habits from './pages/Habits.jsx'
import Journal from './pages/Journal.jsx'
import Mood from './pages/Mood.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="/routine" element={<Routine />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/habits" element={<Habits />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/mood" element={<Mood />} />
        <Route path="*" element={<Dashboard />} />
      </Route>
    </Routes>
  )
}
