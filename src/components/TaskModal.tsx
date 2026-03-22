
import React, { useState } from 'react';
import { X, Calendar, Tag, Clock, AlertCircle, Bell, ExternalLink, Zap, MapPin, ListTodo, Share2 } from 'lucide-react';
import { Task, Priority, EnergyLevel, Context, Group } from '../types';

interface TaskModalProps {
  task?: Task;
  onClose: () => void;
  onSave: (taskData: Partial<Task>) => void;
  groups?: Group[];
}

export default function TaskModal({ task, onClose, onSave, groups = [] }: TaskModalProps) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [category, setCategory] = useState(task?.category || 'Uni');
  const [dueDate, setDueDate] = useState(task?.due_date || '');
  const [priority, setPriority] = useState<Priority>(task?.priority || 'medium');
  const [estimatedMinutes, setEstimatedMinutes] = useState(task?.estimated_minutes || 25);
  const [reminderTime, setReminderTime] = useState(task?.reminder_time || '');
  const [linkUrl, setLinkUrl] = useState(task?.link_url || '');
  const [firstStep, setFirstStep] = useState(task?.first_step || '');
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel>(task?.energy_level || 'medium');
  const [context, setContext] = useState<Context>(task?.context || 'laptop');
  const [groupId, setGroupId] = useState(task?.group_id || '');
  const [assignedColor, setAssignedColor] = useState(task?.assigned_color || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      description,
      category,
      due_date: dueDate,
      priority,
      estimated_minutes: estimatedMinutes,
      reminder_time: reminderTime || null,
      link_url: linkUrl || null,
      first_step: firstStep || null,
      energy_level: energyLevel,
      context: context,
      group_id: groupId || undefined,
      assigned_color: assignedColor || undefined
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-[100] p-4">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">
            {task ? 'Edit Task' : 'New Task'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 transition-all bg-slate-50 rounded-2xl">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-hide">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              Title
            </label>
            <input
              autoFocus
              className="input-field text-lg font-bold"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <ListTodo size={14} /> First Step (Mandatory)
            </label>
            <input
              className="input-field text-sm font-medium"
              placeholder="e.g., Open the textbook to page 42"
              value={firstStep}
              onChange={(e) => setFirstStep(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Calendar size={14} /> Due Date
              </label>
              <input
                type="date"
                className="input-field text-sm font-medium"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Tag size={14} /> Category
              </label>
              <select 
                className="input-field appearance-none text-sm font-medium"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Uni">Uni</option>
                <option value="Work">Work</option>
                <option value="Leisure">Leisure</option>
                <option value="Trip">Trip</option>
                <option value="Sports">Sports</option>
                <option value="Event">Event</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <AlertCircle size={14} /> Priority
              </label>
              <select 
                className="input-field appearance-none text-sm font-medium"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Clock size={14} /> Est. Time (min)
              </label>
              <input
                type="number"
                className="input-field text-sm font-medium"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Zap size={14} /> Energy Level
              </label>
              <select 
                className="input-field appearance-none text-sm font-medium"
                value={energyLevel}
                onChange={(e) => setEnergyLevel(e.target.value as EnergyLevel)}
              >
                <option value="low">Low Energy</option>
                <option value="medium">Medium Energy</option>
                <option value="high">High Energy</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <MapPin size={14} /> Context
              </label>
              <select 
                className="input-field appearance-none text-sm font-medium"
                value={context}
                onChange={(e) => setContext(e.target.value as Context)}
              >
                <option value="home">Home</option>
                <option value="laptop">On Laptop</option>
                <option value="outside">Outside</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              Description
            </label>
            <textarea
              className="input-field min-h-[100px] resize-none text-sm font-medium leading-relaxed"
              placeholder="Add some details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Bell size={14} /> Set Reminder
            </label>
            <input
              type="datetime-local"
              className="input-field text-sm font-medium"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <ExternalLink size={14} /> Quick Link (Optional)
            </label>
            <input
              type="url"
              className="input-field text-sm font-medium"
              placeholder="https://your-work-portal.com"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Share2 size={14} /> Share with Group
            </label>
            <select 
              className="input-field appearance-none text-sm font-medium"
              value={groupId}
              onChange={(e) => {
                setGroupId(e.target.value);
                // Auto-assign a color if joining a group
                if (e.target.value) {
                  const colors = ['#3B82F6', '#FFFFFF', '#F97316', '#A855F7'];
                  setAssignedColor(colors[Math.floor(Math.random() * colors.length)]);
                } else {
                  setAssignedColor('');
                }
              }}
            >
              <option value="">Personal (No Group)</option>
              {groups.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-primary w-full py-4 text-lg mt-4">
            {task ? 'Update Task' : 'Create Task'}
          </button>
        </form>
      </div>
    </div>
  );
}
