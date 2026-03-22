import { Achievement } from './types';

export const ALL_ACHIEVEMENTS: Achievement[] = [
  // TASKS
  {
    id: 'first_task',
    title: 'First Step',
    description: 'Complete your first task with Pou.',
    icon_type: 'smile',
    criteria: 'Complete 1 task',
    category: 'tasks',
    tier: 1
  },
  {
    id: 'five_tasks',
    title: 'High Five',
    description: 'Complete 5 tasks. You\'re on a roll!',
    icon_type: 'joy',
    criteria: 'Complete 5 tasks',
    category: 'tasks',
    tier: 2
  },
  {
    id: 'ten_tasks',
    title: 'Perfect Ten',
    description: 'Complete 10 tasks. Double digits!',
    icon_type: 'trophy',
    criteria: 'Complete 10 tasks',
    category: 'tasks',
    tier: 3
  },
  {
    id: 'twenty_tasks',
    title: 'Task Master',
    description: 'Complete 20 tasks. You are unstoppable.',
    icon_type: 'gold_chain',
    criteria: 'Complete 20 tasks',
    category: 'tasks',
    tier: 4
  },
  // STREAK
  {
    id: 'streak_5',
    title: 'Fire Starter',
    description: 'Maintain a 5-day streak. Keep it hot!',
    icon_type: 'sunglasses',
    criteria: '5-day streak',
    category: 'streak',
    tier: 1
  },
  {
    id: 'streak_10',
    title: 'Flame Keeper',
    description: 'Maintain a 10-day streak. Consistency is key.',
    icon_type: 'joy',
    criteria: '10-day streak',
    category: 'streak',
    tier: 2
  },
  {
    id: 'streak_30',
    title: 'Eternal Flame',
    description: 'Maintain a 30-day streak. A full month of flow!',
    icon_type: 'trophy',
    criteria: '30-day streak',
    category: 'streak',
    tier: 3
  },
  // FOCUS
  {
    id: 'focus_100',
    title: 'Deep Diver',
    description: 'Focus for 100 minutes total. Concentration master.',
    icon_type: 'hat',
    criteria: '100 minutes focus',
    category: 'focus',
    tier: 1
  },
  {
    id: 'focus_500',
    title: 'Ocean Explorer',
    description: 'Focus for 500 minutes total. Deep work expert.',
    icon_type: 'sunglasses',
    criteria: '500 minutes focus',
    category: 'focus',
    tier: 2
  },
  {
    id: 'focus_1000',
    title: 'Zen Master',
    description: 'Focus for 1000 minutes total. Pure concentration.',
    icon_type: 'trophy',
    criteria: '1000 minutes focus',
    category: 'focus',
    tier: 3
  },
  // LEVEL
  {
    id: 'level_5',
    title: 'Rising Star',
    description: 'Reach Level 5. Pou is impressed!',
    icon_type: 'gold_chain',
    criteria: 'Reach Level 5',
    category: 'level',
    tier: 1
  },
  {
    id: 'level_10',
    title: 'Flow Commander',
    description: 'Reach Level 10. You lead the way.',
    icon_type: 'hat',
    criteria: 'Reach Level 10',
    category: 'level',
    tier: 2
  },
  {
    id: 'level_25',
    title: 'Legendary Student',
    description: 'Reach Level 25. A true legend of 1Flow.',
    icon_type: 'trophy',
    criteria: 'Reach Level 25',
    category: 'level',
    tier: 3
  },
  // SOCIAL
  {
    id: 'social_first',
    title: 'Social Butterfly',
    description: 'Add your first friend. Flow is better together.',
    icon_type: 'trophy',
    criteria: 'Add 1 friend',
    category: 'social',
    tier: 1
  },
  {
    id: 'social_five',
    title: 'Squad Leader',
    description: 'Add 5 friends. Build your study empire.',
    icon_type: 'joy',
    criteria: 'Add 5 friends',
    category: 'social',
    tier: 2
  }
];
