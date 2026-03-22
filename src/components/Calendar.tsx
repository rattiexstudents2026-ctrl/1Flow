
import React, { useState } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths 
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, CheckCircle2 } from 'lucide-react';
import { Task } from '../types';

interface CalendarProps {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
}

export default function Calendar({ tasks, onTaskClick }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date>(new Date());

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const getTasksForDay = (day: Date) => {
    return tasks.filter(task => task.due_date && isSameDay(new Date(task.due_date), day));
  };

  const selectedDayTasks = getTasksForDay(selectedDay);

  return (
    <div className="space-y-6">
      <div className="card bg-white p-6 shadow-xl shadow-slate-200/50 rounded-[2rem] border-slate-100">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <CalendarIcon size={20} className="text-indigo-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {format(currentMonth, 'MMMM yyyy')}
            </h3>
          </div>
          <div className="flex gap-2">
            <button onClick={prevMonth} className="p-2.5 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-slate-900">
              <ChevronLeft size={20} />
            </button>
            <button onClick={nextMonth} className="p-2.5 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-slate-900">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-400 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((day, idx) => {
            const dayTasks = getTasksForDay(day);
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isToday = isSameDay(day, new Date());
            const isSelected = isSameDay(day, selectedDay);

            return (
              <button 
                key={idx} 
                onClick={() => setSelectedDay(day)}
                className={`min-h-[70px] p-2 border rounded-2xl transition-all flex flex-col items-center justify-start gap-1 relative group ${
                  !isCurrentMonth ? 'opacity-20' : 'opacity-100'
                } ${
                  isSelected 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200' 
                    : isToday 
                      ? 'bg-indigo-50 border-indigo-100 text-indigo-600' 
                      : 'bg-white border-slate-50 hover:border-indigo-200'
                }`}
              >
                <div className={`text-xs font-bold ${isSelected ? 'text-white' : isToday ? 'text-indigo-600' : 'text-slate-500'}`}>
                  {format(day, 'd')}
                </div>
                <div className="flex gap-0.5 mt-auto">
                  {dayTasks.slice(0, 3).map(task => (
                    <div 
                      key={task.id} 
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-white/40' : task.is_completed ? 'bg-slate-200' : 'bg-indigo-400'
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Tasks */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="font-bold text-lg text-slate-900">
            {isSameDay(selectedDay, new Date()) ? "Today's Schedule" : format(selectedDay, 'EEEE, MMM d')}
          </h3>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            {selectedDayTasks.length} {selectedDayTasks.length === 1 ? 'Task' : 'Tasks'}
          </span>
        </div>
        
        <div className="space-y-3">
          {selectedDayTasks.length > 0 ? (
            selectedDayTasks.map(task => (
              <div 
                key={task.id}
                className="bg-white p-5 rounded-[2rem] border border-slate-100 flex flex-col gap-4 shadow-sm group hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    task.is_completed ? 'bg-emerald-50 text-emerald-500' : 'bg-indigo-50 text-indigo-600'
                  }`}>
                    {task.is_completed ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-bold text-slate-900 truncate text-lg ${task.is_completed ? 'line-through text-slate-400' : ''}`}>
                      {task.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {task.category || 'No Category'}
                      </span>
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded ${
                        task.priority === 'urgent' ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-500'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => onTaskClick?.(task)}
                    className="p-3 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all"
                    title="View Task Details"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
                {task.description && (
                  <p className="text-sm text-slate-500 leading-relaxed pl-16 pr-4">
                    {task.description}
                  </p>
                )}
                <div className="pl-16 flex gap-2">
                  <button 
                    onClick={() => onTaskClick?.(task)}
                    className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 hover:underline"
                  >
                    Go to Task
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
              <p className="text-slate-400 font-medium">No tasks scheduled for this day.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
