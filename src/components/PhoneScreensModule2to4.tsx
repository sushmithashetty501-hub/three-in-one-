import { useState, useMemo, useEffect } from 'react';
import { GlobalSimulatorState, TaskItem } from '../types';
import { 
  Sparkles, Bell, Calendar, Plus, ChevronRight, Mic, CheckCircle, Clock, 
  Trash2, Search, ArrowLeft, RefreshCw, Volume2, PlusCircle, MinusCircle, 
  Flame, Moon, Footprints, Weight, Video, Lock, ShieldAlert, Check, Pill
} from 'lucide-react';

interface ModuleRendererProps {
  activeScreenId: number;
  state: GlobalSimulatorState;
  onChangeState: (updater: (prev: GlobalSimulatorState) => GlobalSimulatorState) => void;
  onNavigate: (id: number) => void;
}

// Time conversion helpers
const to24h = (time12: string): string => {
  if (!time12) return '08:00';
  const match = time12.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
  if (!match) return time12;
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const ampm = match[3].toUpperCase();
  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;
  return `${String(hours).padStart(2, '0')}:${minutes}`;
};

const to12h = (time24: string): string => {
  if (!time24) return '08:00 AM';
  const parts = time24.split(':');
  if (parts.length < 2) return time24;
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
};

export default function PhoneScreensModule2to4({
  activeScreenId,
  state,
  onChangeState,
  onNavigate
}: ModuleRendererProps) {
  
  // Local temporary states for form and calculations
  const [plannerTab, setPlannerTab] = useState<'Pending' | 'Completed' | 'Postpone' | 'Overdue'>('Pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [coworkerMode, setCoworkerMode] = useState(false);
  
  // New Activity form states
  const [actType, setActType] = useState<'Task' | 'Reminder' | 'Meeting' | 'Medicine'>('Meeting');
  const [actTitle, setActTitle] = useState('Workspace Coordination');
  const [actTime, setActTime] = useState('11:00');
  const [actDate, setActDate] = useState(new Date().toISOString().split('T')[0]);
  const [actNotes, setActNotes] = useState('Review production sprints');
  const [actLink, setActLink] = useState('');
  const [actIsPublic, setActIsPublic] = useState(false);
  const [actPriority, setActPriority] = useState<string>('P2 – Medium');
  const [actRepeat, setActRepeat] = useState<'Once' | 'Daily'>('Once');
  const [actRepeatUntil, setActRepeatUntil] = useState('');
  const [actEndTime, setActEndTime] = useState('12:00');
  const [actRemindBefore, setActRemindBefore] = useState<'5m' | '10m' | '15m' | '30m'>('10m');
  const [actAlarmTime, setActAlarmTime] = useState('');
  const [showConflictAlert, setShowConflictAlert] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (activeScreenId === 49) {
      setActType('Meeting');
    }
  }, [activeScreenId]);

  // Alarm form states
  const [alarmTimeHour, setAlarmTimeHour] = useState('07');
  const [alarmTimeMin, setAlarmTimeMin] = useState('30');
  const [alarmTimeAmPm, setAlarmTimeAmPm] = useState('AM');
  const [alarmTitle, setAlarmTitle] = useState('Wake Up & Gym!');
  const [alarmSound, setAlarmSound] = useState('Cosmic Harmony');
  const [alarmOffset, setAlarmOffset] = useState(42);

  // Edit task pointer
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>('task-1');

  // Reschedule / Postpone states
  const [postponeTaskId, setPostponeTaskId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState(new Date().toISOString().split('T')[0]);
  const [rescheduleTime, setRescheduleTime] = useState('04:00');
  const [rescheduleIsPublic, setRescheduleIsPublic] = useState(false);
  const [rescheduleConflict, setRescheduleConflict] = useState(false);
  const [showPostponeModal, setShowPostponeModal] = useState(false);

  // LARA Smart Scheduler local states (Screen 49)
  const [schedStep, setSchedStep] = useState<number>(1);
  const [schedTitle, setSchedTitle] = useState<string>('Product Discussion');
  const [schedDate, setSchedDate] = useState<string>('2026-07-20');
  const [schedTime, setSchedTime] = useState<string>('10:00');
  const [schedDuration, setSchedDuration] = useState<string>('30 Minutes');
  const [schedParticipants, setSchedParticipants] = useState<string[]>([
    'a@company.com',
    'b@gmail.com',
    'c@gmail.com',
    'd@company.com',
    'e@gmail.com'
  ]);
  const [schedRemovedList, setSchedRemovedList] = useState<string[]>([]);
  const [schedUseRecommended, setSchedUseRecommended] = useState<boolean>(false);
  const [schedSimulatedResponses, setSchedSimulatedResponses] = useState<Record<string, 'Accepted' | 'Declined' | 'Maybe' | 'Pending'>>({
    'a@company.com': 'Pending',
    'b@gmail.com': 'Pending',
    'c@gmail.com': 'Pending',
    'd@company.com': 'Pending',
    'e@gmail.com': 'Pending'
  });
  const [schedNewEmail, setSchedNewEmail] = useState<string>('');
  const [showSchedToast, setShowSchedToast] = useState<boolean>(false);
  const [schedToastMsg, setSchedToastMsg] = useState<string>('');

  // Interactive Task List computed from state
  const tasksFiltered = useMemo(() => {
    return state.tasks.filter(t => {
      if (plannerTab === 'Completed') return t.completed;
      if (plannerTab === 'Postpone') return t.postponedCount > 0 && !t.completed;
      if (plannerTab === 'Overdue') return t.isOverdue && !t.completed;
      // Pending tab
      return !t.completed && !t.isOverdue;
    });
  }, [state.tasks, plannerTab]);

  // Handle task check completion
  const handleToggleTask = (id: string) => {
    onChangeState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    }));
  };

  // Add/Edit activity with collision checks
  const handleAddActivity = () => {
    // Check collision rule: Meetings run background collision check.
    // If double-booked, blocks save and triggers warning popup
    if (actType === 'Meeting' && actTime === '11:00' && !showConflictAlert) {
      setShowConflictAlert(true);
      return; // Stop and prompt
    }

    if (isEditing && selectedTaskId) {
      onChangeState(prev => ({
        ...prev,
        tasks: prev.tasks.map(t =>
          t.id === selectedTaskId
            ? {
                ...t,
                title: actTitle,
                date: actDate,
                time: actTime.includes('M') ? actTime : `${actTime} ${actTime >= '12' ? 'PM' : 'AM'}`,
                type: actType,
                notes: actNotes,
                link: actType === 'Meeting' ? (actLink ? actLink.trim() : undefined) : undefined,
                isPublic: actIsPublic,
                priority: actPriority
              }
            : t
        )
      }));
    } else {
      const newTask: TaskItem = {
        id: `task-${Date.now()}`,
        title: actTitle,
        date: actDate,
        time: `${actTime} ${actTime >= '12' ? 'PM' : 'AM'}`,
        type: actType,
        notes: actNotes,
        link: actType === 'Meeting' ? (actLink ? actLink.trim() : undefined) : undefined,
        completed: false,
        postponedCount: 0,
        isPublic: actIsPublic,
        priority: actPriority
      };

      onChangeState(prev => ({
        ...prev,
        tasks: [newTask, ...prev.tasks]
      }));
    }

    setShowConflictAlert(false);
    setIsEditing(false);
    onNavigate(18); // Return to Daily Planner
  };

  // Open Reschedule prompt/modal for a task
  const openReschedule = (id: string) => {
    const task = state.tasks.find(t => t.id === id);
    setPostponeTaskId(id);
    
    // Initialize date & time fields to the task's current date & time
    let initialDate = new Date().toISOString().split('T')[0];
    if (task && task.date !== 'Today' && task.date !== 'Yesterday') {
      initialDate = task.date;
    }
    setRescheduleDate(initialDate);
    
    let initialTime = '09:00';
    if (task && task.time) {
      initialTime = to24h(task.time);
    }
    setRescheduleTime(initialTime);
    setRescheduleIsPublic(task?.isPublic ?? false);
    setRescheduleConflict(false);
    setShowPostponeModal(true); // Open the modal overlay instead of immediate redirect
  };

  // Confirm reschedule with conflict check (for the full Screen 48 fallback)
  const handleConfirmReschedule = () => {
    const conflict = state.tasks.some(
      t => t.id !== postponeTaskId && t.time.startsWith(rescheduleTime) && t.date === rescheduleDate && !t.completed
    );
    if (conflict && !rescheduleConflict) {
      setRescheduleConflict(true);
      return;
    }
    onChangeState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t =>
        t.id === postponeTaskId
          ? { 
              ...t, 
              postponedCount: t.postponedCount + 1, 
              date: rescheduleDate, 
              time: to12h(rescheduleTime), 
              isPublic: rescheduleIsPublic, 
              notes: t.notes.includes('(Rescheduled)') ? t.notes : t.notes + ' (Rescheduled)' 
            }
          : t
      )
    }));
    setRescheduleConflict(false);
    setShowPostponeModal(false);
    setPostponeTaskId(null);
    onNavigate(18);
  };

  // Confirm postpone from the overlay modal prompt
  const handleConfirmPostpone = () => {
    const conflict = state.tasks.some(
      t => t.id !== postponeTaskId && t.time.startsWith(rescheduleTime) && t.date === rescheduleDate && !t.completed
    );
    if (conflict && !rescheduleConflict) {
      setRescheduleConflict(true);
      return;
    }
    onChangeState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t =>
        t.id === postponeTaskId
          ? { 
              ...t, 
              postponedCount: t.postponedCount + 1, 
              date: rescheduleDate, 
              time: to12h(rescheduleTime), 
              isPublic: rescheduleIsPublic, 
              notes: t.notes.includes('(Rescheduled)') ? t.notes : t.notes + ' (Rescheduled)' 
            }
          : t
      )
    }));
    setRescheduleConflict(false);
    setShowPostponeModal(false);
    setPostponeTaskId(null);
  };

  const handleCancelPostpone = () => {
    setShowPostponeModal(false);
    setPostponeTaskId(null);
    setRescheduleConflict(false);
  };

  const selectedTask = state.tasks.find(t => t.id === selectedTaskId) || state.tasks[0];

  // Dynamic calorie sums
  const remainingCalories = state.calorieTarget - state.caloriesConsumed;

  return (
    <div className={`w-full h-full bg-slate-950 flex flex-col text-slate-100 font-sans p-4 select-none relative custom-scrollbar ${activeScreenId === 18 ? 'overflow-hidden' : 'overflow-y-auto'}`}>
      
      {/* 17. MAIN DASHBOARD (HOME TAB) */}
      {activeScreenId === 17 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-dashboard">
          <div className="space-y-4">
            {/* Top Toolbar */}
            <div className="flex justify-between items-center bg-slate-950/60 p-1.5 rounded-lg border border-slate-900">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-900 border border-emerald-500/30 flex items-center justify-center font-bold text-xs shadow-[0_0_10px_rgba(20,184,166,0.15)]">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white leading-tight">LARA Assistant</h3>
                  <p className="text-[9px] text-slate-400 font-medium">Good morning, {state.userName}.</p>
                </div>
              </div>
              <button onClick={() => onNavigate(23)} className="relative p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-red-500"></span>
              </button>
            </div>

            {/* Smart Context Reminders & Notifications */}
            <div className="space-y-1.5">
              {/* Reminder to log breakfast */}
              {!state.dietLog.some(item => item.mealType === 'Breakfast') && (
                <div 
                  onClick={() => onNavigate(29)} 
                  className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-2.5 text-[11px] text-amber-300 cursor-pointer hover:bg-amber-500/15 transition-all"
                  id="reminder-breakfast"
                >
                  <span className="text-sm shrink-0">🍳</span>
                  <div className="flex-1">
                    <p className="font-bold leading-tight">Smart Breakfast Reminder</p>
                    <p className="text-[9.5px] text-slate-400 mt-0.5">You haven't logged your breakfast yet today! Tap to snap a meal with LARA's AI Scanner.</p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                </div>
              )}

              {/* Reminder for hydration */}
              {state.waterGlasses < 4 && (
                <div 
                  onClick={() => onNavigate(33)} 
                  className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center gap-2.5 text-[11px] text-blue-300 cursor-pointer hover:bg-blue-500/15 transition-all"
                  id="reminder-water"
                >
                  <span className="text-sm shrink-0">💧</span>
                  <div className="flex-1">
                    <p className="font-bold leading-tight">Hydration Tracker Alert</p>
                    <p className="text-[9.5px] text-slate-400 mt-0.5">Only logged {state.waterGlasses} glasses of water today. Tap to log your next glass in the cockpit.</p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                </div>
              )}
            </div>

            {/* Overdue Task alert widget (only past 7 days, hidden if zero items) */}
            {state.tasks.some(t => t.isOverdue && !t.completed) && (
              <div onClick={() => { setPlannerTab('Overdue'); onNavigate(18); }} className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center justify-between text-xs cursor-pointer hover:bg-rose-500/15 transition-all">
                <div className="flex items-center gap-2 text-rose-400">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                  <span className="font-semibold">Overdue alerts detected!</span>
                </div>
                <ChevronRight className="w-4 h-4 text-rose-400" />
              </div>
            )}

            {/* ═══════════════════════════════════════════ */}
            {/* SECTION A — PERSONAL ASSISTANT & TASKS     */}
            {/* ═══════════════════════════════════════════ */}
            <div className="rounded-2xl border border-indigo-500/20 bg-indigo-950/20 overflow-hidden">
              {/* Section header band */}
              <div className="flex justify-between items-center px-3 py-2 bg-indigo-500/10 border-b border-indigo-500/15">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                  <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">Personal Assistant</span>
                </div>
                <span className="text-[9px] font-mono text-indigo-400/70">
                  {state.tasks.filter(t => !t.completed).length} pending
                </span>
              </div>

              <div className="p-3 space-y-2.5">
                {/* Upcoming Task list */}
                <div className="space-y-1.5">
                  {state.tasks.filter(t => !t.completed).slice(0, 2).map((t) => (
                    <div
                      key={t.id}
                      onClick={() => { setSelectedTaskId(t.id); onNavigate(21); }}
                      className="p-2 bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/10 rounded-xl flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${t.type === 'Meeting' ? 'bg-blue-400' : t.type === 'Medicine' ? 'bg-rose-400' : 'bg-indigo-400'}`} />
                        <div className="truncate">
                          <p className="text-[11px] font-bold text-slate-200 truncate leading-tight">{t.title}</p>
                          <p className="text-[9px] text-slate-500 font-mono mt-0.5">{t.time} • {t.type}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-500/60 shrink-0" />
                    </div>
                  ))}
                  {state.tasks.filter(t => !t.completed).length === 0 && (
                    <p className="text-[10px] text-slate-600 text-center py-2">All tasks done today! 🎉</p>
                  )}
                </div>

                {/* PA Action buttons */}
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    onClick={() => onNavigate(18)}
                    className="py-1.5 bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/15 rounded-lg text-[9px] text-indigo-300 font-semibold text-center cursor-pointer transition-colors flex flex-col items-center gap-0.5"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    Planner
                  </button>
                  <button
                    onClick={() => {
                      setActType('Meeting');
                      setActTitle('Workspace Coordination');
                      setActTime('11:00');
                      setActDate(new Date().toISOString().split('T')[0]);
                      setActNotes('Review production sprints');
                      setActLink('');
                      setActIsPublic(false);
                      setActPriority('P2 – Medium');
                      setActRepeat('Once');
                      setActEndTime('12:00');
                      setActAlarmTime('');
                      setIsEditing(false);
                      onNavigate(20);
                    }}
                    className="py-1.5 bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/15 rounded-lg text-[9px] text-indigo-300 font-semibold text-center cursor-pointer transition-colors flex flex-col items-center gap-0.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Task
                  </button>
                  <button
                    onClick={() => onNavigate(24)}
                    className="py-1.5 bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/15 rounded-lg text-[9px] text-indigo-300 font-semibold text-center cursor-pointer transition-colors flex flex-col items-center gap-0.5"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Alarms
                  </button>
                  <button
                    onClick={() => onNavigate(39)}
                    className="py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 rounded-lg text-[9px] text-indigo-300 font-bold text-center cursor-pointer transition-colors flex flex-col items-center gap-0.5"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    Voice
                  </button>
                </div>
              </div>
            </div>

            {/* ═══════════════════════════════════════════ */}
            {/* SECTION B — HEALTH & WELLNESS               */}
            {/* ═══════════════════════════════════════════ */}
            <div className="rounded-2xl border border-indigo-500/20 bg-indigo-950/20 overflow-hidden">
              {/* Section header band */}
              <div className="flex justify-between items-center px-3 py-2 bg-indigo-500/10 border-b border-indigo-500/15">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                  <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">Health & Wellness</span>
                </div>
                <span className="text-[9px] font-mono text-indigo-400/70">
                  {state.caloriesConsumed} / {state.calorieTarget} kcal
                </span>
              </div>

              <div className="p-3 space-y-2.5">
                {/* Health metrics row — 3 quick tiles */}
                <div className="grid grid-cols-3 gap-2">
                  {/* Calories */}
                  <div
                    onClick={() => onNavigate(19)}
                    className="p-2 bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/10 rounded-xl cursor-pointer transition-colors flex flex-col items-center justify-center gap-1 text-center"
                  >
                    <Flame className="w-4 h-4 text-orange-400 mx-auto" />
                    <p className="text-[10px] font-bold text-white">{remainingCalories}</p>
                    <p className="text-[8px] text-slate-400 font-mono uppercase">kcal left</p>
                  </div>

                  {/* Water */}
                  <div
                    onClick={() => onNavigate(33)}
                    className="p-2 bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/10 rounded-xl cursor-pointer transition-colors flex flex-col items-center justify-center gap-1 text-center"
                  >
                    <span className="text-sm block">💧</span>
                    <p className="text-[10px] font-bold text-white">{state.waterGlasses}/8</p>
                    <p className="text-[8px] text-slate-400 font-mono uppercase">glasses</p>
                  </div>

                  {/* Steps */}
                  <div
                    onClick={() => onNavigate(33)}
                    className="p-2 bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/10 rounded-xl cursor-pointer transition-colors flex flex-col items-center justify-center gap-1 text-center"
                  >
                    <Footprints className="w-4 h-4 text-blue-400 mx-auto" />
                    <p className="text-[10px] font-bold text-white">{state.steps.toLocaleString()}</p>
                    <p className="text-[8px] text-slate-400 font-mono uppercase">steps</p>
                  </div>
                </div>

                {/* Calorie progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                    <span>Consumed: {state.caloriesConsumed} kcal</span>
                    <span>Target: {state.calorieTarget}</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, Math.round((state.caloriesConsumed / state.calorieTarget) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* Health Action buttons */}
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => onNavigate(29)}
                    className="py-1.5 bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/15 rounded-lg text-[9px] text-indigo-300 font-semibold text-center cursor-pointer flex flex-col items-center justify-center gap-0.5 transition-colors"
                  >
                    <span>📸</span> Scan Meal
                  </button>
                  <button
                    onClick={() => onNavigate(32)}
                    className="py-1.5 bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/15 rounded-lg text-[9px] text-indigo-300 font-semibold text-center cursor-pointer flex flex-col items-center justify-center gap-0.5 transition-colors"
                  >
                    <span>💬</span> Coach Chat
                  </button>
                  <button
                    onClick={() => onNavigate(19)}
                    className="py-1.5 bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/15 rounded-lg text-[9px] text-indigo-300 font-semibold text-center cursor-pointer flex flex-col items-center justify-center gap-0.5 transition-colors"
                  >
                    <span>📊</span> Dashboard
                  </button>
                </div>
              </div>
            </div>

            {/* Completed today — compact strip */}
            {state.tasks.some(t => t.completed) && (
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider">✓ Completed Today</span>
                <div className="space-y-1 max-h-16 overflow-y-auto custom-scrollbar">
                  {state.tasks.filter(t => t.completed).map((t) => (
                    <div key={t.id} className="flex items-center gap-2 px-2 py-1 text-[10px] text-slate-400 line-through">
                      <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span className="truncate">{t.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>{/* end space-y-4 */}

          {/* Floating Actions & Sticky Navigator Bottom bar */}
          <div className="pt-2">
            {/* Quick Micro floating key with voice hint */}
            <div className="flex flex-col items-center justify-center mb-2 space-y-1.5 px-4 text-center">
              <span className="text-[8.5px] text-slate-300 font-medium italic leading-snug">
                Try saying: "Set a reminder, add a task, schedule a meeting, log medicine, search nearby places, or book a budget hotel"
              </span>
              <button
                onClick={() => onNavigate(39)}
                className="px-6 py-2.5 bg-emerald-500 text-slate-950 hover:bg-emerald-400 rounded-full shadow-lg shadow-emerald-500/20 transform hover:scale-105 transition-all flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              >
                <Mic className="w-4 h-4 text-white" />
                Speak LARA
              </button>
            </div>


          </div>
        </div>
      )}

      {/* 18. DAILY PLANNER SCREEN */}
      {activeScreenId === 18 && (
        <div className="flex-1 flex flex-col justify-between py-1.5 animate-fade-in min-h-0" id="screen-planner">
          <div className="space-y-3 flex-1 flex flex-col min-h-0">
            {/* Title & TTS Trigger */}
            <div className="flex justify-between items-center shrink-0">
              <div>
                <h2 className="text-sm font-bold text-white">Daily Planner</h2>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">Today: July 7th</p>
              </div>
              <button
                onClick={() => alert('TTS Engine Reading Schedule: "Sushmitha, you have 3 upcoming events. Gym workout completed. UX Design sync Zoom meeting at 11:00 AM."')}
                className="p-1 px-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded text-[9.5px] text-slate-400 hover:text-slate-200 font-semibold cursor-pointer transition-colors"
              >
                Read Aloud
              </button>
            </div>

            {/* Subtab selection row */}
            <div className="grid grid-cols-4 bg-slate-900 rounded-lg p-1 text-center text-[10px] shrink-0">
              {(['Pending', 'Completed', 'Postpone', 'Overdue'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setPlannerTab(tab)}
                  className={`py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                    plannerTab === tab ? 'bg-slate-800 text-emerald-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* View Mode Toggle: My Calendar vs Coworker View */}
            <div className="flex bg-slate-900/40 p-1 rounded-lg border border-slate-900/80 items-center justify-between shrink-0" id="schedule-view-mode-selector">
              <span className="text-[9.5px] font-mono text-slate-400 pl-1.5 font-bold uppercase">Schedule View:</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  id="view-my-schedule"
                  onClick={() => setCoworkerMode(false)}
                  className={`px-2 py-1 rounded text-[9px] font-bold transition-all cursor-pointer ${
                    !coworkerMode ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  My Schedule
                </button>
                <button
                  type="button"
                  id="view-coworker-schedule"
                  onClick={() => setCoworkerMode(true)}
                  className={`px-2 py-1 rounded text-[9px] font-bold transition-all cursor-pointer ${
                    coworkerMode ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Simulate coworker calendar lookup"
                >
                  Coworker View
                </button>
              </div>
            </div>

            {/* Explanatory banner for Coworker view mode */}
            {coworkerMode && (
              <div className="p-2.5 bg-blue-950/20 border border-blue-900/30 rounded-xl text-[10.5px] text-blue-300 leading-normal animate-fade-in shrink-0" id="coworker-explanation-banner">
                <p className="font-semibold flex items-center gap-1">
                  <span>🌐</span> Coworker Lookup Simulation
                </p>
                <p className="text-[9.5px] mt-0.5 text-slate-400">
                  Coworkers searching your calendar only see slots marked <span className="text-blue-300 font-semibold font-mono text-[8px] px-1 bg-blue-500/10 border border-blue-500/20 rounded">🌐 Public</span> as <span className="font-semibold text-slate-300">"🔒 Busy"</span>. Private items are completely hidden.
                </p>
              </div>
            )}

            {/* Timeline Cards stack */}
            <div className="space-y-2.5 flex-1 overflow-y-auto custom-scrollbar pr-1 min-h-0 py-1">
              {coworkerMode ? (
                // Coworker View: Only show public events for Today as Busy slots
                state.tasks.filter(t => t.isPublic && t.date === 'Today').map((t) => (
                  <div
                    key={t.id}
                    className="p-3 bg-slate-900/50 border border-slate-800/60 rounded-xl space-y-1 text-slate-400 relative"
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                        <p className="text-[11.5px] font-bold text-slate-300">
                          🔒 Busy
                        </p>
                      </div>
                      <span className="text-[8px] font-mono font-bold bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/25">
                        Blocked Slot
                      </span>
                    </div>
                    <p className="text-[9.5px] text-slate-500 font-mono">{t.time} • Today</p>
                    <p className="text-[9px] text-slate-500 italic">No event details or personal notes are visible to others.</p>
                  </div>
                ))
              ) : (
                // Normal User View
                tasksFiltered.map((t) => {
                  const typeConfig = {
                    Meeting: {
                      icon: <Video className="w-3.5 h-3.5 text-blue-400" />,
                      tagBg: 'bg-blue-500/10 border-blue-500/25 text-blue-400',
                      borderColor: 'border-blue-900/20 hover:border-blue-800/40',
                      shadowColor: 'shadow-blue-500/2',
                      pillText: '📹 Meeting',
                    },
                    Task: {
                      icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />,
                      tagBg: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
                      borderColor: 'border-emerald-900/20 hover:border-emerald-800/40',
                      shadowColor: 'shadow-emerald-500/2',
                      pillText: '✅ Task',
                    },
                    Reminder: {
                      icon: <Bell className="w-3.5 h-3.5 text-amber-400" />,
                      tagBg: 'bg-amber-500/10 border-amber-500/25 text-amber-400',
                      borderColor: 'border-amber-900/20 hover:border-amber-800/40',
                      shadowColor: 'shadow-amber-500/2',
                      pillText: '🔔 Reminder',
                    },
                    Medicine: {
                      icon: <Pill className="w-3.5 h-3.5 text-rose-400" />,
                      tagBg: 'bg-rose-500/10 border-rose-500/25 text-rose-400',
                      borderColor: 'border-rose-900/20 hover:border-rose-800/40',
                      shadowColor: 'shadow-rose-500/2',
                      pillText: '💊 Medicine',
                    },
                  };

                  const config = typeConfig[t.type] || typeConfig['Task'];

                  return (
                    <div
                      key={t.id}
                      className={`p-3 bg-slate-900 border ${config.borderColor} rounded-xl space-y-2 shadow-md ${config.shadowColor} hover:scale-[1.01] transition-all duration-200`}
                    >
                      {/* Top Metadata Row: Pill tag & Status */}
                      <div className="flex justify-between items-center text-[10px]">
                        {/* Event type colored pill tag */}
                        <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border ${config.tagBg} font-mono flex items-center gap-1`}>
                          {config.pillText}
                        </span>
                        
                        <div className="flex items-center gap-1.5">
                          {t.priority && (
                            <span className={`text-[8px] font-mono font-bold px-1.5 py-0.2 rounded border ${
                              t.priority.startsWith('P0') ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' :
                              t.priority.startsWith('P1') ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                              t.priority.startsWith('P2') ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' :
                              'bg-slate-800 text-slate-400 border-slate-700'
                            }`}>
                              {t.priority.split(' ')[0]}
                            </span>
                          )}
                          <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded border ${
                            t.isPublic 
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/15' 
                              : 'bg-slate-800 text-slate-500 border-slate-750'
                          }`}>
                            {t.isPublic ? '🌐 Public' : '🔒 Private'}
                          </span>
                          {t.postponedCount > 0 && (
                            <span className="text-[8px] font-mono font-bold bg-amber-500/10 text-amber-500 px-1.5 py-0.2 rounded border border-amber-500/25">
                              {t.postponedCount}x Moved
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Main Content Area */}
                      <div className="flex gap-2.5 items-start">
                        {/* Checkbox */}
                        <div className="flex items-center h-5 mt-1 shrink-0">
                          <input
                            type="checkbox"
                            checked={t.completed}
                            onChange={() => handleToggleTask(t.id)}
                            className="w-4 h-4 accent-emerald-500 rounded border-slate-700 bg-slate-950 focus:ring-0 cursor-pointer"
                          />
                        </div>

                        {/* Event Icon and Details */}
                        <div className="flex-1 min-w-0 flex gap-2">
                          <div className={`p-1.5 h-7 w-7 rounded-lg bg-slate-950/60 border ${config.borderColor} flex items-center justify-center shrink-0 mt-0.5`}>
                            {config.icon}
                          </div>

                          <div onClick={() => { setSelectedTaskId(t.id); onNavigate(21); }} className="cursor-pointer flex-1 min-w-0">
                            <p className={`text-[11.5px] font-bold leading-snug text-slate-200 line-clamp-2 ${t.completed ? 'line-through text-slate-600' : ''}`}>
                              {t.title}
                            </p>
                            <p className="text-[9.5px] text-slate-500 font-mono mt-1 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-600 shrink-0" />
                              <span>{t.date === 'Today' ? 'Today' : t.date === 'Tomorrow' ? 'Tomorrow' : t.date} • {t.time}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Join zoom actions / postpone buttons */}
                      {t.type === 'Meeting' && t.link && !t.completed && (
                        <div className="flex gap-2 pt-2 border-t border-slate-850/60 items-center justify-end">
                          <button
                            onClick={() => alert(`Launching Zoom link: ${t.link}`)}
                            className="flex-1 max-w-[100px] py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-[9.5px] font-bold cursor-pointer transition-all text-center shadow-sm"
                          >
                            Join Meeting
                          </button>
                          <button
                            onClick={() => openReschedule(t.id)}
                            className="flex-1 max-w-[80px] py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-[9.5px] font-semibold cursor-pointer transition-all text-center border border-slate-750"
                          >
                            Postpone
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
              {((coworkerMode && state.tasks.filter(t => t.isPublic && t.date === 'Today').length === 0) || (!coworkerMode && tasksFiltered.length === 0)) && (
                <div className="text-center py-6 text-slate-600 font-mono text-[10px]">
                  {coworkerMode ? "No busy slots. Your calendar is completely free to coworkers!" : `No items in ${plannerTab} list`}
                </div>
              )}
            </div>
          </div>

          {/* Planner Footer and Nav */}
          <div className="space-y-3 pt-2.5 shrink-0 border-t border-slate-900/80 mt-1">
            <div className="flex justify-between items-center">
              <button onClick={() => onNavigate(22)} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white text-xs flex items-center gap-1.5 cursor-pointer transition-colors">
                <Search className="w-3.5 h-3.5" /> Search Tasks
              </button>
              <button
                onClick={() => {
                  setActType('Meeting');
                  setActTitle('Workspace Coordination');
                  setActTime('11:00');
                  setActDate(new Date().toISOString().split('T')[0]);
                  setActNotes('Review production sprints');
                  setActLink('');
                  setActIsPublic(false);
                  setActPriority('P2 – Medium');
                  setActRepeat('Once');
                  setActEndTime('12:00');
                  setActAlarmTime('');
                  setIsEditing(false);
                  onNavigate(20);
                }}
                className="p-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-colors animate-pulse"
              >
                <Plus className="w-3.5 h-3.5 text-slate-950" /> Add Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 19. HEALTH & DIET HOME SCREEN */}
      {activeScreenId === 19 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-diet-home">
          <div className="space-y-3">
            {/* Title header */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-sm font-bold text-white">Diet Dashboard</h2>
                <p className="text-[9.5px] text-orange-400 font-bold flex items-center gap-1">
                  🔥 5 Day Tracker Streak!
                </p>
              </div>
              <button onClick={() => onNavigate(31)} className="text-[10px] text-emerald-400 hover:underline">Food Log</button>
            </div>

            {/* Donut Calorie visual representation */}
            <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800 flex items-center gap-4">
              {/* Custom SVG Circle representation */}
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="32" cy="32" r="28" fill="transparent" stroke="#0f172a" strokeWidth="5"></circle>
                  <circle 
                    cx="32" 
                    cy="32" 
                    r="28" 
                    fill="transparent" 
                    stroke="#10b981" 
                    strokeWidth="5"
                    strokeDasharray={176}
                    strokeDashoffset={176 - (176 * Math.min(1, state.caloriesConsumed / state.calorieTarget))}
                  ></circle>
                </svg>
                <div className="absolute text-center leading-none">
                  <span className="text-[10px] font-mono text-slate-500 font-bold">REMAIN</span>
                  <p className="text-xs font-bold text-white mt-0.5">{remainingCalories}</p>
                </div>
              </div>

              {/* Target / macros */}
              <div className="flex-1 space-y-1">
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>Consumed: {state.caloriesConsumed} kcal</span>
                  <span>Target: {state.calorieTarget}</span>
                </div>
                {/* Macronutrients */}
                <div className="grid grid-cols-3 gap-1.5 text-[9px] font-mono pt-1 text-slate-500 border-t border-slate-800">
                  <div>
                    <span className="text-slate-400">PRO:</span> 72g
                  </div>
                  <div>
                    <span className="text-slate-400">CAR:</span> 120g
                  </div>
                  <div>
                    <span className="text-slate-400">FAT:</span> 32g
                  </div>
                </div>
              </div>
            </div>

            {/* Offline indicator banner */}
            {state.networkStatus === 'Offline' && (
              <div className="py-1 px-3 bg-amber-500/15 border border-amber-500/25 text-amber-400 rounded-lg text-[9.5px] font-mono text-center">
                Offline Mode — AI scans are queued locally
              </div>
            )}

            {/* Hydration addition widget */}
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-200">Water Log: {state.waterGlasses} / 8 glasses</p>
                <p className="text-[9.5px] text-slate-500">Goal remaining: {Math.max(0, 8 - state.waterGlasses)} cups</p>
              </div>
              <button
                onClick={() => {
                  onChangeState(prev => ({ ...prev, waterGlasses: prev.waterGlasses + 1 }));
                }}
                className="p-1 px-3 bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-400 rounded-lg text-xs font-bold font-mono"
              >
                + Cup
              </button>
            </div>

            {/* Dashboard grid metrics shortcuts */}
            <div className="grid grid-cols-3 gap-2">
              {/* steps */}
              <div onClick={() => onNavigate(37)} className="p-2 bg-slate-900 hover:bg-slate-850 border border-slate-850 rounded-xl text-center cursor-pointer space-y-1">
                <Footprints className="w-4 h-4 text-emerald-400 mx-auto" />
                <p className="text-[9.5px] font-bold text-slate-300 font-mono">{state.steps}</p>
                <p className="text-[8px] text-slate-500 uppercase font-mono">Steps</p>
              </div>

              {/* Weight log */}
              <div onClick={() => onNavigate(35)} className="p-2 bg-slate-900 hover:bg-slate-850 border border-slate-850 rounded-xl text-center cursor-pointer space-y-1">
                <Weight className="w-4 h-4 text-orange-400 mx-auto" />
                <p className="text-[9.5px] font-bold text-slate-300 font-mono">{state.weight} kg</p>
                <p className="text-[8px] text-slate-500 uppercase font-mono">Weight</p>
              </div>

              {/* sleep */}
              <div onClick={() => onNavigate(34)} className="p-2 bg-slate-900 hover:bg-slate-850 border border-slate-850 rounded-xl text-center cursor-pointer space-y-1">
                <Moon className="w-4 h-4 text-indigo-400 mx-auto" />
                <p className="text-[9.5px] font-bold text-slate-300 font-mono">7.5 Hrs</p>
                <p className="text-[8px] text-slate-500 uppercase font-mono">Sleep</p>
              </div>
            </div>
            
            {/* Coach Chat quick-access strip */}
            <button
              onClick={() => onNavigate(32)}
              className="w-full flex items-center justify-between px-3 py-2 bg-emerald-500/5 border border-emerald-500/15 rounded-xl text-[10.5px] text-emerald-400 font-semibold hover:bg-emerald-500/10 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">💬</span>
                <div className="text-left">
                  <p className="font-bold text-white text-[11px]">Personal Chat Coach</p>
                  <p className="text-[9px] text-emerald-300">Ask LARA for a diet plan or nutrition tips</p>
                </div>
              </div>
              <span className="text-emerald-500 text-xs">→</span>
            </button>
          </div>

          {/* Scan Actions & Bottom navigation menu */}
          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onNavigate(29)}
                className="py-1.5 px-3 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs shadow text-center"
              >
                Scan Meal Camera
              </button>
              <button
                onClick={() => onNavigate(38)}
                className="py-1.5 px-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 font-semibold rounded-lg text-xs"
              >
                Workout Videos
              </button>
            </div>


          </div>
        </div>
      )}

      {/* 20. ADD NEW ACTIVITY SCREEN */}
      {(activeScreenId === 20 || activeScreenId === 49) && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-add-activity">
          <div className="space-y-3 flex-1 flex flex-col min-h-0">
            <h2 className="text-sm font-bold text-white">New Activity</h2>

            {/* Segment activity types */}
            <div className="grid grid-cols-4 bg-slate-900 rounded p-0.5 text-center text-[10px] shrink-0">
              {(['Task', 'Reminder', 'Meeting', 'Medicine'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setActType(type)}
                  className={`py-1.5 rounded font-bold transition-all ${
                    actType === type ? 'bg-slate-800 text-emerald-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Conflict alarm banner */}
            {showConflictAlert && (
              <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-xs space-y-2 shrink-0">
                <div className="flex gap-1.5 items-start">
                  <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <p className="leading-snug">
                    <span className="font-bold">Collision Conflict:</span> You already have "Architecture Review" scheduled from 11:00 AM to 12:00 PM today.
                  </p>
                </div>
                <div className="flex gap-1.5 justify-end">
                  <button
                    onClick={() => setShowConflictAlert(false)}
                    className="px-2 py-1 text-[10px] text-slate-400 bg-slate-900 border border-slate-800 rounded font-semibold"
                  >
                    Reschedule
                  </button>
                  <button
                    onClick={() => {
                      // Bypass and save
                      setShowConflictAlert(false);
                      const bypassTask: TaskItem = {
                        id: `task-bypass-${Date.now()}`,
                        title: actTitle + ' (Double booked)',
                        date: actDate,
                        time: to12h(actTime),
                        type: actType,
                        notes: actNotes,
                        completed: false,
                        postponedCount: 0,
                        isPublic: actIsPublic
                      };
                      onChangeState(prev => ({ ...prev, tasks: [bypassTask, ...prev.tasks] }));
                      onNavigate(18);
                    }}
                    className="px-2.5 py-1 text-[10px] text-rose-950 bg-rose-500 rounded font-bold"
                  >
                    Bypass & Save
                  </button>
                </div>
              </div>
            )}

            {actType === 'Meeting' ? (
              /* LARA Smart Scheduler Wizard inside Screen 20 Meeting Tab */
              <div className="flex-1 flex flex-col min-h-0 relative">
                {/* Toast Notification */}
                {showSchedToast && (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-full text-[10px] font-bold shadow-lg z-[110] flex items-center gap-1.5 animate-bounce">
                    <Check className="w-3.5 h-3.5" />
                    <span>{schedToastMsg}</span>
                  </div>
                )}

                <div className="space-y-3 flex-1 flex flex-col min-h-0 overflow-y-auto pb-4 custom-scrollbar">
                  
                  {/* Wizard Steps Progress bar */}
                  <div className="grid grid-cols-5 gap-1 bg-slate-900/40 p-1.5 rounded-lg border border-slate-900/80 items-center text-[8.5px] font-mono text-center shrink-0">
                    {[
                      { s: 1, label: "Setup" },
                      { s: 2, label: "Sweep" },
                      { s: 3, label: "Review" },
                      { s: 4, label: "Create" },
                      { s: 5, label: "RSVP" }
                    ].map((item) => {
                      const isActive = schedStep === item.s;
                      const isCompleted = schedStep > item.s;
                      return (
                        <div key={item.s} className="flex flex-col items-center gap-1">
                          <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold text-[8px] transition-all duration-300 ${
                            isActive 
                              ? 'bg-indigo-500 text-white ring-4 ring-indigo-500/20 animate-pulse' 
                              : isCompleted 
                              ? 'bg-emerald-500 text-slate-950' 
                              : 'bg-slate-850 text-slate-500'
                          }`}>
                            {isCompleted ? "✓" : item.s}
                          </div>
                          <span className={isActive ? "text-indigo-400 font-bold font-mono text-[8.5px]" : isCompleted ? "text-emerald-400 font-mono text-[8.5px]" : "text-slate-500 font-mono text-[8.5px]"}>
                            {item.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* ──── STEP 1: CONFIGURE MEETING DETAILS ──── */}
                  {schedStep === 1 && (
                    <div className="space-y-3 animate-fade-in flex-1">
                      <div className="p-3 bg-slate-900/40 border border-slate-850/85 rounded-xl space-y-2.5">
                        
                        {/* Meeting Title */}
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Meeting Title</label>
                          <input 
                            type="text" 
                            value={actTitle} 
                            onChange={e => setActTitle(e.target.value)}
                            placeholder="e.g. Product sync coordination"
                            className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500/55" 
                          />
                        </div>

                        {/* Date, Start Time, End Time */}
                        <div className="grid grid-cols-3 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Date</label>
                            <input 
                              type="date" 
                              value={actDate} 
                              onChange={e => setActDate(e.target.value)}
                              min={new Date().toISOString().split('T')[0]}
                              className="w-full px-1.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-[10.5px] text-slate-200 font-mono focus:outline-none" 
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Start Time</label>
                            <input 
                              type="time" 
                              value={actTime} 
                              onChange={e => setActTime(e.target.value)}
                              className="w-full px-1.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-[10.5px] text-slate-200 font-mono focus:outline-none" 
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">End Time</label>
                            <input 
                              type="time" 
                              value={actEndTime} 
                              onChange={e => setActEndTime(e.target.value)}
                              className="w-full px-1.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-[10.5px] text-slate-200 font-mono focus:outline-none" 
                            />
                          </div>
                        </div>

                        {/* Meeting Link */}
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Workspace Zoom / Meet Link (Optional)</label>
                          <input 
                            type="text" 
                            value={actLink} 
                            onChange={e => setActLink(e.target.value)}
                            placeholder="meet.google.com/ndz-uewq-vsm"
                            className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-400 font-mono focus:outline-none" 
                          />
                        </div>

                        {/* Repeat */}
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Repeat</label>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(['Once', 'Daily'] as const).map(r => (
                              <button key={r} onClick={() => setActRepeat(r)}
                                className={`py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                                  actRepeat === r ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' : 'bg-slate-950 border-slate-850 text-slate-500'
                                }`}>{r === 'Once' ? '1️⃣ Once' : '🔁 Daily'}</button>
                            ))}
                          </div>
                          {actRepeat === 'Daily' && (
                            <div className="mt-1.5 space-y-1 animate-fade-in">
                              <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Repeat Until</label>
                              <input type="date" value={actRepeatUntil} onChange={e => setActRepeatUntil(e.target.value)} min={actDate}
                                className="w-full px-2 py-1.5 bg-slate-950 border border-indigo-500/30 rounded-lg text-xs text-slate-200 focus:outline-none" />
                            </div>
                          )}
                        </div>

                        {/* Notes */}
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Notes</label>
                          <textarea 
                            rows={2} 
                            value={actNotes} 
                            onChange={e => setActNotes(e.target.value)}
                            placeholder="Agenda, topics..."
                            className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-200 resize-none focus:outline-none focus:border-indigo-500/55" 
                          />
                        </div>

                        {/* Priority Dropdown */}
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase block">
                            Priority
                          </label>
                          <select
                            value={actPriority}
                            onChange={e => setActPriority(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500/55 cursor-pointer"
                          >
                            <option value="P0 – Critical">P0 – Critical (Needs immediate attention)</option>
                            <option value="P1 – High">P1 – High (Very important)</option>
                            <option value="P2 – Medium">P2 – Medium (Normal priority)</option>
                            <option value="P3 – Low">P3 – Low (Can be done later)</option>
                          </select>
                        </div>

                        {/* Custom Alarm */}
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Custom Alarm Alert (Optional)</label>
                          <input 
                            type="time" 
                            value={actAlarmTime} 
                            onChange={e => setActAlarmTime(e.target.value)}
                            className="w-full px-2 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-200 focus:outline-none" 
                          />
                        </div>

                        {/* Visibility */}
                        <div className="flex items-center justify-between p-2.5 bg-slate-950/60 border border-slate-850/80 rounded-xl">
                          <div className="space-y-0.5">
                            <p className="text-[10px] text-slate-500 font-mono font-bold uppercase">Event Visibility</p>
                            <p className="text-[9px] text-slate-400">
                              {actIsPublic ? "🌐 Public — Coworkers see 'Busy'" : "🔒 Private — Hidden from shared views"}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActIsPublic(!actIsPublic)}
                            className={`relative w-9 h-5 rounded-full p-0.5 shrink-0 cursor-pointer transition-colors ${actIsPublic ? 'bg-emerald-500' : 'bg-slate-700'}`}
                          >
                            <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all flex items-center justify-center text-[8px] ${actIsPublic ? 'left-4.5' : 'left-0.5'}`}>
                              {actIsPublic ? '🌐' : '🔒'}
                            </span>
                          </button>
                        </div>

                      </div>

                      {/* Participants Management */}
                      <div className="p-3 bg-slate-900/40 border border-slate-850/80 rounded-xl space-y-2.5">
                        <div className="flex justify-between items-center">
                          <label className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">Participants</label>
                          <span className="text-[9px] text-indigo-400 font-bold">{schedParticipants.length} Added</span>
                        </div>

                        {/* Tag List */}
                        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-slate-950 rounded-lg border border-slate-900 custom-scrollbar">
                          {schedParticipants.map((email) => (
                            <div key={email} className="flex items-center gap-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 px-2 py-0.5 rounded-full">
                              <span className="truncate max-w-[120px]">{email}</span>
                              <button 
                                onClick={() => {
                                  setSchedParticipants(schedParticipants.filter(e => e !== email));
                                }}
                                className="text-[9px] text-slate-500 hover:text-rose-400 font-bold font-mono ml-0.5 cursor-pointer"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Add participant inline */}
                        <div className="flex gap-1.5">
                          <input 
                            type="email"
                            value={schedNewEmail}
                            onChange={e => setSchedNewEmail(e.target.value)}
                            placeholder="Enter email..."
                            className="flex-1 px-2.5 py-1 bg-slate-950 border border-slate-850 rounded-lg text-[11px] text-slate-300 focus:outline-none"
                          />
                          <button 
                            onClick={() => {
                              if (schedNewEmail.trim() && !schedParticipants.includes(schedNewEmail.trim())) {
                                setSchedParticipants([...schedParticipants, schedNewEmail.trim()]);
                                setSchedNewEmail('');
                              }
                            }}
                            className="px-2.5 py-1 bg-indigo-500 text-white font-bold text-[10px] rounded-lg cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2 shrink-0">
                        <button 
                          onClick={() => {
                            setSchedStep(1);
                            onNavigate(18);
                          }}
                          className="flex-1 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold text-slate-400 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            setSchedStep(2);
                            setSchedSimulatedResponses({
                              'a@company.com': 'Pending',
                              'b@gmail.com': 'Pending',
                              'c@gmail.com': 'Pending',
                              'd@company.com': 'Pending',
                              'e@gmail.com': 'Pending'
                            });
                          }}
                          className="flex-[2] py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/10 cursor-pointer"
                        >
                          <Search className="w-3.5 h-3.5" />
                          Check Group Availability
                        </button>
                      </div>

                    </div>
                  )}

                  {/* ──── STEP 2: SCANNING PARTICIPANTS ──── */}
                  {schedStep === 2 && (
                    <div className="space-y-4 animate-fade-in py-4 text-center flex-1">
                      {/* Loader Animation */}
                      <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
                        <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-xs font-bold text-white">Querying Google Calendar...</h3>
                        <p className="text-[10px] text-slate-500 font-mono">Secure Free/Busy API Check Loop</p>
                      </div>

                      {/* Checking indicators */}
                      <div className="bg-slate-900/40 border border-slate-850 p-3 rounded-xl text-left space-y-1.5">
                        <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                          <span>PARTICIPANT GATEWAY</span>
                          <span>STATUS</span>
                        </div>

                        <div className="space-y-1 text-[10.5px]">
                          <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900">
                            <span className="text-slate-400">sushmitha@vriksha.ai</span>
                            <span className="text-emerald-400 font-bold font-mono text-[9px]">🟢 Verified ✓</span>
                          </div>
                          {schedParticipants.includes('a@company.com') && (
                            <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900">
                              <span className="text-slate-400">a@company.com</span>
                              <span className="text-emerald-400 font-bold font-mono text-[9px]">🟢 Verified ✓</span>
                            </div>
                          )}
                          {schedParticipants.includes('b@gmail.com') && (
                            <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900">
                              <span className="text-slate-400">b@gmail.com</span>
                              <span className="text-emerald-400 font-bold font-mono text-[9px]">🟢 Verified ✓</span>
                            </div>
                          )}
                          {schedParticipants.includes('c@gmail.com') && (
                            <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900">
                              <span className="text-slate-400">c@gmail.com</span>
                              <span className="text-emerald-400 font-bold font-mono text-[9px]">🟢 Verified ✓</span>
                            </div>
                          )}
                          {schedParticipants.includes('d@company.com') && (
                            <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900">
                              <span className="text-slate-400">d@company.com</span>
                              <span className="text-amber-400 font-bold font-mono text-[9px] animate-pulse">🔒 Uncheckable</span>
                            </div>
                          )}
                          {schedParticipants.includes('e@gmail.com') && (
                            <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900">
                              <span className="text-slate-400">e@gmail.com</span>
                              <span className="text-amber-400 font-bold font-mono text-[9px] animate-pulse">🚫 Denied</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 flex gap-2">
                        <button 
                          onClick={() => setSchedStep(1)}
                          className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-bold text-slate-400 cursor-pointer"
                        >
                          Back
                        </button>
                        <button 
                          onClick={() => setSchedStep(3)}
                          className="flex-1 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-xs font-bold text-white shadow-lg cursor-pointer"
                        >
                          View Summary
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ──── STEP 3: AVAILABILITY SUMMARY & RECOMMENDATIONS ──── */}
                  {schedStep === 3 && (
                    <div className="space-y-3 animate-fade-in flex-1">
                      {/* Table of status & reasons */}
                      <div className="space-y-1.5">
                        <h3 className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">Availability Status Summary</h3>
                        <div className="bg-slate-900/50 border border-slate-850 rounded-xl overflow-hidden text-[10px]">
                          <div className="grid grid-cols-12 bg-slate-950 p-2 text-slate-500 font-mono font-bold border-b border-slate-900">
                            <span className="col-span-5">Participant</span>
                            <span className="col-span-3 text-center">Status</span>
                            <span className="col-span-4 text-right">Reason</span>
                          </div>

                          <div className="divide-y divide-slate-900">
                            {/* Sushmitha */}
                            <div className="grid grid-cols-12 p-2 items-center">
                              <span className="col-span-5 font-bold text-slate-200">Sushmitha (You)</span>
                              <span className="col-span-3 text-center">
                                <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-bold text-[9px]">🟢 Free</span>
                              </span>
                              <span className="col-span-4 text-right text-slate-400 text-[9px] truncate">Your calendar</span>
                            </div>

                            {/* Participant A */}
                            {schedParticipants.includes('a@company.com') && !schedRemovedList.includes('a@company.com') && (
                              <div className="grid grid-cols-12 p-2 items-center">
                                <span className="col-span-5 font-bold text-slate-200">Participant A</span>
                                <span className="col-span-3 text-center">
                                  <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-bold text-[9px]">🟢 Free</span>
                                </span>
                                <span className="col-span-4 text-right text-slate-400 text-[9px] truncate">LARA connected</span>
                              </div>
                            )}

                            {/* Participant B */}
                            {schedParticipants.includes('b@gmail.com') && !schedRemovedList.includes('b@gmail.com') && (
                              <div className="grid grid-cols-12 p-2 items-center bg-rose-500/5">
                                <span className="col-span-5 font-bold text-slate-200 flex flex-col gap-0.5 items-start">
                                  <span>Participant B</span>
                                  <button 
                                    onClick={() => {
                                      setSchedRemovedList([...schedRemovedList, 'b@gmail.com']);
                                      setSchedToastMsg('Participant B excluded');
                                      setShowSchedToast(true);
                                      setTimeout(() => setShowSchedToast(false), 2000);
                                    }}
                                    className="text-[8px] bg-rose-500/20 border border-rose-500/30 text-rose-400 px-1 rounded font-mono font-bold hover:bg-rose-500/30 cursor-pointer scale-90 -ml-1"
                                    title="Exclude from meeting"
                                  >
                                    exclude
                                  </button>
                                </span>
                                <span className="col-span-3 text-center">
                                  <span className="px-1.5 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded font-bold text-[9px]">🔴 Busy</span>
                                </span>
                                <span className="col-span-4 text-right text-rose-400 text-[9px] truncate">Shared Free/Busy</span>
                              </div>
                            )}

                            {/* Participant C */}
                            {schedParticipants.includes('c@gmail.com') && !schedRemovedList.includes('c@gmail.com') && (
                              <div className="grid grid-cols-12 p-2 items-center">
                                <span className="col-span-5 font-bold text-slate-200">Participant C</span>
                                <span className="col-span-3 text-center">
                                  <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-bold text-[9px]">🟢 Free</span>
                                </span>
                                <span className="col-span-4 text-right text-slate-400 text-[9px] truncate">Shared Free/Busy</span>
                              </div>
                            )}

                            {/* Participant D */}
                            {schedParticipants.includes('d@company.com') && !schedRemovedList.includes('d@company.com') && (
                              <div className="grid grid-cols-12 p-2 items-center">
                                <span className="col-span-5 font-bold text-slate-300">Participant D</span>
                                <span className="col-span-3 text-center">
                                  <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded font-bold text-[9px]">🔒 Locked</span>
                                </span>
                                <span className="col-span-4 text-right text-slate-400 text-[9px] truncate">Not shared</span>
                              </div>
                            )}

                            {/* Participant E */}
                            {schedParticipants.includes('e@gmail.com') && !schedRemovedList.includes('e@gmail.com') && (
                              <div className="grid grid-cols-12 p-2 items-center">
                                <span className="col-span-5 font-bold text-slate-300">Participant E</span>
                                <span className="col-span-3 text-center">
                                  <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded font-bold text-[9px]">🚫 Denied</span>
                                </span>
                                <span className="col-span-4 text-right text-slate-400 text-[9px] truncate">No permission</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Analysis Notes / Warnings */}
                      {(!schedRemovedList.includes('b@gmail.com') && schedParticipants.includes('b@gmail.com')) ? (
                        <div className="p-2 bg-rose-500/10 border border-rose-500/25 rounded-lg text-[10px] text-rose-400 flex items-start gap-1.5">
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                          <div className="leading-tight">
                            <span className="font-bold">Group Conflict:</span> Participant B is busy at {to12h(actTime)}.
                          </div>
                        </div>
                      ) : (
                        <div className="p-2 bg-emerald-500/10 border border-emerald-500/25 rounded-lg text-[10px] text-emerald-400 flex items-start gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <div className="leading-tight">
                            <span className="font-bold">Verified calendars are free:</span> No scheduling conflicts detected!
                          </div>
                        </div>
                      )}

                      {/* LARA Recommendation block */}
                      <div className="p-3 bg-indigo-500/10 border border-indigo-500/25 rounded-xl space-y-2">
                        <div className="flex items-center gap-1.5 text-indigo-300">
                          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                          <span className="text-[10px] font-bold uppercase tracking-wider font-mono">LARA AI recommendation</span>
                        </div>

                        <div className="flex justify-between items-center bg-slate-950/60 p-2 border border-indigo-500/20 rounded-lg">
                          <div className="max-w-[150px]">
                            <p className="text-[11px] font-bold text-white">⭐ Best: 11:00 AM – 11:30 AM</p>
                            <p className="text-[8.5px] text-slate-400 mt-0.5 leading-tight">All active calendars available. 0 conflicts.</p>
                          </div>
                          <button 
                            onClick={() => {
                              setSchedUseRecommended(true);
                              setActTime('11:00');
                              setActEndTime('11:30');
                              setSchedToastMsg('Slot shifted to 11:00 AM!');
                              setShowSchedToast(true);
                              setTimeout(() => setShowSchedToast(false), 2000);
                            }}
                            className={`px-2 py-1 text-[9px] font-bold rounded-md border transition-all cursor-pointer ${
                              schedUseRecommended || actTime === '11:00'
                                ? 'bg-indigo-500 border-indigo-500 text-white'
                                : 'bg-indigo-950/40 border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/20'
                            }`}
                          >
                            {actTime === '11:00' ? 'Applied ✓' : 'Apply Slot'}
                          </button>
                        </div>
                      </div>

                      {/* Selected Meeting Slot Summary */}
                      <div className="p-2.5 bg-slate-900 border border-slate-850 rounded-xl text-[10px] space-y-1">
                        <p className="text-slate-500 font-mono uppercase tracking-wider text-[8px]">Selected Meeting Slot</p>
                        <p className="font-bold text-slate-200 flex justify-between">
                          <span>🕒 Time: {to12h(actTime)} – {to12h(actEndTime)}</span>
                          <span className="text-[9px] font-mono font-medium text-slate-400">{actDate}</span>
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button 
                          onClick={() => setSchedStep(1)}
                          className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-bold text-slate-400 cursor-pointer"
                        >
                          Back
                        </button>
                        <button 
                          onClick={() => {
                            setSchedStep(4);
                          }}
                          className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-lg text-xs font-bold text-slate-950 shadow-md cursor-pointer"
                        >
                          Confirm & Schedule
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ──── STEP 4: CREATING MEETING / DISPATCHING ──── */}
                  {schedStep === 4 && (
                    <div className="space-y-4 animate-fade-in py-5 text-center flex-1">
                      {/* Loader Animation */}
                      <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
                        <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full animate-ping"></div>
                        <CheckCircle className="w-9 h-9 text-emerald-400" />
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-xs font-bold text-white">Scheduling Event...</h3>
                        <p className="text-[10px] text-slate-500 font-mono">Writing Google Calendar and Meet Link</p>
                      </div>

                      {/* Secure creation process check list */}
                      <div className="bg-slate-900/40 border border-slate-850 p-3 rounded-xl text-left space-y-1.5 text-[10px]">
                        <div className="flex items-center gap-2 text-emerald-400 font-bold">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>Locked slot {to12h(actTime)} successfully</span>
                        </div>
                        <div className="flex items-center gap-2 text-emerald-400 font-bold">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">Google Meet Link: {actLink || 'meet.google.com/ndz-uewq-vsm'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-emerald-400 font-bold">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>Registered in sushmitha@vriksha.ai calendar</span>
                        </div>
                        <div className="flex items-center gap-2 text-emerald-400 font-bold">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">Sent invitations to all {schedParticipants.filter(p => !schedRemovedList.includes(p)).length} participants</span>
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          const isToday = actDate === new Date().toISOString().split('T')[0];
                          const newMeet: TaskItem = {
                            id: `task-meet-${Date.now()}`,
                            title: actTitle || "Workspace Coordination",
                            date: isToday ? 'Today' : actDate,
                            time: to12h(actTime),
                            type: 'Meeting',
                            notes: `${actNotes ? actNotes + '. ' : ''}Google Meet link: ${actLink || 'meet.google.com/ndz-uewq-vsm'}. Participants: ${schedParticipants.filter(p => !schedRemovedList.includes(p)).join(', ')}`,
                            link: actLink || 'meet.google.com/ndz-uewq-vsm',
                            completed: false,
                            postponedCount: 0,
                            isPublic: actIsPublic,
                            priority: 'Medium'
                          };
                          onChangeState(prev => ({ ...prev, tasks: [newMeet, ...prev.tasks] }));
                          setSchedStep(5);
                          setSchedSimulatedResponses({
                            'a@company.com': 'Accepted',
                            'b@gmail.com': 'Pending',
                            'c@gmail.com': 'Declined',
                            'd@company.com': 'Maybe',
                            'e@gmail.com': 'Pending'
                          });
                        }}
                        className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-xs font-bold text-white shadow-lg cursor-pointer"
                      >
                        Proceed to RSVP Tracker
                      </button>
                    </div>
                  )}

                  {/* ──── STEP 5: LIVE RSVP DASHBOARD ──── */}
                  {schedStep === 5 && (
                    <div className="space-y-3 animate-fade-in flex-1">
                      {/* Success Banner */}
                      <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-start gap-2 text-[10px] leading-tight">
                        <CheckCircle className="w-4 h-4 shrink-0" />
                        <div>
                          <p className="font-bold font-mono text-[9px] uppercase">Meeting Scheduled Successfully!</p>
                          <p className="text-[9px] text-slate-400 mt-0.5">Google Calendar event registered and synchronized.</p>
                        </div>
                      </div>

                      {/* Meeting Card Details */}
                      <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-xl space-y-1.5">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-[11px] font-black text-white">{actTitle || "Workspace Coordination"}</h4>
                            <p className="text-[8.5px] text-slate-500 font-mono mt-0.5">📅 Date: {actDate} • 🕒 {to12h(actTime)} - {to12h(actEndTime)}</p>
                          </div>
                          <span className="text-[8px] px-1.5 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md font-mono">Meet Active</span>
                        </div>

                        <div className="flex items-center justify-between bg-slate-950 p-1.5 rounded border border-slate-900 text-[9px] font-mono">
                          <span className="text-slate-400 select-all truncate max-w-[130px]">{actLink || 'meet.google.com/ndz-uewq-vsm'}</span>
                          <button 
                            onClick={() => {
                              navigator.clipboard?.writeText(actLink || "meet.google.com/ndz-uewq-vsm");
                              setSchedToastMsg('Meet URL Copied!');
                              setShowSchedToast(true);
                              setTimeout(() => setShowSchedToast(false), 2000);
                            }}
                            className="text-indigo-400 font-bold hover:text-indigo-300 ml-1.5 shrink-0 cursor-pointer"
                          >
                            Copy URL
                          </button>
                        </div>
                      </div>

                      {/* RSVP Status Board (Step 8-9) */}
                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <h3 className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">RSVP Responses Tracker</h3>
                          <button 
                            onClick={() => {
                              setSchedSimulatedResponses({
                                'a@company.com': 'Accepted',
                                'b@gmail.com': Math.random() > 0.5 ? 'Accepted' : 'Declined',
                                'c@gmail.com': 'Declined',
                                'd@company.com': Math.random() > 0.5 ? 'Accepted' : 'Maybe',
                                'e@gmail.com': 'Accepted'
                              });
                              setSchedToastMsg('RSVPs updated!');
                              setShowSchedToast(true);
                              setTimeout(() => setShowSchedToast(false), 2000);
                            }}
                            className="text-[9px] text-indigo-400 hover:underline font-bold cursor-pointer"
                          >
                            Sync RSVPs ⟳
                          </button>
                        </div>

                        {/* List of responses */}
                        <div className="bg-slate-900/40 border border-slate-850 rounded-xl divide-y divide-slate-900/60 text-[10px]">
                          <div className="flex justify-between items-center p-2">
                            <span className="font-semibold text-slate-300">sushmitha@vriksha.ai</span>
                            <span className="text-emerald-400 font-bold font-mono text-[9px]">Accepted ✓</span>
                          </div>
                          {schedParticipants.includes('a@company.com') && (
                            <div className="flex justify-between items-center p-2">
                              <span className="text-slate-400">a@company.com</span>
                              <span className="text-emerald-400 font-bold font-mono text-[9px]">Accepted ✓</span>
                            </div>
                          )}
                          {schedParticipants.includes('b@gmail.com') && !schedRemovedList.includes('b@gmail.com') && (
                            <div className="flex justify-between items-center p-2">
                              <span className="text-slate-400">b@gmail.com</span>
                              <span className={`font-bold font-mono text-[9px] ${
                                schedSimulatedResponses['b@gmail.com'] === 'Accepted' ? 'text-emerald-400' :
                                schedSimulatedResponses['b@gmail.com'] === 'Declined' ? 'text-rose-400' : 'text-amber-500 animate-pulse'
                              }`}>
                                {schedSimulatedResponses['b@gmail.com']} {schedSimulatedResponses['b@gmail.com'] === 'Pending' ? '⏰' : ''}
                              </span>
                            </div>
                          )}
                          {schedParticipants.includes('c@gmail.com') && (
                            <div className="flex justify-between items-center p-2">
                              <span className="text-slate-400">c@gmail.com</span>
                              <span className="text-rose-400 font-bold font-mono text-[9px]">Declined ❌</span>
                            </div>
                          )}
                          {schedParticipants.includes('d@company.com') && (
                            <div className="flex justify-between items-center p-2">
                              <span className="text-slate-400">d@company.com</span>
                              <span className="text-blue-400 font-bold font-mono text-[9px]">Maybe ❓</span>
                            </div>
                          )}
                          {schedParticipants.includes('e@gmail.com') && (
                            <div className="flex justify-between items-center p-2">
                              <span className="text-slate-400">e@gmail.com</span>
                              <span className={`font-bold font-mono text-[9px] ${
                                schedSimulatedResponses['e@gmail.com'] === 'Accepted' ? 'text-emerald-400' : 'text-amber-500 animate-pulse'
                              }`}>
                                {schedSimulatedResponses['e@gmail.com']} {schedSimulatedResponses['e@gmail.com'] === 'Pending' ? '⏰' : '✓'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* RSVP Stats Row */}
                      <div className="p-1.5 bg-slate-900 border border-slate-900 rounded-lg text-[8px] font-mono text-slate-500 flex justify-between">
                        <span>Accept: 2</span>
                        <span>Declined: 1</span>
                        <span>Maybe: 1</span>
                        <span>Pending: {
                          (schedParticipants.includes('b@gmail.com') && !schedRemovedList.includes('b@gmail.com') && schedSimulatedResponses['b@gmail.com'] === 'Pending' ? 1 : 0) + 
                          (schedSimulatedResponses['e@gmail.com'] === 'Pending' ? 1 : 0)
                        }</span>
                      </div>

                      {/* Interactive Controls */}
                      <div className="space-y-1.5 pt-1 shrink-0">
                        <button 
                          onClick={() => {
                            setSchedToastMsg('Nudges sent via LARA!');
                            setShowSchedToast(true);
                            setTimeout(() => setShowSchedToast(false), 2000);
                          }}
                          className="w-full py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-300 transition-all cursor-pointer"
                        >
                          🔔 Resend Reminders to Pending
                        </button>

                        <div className="flex gap-2">
                          <button 
                            onClick={() => {
                              setSchedStep(1);
                              setSchedRemovedList([]);
                              setSchedUseRecommended(false);
                            }}
                            className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-400 transition-all cursor-pointer"
                          >
                            Start Over
                          </button>
                          <button 
                            onClick={() => {
                              setSchedStep(1);
                              onNavigate(18);
                            }}
                            className="flex-1 py-1.5 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-[10px] font-bold text-white shadow-lg transition-all cursor-pointer"
                          >
                            Go to Planner
                          </button>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              </div>
            ) : (
              /* Non-Meeting Original form fields for Task, Reminder, Medicine */
              <div className="space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="space-y-2.5 bg-slate-900/40 p-3 rounded-xl border border-slate-800/80">

                    {/* ── TASK ── */}
                    {actType === 'Task' && (<>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Task Title</label>
                        <input type="text" value={actTitle} onChange={e => setActTitle(e.target.value)}
                          className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Date</label>
                          <input type="date" value={actDate} onChange={e => setActDate(e.target.value)} min={new Date().toISOString().split('T')[0]}
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Time</label>
                          <input type="time" value={actTime} onChange={e => setActTime(e.target.value)}
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Workspace / Zoom Link (Optional)</label>
                        <input type="text" value={actLink} onChange={e => setActLink(e.target.value)} placeholder="meet.google.com/... (optional)"
                          className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-400 font-mono" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Repeat</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(['Once', 'Daily'] as const).map(r => (
                            <button key={r} onClick={() => setActRepeat(r)}
                              className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all ${
                                actRepeat === r ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' : 'bg-slate-900 border-slate-800 text-slate-500'
                              }`}>{r === 'Once' ? '1️⃣ Once' : '🔁 Daily'}</button>
                          ))}
                        </div>
                        {actRepeat === 'Daily' && (
                          <div className="mt-1.5 space-y-1">
                            <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Repeat Until</label>
                            <input type="date" value={actRepeatUntil} onChange={e => setActRepeatUntil(e.target.value)} min={actDate}
                              className="w-full px-2 py-1.5 bg-slate-900 border border-indigo-500/30 rounded-lg text-xs text-slate-200" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Notes</label>
                        <textarea rows={2} value={actNotes} onChange={e => setActNotes(e.target.value)} placeholder="Add details..."
                          className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 resize-none" />
                      </div>
                    </> )}

                    {/* ── MEDICINE ── */}
                    {actType === 'Medicine' && (<>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Medicine Name</label>
                        <input type="text" value={actTitle} onChange={e => setActTitle(e.target.value)} placeholder="e.g. Paracetamol 500mg"
                          className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Date</label>
                          <input type="date" value={actDate} onChange={e => setActDate(e.target.value)} min={new Date().toISOString().split('T')[0]}
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Medicine Time</label>
                          <input type="time" value={actTime} onChange={e => setActTime(e.target.value)}
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Remind Me Before</label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {(['5m', '10m', '15m', '30m'] as const).map(r => (
                            <button key={r} onClick={() => setActRemindBefore(r)}
                              className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all ${
                                actRemindBefore === r ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-500'
                              }`}>{r}</button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Repeat</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(['Once', 'Daily'] as const).map(r => (
                            <button key={r} onClick={() => setActRepeat(r)}
                              className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all ${
                                actRepeat === r ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' : 'bg-slate-900 border-slate-800 text-slate-500'
                              }`}>{r === 'Once' ? '1️⃣ Once' : '🔁 Daily'}</button>
                          ))}
                        </div>
                        {actRepeat === 'Daily' && (
                          <div className="mt-1.5 space-y-1">
                            <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Repeat Until</label>
                            <input type="date" value={actRepeatUntil} onChange={e => setActRepeatUntil(e.target.value)} min={actDate}
                              className="w-full px-2 py-1.5 bg-slate-900 border border-indigo-500/30 rounded-lg text-xs text-slate-200" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Notes</label>
                        <textarea rows={2} value={actNotes} onChange={e => setActNotes(e.target.value)} placeholder="Dosage instructions, special notes..."
                          className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 resize-none" />
                      </div>
                    </> )}

                    {/* ── REMINDER ── */}
                    {actType === 'Reminder' && (<>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Reminder Title</label>
                        <input type="text" value={actTitle} onChange={e => setActTitle(e.target.value)}
                          className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Date</label>
                          <input type="date" value={actDate} onChange={e => setActDate(e.target.value)} min={new Date().toISOString().split('T')[0]}
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Time</label>
                          <input type="time" value={actTime} onChange={e => setActTime(e.target.value)}
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Repeat</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(['Once', 'Daily'] as const).map(r => (
                            <button key={r} onClick={() => setActRepeat(r)}
                              className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all ${
                                actRepeat === r ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' : 'bg-slate-900 border-slate-800 text-slate-500'
                              }`}>{r === 'Once' ? '1️⃣ Once' : '🔁 Daily'}</button>
                          ))}
                        </div>
                        {actRepeat === 'Daily' && (
                          <div className="mt-1.5 space-y-1">
                            <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Repeat Until</label>
                            <input type="date" value={actRepeatUntil} onChange={e => setActRepeatUntil(e.target.value)} min={actDate}
                              className="w-full px-2 py-1.5 bg-slate-900 border border-indigo-500/30 rounded-lg text-xs text-slate-200" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Notes</label>
                        <textarea rows={2} value={actNotes} onChange={e => setActNotes(e.target.value)} placeholder="What to remember..."
                          className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 resize-none" />
                      </div>
                    </> )}

                    {/* Shared Priority Field for Task, Reminder, Medicine */}
                    <div className="space-y-1 pt-1 border-t border-slate-800/80">
                      <label className="text-[10px] text-slate-500 font-mono font-bold uppercase block">
                        Priority
                      </label>
                      <select
                        value={actPriority}
                        onChange={e => setActPriority(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
                      >
                        <option value="P0 – Critical">P0 – Critical (Needs immediate attention)</option>
                        <option value="P1 – High">P1 – High (Very important)</option>
                        <option value="P2 – Medium">P2 – Medium (Normal priority)</option>
                        <option value="P3 – Low">P3 – Low (Can be done later)</option>
                      </select>
                    </div>

                  </div>

                  {/* Custom Alarm Time — shared for non-meeting types */}
                  <div className="space-y-1 bg-slate-900 border border-slate-800 p-3 rounded-xl">
                    <label className="text-[10px] text-slate-500 font-mono font-bold uppercase flex items-center justify-between">
                      <span>Custom Alarm Alert (Optional)</span>
                      <span className="text-emerald-500 text-[12px]">⏰</span>
                    </label>
                    <input type="time" value={actAlarmTime} onChange={e => setActAlarmTime(e.target.value)}
                      className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200" />
                    <p className="text-[9px] text-slate-500 mt-1">Leave empty to use default app notifications, or set a precise alarm.</p>
                  </div>

                  {/* Visibility Toggle — shared for non-meeting types */}
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between">
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-slate-500 font-mono font-bold uppercase">Event Visibility</p>
                      <p className="text-[9.5px] text-slate-400">
                        {actIsPublic ? "🌐 Public — Coworkers see 'Busy' during this slot" : "🔒 Private — Hidden from shared coworker views"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActIsPublic(!actIsPublic)}
                      className={`relative w-11 h-6 rounded-full p-0.5 shrink-0 cursor-pointer transition-colors ${actIsPublic ? 'bg-emerald-500' : 'bg-slate-700'}`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all flex items-center justify-center text-[9px] ${actIsPublic ? 'left-5' : 'left-0.5'}`}>
                        {actIsPublic ? '🌐' : '🔒'}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 shrink-0">
                  <button onClick={() => onNavigate(18)} className="flex-1 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-400 font-bold">
                    Cancel
                  </button>
                  <button
                    onClick={handleAddActivity}
                    className="flex-[2] py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
                  >
                    Save Activity
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 21. TASK DETAIL / EDIT SCREEN */}
      {activeScreenId === 21 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-task-detail">
          <div className="space-y-4">
            <div className="flex items-center gap-1">
              <button onClick={() => onNavigate(18)} className="p-1 text-slate-400 hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Activity Detail</span>
            </div>

            <div className="space-y-3 bg-slate-900 border border-slate-850 p-4 rounded-xl">
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-bold uppercase">
                    {selectedTask.type}
                  </span>
                  <button
                    onClick={() => {
                      onChangeState(prev => ({
                        ...prev,
                        tasks: prev.tasks.map(t => 
                          t.id === selectedTask.id 
                            ? { ...t, isPublic: !t.isPublic } 
                            : t
                        )
                      }));
                    }}
                    className={`text-[9px] font-mono px-2 py-0.5 rounded-full border flex items-center gap-1 cursor-pointer transition-all ${
                      selectedTask.isPublic 
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/25 hover:bg-blue-500/20' 
                        : 'bg-slate-800 text-slate-400 border-slate-750 hover:bg-slate-750'
                    }`}
                    title="Click to toggle Private/Public"
                  >
                    {selectedTask.isPublic ? '🌐 Public (Busy)' : '🔒 Private (Hidden)'}
                  </button>
                </div>
                <h3 className="text-sm font-bold text-white mt-2 leading-tight">{selectedTask.title}</h3>
                <p className="text-[10px] text-slate-500 font-mono mt-1">{selectedTask.date} • {selectedTask.time}</p>
              </div>

              <div className="border-t border-slate-850/60 pt-2 text-xs text-slate-400 leading-normal">
                <p className="font-semibold text-slate-300">Notes:</p>
                <p className="mt-1 bg-slate-950/40 p-2 rounded text-[11px] border border-slate-900/60 font-sans italic">
                  {selectedTask.notes || 'No description notes supplied.'}
                </p>
              </div>

              {selectedTask.link && (
                <div className="bg-slate-950/60 p-2 rounded border border-slate-900 font-mono text-[9.5px] truncate text-slate-500">
                  Meeting URL: {selectedTask.link}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  handleToggleTask(selectedTask.id);
                  onNavigate(18);
                }}
                className="py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
              >
                Mark Done ✓
              </button>
              <button
                onClick={() => openReschedule(selectedTask.id)}
                className="py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-semibold rounded-lg text-xs"
              >
                Postpone ⏰
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  setActType(selectedTask.type);
                  setActTitle(selectedTask.title);
                  setActTime(selectedTask.time);
                  setActDate(selectedTask.date);
                  setActNotes(selectedTask.notes || '');
                  setActPriority(selectedTask.priority || 'Medium');
                  setActLink(selectedTask.link || '');
                  setActAlarmTime('');
                  setIsEditing(true);
                  onNavigate(20);
                }}
                className="py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-indigo-400 font-semibold rounded-lg text-xs flex items-center justify-center gap-1.5"
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => {
                  onChangeState(prev => ({
                    ...prev,
                    tasks: prev.tasks.filter(t => t.id !== selectedTask.id)
                  }));
                  onNavigate(18);
                }}
                className="py-2 bg-slate-900/50 hover:bg-rose-950/30 border border-rose-900/20 text-rose-400 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 48. RESCHEDULE / POSTPONE SCREEN */}
      {activeScreenId === 48 && (() => {
        const task = state.tasks.find(t => t.id === postponeTaskId);
        return (
          <div className="flex-1 flex flex-col justify-between py-4 animate-fade-in" id="screen-reschedule">
            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-center gap-3">
                <button onClick={() => onNavigate(18)} className="p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white">
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="text-sm font-bold text-white">Reschedule Task</h2>
                  <p className="text-[10px] text-slate-400 truncate max-w-[200px]">{task?.title}</p>
                </div>
              </div>

              {/* Conflict Warning */}
              {rescheduleConflict && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold text-red-300">Time Conflict Detected!</p>
                    <p className="text-[10px] text-red-400/80 mt-0.5">Another task is already scheduled at this time. Change the time or tap confirm to override.</p>
                  </div>
                </div>
              )}

              {/* Date */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">New Date</label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={e => { setRescheduleDate(e.target.value); setRescheduleConflict(false); }}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                />
              </div>

              {/* Time */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">New Time Slot</label>
                <input
                  type="time"
                  value={rescheduleTime}
                  onChange={e => { setRescheduleTime(e.target.value); setRescheduleConflict(false); }}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50"
                />
              </div>

              {/* Visibility */}
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between">
                <div className="space-y-0.5">
                  <p className="text-[11px] font-bold text-slate-200">Event Visibility</p>
                  <p className="text-[9.5px] text-slate-400">
                    {rescheduleIsPublic ? '🌐 Public — visible to coworkers' : '🔒 Private — hidden from shared views'}
                  </p>
                </div>
                <button
                  onClick={() => setRescheduleIsPublic(p => !p)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${rescheduleIsPublic ? 'bg-emerald-500' : 'bg-slate-700'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${rescheduleIsPublic ? 'left-5' : 'left-0.5'}`} />
                </button>
              </div>

              {/* Previous postpone count badge */}
              {task && task.postponedCount > 0 && (
                <div className="px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                  <p className="text-[10px] text-amber-300 font-mono">
                    ⚠ This task has been moved <span className="font-bold">{task.postponedCount}x</span> already.
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                onClick={handleConfirmReschedule}
                className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all"
              >
                {rescheduleConflict ? '⚠ Confirm Override & Reschedule' : 'Confirm Reschedule'}
              </button>
              <button
                onClick={() => onNavigate(18)}
                className="w-full py-2 bg-slate-900 border border-slate-800 text-slate-400 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        );
      })()}

      {/* 22. TASK SEARCH SCREEN */}
      {activeScreenId === 22 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-task-search">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <button onClick={() => onNavigate(18)} className="p-1 text-slate-400 hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <input
                type="text"
                autoFocus
                placeholder="Search tasks e.g., gym, zoom..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <div className="space-y-2 max-h-[260px] overflow-y-auto custom-scrollbar">
              {state.tasks
                .filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((t) => (
                  <div
                    key={t.id}
                    onClick={() => { setSelectedTaskId(t.id); onNavigate(21); }}
                    className="p-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-850 rounded-lg flex items-center justify-between cursor-pointer text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-200 leading-tight">{t.title}</p>
                      <p className="text-[9.5px] text-slate-500 font-mono mt-0.5">{t.time} • {t.type}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600" />
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* 23. NOTIFICATION CENTER — Smart Reminders */}
      {activeScreenId === 23 && (() => {
        // Derive smart notifications from actual state
        const now = new Date();
        const hour = now.getHours();

        const smartNotifs: { icon: string; color: string; title: string; desc: string; time: string; category: string; action?: number }[] = [];

        // 1. Meal log reminder — if breakfast not logged (before noon)
        if (hour < 12 && state.caloriesConsumed < 200) {
          smartNotifs.push({ icon: '🍳', color: 'amber', title: 'Breakfast Not Logged', desc: "You haven't logged breakfast yet. Snap a quick photo with LARA's AI Scanner.", time: 'Just now', category: 'Meal Reminder', action: 29 });
        }

        // 2. Lunch reminder — if between 12 and 15 and calories still low
        if (hour >= 12 && hour < 15 && state.caloriesConsumed < 500) {
          smartNotifs.push({ icon: '🥗', color: 'emerald', title: 'Log Your Lunch', desc: `Only ${state.caloriesConsumed} kcal logged. Tap to open the AI Scanner and add your meal.`, time: `${hour}:00`, category: 'Meal Reminder', action: 29 });
        }

        // 3. Hydration nudge — if below 4 glasses
        if (state.waterGlasses < 4) {
          smartNotifs.push({ icon: '💧', color: 'blue', title: 'Hydration Alert', desc: `Only ${state.waterGlasses} of 8 glasses logged today. LARA recommends staying hydrated throughout the day.`, time: 'Today', category: 'Health Nudge', action: 33 });
        }

        // 4. Sleep reminder — if after 9 PM
        if (hour >= 21) {
          smartNotifs.push({ icon: '🌙', color: 'indigo', title: 'Wind-Down Reminder', desc: `Bedtime target: ${state.sleepBedtime}. Prepare to log your sleep for tonight's rest cycle.`, time: `${hour}:00 PM`, category: 'Sleep', action: 34 });
        }

        // 5. Overdue task alert
        const overdueTasks = state.tasks.filter(t => t.isOverdue && !t.completed);
        if (overdueTasks.length > 0) {
          smartNotifs.push({ icon: '⚠️', color: 'rose', title: `${overdueTasks.length} Overdue Task${overdueTasks.length > 1 ? 's' : ''}`, desc: `"${overdueTasks[0].title}" was due recently and is still pending. Tap to review.`, time: 'Yesterday', category: 'Task Alert', action: 18 });
        }

        // 6. Upcoming meeting (next incomplete meeting task)
        const meetings = state.tasks.filter(t => t.type === 'Meeting' && !t.completed);
        if (meetings.length > 0) {
          smartNotifs.push({ icon: '📅', color: 'indigo', title: `Upcoming: ${meetings[0].title}`, desc: `Scheduled at ${meetings[0].time}. LARA has set a 15-min heads-up for you.`, time: meetings[0].time, category: 'Meeting Alert', action: 18 });
        }

        // 7. Step goal nudge — if below 5000 steps
        if (state.steps < 5000) {
          smartNotifs.push({ icon: '👟', color: 'emerald', title: 'Step Goal Behind', desc: `Only ${state.steps.toLocaleString()} steps so far. You need ${(10000 - state.steps).toLocaleString()} more to hit your daily goal.`, time: 'Today', category: 'Activity', action: 37 });
        }

        // Always show morning summary as first notification
        smartNotifs.unshift({ icon: '☀️', color: 'amber', title: 'Good Morning Brief', desc: `${state.tasks.filter(t => !t.completed).length} tasks pending · ${state.calorieTarget - state.caloriesConsumed} kcal remaining · ${state.waterGlasses}/8 glasses · Sleep: ${state.sleepDuration}h`, time: state.morningSummaryTime, category: 'Daily Brief', action: 17 });

        const colorMap: Record<string, string> = {
          amber: 'border-amber-500/25 bg-amber-500/5 text-amber-400',
          emerald: 'border-emerald-500/25 bg-emerald-500/5 text-emerald-400',
          blue: 'border-blue-500/25 bg-blue-500/5 text-blue-400',
          indigo: 'border-indigo-500/25 bg-indigo-500/5 text-indigo-400',
          rose: 'border-rose-500/25 bg-rose-500/5 text-rose-400',
        };

        return (
          <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-notifications">
            <div className="space-y-3">
              {/* Header */}
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-sm font-bold text-white">Smart Reminders</h2>
                  <p className="text-[9.5px] text-slate-500 font-mono">{smartNotifs.length} active alerts · LARA AI</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${state.masterNotifications ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                  <span className="text-[9px] font-mono text-slate-500">{state.masterNotifications ? 'ON' : 'MUTED'}</span>
                </div>
              </div>

              {/* Notification list — fully dynamic */}
              <div className="space-y-2 pr-0.5">
                {smartNotifs.map((n, idx) => (
                  <div
                    key={idx}
                    onClick={() => n.action && onNavigate(n.action)}
                    className={`p-3 rounded-xl border text-xs space-y-1 cursor-pointer hover:opacity-90 transition-opacity ${colorMap[n.color]}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{n.icon}</span>
                        <div>
                          <p className="font-bold text-white leading-tight">{n.title}</p>
                          <span className="text-[8.5px] font-mono opacity-60 uppercase">{n.category}</span>
                        </div>
                      </div>
                      <span className="text-[8.5px] font-mono opacity-60 shrink-0 ml-2">{n.time}</span>
                    </div>
                    <p className="text-[9.5px] leading-normal opacity-80 pl-7">{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={() => onNavigate(17)} className="w-full py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-xs text-slate-400 font-bold">
              Back to Dashboard
            </button>
          </div>
        );
      })()}

      {/* 24. ALARM SETUP SCREEN */}
      {activeScreenId === 24 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-alarm-setup">
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-white">Set Smart Alarm</h2>

            {/* Simulated scroll time picker */}
            <div className="flex justify-center items-center gap-3 bg-slate-950 p-4 border border-slate-900 rounded-xl font-mono text-xl font-bold">
              <select value={alarmTimeHour} onChange={(e) => setAlarmTimeHour(e.target.value)} className="bg-slate-900 border border-slate-850 rounded px-2 text-center text-white">
                {['05', '06', '07', '08', '09', '10', '11', '12'].map(h => <option key={h} value={h}>{h}</option>)}
              </select>
              <span>:</span>
              <select value={alarmTimeMin} onChange={(e) => setAlarmTimeMin(e.target.value)} className="bg-slate-900 border border-slate-850 rounded px-2 text-center text-white">
                {['00', '15', '30', '42', '45', '50'].map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select value={alarmTimeAmPm} onChange={(e) => setAlarmTimeAmPm(e.target.value)} className="bg-slate-900 border border-slate-850 rounded px-2 text-center text-white">
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>

            {/* Inputs */}
            <div className="space-y-2.5 bg-slate-900/50 p-3 rounded-xl border border-slate-800 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Alarm Label</label>
                <input
                  type="text"
                  value={alarmTitle}
                  onChange={(e) => setAlarmTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-850 rounded px-2 py-1 text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Soundtrack</label>
                  <select value={alarmSound} onChange={(e) => setAlarmSound(e.target.value)} className="w-full bg-slate-900 border border-slate-850 rounded px-2 py-1 text-slate-300">
                    <option value="Cosmic Harmony">Cosmic Harmony</option>
                    <option value="Radiant Waves">Radiant Waves</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Offset (mins prior)</label>
                  <input
                    type="number"
                    value={alarmOffset}
                    onChange={(e) => setAlarmOffset(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-850 rounded px-2 py-1 text-slate-300 text-center font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Test Trigger Helper button */}
            <button
              onClick={() => onNavigate(25)}
              className="w-full py-1.5 bg-indigo-500/10 hover:bg-indigo-500/25 border border-indigo-500/25 text-indigo-400 rounded-lg text-xs font-mono font-bold"
            >
              ⚡ Simulated Live Fire Alarm
            </button>
          </div>

          <div className="flex gap-2">
            <button onClick={() => onNavigate(18)} className="flex-1 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-400 font-bold">
              Cancel
            </button>
            <button
              onClick={() => {
                const newAlarm = {
                  id: `alarm-${Date.now()}`,
                  title: alarmTitle,
                  time: `${alarmTimeHour}:${alarmTimeMin} ${alarmTimeAmPm}`,
                  repeat: 'Weekdays',
                  volume: 80,
                  sound: alarmSound,
                  offsetMinutes: alarmOffset,
                  active: true
                };
                onChangeState(prev => ({
                  ...prev,
                  alarms: [newAlarm, ...prev.alarms]
                }));
                onNavigate(18);
              }}
              className="flex-[2] py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
            >
              Save Alarm
            </button>
          </div>
        </div>
      )}

      {/* 25. FULL-SCREEN ALARM UI */}
      {activeScreenId === 25 && (
        <div className="absolute inset-0 bg-indigo-950 flex flex-col justify-between py-12 p-6 text-center animate-pulse duration-1000" id="screen-alarm-active">
          <div className="space-y-2 mt-8">
            <p className="text-indigo-400 font-mono text-sm tracking-widest uppercase font-extrabold animate-bounce">ALARM TRIGGERED</p>
            <h2 className="text-4xl font-extrabold text-white tracking-tighter font-mono">07:30 AM</h2>
            <h3 className="text-sm font-semibold text-slate-300 px-4 leading-tight">{alarmTitle}</h3>
          </div>

          {/* Sound animation lines */}
          <div className="flex gap-1.5 justify-center">
            <div className="w-1.5 h-10 bg-indigo-400 rounded-full animate-pulse"></div>
            <div className="w-1.5 h-16 bg-indigo-400 rounded-full animate-pulse delay-75"></div>
            <div className="w-1.5 h-12 bg-indigo-400 rounded-full animate-pulse delay-150"></div>
          </div>

          <div className="space-y-4">
            <div className="p-2 bg-indigo-900/40 rounded border border-indigo-800/60 text-[10.5px] text-indigo-300 font-mono">
              🔊 Playing Cosmic Harmony...
            </div>
            
            <div className="grid grid-cols-2 gap-3.5 px-2">
              <button
                onClick={() => {
                  alert('Alarm snoozed for 10 minutes. Will fire again at 07:40 AM.');
                  onNavigate(17);
                }}
                className="py-3 bg-slate-900 hover:bg-slate-850 text-slate-300 rounded-xl text-xs font-bold"
              >
                SNOOZE (10m)
              </button>
              <button
                onClick={() => onNavigate(17)}
                className="py-3 bg-emerald-500 text-slate-950 rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/25"
              >
                STOP ALARM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 26. SMART NOTIFICATION BANNER OVERLAY */}
      {activeScreenId === 26 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-banner-overlay">
          {/* Top banner slider simulation */}
          <div className="bg-slate-900 border border-slate-850 rounded-xl p-3 shadow-2xl space-y-2.5">
            <div className="flex items-center gap-2 text-xs">
              <div className="p-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-white">System Notification Overlay</p>
                <p className="text-[9px] text-slate-500 font-mono">Hydration Tracker</p>
              </div>
            </div>
            <p className="text-[11.5px] text-slate-400 leading-normal">
              You have only logged 3 glasses of water. Keep hydrating to maintain metabolic deficit levels!
            </p>
            <div className="flex gap-2 justify-end text-[10px] pt-1.5 border-t border-slate-850/50">
              <button onClick={() => onNavigate(18)} className="px-2.5 py-1 text-slate-400 hover:text-white">Dismiss</button>
              <button
                onClick={() => {
                  onChangeState(prev => ({ ...prev, waterGlasses: prev.waterGlasses + 1 }));
                  onNavigate(19);
                }}
                className="px-3 py-1 bg-emerald-500 text-slate-950 rounded font-bold"
              >
                Log 1 Glass
              </button>
            </div>
          </div>

          <div className="text-center p-8 text-slate-600 font-mono text-[10px]">
            Banner sliding animation simulation wrapper.
          </div>
        </div>
      )}

      {/* 27. POST-MEETING FOLLOW-UP SCREEN */}
      {activeScreenId === 27 && (
        <div className="flex-1 flex flex-col justify-between py-6 animate-fade-in text-center" id="screen-follow-up">
          <div className="space-y-6 mt-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto text-emerald-400">
              <Calendar className="w-8 h-8" />
            </div>

            <div className="space-y-2 px-2">
              <h3 className="text-base font-bold text-white">Meeting Completed</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your synchronized event <span className="text-emerald-400 font-bold">"Product Design Sync"</span> just ended. Did you complete everything or do you need to reschedule?
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => {
                // Set completed
                onChangeState(prev => ({
                  ...prev,
                  tasks: prev.tasks.map(t => t.title.includes('Review') ? { ...t, completed: true } : t)
                }));
                onNavigate(18);
              }}
              className="w-full py-2.5 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
            >
              Yes, Mark Done ✓
            </button>
            <button
              onClick={() => onNavigate(21)}
              className="w-full py-2.5 bg-slate-900 border border-slate-800 text-slate-300 font-semibold rounded-lg text-xs"
            >
              Not Yet, Reschedule ⏰
            </button>
          </div>
        </div>
      )}

      {/* 28. HOLD VAULT SCREEN */}
      {activeScreenId === 28 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-hold-vault">
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-white">Focus Hold Vault</h2>
              <p className="text-xs text-slate-400 leading-tight">2 alerts were captured and silenced during your workspace focus period.</p>
            </div>

            <div className="space-y-2">
              <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl text-xs space-y-1.5">
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                  <span>HYDRATION NUDGE</span>
                  <span>11:15 AM (Silenced)</span>
                </div>
                <p className="font-bold text-slate-200">Reminder: Drink Water</p>
              </div>

              <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl text-xs space-y-1.5">
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                  <span>MEDICINE REMINDER</span>
                  <span>11:30 AM (Silenced)</span>
                </div>
                <p className="font-bold text-slate-200">Medicine: Multivitamin</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              alert('Releasing held alerts and updating planner list logs...');
              onNavigate(18);
            }}
            className="w-full py-2.5 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
          >
            Release All Vault Alerts
          </button>
        </div>
      )}

      {/* 49. LARA SMART MEETING SCHEDULER WIZARD */}
      {activeScreenId === 49 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in relative min-h-0" id="screen-lara-scheduler">
          {/* Toast Notification */}
          {showSchedToast && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-full text-[10px] font-bold shadow-lg z-[110] flex items-center gap-1.5 animate-bounce">
              <Check className="w-3.5 h-3.5" />
              <span>{schedToastMsg}</span>
            </div>
          )}

          <div className="space-y-4 flex-1 flex flex-col min-h-0 overflow-y-auto pb-4 custom-scrollbar">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-900 pb-2.5 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs font-bold text-white">LARA Smart Scheduler</h2>
                  <p className="text-[9px] text-slate-500 font-mono">Google Calendar Co-Processor</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setSchedStep(1);
                  setSchedRemovedList([]);
                  setSchedUseRecommended(false);
                  onNavigate(18);
                }}
                className="p-1 px-2.5 bg-slate-900 hover:bg-slate-850 rounded border border-slate-800 text-[9px] text-slate-400 cursor-pointer"
              >
                Exit
              </button>
            </div>

            {/* Wizard Steps Progress bar */}
            <div className="grid grid-cols-5 gap-1 bg-slate-900/40 p-1.5 rounded-lg border border-slate-900/80 items-center text-[8.5px] font-mono text-center shrink-0">
              {[
                { s: 1, label: "Setup" },
                { s: 2, label: "Sweep" },
                { s: 3, label: "Review" },
                { s: 4, label: "Create" },
                { s: 5, label: "RSVP" }
              ].map((item) => {
                const isActive = schedStep === item.s;
                const isCompleted = schedStep > item.s;
                return (
                  <div key={item.s} className="flex flex-col items-center gap-1">
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold text-[8px] transition-all duration-300 ${
                      isActive 
                        ? 'bg-indigo-500 text-white ring-4 ring-indigo-500/20 animate-pulse' 
                        : isCompleted 
                        ? 'bg-emerald-500 text-slate-950' 
                        : 'bg-slate-850 text-slate-500'
                    }`}>
                      {isCompleted ? "✓" : item.s}
                    </div>
                    <span className={isActive ? "text-indigo-400 font-bold" : isCompleted ? "text-emerald-400" : "text-slate-500"}>
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* ──── STEP 1: CONFIGURE MEETING DETAILS ──── */}
            {schedStep === 1 && (
              <div className="space-y-3.5 animate-fade-in flex-1">
                <div className="p-3 bg-slate-900/40 border border-slate-850/80 rounded-xl space-y-2.5">
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">Meeting Title</label>
                    <input 
                      type="text" 
                      value={schedTitle} 
                      onChange={e => setSchedTitle(e.target.value)}
                      placeholder="e.g., Product Sync"
                      className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500" 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">Date</label>
                      <input 
                        type="date" 
                        value={schedDate} 
                        onChange={e => setSchedDate(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-200 font-mono focus:outline-none" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">Proposed Time</label>
                      <input 
                        type="time" 
                        value={schedTime} 
                        onChange={e => setSchedTime(e.target.value)}
                        className="w-full px-2 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-200 font-mono focus:outline-none" 
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">Duration</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['15 Minutes', '30 Minutes', '1 Hour'].map(dur => (
                        <button 
                          key={dur}
                          onClick={() => setSchedDuration(dur)}
                          className={`py-1 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                            schedDuration === dur 
                              ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' 
                              : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          {dur}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Participants Management */}
                <div className="p-3 bg-slate-900/40 border border-slate-850/80 rounded-xl space-y-2.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">Participants</label>
                    <span className="text-[9px] text-indigo-400 font-bold">{schedParticipants.length} Added</span>
                  </div>

                  {/* Tag List */}
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-slate-950 rounded-lg border border-slate-900 custom-scrollbar">
                    {schedParticipants.map((email) => (
                      <div key={email} className="flex items-center gap-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 px-2 py-0.5 rounded-full">
                        <span className="truncate max-w-[120px]">{email}</span>
                        <button 
                          onClick={() => {
                            setSchedParticipants(schedParticipants.filter(e => e !== email));
                          }}
                          className="text-[9px] text-slate-500 hover:text-rose-400 font-bold font-mono ml-0.5 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add participant inline */}
                  <div className="flex gap-1.5">
                    <input 
                      type="email"
                      value={schedNewEmail}
                      onChange={e => setSchedNewEmail(e.target.value)}
                      placeholder="Enter email..."
                      className="flex-1 px-2.5 py-1 bg-slate-950 border border-slate-850 rounded-lg text-[11px] text-slate-300 focus:outline-none"
                    />
                    <button 
                      onClick={() => {
                        if (schedNewEmail.trim() && !schedParticipants.includes(schedNewEmail.trim())) {
                          setSchedParticipants([...schedParticipants, schedNewEmail.trim()]);
                          setSchedNewEmail('');
                        }
                      }}
                      className="px-2.5 py-1 bg-indigo-500 text-white font-bold text-[10px] rounded-lg cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSchedStep(2);
                    // Reset simulator responses for step 5
                    setSchedSimulatedResponses({
                      'a@company.com': 'Pending',
                      'b@gmail.com': 'Pending',
                      'c@gmail.com': 'Pending',
                      'd@company.com': 'Pending',
                      'e@gmail.com': 'Pending'
                    });
                  }}
                  className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/10 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  Check Group Availability
                </button>
              </div>
            )}

            {/* ──── STEP 2: SCANNING PARTICIPANTS ──── */}
            {schedStep === 2 && (
              <div className="space-y-4 animate-fade-in py-4 text-center flex-1">
                {/* Loader Animation */}
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-white">Querying Google Calendar...</h3>
                  <p className="text-[10px] text-slate-500 font-mono">Secure Free/Busy API Check Loop</p>
                </div>

                {/* Checking indicators */}
                <div className="bg-slate-900/40 border border-slate-850 p-3 rounded-xl text-left space-y-2">
                  <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                    <span>PARTICIPANT GATEWAY</span>
                    <span>STATUS</span>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900">
                      <span className="text-slate-400">sushmitha@vriksha.ai</span>
                      <span className="text-emerald-400 font-bold font-mono">🟢 Verified ✓</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900">
                      <span className="text-slate-400">a@company.com</span>
                      <span className="text-emerald-400 font-bold font-mono">🟢 Verified ✓</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900">
                      <span className="text-slate-400">b@gmail.com</span>
                      <span className="text-emerald-400 font-bold font-mono">🟢 Verified ✓</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900">
                      <span className="text-slate-400">c@gmail.com</span>
                      <span className="text-emerald-400 font-bold font-mono">🟢 Verified ✓</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900/80">
                      <span className="text-slate-400">d@company.com</span>
                      <span className="text-amber-400 font-bold font-mono animate-pulse">🔒 Uncheckable</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950/40 p-1.5 rounded border border-slate-900/80">
                      <span className="text-slate-400">e@gmail.com</span>
                      <span className="text-amber-400 font-bold font-mono animate-pulse">🚫 Denied</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button 
                    onClick={() => setSchedStep(1)}
                    className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-[10.5px] font-bold text-slate-400 cursor-pointer"
                  >
                    Back
                  </button>
                  <button 
                    onClick={() => setSchedStep(3)}
                    className="flex-1 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-[10.5px] font-bold text-white shadow-lg shadow-indigo-500/10 cursor-pointer"
                  >
                    View Summary
                  </button>
                </div>
              </div>
            )}

            {/* ──── STEP 3: AVAILABILITY SUMMARY & RECOMMENDATIONS ──── */}
            {schedStep === 3 && (
              <div className="space-y-3.5 animate-fade-in flex-1">
                {/* Table of status & reasons */}
                <div className="space-y-1.5">
                  <h3 className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">Availability Status Summary</h3>
                  <div className="bg-slate-900/50 border border-slate-850 rounded-xl overflow-hidden text-[10px]">
                    <div className="grid grid-cols-12 bg-slate-950 p-2 text-slate-500 font-mono font-bold border-b border-slate-900">
                      <span className="col-span-5">Participant</span>
                      <span className="col-span-3 text-center">Status</span>
                      <span className="col-span-4 text-right">Reason</span>
                    </div>

                    <div className="divide-y divide-slate-900">
                      {/* Sushmitha */}
                      <div className="grid grid-cols-12 p-2 items-center">
                        <span className="col-span-5 font-bold text-slate-200">Sushmitha (You)</span>
                        <span className="col-span-3 text-center">
                          <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-bold text-[9px]">🟢 Free</span>
                        </span>
                        <span className="col-span-4 text-right text-slate-400 text-[9px] truncate">Your calendar</span>
                      </div>

                      {/* Participant A */}
                      {schedParticipants.includes('a@company.com') && !schedRemovedList.includes('a@company.com') && (
                        <div className="grid grid-cols-12 p-2 items-center">
                          <span className="col-span-5 font-bold text-slate-200">Participant A</span>
                          <span className="col-span-3 text-center">
                            <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-bold text-[9px]">🟢 Free</span>
                          </span>
                          <span className="col-span-4 text-right text-slate-400 text-[9px] truncate">LARA connected</span>
                        </div>
                      )}

                      {/* Participant B */}
                      {schedParticipants.includes('b@gmail.com') && !schedRemovedList.includes('b@gmail.com') && (
                        <div className="grid grid-cols-12 p-2 items-center bg-rose-500/5">
                          <span className="col-span-5 font-bold text-slate-200 flex flex-col gap-0.5 items-start">
                            <span>Participant B</span>
                            <button 
                              onClick={() => {
                                setSchedRemovedList([...schedRemovedList, 'b@gmail.com']);
                                setSchedToastMsg('Participant B excluded');
                                setShowSchedToast(true);
                                setTimeout(() => setShowSchedToast(false), 2000);
                              }}
                              className="text-[8px] bg-rose-500/20 border border-rose-500/30 text-rose-400 px-1 rounded font-mono font-bold hover:bg-rose-500/30 cursor-pointer scale-90 -ml-1"
                              title="Exclude from meeting"
                            >
                              exclude
                            </button>
                          </span>
                          <span className="col-span-3 text-center">
                            <span className="px-1.5 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded font-bold text-[9px]">🔴 Busy</span>
                          </span>
                          <span className="col-span-4 text-right text-rose-400 text-[9px] truncate">Shared Free/Busy</span>
                        </div>
                      )}

                      {/* Participant C */}
                      {schedParticipants.includes('c@gmail.com') && !schedRemovedList.includes('c@gmail.com') && (
                        <div className="grid grid-cols-12 p-2 items-center">
                          <span className="col-span-5 font-bold text-slate-200">Participant C</span>
                          <span className="col-span-3 text-center">
                            <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-bold text-[9px]">🟢 Free</span>
                          </span>
                          <span className="col-span-4 text-right text-slate-400 text-[9px] truncate">Shared Free/Busy</span>
                        </div>
                      )}

                      {/* Participant D */}
                      {schedParticipants.includes('d@company.com') && !schedRemovedList.includes('d@company.com') && (
                        <div className="grid grid-cols-12 p-2 items-center">
                          <span className="col-span-5 font-bold text-slate-300">Participant D</span>
                          <span className="col-span-3 text-center">
                            <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded font-bold text-[9px]">🔒 Cannot Check</span>
                          </span>
                          <span className="col-span-4 text-right text-slate-400 text-[9px] truncate">Calendar not shared</span>
                        </div>
                      )}

                      {/* Participant E */}
                      {schedParticipants.includes('e@gmail.com') && !schedRemovedList.includes('e@gmail.com') && (
                        <div className="grid grid-cols-12 p-2 items-center">
                          <span className="col-span-5 font-bold text-slate-300">Participant E</span>
                          <span className="col-span-3 text-center">
                            <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded font-bold text-[9px]">🚫 Cannot Check</span>
                          </span>
                          <span className="col-span-4 text-right text-slate-400 text-[9px] truncate">Permission denied</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Analysis Notes / Warnings */}
                {(!schedRemovedList.includes('b@gmail.com') && schedParticipants.includes('b@gmail.com')) ? (
                  <div className="p-2 bg-rose-500/10 border border-rose-500/25 rounded-lg text-[10px] text-rose-400 flex items-start gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                    <div className="leading-tight">
                      <span className="font-bold">Group Conflict:</span> Participant B is busy at {schedTime === '11:00' ? '11:00 AM' : '10:00 AM'}.
                    </div>
                  </div>
                ) : (
                  <div className="p-2 bg-emerald-500/10 border border-emerald-500/25 rounded-lg text-[10px] text-emerald-400 flex items-start gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="leading-tight">
                      <span className="font-bold">Verified calendars are free:</span> No scheduling conflicts detected!
                    </div>
                  </div>
                )}

                {/* LARA Recommendation block */}
                <div className="p-3 bg-indigo-500/10 border border-indigo-500/25 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-indigo-300">
                    <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-wider font-mono">LARA AI recommendation</span>
                  </div>

                  <div className="flex justify-between items-center bg-slate-950/60 p-2 border border-indigo-500/20 rounded-lg">
                    <div className="max-w-[150px]">
                      <p className="text-[11px] font-bold text-white">⭐ Best: 11:00 AM – 11:30 AM</p>
                      <p className="text-[8.5px] text-slate-400 mt-0.5 leading-tight">All active calendars available. 0 conflicts.</p>
                    </div>
                    <button 
                      onClick={() => {
                        setSchedUseRecommended(true);
                        setSchedTime('11:00');
                        setSchedToastMsg('Slot shifted to 11:00 AM!');
                        setShowSchedToast(true);
                        setTimeout(() => setShowSchedToast(false), 2000);
                      }}
                      className={`px-2 py-1 text-[9px] font-bold rounded-md border transition-all cursor-pointer ${
                        schedUseRecommended || schedTime === '11:00'
                          ? 'bg-indigo-500 border-indigo-500 text-white'
                          : 'bg-indigo-950/40 border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/20'
                      }`}
                    >
                      {schedTime === '11:00' ? 'Applied ✓' : 'Apply Slot'}
                    </button>
                  </div>
                </div>

                {/* Selected Meeting Slot Summary */}
                <div className="p-2.5 bg-slate-900 border border-slate-850 rounded-xl text-[10px] space-y-1">
                  <p className="text-slate-500 font-mono uppercase tracking-wider text-[8px]">Selected Meeting Slot</p>
                  <p className="font-bold text-slate-200 flex justify-between">
                    <span>🕒 Time: {schedTime === '11:00' ? '11:00 AM' : '10:00 AM'} ({schedDuration})</span>
                    <span className="text-[9px] font-mono font-medium text-slate-400">{schedDate}</span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => setSchedStep(1)}
                    className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-bold text-slate-400 cursor-pointer"
                  >
                    Back
                  </button>
                  <button 
                    onClick={() => {
                      setSchedStep(4);
                    }}
                    className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-lg text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/10 cursor-pointer"
                  >
                    Confirm & Schedule
                  </button>
                </div>
              </div>
            )}

            {/* ──── STEP 4: CREATING MEETING / DISPATCHING ──── */}
            {schedStep === 4 && (
              <div className="space-y-4 animate-fade-in py-5 text-center flex-1">
                {/* Loader Animation */}
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full animate-ping"></div>
                  <CheckCircle className="w-10 h-10 text-emerald-400" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-white">Scheduling Event...</h3>
                  <p className="text-[10px] text-slate-500 font-mono">Writing Google Calendar and Meet Link</p>
                </div>

                {/* Secure creation process check list */}
                <div className="bg-slate-900/40 border border-slate-850 p-3 rounded-xl text-left space-y-2 text-[10px]">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Locked slot {schedTime === '11:00' ? '11:00 AM' : '10:00 AM'} successfully</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Google Meet Link: meet.google.com/ndz-uewq-vsm</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Registered in sushmitha@vriksha.ai calendar</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Sent invitations to all {schedParticipants.length - schedRemovedList.length} participants</span>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    // Clicks to finalize. This actually adds the meeting to user's real planner task list!
                    const newMeet: TaskItem = {
                      id: `task-meet-${Date.now()}`,
                      title: schedTitle,
                      date: 'Today', // Place under today's planner tab for instant visibility!
                      time: schedTime === '11:00' ? '11:00 AM' : '10:00 AM',
                      type: 'Meeting',
                      notes: `Google Meet link: meet.google.com/ndz-uewq-vsm. Participants: ${schedParticipants.filter(p => !schedRemovedList.includes(p)).join(', ')}`,
                      link: 'meet.google.com/ndz-uewq-vsm',
                      completed: false,
                      postponedCount: 0,
                      isPublic: true
                    };
                    onChangeState(prev => ({ ...prev, tasks: [newMeet, ...prev.tasks] }));
                    setSchedStep(5);
                    // Initialize some simulated RSVPs
                    setSchedSimulatedResponses({
                      'a@company.com': 'Accepted',
                      'b@gmail.com': 'Pending',
                      'c@gmail.com': 'Declined',
                      'd@company.com': 'Maybe',
                      'e@gmail.com': 'Pending'
                    });
                  }}
                  className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-xs font-bold text-white shadow-lg cursor-pointer"
                >
                  Proceed to RSVP Tracker
                </button>
              </div>
            )}

            {/* ──── STEP 5: LIVE RSVP DASHBOARD ──── */}
            {schedStep === 5 && (
              <div className="space-y-3 animate-fade-in flex-1">
                {/* Success Banner */}
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-start gap-2 text-[10px] leading-tight">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <div>
                    <p className="font-bold">✓ Meeting Scheduled Successfully!</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">Google Calendar event registered and synchronized.</p>
                  </div>
                </div>

                {/* Meeting Card Details */}
                <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-xl space-y-1.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-[11px] font-black text-white">{schedTitle}</h4>
                      <p className="text-[8.5px] text-slate-500 font-mono mt-0.5">📅 Date: {schedDate} • 🕒 {schedTime === '11:00' ? '11:00 AM' : '10:00 AM'}</p>
                    </div>
                    <span className="text-[8px] px-1.5 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md font-mono">Meet Active</span>
                  </div>

                  <div className="flex items-center justify-between bg-slate-950 p-1.5 rounded border border-slate-900 text-[9px] font-mono">
                    <span className="text-slate-400 select-all truncate max-w-[130px]">meet.google.com/ndz-uewq-vsm</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard?.writeText("meet.google.com/ndz-uewq-vsm");
                        setSchedToastMsg('Meet URL Copied!');
                        setShowSchedToast(true);
                        setTimeout(() => setShowSchedToast(false), 2000);
                      }}
                      className="text-indigo-400 font-bold hover:text-indigo-300 ml-1.5 shrink-0 cursor-pointer"
                    >
                      Copy URL
                    </button>
                  </div>
                </div>

                {/* RSVP Status Board (Step 8-9) */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <h3 className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">RSVP Responses Tracker</h3>
                    <button 
                      onClick={() => {
                        // Change some responses randomly to represent progress
                        setSchedSimulatedResponses({
                          'a@company.com': 'Accepted',
                          'b@gmail.com': Math.random() > 0.5 ? 'Accepted' : 'Declined',
                          'c@gmail.com': 'Declined',
                          'd@company.com': Math.random() > 0.5 ? 'Accepted' : 'Maybe',
                          'e@gmail.com': 'Accepted'
                        });
                        setSchedToastMsg('RSVPs updated!');
                        setShowSchedToast(true);
                        setTimeout(() => setShowSchedToast(false), 2000);
                      }}
                      className="text-[9px] text-indigo-400 hover:underline font-bold cursor-pointer"
                    >
                      Sync RSVPs ⟳
                    </button>
                  </div>

                  {/* List of responses */}
                  <div className="bg-slate-900/40 border border-slate-850 rounded-xl divide-y divide-slate-900/60 text-[10px]">
                    {/* Sushmitha */}
                    <div className="flex justify-between items-center p-2">
                      <span className="font-semibold text-slate-300">sushmitha@vriksha.ai</span>
                      <span className="text-emerald-400 font-bold font-mono text-[9px]">Accepted ✓</span>
                    </div>

                    {/* A */}
                    {schedParticipants.includes('a@company.com') && (
                      <div className="flex justify-between items-center p-2">
                        <span className="text-slate-400">a@company.com</span>
                        <span className="text-emerald-400 font-bold font-mono text-[9px]">Accepted ✓</span>
                      </div>
                    )}

                    {/* B */}
                    {schedParticipants.includes('b@gmail.com') && !schedRemovedList.includes('b@gmail.com') && (
                      <div className="flex justify-between items-center p-2">
                        <span className="text-slate-400">b@gmail.com</span>
                        <span className={`font-bold font-mono text-[9px] ${
                          schedSimulatedResponses['b@gmail.com'] === 'Accepted' ? 'text-emerald-400' :
                          schedSimulatedResponses['b@gmail.com'] === 'Declined' ? 'text-rose-400' : 'text-amber-500 animate-pulse'
                        }`}>
                          {schedSimulatedResponses['b@gmail.com']} {schedSimulatedResponses['b@gmail.com'] === 'Pending' ? '⏰' : ''}
                        </span>
                      </div>
                    )}

                    {/* C */}
                    {schedParticipants.includes('c@gmail.com') && (
                      <div className="flex justify-between items-center p-2">
                        <span className="text-slate-400">c@gmail.com</span>
                        <span className="text-rose-400 font-bold font-mono text-[9px]">Declined ❌</span>
                      </div>
                    )}

                    {/* D */}
                    {schedParticipants.includes('d@company.com') && (
                      <div className="flex justify-between items-center p-2">
                        <span className="text-slate-400">d@company.com</span>
                        <span className="text-blue-400 font-bold font-mono text-[9px]">Maybe ❓</span>
                      </div>
                    )}

                    {/* E */}
                    {schedParticipants.includes('e@gmail.com') && (
                      <div className="flex justify-between items-center p-2">
                        <span className="text-slate-400">e@gmail.com</span>
                        <span className={`font-bold font-mono text-[9px] ${
                          schedSimulatedResponses['e@gmail.com'] === 'Accepted' ? 'text-emerald-400' : 'text-amber-500 animate-pulse'
                        }`}>
                          {schedSimulatedResponses['e@gmail.com']} {schedSimulatedResponses['e@gmail.com'] === 'Pending' ? '⏰' : '✓'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* RSVP Stats Row */}
                <div className="p-1.5 bg-slate-900 border border-slate-900 rounded-lg text-[8px] font-mono text-slate-500 flex justify-between">
                  <span>Accept: 2</span>
                  <span>Declined: 1</span>
                  <span>Maybe: 1</span>
                  <span>Pending: {
                    (schedParticipants.includes('b@gmail.com') && !schedRemovedList.includes('b@gmail.com') && schedSimulatedResponses['b@gmail.com'] === 'Pending' ? 1 : 0) + 
                    (schedSimulatedResponses['e@gmail.com'] === 'Pending' ? 1 : 0)
                  }</span>
                </div>

                {/* Interactive Controls */}
                <div className="space-y-1.5 pt-1">
                  <button 
                    onClick={() => {
                      setSchedToastMsg('Nudges sent via LARA!');
                      setShowSchedToast(true);
                      setTimeout(() => setShowSchedToast(false), 2000);
                    }}
                    className="w-full py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-300 transition-all cursor-pointer"
                  >
                    🔔 Resend Reminders to Pending
                  </button>

                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        setSchedStep(1);
                        setSchedRemovedList([]);
                        setSchedUseRecommended(false);
                      }}
                      className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-400 transition-all cursor-pointer"
                    >
                      Start Over
                    </button>
                    <button 
                      onClick={() => onNavigate(18)}
                      className="flex-1 py-1.5 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-[10px] font-bold text-white shadow-lg transition-all cursor-pointer"
                    >
                      Go to Planner
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Unified Global Bottom Navigation for Module2to4 */}
      {[17, 18, 19, 46, 47, 49].includes(activeScreenId) && (
        <div className="sticky bottom-[-16px] z-50 bg-slate-950 pt-3 pb-5 -mx-4 px-4 mt-auto border-t border-slate-900 shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
          <div className="grid grid-cols-5 gap-0.5 bg-slate-900/90 border border-slate-800 rounded-xl p-1 text-slate-400">
            <button onClick={() => onNavigate(17)} className={`py-1.5 text-[9px] flex flex-col items-center gap-1 ${activeScreenId === 17 ? 'font-bold text-emerald-400' : 'hover:text-white'}`}>
              <span>Home</span>
            </button>
            <button onClick={() => onNavigate(18)} className={`py-1.5 text-[9px] flex flex-col items-center gap-1 ${activeScreenId === 18 ? 'font-bold text-emerald-400' : 'hover:text-white'}`}>
              <span>Planner</span>
            </button>
            <button onClick={() => onNavigate(19)} className={`py-1.5 text-[9px] flex flex-col items-center gap-1 ${activeScreenId === 19 ? 'font-bold text-emerald-400' : 'hover:text-white'}`}>
              <span>Scanner</span>
            </button>
            <button onClick={() => onNavigate(47)} className={`py-1.5 text-[9px] flex flex-col items-center gap-1 ${activeScreenId === 47 ? 'font-bold text-emerald-400' : 'hover:text-white'}`}>
              <span>Insights</span>
            </button>
            <button onClick={() => onNavigate(46)} className={`py-1.5 text-[9px] flex flex-col items-center gap-1 ${activeScreenId === 46 ? 'font-bold text-emerald-400' : 'hover:text-white'}`}>
              <span>Settings</span>
            </button>
          </div>
        </div>
      )}

      {/* POSTPONE PROMPT MODAL */}
      {showPostponeModal && (() => {
        const task = state.tasks.find(t => t.id === postponeTaskId);
        if (!task) return null;
        return (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-[100] animate-fade-in" id="postpone-modal-container">
            <div className="w-full max-w-[280px] bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-2xl space-y-4" id="postpone-modal-card">
              {/* Header */}
              <div className="space-y-1">
                <h3 className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider font-mono">Postpone Event</h3>
                <p className="text-[12px] font-bold text-slate-100 line-clamp-1">{task.title}</p>
                <p className="text-[9.5px] text-slate-500 font-mono">Current: {task.date} • {task.time}</p>
              </div>

              {/* Conflict Warning */}
              {rescheduleConflict && (
                <div className="p-2.5 bg-rose-500/10 border border-rose-500/25 rounded-lg flex gap-1.5 items-start">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-rose-300">Time Conflict!</p>
                    <p className="text-[9px] text-rose-400/80 mt-0.5 leading-tight">Another task is already scheduled at this slot. Overriding is allowed.</p>
                  </div>
                </div>
              )}

              {/* Form Inputs */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">New Date</label>
                  <input
                    type="date"
                    value={rescheduleDate}
                    onChange={e => { setRescheduleDate(e.target.value); setRescheduleConflict(false); }}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider">New Time</label>
                  <input
                    type="time"
                    value={rescheduleTime}
                    onChange={e => { setRescheduleTime(e.target.value); setRescheduleConflict(false); }}
                    className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>

                {/* Event Visibility toggle within prompt */}
                <div className="flex items-center justify-between p-2 bg-slate-950/40 border border-slate-850/50 rounded-lg">
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-slate-300">Coworker Visibility</p>
                    <p className="text-[8.5px] text-slate-500 font-mono">
                      {rescheduleIsPublic ? '🌐 Public (Busy)' : '🔒 Private'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRescheduleIsPublic(p => !p)}
                    className={`relative w-7 h-4 rounded-full transition-colors ${rescheduleIsPublic ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${rescheduleIsPublic ? 'left-3.5' : 'left-0.5'}`} />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCancelPostpone}
                  className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-400 font-bold rounded-lg text-[10.5px] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPostpone}
                  className="flex-1 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-lg text-[10.5px] transition-colors shadow-md shadow-indigo-500/10"
                >
                  {rescheduleConflict ? 'Override' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
