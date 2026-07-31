import { useState, useEffect } from 'react';
import { GlobalSimulatorState, SCREENS_DATA } from '../types';
import PhoneScreensModule1 from './PhoneScreensModule1';
import PhoneScreensModule2to4 from './PhoneScreensModule2to4';
import PhoneScreensModule5to7 from './PhoneScreensModule5to7';
import { Wifi, Battery } from 'lucide-react';

interface PhoneSimulatorProps {
  activeScreenId: number;
  state: GlobalSimulatorState;
  onChangeState: (updater: (prev: GlobalSimulatorState) => GlobalSimulatorState) => void;
  onNavigate: (id: number) => void;
}

export default function PhoneSimulator({
  activeScreenId,
  state,
  onChangeState,
  onNavigate
}: PhoneSimulatorProps) {
  
  // Real-time status bar clock
  const [timeStr, setTimeStr] = useState('09:27');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const mins = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // key 12 hour threshold
      setTimeStr(`${hours}:${mins}`);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const activeScreen = SCREENS_DATA.find(s => s.id === activeScreenId) || SCREENS_DATA[0];

  return (
    <div className="flex flex-col items-center justify-center p-4" id="phone-container-wrapper">
      {/* Smartphone Outer Bezel */}
      <div className="relative w-[285px] h-[585px] bg-slate-900 rounded-[38px] border-4 border-slate-800 shadow-2xl ring-12 ring-slate-950/40 flex flex-col overflow-hidden select-none">
        
        {/* Phone Speaker & Camera Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-b-2xl z-40 flex justify-center items-center gap-1.5">
          <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
          <div className="w-2.5 h-2.5 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center">
            <div className="w-1 h-1 bg-blue-900/40 rounded-full"></div>
          </div>
        </div>

        {/* Dynamic Status Bar */}
        <div className="h-9 bg-slate-950 flex items-end justify-between px-5 pb-1 z-30 font-sans text-[10px] text-slate-400 font-bold tracking-tight">
          {/* Left: Time and active DND icon */}
          <div className="flex items-center gap-1">
            <span>{timeStr}</span>
            {state.dndStatus === 'ON' && (
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" title="Do Not Disturb Active"></span>
            )}
          </div>
          
          {/* Right: Network signals & battery indicators */}
          <div className="flex items-center gap-1.5">
            {state.networkStatus === 'Online' ? (
              <Wifi className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <span className="text-[8px] text-rose-500 font-bold uppercase font-mono bg-rose-500/10 px-1 rounded">No net</span>
            )}
            <span className="text-[8.5px] font-mono font-medium">5G</span>
            <Battery className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </div>

        {/* Dynamic Screen Viewer Wrapper */}
        <div className="flex-1 bg-slate-950 relative overflow-hidden flex flex-col">
          
          {/* Render Screen Segment according to active screen ID */}
          {activeScreenId >= 1 && activeScreenId <= 16 && (
            <PhoneScreensModule1
              activeScreenId={activeScreenId}
              state={state}
              onChangeState={onChangeState}
              onNavigate={onNavigate}
            />
          )}

          {((activeScreenId >= 17 && activeScreenId <= 28) || activeScreenId === 49) && (
            <PhoneScreensModule2to4
              activeScreenId={activeScreenId}
              state={state}
              onChangeState={onChangeState}
              onNavigate={onNavigate}
            />
          )}

          {activeScreenId >= 29 && activeScreenId <= 48 && (
            <PhoneScreensModule5to7
              activeScreenId={activeScreenId}
              state={state}
              onChangeState={onChangeState}
              onNavigate={onNavigate}
            />
          )}

        </div>

        {/* Bottom Smartphone Navigation Pill Home Bar */}
        <div className="h-6 bg-slate-950 flex items-center justify-center z-30 pb-2">
          <div className="w-24 h-1 bg-slate-800 rounded-full"></div>
        </div>

      </div>
    </div>
  );
}
