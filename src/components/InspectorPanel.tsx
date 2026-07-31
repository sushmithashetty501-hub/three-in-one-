import { ScreenConfig, GlobalSimulatorState } from '../types';
import { Eye, ShieldAlert, Sliders, Settings, Check, RefreshCw, Info, Wifi, WifiOff, Bell, BellOff, X } from 'lucide-react';

interface InspectorPanelProps {
  activeScreen: ScreenConfig;
  state: GlobalSimulatorState;
  onChangeState: (updater: (prev: GlobalSimulatorState) => GlobalSimulatorState) => void;
  onSelectScreen: (id: number) => void;
  onResetState: () => void;
  onCloseMobile?: () => void;
}

export default function InspectorPanel({
  activeScreen,
  state,
  onChangeState,
  onSelectScreen,
  onResetState,
  onCloseMobile
}: InspectorPanelProps) {
  
  // Calculate dynamic BMR and target live in inspector for confirmation
  const computedBMR = Math.round(
    10 * state.weight + 6.25 * state.height - 5 * state.age + (state.gender === 'Female' ? -161 : state.gender === 'Male' ? 5 : -80)
  );
  
  const multiplierMap = {
    'Not Much': 1.2,
    'Lightly Active': 1.375,
    'Moderately Active': 1.55,
    'Very Active': 1.725
  };
  
  const multiplier = multiplierMap[state.activityLevel];
  const maintenanceCal = Math.round(computedBMR * multiplier);
  
  let finalCalorieTarget = maintenanceCal;
  if (state.goal === 'Weight Loss') finalCalorieTarget = maintenanceCal - 500;
  else if (state.goal === 'Weight Gain') finalCalorieTarget = maintenanceCal + 400;

  return (
    <aside className="w-80 bg-slate-50 border-l border-slate-200 flex flex-col h-full text-slate-800 font-sans" id="inspector-panel">
      {/* Tab Header */}
      <div className="flex border-b border-slate-200 bg-white p-3 items-center justify-between">
        <div className="flex items-center gap-1.5 text-slate-800 font-medium text-xs uppercase tracking-wider">
          <Info className="w-4 h-4 text-blue-600" />
          <span>Screen Blueprint</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onResetState}
            title="Reset simulator state to defaults"
            className="p-1 px-2 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-md shadow-xs transition-colors text-[10px] font-mono flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            Reset
          </button>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md border border-slate-200 cursor-pointer"
              title="Close info panel"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Blueprint Contents Scrollable */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-5">
        
        {/* Screen Identity Block */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 text-slate-600 font-bold uppercase">
              Screen ID: {activeScreen.id < 10 ? `0${activeScreen.id}` : activeScreen.id}
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 border border-blue-100 text-blue-600 font-bold">
              {activeScreen.mockup.type.toUpperCase()}
            </span>
          </div>
          <h2 className="text-sm font-semibold text-white leading-snug mt-1.5">{activeScreen.name}</h2>
          <p className="text-[11.5px] text-slate-500 leading-normal">{activeScreen.purpose}</p>
        </div>

        {/* What the User Sees (Visual Elements) */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider">
            <Eye className="w-3.5 h-3.5 text-blue-600" />
            <span>Visual Elements ({activeScreen.sees.length})</span>
          </div>
          <ul className="text-[11px] text-slate-600 bg-white border border-slate-200 shadow-xs rounded-lg p-3 space-y-1.5 list-disc pl-5">
            {activeScreen.sees.map((item, idx) => (
              <li key={idx} className="leading-normal">{item}</li>
            ))}
          </ul>
        </div>

        {/* Special Rules */}
        {activeScreen.specialRules.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Special Rules & Logic</span>
            </div>
            <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-1.5 shadow-xs">
              {activeScreen.specialRules.map((rule, idx) => (
                <div key={idx} className="flex gap-1.5 items-start">
                  <span className="text-amber-600 font-mono mt-0.5">•</span>
                  <p className="leading-normal">{rule}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sandbox State Controller */}
        <div className="space-y-3 pt-2 border-t border-slate-200">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider">
            <Sliders className="w-3.5 h-3.5 text-blue-600" />
            <span>Sandbox State Control</span>
          </div>

          <div className="space-y-2.5 bg-white border border-slate-200 shadow-xs rounded-lg p-3 text-xs">
            {/* User Profile name */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-mono font-bold uppercase">Mock User Name</label>
              <input
                type="text"
                value={state.userName}
                onChange={(e) => onChangeState(prev => ({ ...prev, userName: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-800 focus:outline-none focus:border-blue-500/40 focus:ring-1 focus:ring-blue-500/10 text-[11px]"
              />
            </div>

            {/* Age Weight Height Row */}
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono font-bold uppercase">Age (yrs)</label>
                <input
                  type="number"
                  min="13"
                  max="120"
                  value={state.age}
                  onChange={(e) => onChangeState(prev => ({ ...prev, age: parseInt(e.target.value) || 28 }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-800 text-center text-[11px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono font-bold uppercase">Height (cm)</label>
                <input
                  type="number"
                  min="100"
                  max="250"
                  value={state.height}
                  onChange={(e) => onChangeState(prev => ({ ...prev, height: parseInt(e.target.value) || 172 }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-800 text-center text-[11px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono font-bold uppercase">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  min="30"
                  max="200"
                  value={state.weight}
                  onChange={(e) => onChangeState(prev => ({ ...prev, weight: parseFloat(e.target.value) || 68.0 }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-800 text-center text-[11px]"
                />
              </div>
            </div>

            {/* Calorie Goal Selection */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-mono font-bold uppercase">Active Goal</label>
              <select
                value={state.goal}
                onChange={(e: any) => onChangeState(prev => ({ ...prev, goal: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-800 text-[11px] cursor-pointer"
              >
                <option value="Weight Loss">Weight Loss (Calorie Deficit)</option>
                <option value="Weight Gain">Weight Gain (Calorie Surplus)</option>
                <option value="Yoga">Yoga (Maintenance)</option>
                <option value="General Fitness">General Fitness (Maintenance)</option>
              </select>
            </div>

            {/* Exercise level */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-mono font-bold uppercase">Activity Multiplier</label>
              <select
                value={state.activityLevel}
                onChange={(e: any) => onChangeState(prev => ({ ...prev, activityLevel: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-800 text-[11px] cursor-pointer"
              >
                <option value="Not Much">Not Much (1.2x)</option>
                <option value="Lightly Active">Lightly Active (1.375x)</option>
                <option value="Moderately Active">Moderately Active (1.55x)</option>
                <option value="Very Active">Very Active (1.725x)</option>
              </select>
            </div>

            {/* Calorie Results */}
            <div className="p-2 bg-slate-50 rounded-lg border border-slate-100 font-mono text-[10.5px] space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">BMR Result:</span>
                <span className="text-slate-700">{computedBMR} kcal</span>
              </div>
              <div className="flex justify-between font-bold text-blue-600">
                <span>Computed Target:</span>
                <span>{finalCalorieTarget} kcal</span>
              </div>
            </div>

            {/* Network & DND Toggles */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {/* Network */}
              <button
                onClick={() => onChangeState(prev => ({
                  ...prev,
                  networkStatus: prev.networkStatus === 'Online' ? 'Offline' : 'Online'
                }))}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg border transition-all cursor-pointer ${
                  state.networkStatus === 'Online'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold'
                    : 'bg-rose-50 border-rose-200 text-rose-700 font-semibold'
                }`}
              >
                {state.networkStatus === 'Online' ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                <span className="font-mono text-[10px] font-bold uppercase">{state.networkStatus}</span>
              </button>

              {/* DND focus */}
              <button
                onClick={() => onChangeState(prev => ({
                  ...prev,
                  dndStatus: prev.dndStatus === 'ON' ? 'OFF' : 'ON'
                }))}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg border transition-all cursor-pointer ${
                  state.dndStatus === 'ON'
                    ? 'bg-purple-50 border-purple-200 text-purple-700 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                {state.dndStatus === 'ON' ? <BellOff className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
                <span className="font-mono text-[10px] font-bold uppercase">DND {state.dndStatus}</span>
              </button>
            </div>

            {/* Core Metrics */}
            <div className="grid grid-cols-2 gap-2">
              {/* Water */}
              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-mono font-bold uppercase">Water (cups)</label>
                <div className="flex bg-slate-50 border border-slate-200 rounded-md overflow-hidden">
                  <button
                    onClick={() => onChangeState(prev => ({ ...prev, waterGlasses: Math.max(0, prev.waterGlasses - 1) }))}
                    className="px-2 py-0.5 text-slate-500 hover:text-white font-bold border-r border-slate-200 hover:bg-slate-100 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center py-0.5 font-bold font-mono text-slate-700">{state.waterGlasses}</span>
                  <button
                    onClick={() => onChangeState(prev => ({ ...prev, waterGlasses: prev.waterGlasses + 1 }))}
                    className="px-2 py-0.5 text-slate-500 hover:text-white font-bold border-l border-slate-200 hover:bg-slate-100 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Steps */}
              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-mono font-bold uppercase">Steps Count</label>
                <input
                  type="number"
                  step="500"
                  min="0"
                  max="50000"
                  value={state.steps}
                  onChange={(e) => onChangeState(prev => ({ ...prev, steps: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-0.5 text-slate-700 text-center font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Screen Interactions / Navigation Flow list */}
        <div className="space-y-2 pt-2 border-t border-slate-200">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider">
            <Settings className="w-3.5 h-3.5 text-blue-600" />
            <span>Step Action Simulator</span>
          </div>
          <p className="text-[10px] text-slate-400 italic leading-normal">
            Click these triggers to simulate the flow path defined in the "Actions / Navigation" specification:
          </p>
          <div className="space-y-2 mt-1">
            {activeScreen.actions.map((act, idx) => (
              <button
                key={idx}
                onClick={() => onSelectScreen(act.targetId)}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-300 hover:shadow-xs rounded-lg p-2.5 text-left transition-all text-[11px] group cursor-pointer"
              >
                <div className="flex items-center justify-between font-medium text-slate-800 group-hover:text-blue-600 transition-colors">
                  <span className="truncate">{act.label}</span>
                  <span className="text-[9px] font-mono bg-slate-50 text-slate-400 px-1 rounded font-bold group-hover:text-blue-600 group-hover:bg-blue-50 transition-colors">
                    ID: {act.targetId}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 group-hover:text-slate-600 mt-0.5 leading-snug">
                  {act.description}
                </p>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Screen Inspector Footer */}
      <div className="p-3 bg-white border-t border-slate-200 text-[10px] text-slate-400 font-mono text-center">
        LARA DESIGN PATTERNS COMPLIANT
      </div>
    </aside>
  );
}
