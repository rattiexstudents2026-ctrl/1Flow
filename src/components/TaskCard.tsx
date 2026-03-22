
import React from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle,
  MoreVertical,
  Bell,
  ExternalLink,
  Edit2,
  Zap,
  Battery,
  MapPin,
  Play,
  Sparkles
} from 'lucide-react';
import { Task, Priority, EnergyLevel, Context } from '../types';
import { format } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onClick: (task: Task) => void;
  onStartFocus?: (task: Task) => void;
}

const priorityColors: Record<Priority, string> = {
  low: 'bg-slate-100 text-slate-500 border-slate-200',
  medium: 'bg-blue-50 text-blue-600 border-blue-100',
  high: 'bg-orange-50 text-orange-600 border-orange-100',
  urgent: 'bg-red-50 text-red-600 border-red-100',
};

const energyColors: Record<EnergyLevel, string> = {
  low: 'text-emerald-500',
  medium: 'text-amber-500',
  high: 'text-rose-500',
};

const contextIcons: Record<Context, React.ReactNode> = {
  home: <MapPin size={12} />,
  laptop: <Zap size={12} />,
  outside: <MapPin size={12} />,
};

const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onDelete, onClick, onStartFocus }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(task)}
      className={`card group flex items-start gap-4 cursor-pointer hover:shadow-xl hover:border-indigo-200 transition-all rounded-3xl p-5 bg-white border border-slate-100 ${task.is_completed ? 'opacity-60 grayscale' : ''} ${task.is_recommended && !task.is_completed ? 'shadow-indigo-100/50 border-indigo-100 ring-1 ring-indigo-50' : ''}`}
    >
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onToggle(task.id);
        }}
        className="mt-1 relative"
      >
        {task.is_completed ? (
          <motion.div 
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center shadow-sm"
          >
            <CheckCircle2 className="text-white" size={16} />
          </motion.div>
        ) : (
          <div className="w-6 h-6 border-2 border-slate-200 rounded-full flex items-center justify-center hover:border-indigo-500 transition-colors bg-white">
            <Circle className="text-slate-100" size={16} />
          </div>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex flex-wrap gap-2">
            {task.assigned_color && (
              <div 
                className="w-3 h-3 rounded-full border border-white shadow-sm" 
                style={{ backgroundColor: task.assigned_color }}
                title="Assigned User"
              />
            )}
            <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md border ${priorityColors[task.priority]}`}>
              {task.priority}
            </span>
            {task.is_recommended && !task.is_completed && (
              <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center gap-1">
                <Sparkles size={8} fill="currentColor" /> Recommended
              </span>
            )}
            {task.category && (
              <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md bg-slate-50 text-slate-400 border border-slate-100">
                {task.category}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {task.energy_level && (
              <div className={`flex items-center gap-1 text-[9px] font-bold uppercase ${energyColors[task.energy_level]}`}>
                <Battery size={10} /> {task.energy_level}
              </div>
            )}
            {task.due_date && (
              <div className="flex items-center gap-1 text-slate-400 text-[9px] font-bold">
                <Clock size={10} />
                {format(new Date(task.due_date), 'MMM d')}
              </div>
            )}
          </div>
        </div>
        
        <h3 className={`text-lg font-bold text-slate-900 mb-1 leading-tight ${task.is_completed ? 'line-through text-slate-400' : ''}`}>
          {task.title}
        </h3>

        {task.first_step && !task.is_completed && (
          <p className="text-xs text-slate-500 font-medium mb-3 flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100/50">
            <span className="text-indigo-600 font-bold uppercase text-[8px] tracking-widest">Next Step:</span>
            {task.first_step}
          </p>
        )}
        
        <div className="flex items-center gap-4 mt-3">
          {task.context && (
            <div className="flex items-center gap-1 text-[9px] text-slate-400 font-bold uppercase tracking-wider">
              {contextIcons[task.context]} {task.context}
            </div>
          )}
          {task.estimated_minutes && (
            <div className="flex items-center gap-1 text-[9px] text-slate-400 font-bold uppercase tracking-wider">
              <Clock size={10} /> {task.estimated_minutes}m
            </div>
          )}
          {!task.is_completed && (
            <div className="flex items-center gap-1 text-[9px] text-emerald-600 font-bold uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              <Zap size={10} fill="currentColor" /> +50 XP
            </div>
          )}
        </div>

        {!task.is_completed && (
          <div className="flex items-center gap-2 mt-4">
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onStartFocus?.(task);
              }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white text-[11px] font-bold uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
            >
              Start Focus <Play size={12} fill="currentColor" />
            </motion.button>
            {task.link_url && (
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(task.link_url!, '_blank');
                }}
                className="w-10 h-10 flex items-center justify-center bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all"
              >
                <ExternalLink size={16} />
              </motion.button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-2">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          className="text-slate-300 hover:text-red-500 transition-all p-1"
        >
          <MoreVertical size={20} />
        </button>
      </div>
    </motion.div>
  );
};

export default TaskCard;
