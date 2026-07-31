import { useState } from 'react';
import { GlobalSimulatorState, SCREENS_DATA } from './types';
import SidebarNavigator from './components/SidebarNavigator';
import PhoneSimulator from './components/PhoneSimulator';
import InspectorPanel from './components/InspectorPanel';
import { Sparkles, ArrowLeft, ArrowRight, BookOpen, Smartphone, HelpCircle, Layers, Info } from 'lucide-react';

const DEFAULT_STATE: GlobalSimulatorState = {
  userName: 'Sushmitha',
  userEmail: 'sushmitha@vriksha.ai',
  age: 28,
  gender: 'Female',
  height: 172,
  weight: 68.0,
  profession: 'Working Professional',
  goal: 'Weight Loss',
  activityLevel: 'Lightly Active',
  calorieTarget: 1650,
  caloriesConsumed: 1120,
  waterGlasses: 4,
  steps: 7840,
  pedometerPermission: true,
  sleepBedtime: '11:15 PM',
  sleepWaketime: '06:45 AM',
  sleepDuration: 7.5,
  sleepQuality: 'Good',
  foodAllergies: [],
  foodAllergiesOtherText: '',
  healthConditions: [],
  healthConditionsOtherText: '',
  favoriteIngredients: [],
  favoriteIngredientsOtherText: '',
  dislikedFoods: [],
  dislikedFoodsOtherText: '',
  dietaryStyle: [],
  dietaryStyleOtherText: '',
  promptStatus: {
    foodScannerAllergiesDismissed: false,
    dietCoachConditionsDismissed: false,
    foodScanResultsIngredientsDismissed: false,
    foodDiaryDislikedDismissed: false,
    dietaryStyleDismissed: false,
    scanCount: 0,
    mealLogCount: 1,
  },
  networkStatus: 'Online',
  dndStatus: 'ON',
  googleCalendarSynced: true,
  darkMode: true,
  masterNotifications: true,
  mealLogReminders: true,
  mealLogReminderTime: '01:00 PM',
  mealReminders: [
    { id: 'breakfast', type: 'breakfast', title: 'Breakfast', icon: '🍳', enabled: true, time: '08:00 AM', isCustom: false },
    { id: 'lunch', type: 'lunch', title: 'Lunch', icon: '🍛', enabled: true, time: '01:30 PM', isCustom: false },
    { id: 'snack', type: 'snack', title: 'Snack', icon: '🍎', enabled: true, time: '04:30 PM', isCustom: false },
    { id: 'dinner', type: 'dinner', title: 'Dinner', icon: '🍽️', enabled: true, time: '08:30 PM', isCustom: false },
  ],
  morningSummary: true,
  morningSummaryTime: '08:00 AM',
  eveningSummary: true,
  eveningSummaryTime: '09:00 PM',
  tasks: [
    { id: 'task-1', title: 'Gym Workout Routine', date: 'Today', time: '09:00 AM', type: 'Task', notes: 'Leg day and 20 mins cardio incline walk', completed: true, postponedCount: 0, isPublic: false },
    { id: 'task-2', title: 'Architecture Review zoom sync', date: 'Today', time: '11:00 AM', type: 'Meeting', notes: 'Zoom sync with team on database schematics', link: 'zoom.us/j/123456', completed: false, postponedCount: 0, isPublic: true },
    { id: 'task-3', title: 'Log Lunch meal metrics', date: 'Today', time: '01:15 PM', type: 'Reminder', notes: 'Snap and count caloric deficits', completed: false, postponedCount: 0, isPublic: false },
    { id: 'task-4', title: 'Submit timesheets weekly', date: 'Yesterday', time: '05:00 PM', type: 'Task', notes: 'Corporate log sheets', completed: false, postponedCount: 0, isOverdue: true, isPublic: false }
  ],
  dietLog: [
    { id: 'food-init-1', name: 'Oats with Honey & Banana', calories: 340, protein: 10, carbs: 58, fat: 5, time: '08:30 AM', mealType: 'Breakfast' }
  ],
  alarms: [
    { id: 'alarm-init-1', title: 'Wake Up & Gym!', time: '07:30 AM', repeat: 'Weekdays', volume: 80, sound: 'Cosmic Harmony', offsetMinutes: 42, active: true }
  ],
  recentFoods: [
    { name: 'Oats with Honey & Banana', cal: 340, pro: 10, carb: 58, fat: 5, score: 9.1, sodium: '20mg', calcium: '4%', lastUsed: 'Today', icon: '🥣' }
  ]
};

