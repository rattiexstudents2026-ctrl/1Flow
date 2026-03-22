/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from './lib/supabase';
import { useAuth } from './hooks/useAuth';
import { aiService } from './services/aiService';
import { generateLogo } from './services/logoGenerator';
import { Task, Priority, UserProfile, StudySession, Friend, Achievement, Group } from './types';
import { ALL_ACHIEVEMENTS } from './constants';
import Layout from './components/Layout';
import Auth from './components/Auth';
import TaskCard from './components/TaskCard';
import Calendar from './components/Calendar';
import ProfileView from './components/ProfileView';
import TaskModal from './components/TaskModal';
import PomodoroTimer from './components/PomodoroTimer';
import PouMascot from './components/PouMascot';
import { 
  Sparkles, 
  TrendingUp, 
  Calendar as CalendarIcon,
  LogOut,
  ChevronRight,
  BrainCircuit,
  User as UserIcon,
  AlertCircle,
  Bell,
  ExternalLink,
  Flame,
  Trophy,
  Zap,
  Brain,
  RotateCcw,
  Share2,
  X
} from 'lucide-react';
import { format, isAfter, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { user, isGuest, loading: authLoading, setGuestMode } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [activeTab, setActiveTab] = useState('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'error' | 'success' | 'info' } | null>(null);
  const [coachRecommendation, setCoachRecommendation] = useState<{ taskId: string; message: string; alternativeTaskId?: string } | null>(null);
  const [mascotState, setMascotState] = useState<'idle' | 'working' | 'happy'>('idle');
  const [focusTask, setFocusTask] = useState<Task | undefined>(undefined);
  const [showAllPressing, setShowAllPressing] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  // Daily reminders logic
  useEffect(() => {
    if (!profile?.notifications_enabled) return;

    const checkDailyReminders = () => {
      const now = new Date();
      const hour = now.getHours();
      
      // 9 AM: Morning Motivation
      // 2 PM: Mid-day Check-in
      // 8 PM: Evening Review
      if ((hour === 9 || hour === 14 || hour === 20) && now.getMinutes() === 0) {
        const messages = [
          "Ready to crush your goals today? 🚀",
          "How's your flow going? Pou is cheering for you! ⚡",
          "Time to review your progress and plan for tomorrow? ✨"
        ];
        const msg = messages[hour === 9 ? 0 : hour === 14 ? 1 : 2];
        
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("1Flow Daily", { body: msg, icon: "/favicon.ico" });
        } else {
          setStatusMessage({ text: `🔔 ${msg}`, type: 'info' });
        }
      }
    };

    const interval = setInterval(checkDailyReminders, 60000);
    return () => clearInterval(interval);
  }, [profile]);

  // Mascot state management
  useEffect(() => {
    if (activeTab === 'timer') {
      setMascotState('working');
    } else {
      // If we just finished a task, we might be happy for a bit
      if (mascotState === 'happy') {
        const timer = setTimeout(() => setMascotState('idle'), 5000);
        return () => clearTimeout(timer);
      }
      setMascotState('idle');
    }
  }, [activeTab, focusTask]);

  useEffect(() => {
    if (statusMessage) {
      const timer = setTimeout(() => setStatusMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [statusMessage]);

  useEffect(() => {
    if (user) {
      fetchTasks();
      fetchProfile();
      fetchStudySessions();
      fetchGroups();
    } else if (isGuest) {
      fetchGuestData();
    }
  }, [user, isGuest]);

  const fetchGroups = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error) {
        setGroups(data || []);
      } else {
        console.error('Error fetching groups:', error);
        // If groups table doesn't exist, we'll use local state for now
        const localGroups = localStorage.getItem('1flow_groups');
        if (localGroups) setGroups(JSON.parse(localGroups));
      }
    } catch (err) {
      console.error('Unexpected error fetching groups:', err);
    }
  };

  const fetchStudySessions = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('study_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('completed_at', { ascending: false });
      
      if (!error) setStudySessions(data || []);
    } catch (err) {
      console.error('Error fetching study sessions:', err);
    }
  };

  const fetchGuestData = () => {
    const localTasks = localStorage.getItem('1flow_guest_tasks');
    const localProfile = localStorage.getItem('1flow_guest_profile');
    
    if (localTasks) {
      setTasks(JSON.parse(localTasks));
    } else {
      setTasks([]);
    }

    if (localProfile) {
      setProfile(JSON.parse(localProfile));
    } else {
      const newProfile = {
        id: 'guest',
        streak: 0,
        xp: 0,
        level: 1,
        total_focus_minutes: 0,
        notifications_enabled: false,
        created_at: new Date().toISOString()
      };
      setProfile(newProfile as UserProfile);
      localStorage.setItem('1flow_guest_profile', JSON.stringify(newProfile));
      setStatusMessage({ text: "Welcome to 1Flow! 🥔 Pou is ready to help you crush your goals (Guest Mode).", type: 'success' });
    }

    const localSessions = localStorage.getItem('1flow_guest_sessions');
    if (localSessions) {
      setStudySessions(JSON.parse(localSessions));
    } else {
      setStudySessions([]);
    }
  };

  const saveGuestTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('1flow_guest_tasks', JSON.stringify(newTasks));
  };

  const saveGuestProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem('1flow_guest_profile', JSON.stringify(newProfile));
  };

  useEffect(() => {
    if (user && profile) {
      const interval = setInterval(() => {
        const notifications = [
          "🥔 Pou says: You're doing great! Keep that streak alive!",
          "🥔 Pou says: Time to check your next task?",
          "🥔 Pou says: Remember to stay hydrated while you crush it!",
          "🥔 Pou says: Your productivity today is amazing!",
        ];
        const randomNotif = notifications[Math.floor(Math.random() * notifications.length)];
        setStatusMessage({ text: randomNotif, type: 'info' });
      }, 120000); // Every 2 minutes
      return () => clearInterval(interval);
    }
  }, [user, profile]);

  const fetchProfile = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching profile:', error);
      } else if (data) {
        setProfile(data);
        checkStreak(data);
      } else {
        // Create profile if it doesn't exist
        const newProfile = {
          id: user.id,
          streak: 0,
          xp: 0,
          level: 1,
          notifications_enabled: false,
          daily_reminders_enabled: false,
          created_at: new Date().toISOString()
        };
        const { error: insertError } = await supabase.from('profiles').insert([newProfile]);
        if (!insertError) {
          setProfile(newProfile as UserProfile);
          setStatusMessage({ text: "Welcome to 1Flow! 🥔 Pou is ready to help you crush your goals.", type: 'success' });
        }
      }
    } catch (err) {
      console.error('Unexpected error fetching profile:', err);
    }
  };

  const checkStreak = async (currentProfile: UserProfile) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const lastActive = currentProfile.last_active_date;

    if (lastActive === today) return;

    const yesterday = format(new Date(new Date().setDate(new Date().getDate() - 1)), 'yyyy-MM-dd');
    
    let newStreak = currentProfile.streak;
    if (lastActive === yesterday) {
      newStreak += 1;
    } else if (!lastActive) {
      newStreak = 1;
    } else {
      newStreak = 1; // Reset if more than a day missed
    }

    const { error } = await supabase
      .from('profiles')
      .update({ streak: newStreak, last_active_date: today })
      .eq('id', user?.id);
    
    if (!error) setProfile({ ...currentProfile, streak: newStreak, last_active_date: today });
  };

  const awardXp = async (amount: number) => {
    if (!profile || (!user && !isGuest)) return;
    const newXp = profile.xp + amount;
    const newLevel = Math.floor(newXp / 1000) + 1;
    
    setMascotState('happy');
    
    if (isGuest) {
      const updatedProfile = { ...profile, xp: newXp, level: newLevel };
      saveGuestProfile(updatedProfile);
      return;
    }

    const { error } = await supabase
      .from('profiles')
      .update({ xp: newXp, level: newLevel })
      .eq('id', user.id);
    
    if (!error) {
      const updatedProfile = { ...profile, xp: newXp, level: newLevel };
      setProfile(updatedProfile);
    }
  };

  // Achievement checking logic
  useEffect(() => {
    if (!profile) return;

    const unlockedIds = profile.achievements || [];
    const newUnlocks: string[] = [];

    // 1. Tasks
    if (!unlockedIds.includes('first_task') && tasks.some(t => t.is_completed)) {
      newUnlocks.push('first_task');
    }
    if (!unlockedIds.includes('five_tasks') && tasks.filter(t => t.is_completed).length >= 5) {
      newUnlocks.push('five_tasks');
    }
    if (!unlockedIds.includes('ten_tasks') && tasks.filter(t => t.is_completed).length >= 10) {
      newUnlocks.push('ten_tasks');
    }
    if (!unlockedIds.includes('twenty_tasks') && tasks.filter(t => t.is_completed).length >= 20) {
      newUnlocks.push('twenty_tasks');
    }
    // 2. Streak
    if (!unlockedIds.includes('streak_5') && profile.streak >= 5) {
      newUnlocks.push('streak_5');
    }
    if (!unlockedIds.includes('streak_10') && profile.streak >= 10) {
      newUnlocks.push('streak_10');
    }
    if (!unlockedIds.includes('streak_30') && profile.streak >= 30) {
      newUnlocks.push('streak_30');
    }
    // 3. Focus
    if (!unlockedIds.includes('focus_100') && (profile.total_focus_minutes || 0) >= 100) {
      newUnlocks.push('focus_100');
    }
    if (!unlockedIds.includes('focus_500') && (profile.total_focus_minutes || 0) >= 500) {
      newUnlocks.push('focus_500');
    }
    if (!unlockedIds.includes('focus_1000') && (profile.total_focus_minutes || 0) >= 1000) {
      newUnlocks.push('focus_1000');
    }
    // 4. Level
    if (!unlockedIds.includes('level_5') && profile.level >= 5) {
      newUnlocks.push('level_5');
    }
    if (!unlockedIds.includes('level_10') && profile.level >= 10) {
      newUnlocks.push('level_10');
    }
    if (!unlockedIds.includes('level_25') && profile.level >= 25) {
      newUnlocks.push('level_25');
    }
    // 5. Social
    if (!unlockedIds.includes('social_first') && friends.length >= 1) {
      newUnlocks.push('social_first');
    }
    if (!unlockedIds.includes('social_five') && friends.length >= 5) {
      newUnlocks.push('social_five');
    }

    if (newUnlocks.length > 0) {
      const updatedAchievements = [...unlockedIds, ...newUnlocks];
      handleUpdateProfile({ achievements: updatedAchievements });
      
      newUnlocks.forEach(id => {
        const ach = ALL_ACHIEVEMENTS.find(a => a.id === id);
        if (ach) {
          setStatusMessage({ text: `🏆 Achievement Unlocked: ${ach.title}!`, type: 'success' });
        }
      });
      setMascotState('happy');
    }
  }, [tasks, profile?.streak, profile?.level, profile?.total_focus_minutes, friends, profile?.achievements]);

  const handleAddFriend = async (email: string) => {
    // Mocking friend addition for now
    const newFriend: Friend = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      full_name: email.split('@')[0],
      level: 1,
      streak: 0,
      xp: 0,
      status: 'accepted'
    };
    setFriends([...friends, newFriend]);
    setStatusMessage({ text: `Friend request sent to ${email}!`, type: 'success' });
  };

  const handleCreateGroup = async (name: string) => {
    if (!user && !isGuest) return;
    
    const colors = ['#3B82F6', '#FFFFFF', '#F97316', '#A855F7']; // Blue, White, Orange, Purple
    const newGroup: Group = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      created_at: new Date().toISOString(),
      created_by: user?.id || 'guest',
      members: [
        {
          user_id: user?.id || 'guest',
          email: user?.email || 'Guest',
          color: colors[0]
        }
      ]
    };

    if (isGuest) {
      const updatedGroups = [newGroup, ...groups];
      setGroups(updatedGroups);
      localStorage.setItem('1flow_groups', JSON.stringify(updatedGroups));
      setStatusMessage({ text: `Group "${name}" created!`, type: 'success' });
      return;
    }

    try {
      const { error } = await supabase.from('groups').insert([newGroup]);
      if (error) throw error;
      setGroups([newGroup, ...groups]);
      setStatusMessage({ text: `Group "${name}" created!`, type: 'success' });
    } catch (err: any) {
      console.error('Error creating group:', err);
      // Fallback to local if table doesn't exist
      const updatedGroups = [newGroup, ...groups];
      setGroups(updatedGroups);
      localStorage.setItem('1flow_groups', JSON.stringify(updatedGroups));
      setStatusMessage({ text: `Group "${name}" created (Local)!`, type: 'success' });
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    // Mocking join logic
    setStatusMessage({ text: "Joined group successfully!", type: 'success' });
    setActiveGroupId(groupId);
  };

  const fetchTasks = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching tasks:', error);
        setStatusMessage({ text: `Error fetching tasks: ${error.message}`, type: 'error' });
      } else {
        setTasks(data || []);
      }
    } catch (err: any) {
      console.error('Unexpected error fetching tasks:', err);
      setStatusMessage({ text: `Unexpected error: ${err.message}`, type: 'error' });
    }
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    if (!user && !isGuest) return;

    if (isGuest) {
      const newTask: Task = {
        id: editingTask?.id || Math.random().toString(36).substr(2, 9),
        user_id: 'guest',
        title: taskData.title || '',
        description: taskData.description || '',
        priority: taskData.priority || 'medium',
        category: taskData.category || '',
        due_date: taskData.due_date || null,
        reminder_time: taskData.reminder_time || null,
        link_url: taskData.link_url || null,
        is_completed: editingTask?.is_completed || false,
        ai_priority_score: editingTask?.ai_priority_score || null,
        ai_reasoning: editingTask?.ai_reasoning || null,
        created_at: editingTask?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      let newTasks;
      if (editingTask) {
        newTasks = tasks.map(t => t.id === editingTask.id ? newTask : t);
        setStatusMessage({ text: 'Task updated!', type: 'success' });
      } else {
        newTasks = [newTask, ...tasks];
        setStatusMessage({ text: 'Task created!', type: 'success' });
        awardXp(20);
      }
      saveGuestTasks(newTasks);
      setIsModalOpen(false);
      setEditingTask(undefined);
      return;
    }

    try {
      // Filter out fields that might not exist in the database yet
      // We'll be very defensive here to avoid the "403/Schema Cache" error
      const { context, energy_level, first_step, estimated_minutes, ...dbTaskData } = taskData;
      
      // Basic fields that are almost certainly in the table
      const basicTaskData = {
        title: dbTaskData.title,
        description: dbTaskData.description,
        priority: dbTaskData.priority,
        category: dbTaskData.category,
        due_date: dbTaskData.due_date,
        is_completed: dbTaskData.is_completed ?? false,
        updated_at: new Date().toISOString()
      };

      if (editingTask) {
        const { error } = await supabase
          .from('tasks')
          .update(basicTaskData)
          .eq('id', editingTask.id)
          .eq('user_id', user.id);
        if (error) throw error;
        setStatusMessage({ text: 'Task updated successfully!', type: 'success' });
      } else {
        const { error } = await supabase
          .from('tasks')
          .insert([{ 
            ...basicTaskData, 
            user_id: user.id,
            created_at: new Date().toISOString()
          }]);
        if (error) throw error;
        setStatusMessage({ text: 'Task created successfully!', type: 'success' });
        awardXp(20); // XP for creating a task
      }
      
      setIsModalOpen(false);
      setEditingTask(undefined);
      fetchTasks();
    } catch (error: any) {
      console.error('Error saving task:', error);
      setStatusMessage({ 
        text: `Error saving task: ${error.message}. I've simplified the data being sent to avoid schema errors.`, 
        type: 'error' 
      });
    }
  };

  const handleCompleteFocus = async (duration: number) => {
    if (!profile) return;
    const xpGained = duration * 2;
    const newXp = profile.xp + xpGained;
    const newLevel = Math.floor(newXp / 1000) + 1;
    const newFocusMinutes = (profile.total_focus_minutes || 0) + duration;

    // Log the study session
    const newSession: Partial<StudySession> = {
      id: Math.random().toString(36).substr(2, 9),
      user_id: user?.id || 'guest',
      task_id: focusTask?.id,
      task_title: focusTask?.title,
      duration_minutes: duration,
      break_minutes: 5, // Default break
      completed_at: new Date().toISOString()
    };

    if (isGuest) {
      const localSessions = JSON.parse(localStorage.getItem('1flow_guest_sessions') || '[]');
      const updatedSessions = [newSession as StudySession, ...localSessions];
      localStorage.setItem('1flow_guest_sessions', JSON.stringify(updatedSessions));
      setStudySessions(updatedSessions);
      handleUpdateProfile({ xp: newXp, level: newLevel, total_focus_minutes: newFocusMinutes });
    } else if (user) {
      await supabase.from('study_sessions').insert([newSession]);
      await handleUpdateProfile({ 
        xp: newXp, 
        level: newLevel, 
        total_focus_minutes: newFocusMinutes 
      });
      setStudySessions([newSession as StudySession, ...studySessions]);
    }
    
    if (focusTask) {
      handleToggleTask(focusTask.id);
      setFocusTask(undefined);
    }
    setMascotState('happy');
    setActiveTab('home');
  };

  const handleToggleTask = async (id: string) => {
    if (!user && !isGuest) return;

    if (isGuest) {
      const newTasks = tasks.map(task => {
        if (task.id === id) {
          const newCompleted = !task.is_completed;
          if (newCompleted) awardXp(50);
          return { ...task, is_completed: newCompleted };
        }
        return task;
      });
      saveGuestTasks(newTasks);
      return;
    }

    const taskToToggle = tasks.find(t => t.id === id);
    if (!taskToToggle) return;
    const newCompleted = !taskToToggle.is_completed;

    const { error } = await supabase
      .from('tasks')
      .update({ is_completed: newCompleted })
      .eq('id', id)
      .eq('user_id', user.id);
    
    if (error) {
      console.error('Error toggling task:', error);
      setStatusMessage({ text: `Error: ${error.message}`, type: 'error' });
    } else {
      if (newCompleted) awardXp(50); // XP for completing a task
      fetchTasks();
    }
  };

  useEffect(() => {
    if (!tasks.length || !profile?.notifications_enabled) return;

    const interval = setInterval(() => {
      const now = new Date();
      tasks.forEach(task => {
        if (task.reminder_time && !task.is_completed) {
          const reminderDate = parseISO(task.reminder_time);
          // If reminder is within the last minute and hasn't been notified
          if (isAfter(now, reminderDate) && isAfter(reminderDate, new Date(now.getTime() - 60000))) {
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("1Flow Reminder", {
                body: `Time for: ${task.title}`,
                icon: "/favicon.ico"
              });
            } else {
              setStatusMessage({ text: `🔔 Reminder: ${task.title}`, type: 'info' });
            }
          }
        }
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [tasks]);

  useEffect(() => {
    if (!profile?.daily_reminders_enabled) return;

    const interval = setInterval(() => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();

      // Morning check-in (9:00 AM)
      if (hours === 9 && minutes === 0) {
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("1Flow Morning", { body: "Time to plan your day! 🥔", icon: "/app-icon.svg" });
        }
      }

      // Evening review (8:00 PM)
      if (hours === 20 && minutes === 0) {
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("1Flow Evening", { body: "How was your day? Let's review. ✨", icon: "/app-icon.svg" });
        }
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [profile?.daily_reminders_enabled]);

  const handleDeleteTask = async (id: string) => {
    if (!user && !isGuest) return;

    if (isGuest) {
      const newTasks = tasks.filter(t => t.id !== id);
      saveGuestTasks(newTasks);
      setStatusMessage({ text: 'Task deleted!', type: 'success' });
      return;
    }

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    
    if (error) {
      console.error('Error deleting task:', error);
      setStatusMessage({ text: `Error: ${error.message}`, type: 'error' });
    } else {
      setStatusMessage({ text: 'Task deleted!', type: 'success' });
      fetchTasks();
    }
  };

  const handleClearCompleted = async () => {
    if (!user && !isGuest) return;

    if (isGuest) {
      const newTasks = tasks.filter(t => !t.is_completed);
      saveGuestTasks(newTasks);
      setStatusMessage({ text: 'Completed tasks cleared!', type: 'success' });
      return;
    }

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('user_id', user.id)
        .eq('is_completed', true);
      
      if (error) throw error;
      setStatusMessage({ text: 'Completed tasks cleared!', type: 'success' });
      fetchTasks();
    } catch (err: any) {
      console.error('Error clearing tasks:', err);
      setStatusMessage({ text: `Error clearing tasks: ${err.message}`, type: 'error' });
    }
  };

  const handleAiPrioritize = async () => {
    if (tasks.length === 0) {
      setStatusMessage({ text: 'Add some tasks first to prioritize!', type: 'info' });
      return;
    }
    
    setIsAiLoading(true);
    setStatusMessage({ text: 'AI is optimizing your flow...', type: 'info' });
    
    try {
      const results = await aiService.prioritizeTasks(tasks.filter(t => !t.is_completed));
      
      if (isGuest) {
        const updatedTasks = tasks.map(task => {
          const res = results.find(r => r.id === task.id);
          if (res) {
            return { ...task, ai_priority_score: res.score, ai_reasoning: res.reasoning };
          }
          return task;
        });
        saveGuestTasks(updatedTasks);
        setStatusMessage({ text: 'Flow optimized successfully!', type: 'success' });
        setIsAiLoading(false);
        setActiveTab('ai');
        return;
      }

      if (results.length > 0) {
        // Update tasks in Supabase with AI scores and reasoning
        const updates = results.map(res => 
          supabase
            .from('tasks')
            .update({ 
              ai_priority_score: res.score,
              ai_reasoning: res.reasoning 
            })
            .eq('id', res.id)
            .eq('user_id', user?.id)
        );
        
        const responses = await Promise.all(updates);
        const error = responses.find(r => r.error)?.error;
        
        if (error) throw error;
        
        setStatusMessage({ text: 'Flow optimized successfully!', type: 'success' });
        fetchTasks();
      } else {
        setStatusMessage({ text: 'AI couldn\'t prioritize tasks. Try again later.', type: 'error' });
      }
    } catch (err: any) {
      console.error('AI Prioritization error:', err);
      setStatusMessage({ text: `AI Error: ${err.message}`, type: 'error' });
    } finally {
      setIsAiLoading(false);
      setActiveTab('ai');
    }
  };

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      // 1. Completion status
      if (a.is_completed !== b.is_completed) return a.is_completed ? 1 : -1;
      
      // 2. Due Date (Closest first)
      if (a.due_date && b.due_date) {
        if (a.due_date !== b.due_date) return a.due_date.localeCompare(b.due_date);
      } else if (a.due_date) {
        return -1;
      } else if (b.due_date) {
        return 1;
      }

      // 3. Priority (Urgent > High > Medium > Low)
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }

      // 4. Category Weighting (Uni > Work > Others)
      const categoryWeight = (cat?: string) => {
        if (cat === 'Uni') return 0;
        if (cat === 'Work') return 1;
        return 2;
      };
      if (categoryWeight(a.category) !== categoryWeight(b.category)) {
        return categoryWeight(a.category) - categoryWeight(b.category);
      }

      // 5. AI Score as tie-breaker
      if (a.ai_priority_score !== b.ai_priority_score) {
        return (b.ai_priority_score || 0) - (a.ai_priority_score || 0);
      }

      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [tasks]);

  const pressingTasks = useMemo(() => {
    return sortedTasks.filter(t => !t.is_completed);
  }, [sortedTasks]);

  const handleStartFocus = (task: Task) => {
    setFocusTask(task);
    setActiveTab('timer');
  };

  const handleStartMyDay = async () => {
    setIsAiLoading(true);
    setStatusMessage({ text: 'Building your optimal day...', type: 'info' });
    try {
      const plan = await aiService.buildDayPlan(tasks);
      
      // We'll set the deep work task as the focus task
      const deepWork = tasks.find(t => t.id === plan.deepWorkId);
      if (deepWork) {
        setFocusTask(deepWork);
        setStatusMessage({ text: plan.reasoning, type: 'success' });
        setActiveTab('timer');
      } else {
        setStatusMessage({ text: 'No active tasks found to build a plan.', type: 'info' });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: 'Failed to build day plan.', type: 'error' });
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAskCoach = async () => {
    setIsAiLoading(true);
    try {
      const rec = await aiService.getCoachRecommendation(tasks, 'laptop', 'medium', 30);
      setCoachRecommendation(rec);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const stats = useMemo(() => {
    const completed = tasks.filter(t => t.is_completed).length;
    const total = tasks.length;
    const progress = total > 0 ? (completed / total) * 100 : 0;
    return { completed, total, progress };
  }, [tasks]);

  const isSupabaseConfigured = !!(import.meta as any).env?.VITE_SUPABASE_URL && !!(import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

  const getPouAccessory = () => {
    if (!profile?.achievements) return 'none';
    if (profile.achievements.includes('level_5')) return 'gold_chain';
    if (profile.achievements.includes('focus_100')) return 'hat';
    if (profile.achievements.includes('streak_5')) return 'sunglasses';
    return 'none';
  };

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);

  const handleGenerateLogo = async () => {
    console.log('Generating logo...');
    setIsGeneratingLogo(true);
    setStatusMessage({ text: 'AI is designing your new logo...', type: 'info' });
    try {
      const url = await generateLogo();
      if (url) {
        setLogoPreview(url);
        setStatusMessage(null);
      } else {
        setStatusMessage({ text: 'Could not generate logo. Please try again.', type: 'error' });
      }
    } catch (error) {
      console.error('Error generating logo:', error);
      setStatusMessage({ text: 'Failed to generate logo preview. Check your connection.', type: 'error' });
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  const handleApproveLogo = async () => {
    if (!logoPreview) return;
    // In a real app, we'd save this to storage. 
    // For now, we'll just show a success message.
    setStatusMessage({ text: 'Logo approved! I will now apply it to the app.', type: 'success' });
    setLogoPreview(null);
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-background"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  
  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-background">
        <div className="w-20 h-20 bg-red-100 text-red-500 rounded-3xl flex items-center justify-center mb-6">
          <AlertCircle size={40} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-4">Supabase Not Configured</h1>
        <p className="text-slate-500 mb-8 max-w-xs">
          Please add your <strong>SUPABASE_URL</strong> and <strong>SUPABASE_ANON_KEY</strong> to the environment variables in the AI Studio settings.
        </p>
        <div className="card bg-slate-50 text-left p-4 w-full max-w-sm">
          <p className="text-xs font-mono text-slate-600 break-all">
            1. Go to Settings (gear icon)<br/>
            2. Add <strong>VITE_SUPABASE_URL</strong>: <strong>https://zoopoegmtjmkcrblknlo.supabase.co</strong><br/>
            3. Add <strong>VITE_SUPABASE_ANON_KEY</strong>: <strong>eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpvb3BvZWdtdGpta2NyYmxrbmxvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3NjkyOTksImV4cCI6MjA4OTM0NTI5OX0.4tB9TU7fZU_VGs4hdwlFQ0KSuZCXS1ymlu2a6T4IZQs</strong>
          </p>
        </div>
      </div>
    );
  }

  const handleUpdateProfile = async (data: Partial<UserProfile>) => {
    console.log('Updating profile with:', data);
    if (!profile) return;
    
    // If turning on notifications, request permission
    if ((data.notifications_enabled === true || data.daily_reminders_enabled === true)) {
      if ("Notification" in window) {
        console.log('Notification permission status:', Notification.permission);
        if (Notification.permission === "default") {
          try {
            const permission = await Notification.requestPermission();
            console.log('Permission granted:', permission);
            if (permission === 'denied') {
              setStatusMessage({ text: 'Notifications are blocked. Please enable them in your browser settings.', type: 'error' });
            }
          } catch (err) {
            console.warn('Notification permission request failed:', err);
          }
        } else if (Notification.permission === "denied") {
          setStatusMessage({ text: 'Notifications are blocked. Please enable them in your browser settings.', type: 'error' });
        }
      } else {
        // iOS Safari without "Add to Home Screen"
        console.log('Notifications not supported in this browser context');
        setStatusMessage({ text: "To enable notifications on iOS, please 'Add to Home Screen' first.", type: 'info' });
      }
    }

    const newProfile = { ...profile, ...data };
    setProfile(newProfile);

    if (isGuest) {
      localStorage.setItem('1flow_guest_profile', JSON.stringify(newProfile));
      setStatusMessage({ text: 'Settings updated locally!', type: 'success' });
      return;
    }

    if (user) {
      const { error } = await supabase.from('profiles').update(data).eq('id', user.id);
      if (error) {
        console.error('Error updating profile:', error);
        setStatusMessage({ text: 'Failed to save settings to cloud.', type: 'error' });
      } else {
        setStatusMessage({ text: 'Settings saved!', type: 'success' });
      }
    }
  };

  const handleSignOut = async () => {
    if (isGuest) {
      setGuestMode(false);
    } else {
      await supabase.auth.signOut();
    }
  };

  if (!user && !isGuest) return <Auth onGuestMode={() => setGuestMode(true)} />;

  return (
    <>
      {logoPreview && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[3rem] p-8 max-w-sm w-full text-center shadow-2xl"
          >
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Approve New Logo?</h2>
            <p className="text-slate-500 mb-6 text-sm">Based on your instructions: Vibrant blue, navy shadow, Pou mascot, and lightning bolt.</p>
            
            <div className="aspect-square w-full rounded-[2.5rem] overflow-hidden mb-8 shadow-inner bg-slate-100">
              <img src={logoPreview} alt="Logo Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setLogoPreview(null)}
                className="flex-1 py-4 rounded-2xl font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-all"
              >
                Retry
              </button>
              <button 
                onClick={handleApproveLogo}
                className="flex-1 py-4 rounded-2xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
              >
                Approve
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {isGeneratingLogo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-sm">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="font-bold text-slate-900">Pou is designing your logo...</p>
          </div>
        </div>
      )}

      <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab}
      onAddTask={() => {
        setEditingTask(undefined);
        setIsModalOpen(true);
      }}
    >
      {statusMessage && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[200] px-4 py-2 rounded-xl shadow-lg text-sm font-bold animate-in fade-in slide-in-from-top-4 duration-300 ${
          statusMessage.type === 'error' ? 'bg-red-500 text-white' : 
          statusMessage.type === 'success' ? 'bg-emerald-500 text-white' : 
          'bg-primary text-white'
        }`}>
          {statusMessage.text}
        </div>
      )}
      <AnimatePresence mode="wait">
        {activeTab === 'home' && (
          <motion.div 
            key="home"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8 pb-20"
          >
            {/* Control Center Header */}
            <header className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">Control Center</h2>
                <p className="text-xs text-slate-400 font-medium">Welcome back, {user?.email?.split('@')[0] || 'Guest'}</p>
              </div>
              <div className="flex items-center gap-2">
                <PouMascot 
                  streak={profile?.streak || 0} 
                  xp={profile?.xp || 0} 
                  level={profile?.level || 1} 
                  dailyProgress={stats.progress / 100}
                  state={mascotState}
                  accessory={getPouAccessory()}
                />
                <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-600 px-2.5 py-1 rounded-xl text-[10px] font-bold border border-emerald-200 shadow-sm">
                  <Trophy size={12} />
                  LVL {profile?.level || 1}
                </div>
                <button 
                  onClick={() => setActiveTab('groups')}
                  className="p-1.5 text-slate-400 hover:text-primary transition-all bg-slate-100 rounded-lg"
                  title="Groups"
                >
                  <Share2 size={16} />
                </button>
                <button 
                  onClick={handleSignOut}
                  className="p-1.5 text-slate-400 hover:text-red-500 transition-all bg-slate-100 rounded-lg"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </header>

            {/* Start My Day Button */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleStartMyDay}
                className="w-full bg-slate-900 text-white p-6 rounded-[2.5rem] flex items-center justify-between group shadow-2xl shadow-slate-900/30 relative overflow-hidden border-2 border-indigo-500/30"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-5 relative z-10">
                  <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-inner border border-white/20">
                    <Zap size={32} className="text-yellow-400 fill-yellow-400" />
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute -top-1 -right-1 w-7 h-7 bg-white rounded-full flex items-center justify-center border-2 border-slate-900 shadow-lg"
                    >
                      <span className="text-sm">🥔</span>
                    </motion.div>
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-2xl tracking-tight">Plan Your Day</h3>
                    <p className="text-white/60 text-sm font-medium">Let's build your flow state together</p>
                  </div>
                </div>
                <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform border border-white/10">
                  <ChevronRight size={24} />
                </div>
              </motion.button>
            </motion.div>

            {/* Next Best Action / AI Coach */}
            <section className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  Best Next Action
                  <Sparkles size={18} className="text-indigo-500" />
                </h3>
                {!coachRecommendation && (
                  <button 
                    onClick={handleAskCoach}
                    disabled={isAiLoading}
                    className="text-xs font-bold text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors uppercase tracking-wider"
                  >
                    {isAiLoading ? 'Thinking...' : 'Analyze Path'}
                  </button>
                )}
              </div>

              <div className="card bg-white border-slate-200 p-6 shadow-xl shadow-slate-200/50 rounded-[2.5rem] relative overflow-hidden group border-2 border-indigo-500/10">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-bl-[4rem] -mr-8 -mt-8 transition-transform group-hover:scale-110" />
                
                {coachRecommendation ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-5 relative z-10"
                  >
                    {(() => {
                      const recommendedTask = tasks.find(t => t.id === coachRecommendation.taskId);
                      if (!recommendedTask) return (
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center shrink-0">
                            <Brain size={24} className="text-indigo-600" />
                          </div>
                          <p className="text-sm text-indigo-900 leading-relaxed font-medium italic">"{coachRecommendation.message}"</p>
                        </div>
                      );
                      return (
                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <div className="px-2.5 py-1 bg-indigo-600 text-white text-[10px] font-bold rounded-full uppercase tracking-widest shadow-lg shadow-indigo-200">
                              Do This Now
                            </div>
                            {recommendedTask.category && (
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{recommendedTask.category}</span>
                            )}
                          </div>
                          <div>
                            <h4 className="font-bold text-2xl text-slate-900 mb-2 tracking-tight">{recommendedTask.title}</h4>
                            <p className="text-sm text-slate-600 leading-relaxed italic border-l-4 border-indigo-200 pl-4 py-1">
                              "{coachRecommendation.message}"
                            </p>
                          </div>
                          <div className="flex items-center gap-3 pt-2">
                            <motion.button 
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleStartFocus(recommendedTask)}
                              className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                            >
                              Start Now
                            </motion.button>
                            <button 
                              onClick={handleAskCoach}
                              className="p-3.5 text-slate-400 hover:text-indigo-600 transition-colors bg-slate-50 rounded-2xl"
                              title="Get another suggestion"
                            >
                              <RotateCcw size={20} />
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </motion.div>
                ) : (
                  <div className="text-center py-8 relative z-10">
                    <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
                      <Sparkles size={32} className="text-slate-300" />
                    </div>
                    <h4 className="font-bold text-slate-900 mb-1">What's the move?</h4>
                    <p className="text-sm text-slate-400 font-medium mb-6">Pou is ready to find your best next step</p>
                    <button 
                      onClick={handleAskCoach}
                      disabled={isAiLoading}
                      className="bg-indigo-600 text-white px-8 py-3.5 rounded-2xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 disabled:opacity-50"
                    >
                      {isAiLoading ? 'Analyzing...' : 'Find Next Step'}
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Pressing Tasks */}
            <section className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xl font-bold text-slate-900">Pressing Tasks</h3>
                <button 
                  onClick={() => setShowAllPressing(!showAllPressing)}
                  className="text-indigo-600 text-sm font-bold hover:underline"
                >
                  {showAllPressing ? 'See Less' : 'See More'}
                </button>
              </div>
              <div className="space-y-4">
                {pressingTasks.length > 0 ? (
                  pressingTasks.slice(0, showAllPressing ? undefined : 3).map(task => (
                    <TaskCard 
                      key={task.id} 
                      task={task} 
                      onToggle={handleToggleTask}
                      onDelete={handleDeleteTask}
                      onStartFocus={handleStartFocus}
                      onClick={(t) => {
                        setEditingTask(t);
                        setIsModalOpen(true);
                      }}
                    />
                  ))
                ) : (
                  <div className="card p-12 text-center bg-slate-50 border-dashed border-2 rounded-[2rem]">
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">All Caught Up</p>
                    <p className="text-slate-400 text-sm mt-1">Enjoy your free time!</p>
                  </div>
                )}
              </div>
            </section>

            {/* Quick Flow */}
            <section className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xl font-bold text-slate-800">Quick Flow</h3>
                <Zap size={20} className="text-yellow-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                {tasks.filter(t => t.link_url && !t.is_completed).slice(0, 4).map(task => (
                  <motion.button
                    key={task.id}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => window.open(task.link_url!, '_blank')}
                    className="p-5 bg-white border border-slate-200 rounded-3xl text-left hover:border-slate-900 transition-all group shadow-sm"
                  >
                    <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center mb-3 group-hover:bg-slate-900 transition-colors">
                      <ExternalLink size={14} className="text-slate-400 group-hover:text-white" />
                    </div>
                    <p className="text-sm font-bold text-slate-900 truncate">{task.title}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Open Link</p>
                  </motion.button>
                ))}
              </div>
            </section>
          </motion.div>
        )}

        {activeTab === 'groups' && (
          <motion.div 
            key="groups"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6 pb-20"
          >
            <header className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Study Groups</h2>
                <p className="text-slate-500 text-sm font-medium">Collaborate and share tasks with friends</p>
              </div>
              <button 
                onClick={() => setIsGroupModalOpen(true)}
                className="btn-primary py-2 px-4 text-sm"
              >
                Create Group
              </button>
            </header>

            <div className="grid grid-cols-1 gap-4">
              {groups.length > 0 ? (
                groups.map(group => (
                  <div 
                    key={group.id} 
                    className={`card p-6 border-2 transition-all cursor-pointer ${activeGroupId === group.id ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-slate-200'}`}
                    onClick={() => setActiveGroupId(group.id)}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-lg text-slate-900">{group.name}</h3>
                      <div className="flex -space-x-2">
                        {group.members.map((member, i) => (
                          <div 
                            key={i} 
                            className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shadow-sm"
                            style={{ backgroundColor: member.color }}
                            title={member.email}
                          >
                            {member.email[0].toUpperCase()}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                      <span>{group.members.length} Members</span>
                      <span>{tasks.filter(t => t.group_id === group.id).length} Shared Tasks</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                  <Share2 className="mx-auto text-slate-300 mb-4" size={40} />
                  <h3 className="font-bold text-slate-800">No Groups Yet</h3>
                  <p className="text-slate-500 text-sm mb-6">Create a group to start sharing tasks with your friends!</p>
                  <button 
                    onClick={() => setIsGroupModalOpen(true)}
                    className="btn-primary py-3 px-8"
                  >
                    Create Your First Group
                  </button>
                </div>
              )}
            </div>

            {activeGroupId && (
              <section className="mt-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">Shared Tasks</h3>
                  <button 
                    onClick={() => {
                      setEditingTask(undefined);
                      setIsModalOpen(true);
                    }}
                    className="text-primary text-sm font-bold hover:underline"
                  >
                    + Add Shared Task
                  </button>
                </div>
                <div className="space-y-3">
                  {tasks.filter(t => t.group_id === activeGroupId).map(task => (
                    <TaskCard 
                      key={task.id} 
                      task={task} 
                      onToggle={handleToggleTask}
                      onDelete={handleDeleteTask}
                      onStartFocus={handleStartFocus}
                      onClick={(t) => {
                        setEditingTask(t);
                        setIsModalOpen(true);
                      }}
                    />
                  ))}
                  {tasks.filter(t => t.group_id === activeGroupId).length === 0 && (
                    <p className="text-center py-8 text-slate-400 text-sm italic">No shared tasks in this group yet.</p>
                  )}
                </div>
              </section>
            )}
          </motion.div>
        )}

        {activeTab === 'tasks' && (
          <motion.div 
            key="tasks"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <header className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Your Tasks</h2>
              {tasks.some(t => t.is_completed) && (
                <button 
                  onClick={handleClearCompleted}
                  className="text-slate-400 text-xs font-bold uppercase tracking-wider hover:text-red-500 transition-all"
                >
                  Clear Completed
                </button>
              )}
            </header>

            <div className="space-y-3">
              {sortedTasks.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  onToggle={handleToggleTask}
                  onDelete={handleDeleteTask}
                  onStartFocus={handleStartFocus}
                  onClick={(t) => {
                    setEditingTask(t);
                    setIsModalOpen(true);
                  }}
                />
              ))}
              {tasks.length === 0 && (
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CalendarIcon className="text-slate-300" size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">No tasks yet</h3>
                  <p className="text-slate-500">Add your first task to start organizing your studies.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'calendar' && (
          <motion.div 
            key="calendar"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-8"
          >
            <header className="text-center">
              <h2 className="text-2xl font-bold text-slate-900">Calendar</h2>
              <p className="text-slate-500 font-medium">Plan your month ahead</p>
            </header>
            
            <Calendar 
              tasks={tasks} 
              onTaskClick={(task) => {
                setEditingTask(task);
                setIsModalOpen(true);
              }}
            />
          </motion.div>
        )}

        {activeTab === 'ai' && (
          <motion.div 
            key="ai"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-6"
          >
            <header className="flex items-center gap-3">
              <div className="p-3 bg-slate-900 text-white rounded-2xl shadow-lg shadow-slate-900/20">
                <BrainCircuit size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">AI Prioritization</h2>
                <p className="text-slate-500 font-medium">Your personal flow optimizer</p>
              </div>
            </header>

            <div className="card bg-primary/5 border-primary/20 p-6">
              <h3 className="font-bold text-slate-800 mb-2">How it works</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Our AI analyzes your tasks, categories, and deadlines to calculate the most impactful order for your day.
              </p>
              <button 
                onClick={handleAiPrioritize}
                disabled={isAiLoading}
                className="btn-primary w-full py-4"
              >
                {isAiLoading ? 'Analyzing Flow...' : 'Optimize My Day'}
                <Sparkles size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-800">Top AI Recommendations</h3>
              {tasks.filter(t => !t.is_completed && t.ai_priority_score).length > 0 ? (
                tasks
                  .filter(t => !t.is_completed && t.ai_priority_score)
                  .sort((a, b) => (b.ai_priority_score || 0) - (a.ai_priority_score || 0))
                  .slice(0, 5)
                  .map(task => (
                    <div key={task.id} className="card p-4 border-primary/10 hover:border-primary/30 transition-all">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary px-2 py-0.5 bg-primary/10 rounded">
                          Score: {Math.round((task.ai_priority_score || 0) * 100)}%
                        </span>
                        {task.category && (
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{task.category}</span>
                        )}
                      </div>
                      <h4 className="font-bold text-slate-800 mb-1">{task.title}</h4>
                      <p className="text-xs text-slate-500 italic">
                        " {task.ai_reasoning} "
                      </p>
                    </div>
                  ))
              ) : (
                <div className="text-center py-12 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                  <p className="text-slate-400 font-medium">No recommendations yet. Click above to optimize!</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'timer' && (
          <motion.div 
            key="timer"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="h-full flex items-center justify-center"
          >
            <PomodoroTimer 
              currentTask={focusTask} 
              onComplete={handleCompleteFocus} 
            />
          </motion.div>
        )}

        {activeTab === 'profile' && (
          <ProfileView 
            user={user}
            profile={profile}
            tasks={tasks}
            studySessions={studySessions}
            onSignOut={handleSignOut}
            onUpdateProfile={handleUpdateProfile}
            friends={friends}
            achievements={ALL_ACHIEVEMENTS}
            onAddFriend={handleAddFriend}
            onGenerateLogo={handleGenerateLogo}
          />
        )}
      </AnimatePresence>

      {isModalOpen && (
        <TaskModal 
          task={editingTask}
          onClose={() => {
            setIsModalOpen(false);
            setEditingTask(undefined);
          }}
          onSave={handleSaveTask}
          groups={groups}
        />
      )}

      {isGroupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[2.5rem] p-8 w-full max-w-md shadow-2xl border border-slate-100"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Create Group</h2>
              <button 
                onClick={() => setIsGroupModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Group Name</label>
                <input 
                  type="text" 
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g., Study Squad, Project Team"
                  className="input-field"
                  autoFocus
                />
              </div>
              
              <button 
                onClick={() => {
                  if (newGroupName.trim()) {
                    handleCreateGroup(newGroupName.trim());
                    setNewGroupName('');
                    setIsGroupModalOpen(false);
                  }
                }}
                className="btn-primary w-full py-4 text-lg"
              >
                Create Group
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </Layout>
    </>
  );
}
