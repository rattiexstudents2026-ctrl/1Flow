
import React from 'react';
import { 
  Home, 
  CheckSquare, 
  Calendar as CalendarIcon, 
  BrainCircuit, 
  User as UserIcon,
  Plus
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onAddTask: () => void;
}

export default function Layout({ children, activeTab, onTabChange, onAddTask }: LayoutProps) {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
    { id: 'calendar', icon: CalendarIcon, label: 'Calendar' },
    { id: 'ai', icon: BrainCircuit, label: 'AI' },
    { id: 'profile', icon: UserIcon, label: 'Profile' },
  ];

  return (
    <div className="min-h-screen pb-24 max-w-md mx-auto relative bg-background">
      <main className="p-6">
        {children}
      </main>

      {/* Floating Action Button */}
      <button 
        onClick={onAddTask}
        className="fixed bottom-28 right-6 w-14 h-14 bg-primary text-white rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center hover:scale-110 active:scale-90 transition-all z-50"
      >
        <Plus size={28} />
      </button>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/80 backdrop-blur-xl border-t border-slate-100 px-6 py-4 flex justify-between items-center z-50">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all",
                isActive ? "text-primary" : "text-slate-400"
              )}
            >
              <div className={cn(
                "p-1 rounded-lg transition-all",
                isActive && "bg-primary/10"
              )}>
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