export default function App() {
  const [activeScreenId, setActiveScreenId] = useState<number>(1);
  const [simulatorState, setSimulatorState] = useState<GlobalSimulatorState>(DEFAULT_STATE);
  const [navigationHistory, setNavigationHistory] = useState<number[]>([1]);
  const [mobileTab, setMobileTab] = useState<'screen' | 'list' | 'inspector'>('screen');

  const handleSelectScreen = (id: number) => {
    setActiveScreenId(id);
    setMobileTab('screen'); // Automatically switch to screen view on mobile
    setNavigationHistory(prev => {
      // Prevent consecutive duplicates
      if (prev[prev.length - 1] === id) return prev;
      return [...prev, id];
    });
  };

  const handleBackHistory = () => {
    if (navigationHistory.length <= 1) return;
    const previousHistory = [...navigationHistory];
    previousHistory.pop(); // remove current
    const previousScreenId = previousHistory[previousHistory.length - 1];
    setNavigationHistory(previousHistory);
    setActiveScreenId(previousScreenId);
  };

  const handleResetState = () => {
    setSimulatorState(DEFAULT_STATE);
    setActiveScreenId(1);
    setNavigationHistory([1]);
  };

  const activeScreen = SCREENS_DATA.find(s => s.id === activeScreenId) || SCREENS_DATA[0];

  return (
    <div className="w-screen h-screen flex flex-col lg:flex-row bg-slate-50 text-slate-900 font-sans overflow-hidden">
      
      {/* Mobile Top View Switcher (Only visible on small/mobile screen viewports < lg) */}
      <div className="lg:hidden bg-slate-900 text-white border-b border-slate-800 px-3 py-2 flex items-center justify-between shrink-0 z-30">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">LARA</span>
        </div>
        
        <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setMobileTab('screen')}
            className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              mobileTab === 'screen' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile Screen</span>
          </button>
          <button
            onClick={() => setMobileTab('list')}
            className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              mobileTab === 'list' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Screens (49)</span>
          </button>
          <button
            onClick={() => setMobileTab('inspector')}
            className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              mobileTab === 'inspector' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Info</span>
          </button>
        </div>
      </div>

      {/* 1. LEFT SIDEBAR: MASTER NAVIGATOR */}
      <div className={`${mobileTab === 'list' ? 'fixed inset-0 z-40 bg-slate-900 lg:relative lg:inset-auto' : 'hidden lg:block'} lg:w-80 shrink-0 h-full`}>
        <SidebarNavigator
          activeScreenId={activeScreenId}
          onSelectScreen={handleSelectScreen}
          onCloseMobile={() => setMobileTab('screen')}
        />
      </div>

      {/* 2. CENTRAL WORKING CANVAS */}
      <main className={`flex-1 flex-col h-full bg-slate-50 relative overflow-hidden ${mobileTab === 'screen' ? 'flex' : 'hidden lg:flex'}`}>
        {/* Top Control Bar */}
        <header className="h-12 lg:h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 lg:px-6 z-10 shrink-0 shadow-xs">
          <div className="flex items-center gap-2 lg:gap-4">
            {/* Mobile drawer quick button */}
            <button
              onClick={() => setMobileTab('list')}
              className="lg:hidden px-2 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer hover:bg-blue-100 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Screens #{activeScreenId}</span>
            </button>

            {/* History navigation */}
            <div className="flex items-center gap-1">
              <button
                onClick={handleBackHistory}
                disabled={navigationHistory.length <= 1}
                className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-30 disabled:hover:text-slate-600 transition-colors cursor-pointer"
                title="Go back to previous screen"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  const maxId = Math.max(...SCREENS_DATA.map(s => s.id));
                  const nextId = Math.min(maxId, activeScreenId + 1);
                  handleSelectScreen(nextId);
                }}
                disabled={activeScreenId >= Math.max(...SCREENS_DATA.map(s => s.id))}
                className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-30 disabled:hover:text-slate-600 transition-colors cursor-pointer"
                title="Go to next screen ID"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            
            {/* Module/Screen Title block */}
            <div className="truncate max-w-[160px] sm:max-w-none">
              <span className="text-[9px] font-mono text-blue-600 font-bold uppercase tracking-wider block leading-none truncate">
                {activeScreen.module}
              </span>
              <h2 className="text-xs sm:text-sm font-semibold text-slate-950 mt-0.5 leading-tight truncate">
                Screen {activeScreen.id < 10 ? `0${activeScreen.id}` : activeScreen.id}: {activeScreen.name}
              </h2>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <span className="text-[10px] font-mono bg-blue-50 border border-blue-100 text-blue-700 px-2.5 py-1 rounded-md font-bold uppercase flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
              Live Simulation Mode
            </span>
          </div>
        </header>

        {/* Device view area with instructions */}
        <div className="flex-1 flex flex-col md:flex-row items-center justify-center p-2 sm:p-4 gap-8 overflow-y-auto custom-scrollbar">
          
          {/* Informational Instruction block */}
          <div className="max-w-[280px] space-y-4 text-xs text-slate-600 font-sans hidden xl:block leading-relaxed" id="dashboard-instructions">
            <div className="space-y-1.5 bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>Flow Guidelines</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">
                Tapping the action buttons inside the phone simulator will transition pages according to the specified UX flow charts.
              </p>
            </div>

            <div className="space-y-1.5 bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>Goal Deficit Rule</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">
                Go to Screen 13-15 to configure physical metrics. Deficit modes are calculated dynamically inside the Metabolic budget cards.
              </p>
            </div>
          </div>

          {/* Core Interactive Device Frame */}
          <PhoneSimulator
            activeScreenId={activeScreenId}
            state={simulatorState}
            onChangeState={setSimulatorState}
            onNavigate={handleSelectScreen}
          />

          {/* Quick tips */}
          <div className="max-w-[280px] space-y-4 text-xs text-slate-600 font-sans hidden xl:block leading-relaxed" id="dashboard-quicktips">
            <div className="space-y-1.5 bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <HelpCircle className="w-4 h-4 text-blue-600" />
                <span>Interactive Highlights</span>
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-500">
                <li><span className="font-semibold text-slate-700">Diet Chat</span>: Type or choose a prompt on Screen 32.</li>
                <li><span className="font-semibold text-slate-700">Water Log</span>: Increment cups on Screen 19 or 33.</li>
                <li><span className="font-semibold text-slate-700">Alarms</span>: Test alarms via live fire trigger on Screen 24.</li>
              </ul>
            </div>
          </div>

        </div>
      </main>

      {/* 3. RIGHT SIDEBAR: DESIGN SYSTEM INSPECTOR */}
      <div className={`${mobileTab === 'inspector' ? 'fixed inset-0 z-40 bg-slate-50 lg:relative lg:inset-auto' : 'hidden lg:block'} lg:w-80 shrink-0 h-full`}>
        <InspectorPanel
          activeScreen={activeScreen}
          state={simulatorState}
          onChangeState={setSimulatorState}
          onSelectScreen={handleSelectScreen}
          onResetState={handleResetState}
          onCloseMobile={() => setMobileTab('screen')}
        />
      </div>

    </div>
  );
}
