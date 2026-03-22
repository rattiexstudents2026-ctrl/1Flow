
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type EnergyLevel = 'low' | 'medium' | 'high';
export type Context = 'home' | 'laptop' | 'outside';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  category?: string; // e.g., 'Uni', 'Work', 'Leisure'
  due_date?: string;
  estimated_minutes?: number;
  priority: Priority;
  ai_priority_score?: number;
  ai_reasoning?: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
  reminder_time?: string; // ISO string for reminder
  link_url?: string; // URL for quick access
  first_step?: string; // Mandatory first step
  energy_level?: EnergyLevel;
  context?: Context;
  is_recommended?: boolean;
  assigned_to?: string;
  assigned_color?: string;
  group_id?: string;
}

export interface Group {
  id: string;
  name: string;
  created_at: string;
  created_by: string;
  members: {
    user_id: string;
    email: string;
    color: string;
  }[];
}

export interface StudySession {
  id: string;
  user_id: string;
  task_id?: string;
  task_title?: string;
  duration_minutes: number;
  break_minutes: number;
  sound_used?: string;
  completed_at: string;
}

export interface UserProfile {
  id: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
  streak: number;
  last_active_date?: string;
  xp: number;
  level: number;
  favorite_sound?: string;
  total_focus_minutes: number;
  notifications_enabled: boolean;
  daily_reminders_enabled: boolean;
  achievements: string[];
}

export interface Friend {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  streak: number;
  xp: number;
  level: number;
  status: 'pending' | 'accepted';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon_type: 'sunglasses' | 'hat' | 'gold_chain' | 'joy' | 'smile' | 'trophy';
  unlocked_at?: string;
  criteria: string;
  category: 'tasks' | 'streak' | 'focus' | 'level' | 'social';
  tier: number;
}
