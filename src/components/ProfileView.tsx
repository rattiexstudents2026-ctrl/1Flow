
import React, { useState, useMemo } from 'react';
import { 
  Trophy, 
  Zap, 
  Flame, 
  Clock, 
  Calendar as CalendarIcon, 
  TrendingUp, 
  LogOut, 
  User as UserIcon,
  CheckCircle2,
  Volume2,
  Coffee,
  ChevronRight,
  Bell,
  BellOff,
  Sparkles,
  RotateCcw,
  Users,
  UserPlus,
  Award,
  Heart,
  Star,
  ShieldCheck,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, isSameDay, parseISO, addMinutes, startOfDay } from 'date-fns';
import { Task, UserProfile, StudySession, Friend, Achievement } from '../types';

interface ProfileViewProps {
  user: any;
  profile: UserProfile | null;
  tasks: Task[];
  studySessions: StudySession[];
  friends: Friend[];
  achievements: Achievement[];
  onSignOut: () => void;
  onUpdateProfile: (data: Partial<UserProfile>) => void;
  onAddFriend: (email: string) => void;
  onGenerateLogo: () => void;
}

export default function ProfileView({ 
  user, 
  profile, 
  tasks, 
  studySessions, 
  friends, 
  achievements,
  onSignOut, 
  onUpdateProfile,
  onAddFriend,
  onGenerateLogo
}: ProfileViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'schedule' | 'stats' | 'social' | 'achievements'>('overview');
  const [friendEmail, setFriendEmail] = useState('');

  const completedTasks = useMemo(() => tasks.filter(t => t.is_completed), [tasks]);
  
  const { totalFocus, totalBreaks, favoriteSound } = useMemo(() => {
    const totalFocus = studySessions.reduce((acc, s) => acc + s.duration_minutes, 0);
    const totalBreaks = studySessions.reduce((acc, s) => acc + s.break_minutes, 0);
    
    const soundCounts: Record<string, number> = {};
    studySessions.forEach(s => {
      if (s.sound_used) {
        soundCounts[s.sound_used] = (soundCounts[s.sound_used] || 0) + 1;
      }
    });
    
    const favoriteSound = Object.entries(soundCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';
    
    return { totalFocus, totalBreaks, favoriteSound };
  }, [studySessions]);

  const { lockedAchievements, unlockedAchievements } = useMemo(() => {
    const unlocked = achievements.filter(a => profile?.achievements?.includes(a.id));
    
    // For locked, we only want the next tier for each category
    const categories: Achievement['category'][] = ['tasks', 'streak', 'focus', 'level', 'social'];
    const locked = categories.map(cat => {
      const catAchievements = achievements.filter(a => a.category === cat);
      const unlockedInCat = catAchievements.filter(a => profile?.achievements?.includes(a.id));
      const nextTier = unlockedInCat.length + 1;
      return catAchievements.find(a => a.tier === nextTier);
    }).filter(Boolean) as Achievement[];

    return { lockedAchievements: locked, unlockedAchievements: unlocked };
  }, [achievements, profile?.achievements]);

  const optimizedSchedule = useMemo(() => {
    const todayTasks = tasks.filter(t => !t.is_completed);
    // Simple AI optimization: Sort by priority and then by due date
    const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
    const sorted = [...todayTasks].sort((a, b) => {
      if (priorityOrder[a.priority as keyof typeof priorityOrder] !== priorityOrder[b.priority as keyof typeof priorityOrder]) {
        return priorityOrder[a.priority as keyof typeof priorityOrder] - priorityOrder[b.priority as keyof typeof priorityOrder];
      }
      return new Date(a.due_date || '').getTime() - new Date(b.due_date || '').getTime();
    });

    let currentTime = startOfDay(new Date());
    currentTime = addMinutes(currentTime, 9 * 60); // Start at 9 AM

    return sorted.map(task => {
      const startTime = currentTime;
      const duration = task.estimated_minutes || 45;
      currentTime = addMinutes(currentTime, duration + 15); // 15 min break
      return { ...task, startTime, duration };
    });
  }, [tasks]);

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col items-center text-center">
        <div className="relative">
          <div className="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center mb-4 border-4 border-white shadow-lg overflow-hidden">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <UserIcon className="text-slate-400" size={48} />
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center border-2 border-white text-white">
            <Trophy size={16} />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">{user?.email || 'Guest User'}</h2>
        <div className="flex items-center gap-2 mt-1">
          <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded-full uppercase tracking-widest">
            Level {profile?.level || 1}
          </span>
          <span className="text-slate-400 text-xs font-medium">Student Plan</span>
        </div>
      </header>

      {/* Sub Navigation */}
      <div className="flex p-1 bg-slate-100 rounded-2xl overflow-x-auto no-scrollbar">
        {(['overview', 'schedule', 'stats', 'social', 'achievements'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSubTab(tab)}
            className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${
              activeSubTab === tab ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="card text-center p-6 bg-white border-slate-100 shadow-sm">
                <span className="text-3xl font-bold text-indigo-600">{completedTasks.length}</span>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Tasks Done</p>
              </div>
              <div className="card text-center p-6 bg-white border-slate-100 shadow-sm">
                <span className="text-3xl font-bold text-emerald-500">{Math.round(totalFocus / 60)}</span>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Focus Hours</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="font-bold text-slate-900">Recent Achievements</h3>
                <ChevronRight size={16} className="text-slate-400" />
              </div>
              <div className="space-y-3">
                {completedTasks.slice(0, 3).map(task => (
                  <div key={task.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-4 shadow-sm">
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center">
                      <CheckCircle2 size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-900 truncate">{task.title}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Completed {format(parseISO(task.updated_at), 'MMM d')}
                      </p>
                    </div>
                  </div>
                ))}
                {completedTasks.length === 0 && (
                  <div className="text-center py-8 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-400 text-sm">No tasks completed yet. Let's get to work! 🥔</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <button 
                  onClick={() => onUpdateProfile({ notifications_enabled: !profile?.notifications_enabled })}
                  className="flex items-center justify-between p-6 w-full group transition-all border-b border-slate-50 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${profile?.notifications_enabled ? 'bg-indigo-50' : 'bg-slate-50'}`}>
                      {profile?.notifications_enabled ? <Bell size={20} className="text-indigo-600" /> : <BellOff size={20} />}
                    </div>
                    <div className="text-left">
                      <h4 className="font-bold text-slate-900">Due Date Alerts</h4>
                      <p className="text-xs text-slate-500">Notify when tasks are due</p>
                    </div>
                  </div>
                  <div className={`w-10 h-6 rounded-full transition-colors relative ${profile?.notifications_enabled ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${profile?.notifications_enabled ? 'left-5' : 'left-1'}`} />
                  </div>
                </button>
                <button 
                  onClick={() => onUpdateProfile({ daily_reminders_enabled: !profile?.daily_reminders_enabled })}
                  className="flex items-center justify-between p-6 w-full group transition-all hover:bg-slate-50"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${profile?.daily_reminders_enabled ? 'bg-indigo-50' : 'bg-slate-50'}`}>
                      {profile?.daily_reminders_enabled ? <Sparkles size={20} className="text-indigo-600" /> : <Sparkles size={20} className="text-slate-400" />}
                    </div>
                    <div className="text-left">
                      <h4 className="font-bold text-slate-900">Daily Momentum</h4>
                      <p className="text-xs text-slate-500">Morning & evening check-ins</p>
                    </div>
                  </div>
                  <div className={`w-10 h-6 rounded-full transition-colors relative ${profile?.daily_reminders_enabled ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${profile?.daily_reminders_enabled ? 'left-5' : 'left-1'}`} />
                  </div>
                </button>
              </div>
                <button 
                  onClick={onSignOut}
                  className="btn-secondary w-full justify-start px-6 text-red-500 hover:bg-red-50 active:bg-red-100"
                >
                  <LogOut size={20} /> Sign Out
                </button>
                <button 
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: '1Flow Productivity',
                        text: 'Check out 1Flow, my favorite productivity app!',
                        url: window.location.origin
                      }).catch(console.error);
                    } else {
                      navigator.clipboard.writeText(window.location.origin);
                      alert('Link copied to clipboard!');
                    }
                  }}
                  className="btn-secondary w-full justify-start px-6 text-indigo-600 hover:bg-indigo-50 active:bg-indigo-100 mt-2"
                >
                  <Share2 size={20} /> Share App Link
                </button>
              </div>
          </motion.div>
        )}

        {activeSubTab === 'schedule' && (
          <motion.div
            key="schedule"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 bg-indigo-600 text-white p-6 rounded-[2.5rem] shadow-xl shadow-indigo-200">
              <Sparkles size={32} />
              <div>
                <h3 className="font-bold text-lg">AI Optimized Day</h3>
                <p className="text-white/70 text-xs">Based on priority and deadlines</p>
              </div>
            </div>

            <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
              {optimizedSchedule.map((item, idx) => (
                <div key={item.id} className="relative">
                  <div className="absolute -left-8 top-1.5 w-6 h-6 bg-white border-2 border-indigo-600 rounded-full flex items-center justify-center z-10">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">
                      {format(item.startTime, 'h:mm a')} • {item.duration}m
                    </span>
                    <div className="card p-4 bg-white border-slate-100 shadow-sm">
                      <h4 className="font-bold text-slate-900">{item.title}</h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-1">{item.description || 'No description'}</p>
                    </div>
                  </div>
                </div>
              ))}
              {optimizedSchedule.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-slate-400">No tasks to schedule today!</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeSubTab === 'stats' && (
          <motion.div
            key="stats"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 gap-4">
              <div className="card p-6 bg-white border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                  <Clock size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Focus Time</p>
                  <h4 className="text-2xl font-bold text-slate-900">{Math.round(totalFocus)} mins</h4>
                </div>
              </div>
              <div className="card p-6 bg-white border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center">
                  <Coffee size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Break Time Taken</p>
                  <h4 className="text-2xl font-bold text-slate-900">{totalBreaks} mins</h4>
                </div>
              </div>
              <div className="card p-6 bg-white border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-2xl flex items-center justify-center">
                  <Volume2 size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Favorite Sound</p>
                  <h4 className="text-2xl font-bold text-slate-900 capitalize">{favoriteSound}</h4>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 px-2">Focus History</h3>
              <div className="space-y-3">
                {studySessions.slice(0, 5).map(session => (
                  <div key={session.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-50 text-slate-400 rounded-lg flex items-center justify-center">
                        <Zap size={16} />
                      </div>
                      <div>
                        <h5 className="text-sm font-bold text-slate-900">{session.task_title || 'Quick Flow'}</h5>
                        <p className="text-[10px] text-slate-400">{format(parseISO(session.completed_at), 'MMM d, h:mm a')}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-indigo-600">+{session.duration_minutes}m</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeSubTab === 'social' && (
          <motion.div
            key="social"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                  <UserPlus size={20} />
                </div>
                <h3 className="font-bold text-slate-900">Add Friend</h3>
              </div>
              <div className="flex gap-2">
                <input 
                  type="email"
                  placeholder="friend@email.com"
                  value={friendEmail}
                  onChange={(e) => setFriendEmail(e.target.value)}
                  className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <button 
                  onClick={() => {
                    onAddFriend(friendEmail);
                    setFriendEmail('');
                  }}
                  className="bg-indigo-600 text-white px-4 py-3 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 px-2">Friends List</h3>
              <div className="space-y-3">
                {friends.map(friend => (
                  <div key={friend.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center overflow-hidden">
                        {friend.avatar_url ? (
                          <img src={friend.avatar_url} alt={friend.full_name} className="w-full h-full object-cover" />
                        ) : (
                          <UserIcon className="text-slate-400" size={20} />
                        )}
                      </div>
                      <div>
                        <h5 className="text-sm font-bold text-slate-900">{friend.full_name || friend.email}</h5>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Lvl {friend.level}</span>
                          <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest flex items-center gap-0.5">
                            <Flame size={8} fill="currentColor" /> {friend.streak}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">XP</p>
                      <p className="text-xs font-bold text-slate-900">{friend.xp}</p>
                    </div>
                  </div>
                ))}
                {friends.length === 0 && (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-400 text-sm">No friends added yet. Invite someone! 🤝</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {activeSubTab === 'achievements' && (
          <motion.div
            key="achievements"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            {/* Locked Achievements (Next Tiers) */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-2">Next Challenges</h3>
              <div className="grid grid-cols-2 gap-4">
                {lockedAchievements.map(achievement => (
                  <div 
                    key={achievement.id} 
                    className="p-6 rounded-[2.5rem] border bg-slate-50 border-slate-200 opacity-60 grayscale flex flex-col items-center text-center gap-3 transition-all"
                  >
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-slate-100 text-slate-400">
                      <svg viewBox="0 0 100 100" className="w-12 h-12">
                        <path d="M50 15 C30 15 15 45 15 70 C15 85 30 95 50 95 C70 95 85 85 85 70 C85 45 70 15 50 15 Z" fill="currentColor" opacity="0.2" />
                        {achievement.icon_type === 'sunglasses' && (
                          <path d="M20 55 L80 55 L80 65 L70 65 L70 60 L30 60 L30 65 L20 65 Z" fill="currentColor" />
                        )}
                        {achievement.icon_type === 'hat' && (
                          <path d="M20 30 Q50 10 80 30 L80 40 L20 40 Z" fill="currentColor" />
                        )}
                        {achievement.icon_type === 'gold_chain' && (
                          <path d="M30 85 Q50 95 70 85" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                        )}
                        {achievement.icon_type === 'joy' && (
                          <path d="M35 75 Q50 88 65 75" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                        )}
                        {achievement.icon_type === 'smile' && (
                          <path d="M43 78 Q50 82 57 78" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                        )}
                        {achievement.icon_type === 'trophy' && (
                          <path d="M30 20 L70 20 L70 30 L30 30 Z M40 30 L60 30 L60 70 L40 70 Z M30 70 L70 70 L70 80 L30 80 Z" fill="currentColor" />
                        )}
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{achievement.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-1">{achievement.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Unlocked Achievements */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-emerald-500 uppercase tracking-widest px-2">Unlocked</h3>
              <div className="grid grid-cols-2 gap-4">
                {unlockedAchievements.map(achievement => (
                  <div 
                    key={achievement.id} 
                    className="p-6 rounded-[2.5rem] border bg-white border-slate-100 shadow-sm flex flex-col items-center text-center gap-3 transition-all"
                  >
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-indigo-50 text-indigo-600">
                      <svg viewBox="0 0 100 100" className="w-12 h-12">
                        <path d="M50 15 C30 15 15 45 15 70 C15 85 30 95 50 95 C70 95 85 85 85 70 C85 45 70 15 50 15 Z" fill="currentColor" opacity="0.2" />
                        {achievement.icon_type === 'sunglasses' && (
                          <path d="M20 55 L80 55 L80 65 L70 65 L70 60 L30 60 L30 65 L20 65 Z" fill="currentColor" />
                        )}
                        {achievement.icon_type === 'hat' && (
                          <path d="M20 30 Q50 10 80 30 L80 40 L20 40 Z" fill="currentColor" />
                        )}
                        {achievement.icon_type === 'gold_chain' && (
                          <path d="M30 85 Q50 95 70 85" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                        )}
                        {achievement.icon_type === 'joy' && (
                          <path d="M35 75 Q50 88 65 75" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                        )}
                        {achievement.icon_type === 'smile' && (
                          <path d="M43 78 Q50 82 57 78" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                        )}
                        {achievement.icon_type === 'trophy' && (
                          <path d="M30 20 L70 20 L70 30 L30 30 Z M40 30 L60 30 L60 70 L40 70 Z M30 70 L70 70 L70 80 L30 80 Z" fill="currentColor" />
                        )}
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{achievement.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-1">{achievement.description}</p>
                    </div>
                    <span className="text-[8px] font-bold text-emerald-500 uppercase tracking-widest">Unlocked</span>
                  </div>
                ))}
                {unlockedAchievements.length === 0 && (
                  <div className="col-span-2 text-center py-8 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-400 text-sm">No achievements unlocked yet. Keep going! 🚀</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
