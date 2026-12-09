import { LayoutDashboard, AlarmClock, Target, CheckCircle2, BookHeart, Smile } from 'lucide-react'

// `short` is used in the phone's bottom bar, where space is tight.
export const navItems = [
  { to: '/', label: 'Dashboard', short: 'Home', icon: LayoutDashboard },
  { to: '/routine', label: 'Routine', icon: AlarmClock },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/habits', label: 'Habits', icon: CheckCircle2 },
  { to: '/journal', label: 'Journal', icon: BookHeart },
  { to: '/mood', label: 'Mood', icon: Smile },
]
