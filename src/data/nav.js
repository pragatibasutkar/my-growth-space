import { LayoutDashboard, Target, CheckCircle2, BookHeart, Smile } from 'lucide-react'

export const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, blurb: 'Your day at a glance.' },
  { to: '/goals', label: 'Goals', icon: Target, blurb: 'Set goals, break them into steps and watch them grow.' },
  { to: '/habits', label: 'Habits', icon: CheckCircle2, blurb: 'Build small daily habits and keep your streaks alive.' },
  { to: '/journal', label: 'Journal', icon: BookHeart, blurb: 'Write freely, reflect, and look back on your journey.' },
  { to: '/mood', label: 'Mood', icon: Smile, blurb: 'Check in with yourself and spot patterns over time.' },
]
