// Starter content for the dashboard. Later, the Goals/Habits pages will let you edit these.

// Example habits shown the first time. Once you change them, your own list is saved instead.
export const sampleHabits = [
  { id: 'water', label: 'Drink 8 glasses of water', emoji: '💧' },
  { id: 'read', label: 'Read for 20 minutes', emoji: '📖' },
  { id: 'move', label: 'Move your body', emoji: '🧘' },
  { id: 'gratitude', label: 'Write 3 gratitudes', emoji: '🌸' },
  { id: 'sleep', label: 'In bed by 11 pm', emoji: '🌙' },
]

// ---- Daily routine ----
// days: weekdays the item happens on (0 = Sunday … 6 = Saturday). Empty = every day.
const WEEKDAYS = [1, 2, 3, 4, 5]
const WEEKEND = [0, 6]

export const sampleRoutine = [
  { id: 'r1', label: 'Wake up & drink water', emoji: '💧', time: '06:30', duration: 5, days: [] },
  { id: 'r2', label: 'Morning stretch', emoji: '🧘', time: '06:45', duration: 15, days: [] },
  { id: 'r3', label: 'Shower & get ready', emoji: '🚿', time: '07:15', duration: 20, days: [] },
  { id: 'r4', label: 'Healthy breakfast', emoji: '🥣', time: '07:45', duration: 20, days: [] },
  { id: 'r5', label: 'Plan the day', emoji: '📝', time: '08:30', duration: 10, days: WEEKDAYS },
  { id: 'r6', label: 'Hobby & self-care time', emoji: '🎨', time: '10:00', duration: 60, days: WEEKEND },
  { id: 'r7', label: 'Lunch & a short walk', emoji: '🥗', time: '13:00', duration: 30, days: [] },
  { id: 'r8', label: 'Focus block', emoji: '📚', time: '16:00', duration: 60, days: WEEKDAYS },
  { id: 'r9', label: 'Dinner', emoji: '🍲', time: '19:00', duration: 30, days: [] },
  { id: 'r10', label: 'Journal & reflect', emoji: '✍️', time: '21:00', duration: 10, days: [] },
  { id: 'r11', label: 'Screen-free wind down', emoji: '📵', time: '21:30', duration: 30, days: [] },
  { id: 'r12', label: 'Lights out', emoji: '🌙', time: '22:30', duration: 0, days: [] },
]

export const routineEmojis = ['☀️', '💧', '🧘', '🚿', '🥣', '📝', '💼', '📚', '🥗', '🚶‍♀️', '🏃‍♀️', '🎨', '🍲', '✍️', '📵', '🛁', '🌙', '💊', '🧹', '🎧', '☕', '🙏', '📞', '🪴']

export const routineDurations = [0, 5, 10, 15, 20, 30, 45, 60, 90, 120]

// Weekday chips shown Monday-first. `day` matches Date.getDay().
export const weekdayChips = [
  { day: 1, short: 'M', label: 'Mon' },
  { day: 2, short: 'T', label: 'Tue' },
  { day: 3, short: 'W', label: 'Wed' },
  { day: 4, short: 'T', label: 'Thu' },
  { day: 5, short: 'F', label: 'Fri' },
  { day: 6, short: 'S', label: 'Sat' },
  { day: 0, short: 'S', label: 'Sun' },
]

export const journalTags = ['Gratitude', 'Reflection', 'Win', 'Lesson', 'Idea', 'Feelings']

export const journalPrompts = [
  'What made you smile today?',
  'What is one thing you learned about yourself this week?',
  'What are three things you are grateful for right now?',
  'What challenged you today, and how did you handle it?',
  'What would make tomorrow a great day?',
  'Describe a small win you had recently.',
  'What is something you want to let go of?',
  'Who made a difference in your day, and how?',
  'What does your ideal, calm day look like?',
  'What are you proud of that nobody else saw?',
  'What is one kind thing you can do for yourself this week?',
  'What emotion visited you most today? What was it telling you?',
]

export const habitEmojis = ['💧', '📖', '🧘', '🌸', '🌙', '🏃‍♀️', '🥗', '✍️', '🎧', '🧠', '💪', '🌿', '☀️', '📵', '🎨', '💤', '🍎', '🙏']

export const goalCategories = ['Learning', 'Health', 'Career', 'Finance', 'Mind', 'Relationships', 'Other']

const step = (id, text, done = false) => ({ id, text, done })

// Example goals shown the first time. Once you add, edit or delete goals, your own list is saved instead.
export const sampleGoals = [
  {
    id: 'g1',
    title: 'Finish an online course',
    category: 'Learning',
    why: 'To grow my skills and feel confident at work.',
    targetDate: '2027-02-28',
    completed: false,
    steps: [
      step('s1', 'Choose a course', true),
      step('s2', 'Finish modules 1–3', true),
      step('s3', 'Finish modules 4–6'),
      step('s4', 'Complete final project'),
    ],
  },
  {
    id: 'g2',
    title: 'Run a 5K',
    category: 'Health',
    why: 'To feel strong and energetic.',
    targetDate: '2027-04-15',
    completed: false,
    steps: [
      step('s1', 'Run 1K without stopping', true),
      step('s2', 'Run 2.5K'),
      step('s3', 'Run 4K'),
      step('s4', 'Sign up for a 5K event'),
      step('s5', 'Run the 5K!'),
    ],
  },
  {
    id: 'g3',
    title: 'Save for a trip',
    category: 'Finance',
    why: 'A calm getaway with people I love.',
    targetDate: '2027-06-01',
    completed: false,
    steps: [
      step('s1', 'Set a budget', true),
      step('s2', 'Open a savings pot', true),
      step('s3', 'Save 50%', true),
      step('s4', 'Save 100%'),
    ],
  },
  {
    id: 'g4',
    title: 'Read 12 books this year',
    category: 'Mind',
    why: 'To learn, rest and imagine more.',
    targetDate: '2027-12-31',
    completed: false,
    steps: [step('s1', 'Make a reading list', true), step('s2', 'Read 3 books'), step('s3', 'Read 6 books'), step('s4', 'Read 12 books')],
  },
]

export const moods = [
  { value: 1, emoji: '😔', label: 'Low' },
  { value: 2, emoji: '😕', label: 'Meh' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
]

// Pastel colour for each mood level (1–5), used by the calendar and charts.
export const moodColors = {
  1: 'bg-lavender-300',
  2: 'bg-lavender-200',
  3: 'bg-cream-300',
  4: 'bg-blush-200',
  5: 'bg-blush-300',
}

export const feelings = ['Calm', 'Happy', 'Grateful', 'Excited', 'Loved', 'Motivated', 'Tired', 'Anxious', 'Stressed', 'Sad', 'Lonely', 'Overwhelmed']

export const moodFactors = [
  { label: 'Sleep', emoji: '😴' },
  { label: 'Exercise', emoji: '🏃‍♀️' },
  { label: 'Work', emoji: '💼' },
  { label: 'Study', emoji: '📚' },
  { label: 'Family', emoji: '🏡' },
  { label: 'Friends', emoji: '👯' },
  { label: 'Health', emoji: '🩺' },
  { label: 'Food', emoji: '🥗' },
  { label: 'Weather', emoji: '🌦️' },
  { label: 'Me-time', emoji: '🛁' },
]

export const affirmations = [
  'I am growing at my own pace, and that is enough.',
  'Every small step I take today builds my tomorrow.',
  'I choose progress over perfection.',
  'I am allowed to rest and still be growing.',
  'My effort matters, even when results take time.',
  'I am becoming the person I want to be.',
  'Today I will be kind to myself.',
]
