import { useState, useMemo } from 'react';
import { ScreenConfig, SCREENS_DATA, MODULE_CATEGORIES } from '../types';
import { Search, ChevronDown, ChevronRight, Layers, Smartphone, Sparkles, X } from 'lucide-react';

interface SidebarNavigatorProps {
  activeScreenId: number;
  onSelectScreen: (id: number) => void;
  onCloseMobile?: () => void;
}

export default function SidebarNavigator({ activeScreenId, onSelectScreen, onCloseMobile }: SidebarNavigatorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE": true,
    "MODULE 2: DASHBOARD & DAILY PLANNING": true,
    "MODULE 3: TASK, EVENT & CALENDAR MANAGEMENT": true,
    "MODULE 4: SMART NOTIFICATIONS & ADVANCED ALARMS": true,
    "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH": true,
    "MODULE 6: VOICE ASSISTANT & SMART SEARCH": true,
    "MODULE 7: REPORTS, REVIEWS & SETTINGS": true,
  });

  const toggleModule = (module: string) => {
    setExpandedModules(prev => ({
      ...prev,
      [module]: !prev[module]
    }));
  };

  const filteredScreens = useMemo(() => {
    if (!searchQuery.trim()) return SCREENS_DATA;
    const query = searchQuery.toLowerCase();
    return SCREENS_DATA.filter(screen => 
      screen.id.toString() === query ||
      screen.name.toLowerCase().includes(query) ||
      screen.purpose.toLowerCase().includes(query) ||
      screen.module.toLowerCase().includes(query) ||
      screen.mockup.type.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Group filtered screens by module
  const groupedScreens = useMemo(() => {
    const groups: Record<string, ScreenConfig[]> = {};
    MODULE_CATEGORIES.forEach(mod => {
      groups[mod] = [];
    });
    filteredScreens.forEach(screen => {
      if (groups[screen.module]) {
        groups[screen.module].push(screen);
      } else {
        groups[screen.module] = [screen];
      }
    });
    return groups;
  }, [filteredScreens]);

  // Force expand modules if searching
  const isSearching = searchQuery.trim().length > 0;

  return (
    <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col h-full text-slate-100 font-sans" id="sidebar-nav">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/85">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-lg">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-wide text-white uppercase">LARA Assistant</h1>
              <p className="text-[11px] text-slate-400 font-medium">{SCREENS_DATA.length}-Screen Interactive Flow</p>
            </div>
          </div>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-lg border border-slate-800 cursor-pointer shrink-0"
              title="Close screen list and view phone"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          )}
        </div>
        
        {/* Search */}
        <div className="relative mt-3">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search screens e.g., OTP, alarm..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
          />
        </div>
      </div>

      {/* Screen Count Summary */}
      <div className="px-4 py-2 bg-slate-950/40 border-b border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <span className="flex items-center gap-1"><Layers className="w-3 h-3 text-blue-400" /> 7 Modules</span>
        <span className="flex items-center gap-1"><Smartphone className="w-3 h-3 text-blue-400" /> {filteredScreens.length} / {SCREENS_DATA.length} Screens</span>
      </div>

      {/* Modules List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
        {MODULE_CATEGORIES.map((moduleName) => {
          const screensInModule = groupedScreens[moduleName] || [];
          if (screensInModule.length === 0 && !isSearching) return null;

          const isExpanded = isSearching || !!expandedModules[moduleName];
          const hasActiveChild = screensInModule.some(s => s.id === activeScreenId);

          return (
            <div key={moduleName} className="space-y-1" id={`module-group-${moduleName.replace(/\s+/g, '-').toLowerCase()}`}>
              {/* Module Header Toggle */}
              <button
                onClick={() => toggleModule(moduleName)}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-all cursor-pointer ${
                  hasActiveChild 
                    ? 'bg-slate-800/40 text-blue-400 border border-slate-800/50' 
                    : 'hover:bg-slate-800/30 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {isExpanded ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
                  <span className="text-[11px] font-semibold tracking-wider uppercase truncate">
                    {moduleName.replace("MODULE ", "M")}
                  </span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-950 text-slate-500 font-mono font-bold shrink-0">
                  {screensInModule.length}
                </span>
              </button>

              {/* Screens under this module */}
              {isExpanded && screensInModule.length > 0 && (
                <div className="pl-3.5 pr-1 py-1 space-y-1 border-l border-slate-800/80 ml-3">
                  {screensInModule.map((screen) => {
                    const isActive = screen.id === activeScreenId;
                    return (
                      <button
                        key={screen.id}
                        id={`sidebar-screen-${screen.id}`}
                        onClick={() => onSelectScreen(screen.id)}
                        className={`w-full text-left flex items-start gap-2.5 p-2 rounded-md transition-all text-xs group cursor-pointer ${
                          isActive
                            ? 'bg-blue-600/10 text-blue-400 border border-blue-500/30 font-semibold border-l-4 border-l-blue-500 rounded-l-none rounded-r-md'
                            : 'hover:bg-slate-800/40 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {/* Screen ID badge */}
                        <span className={`font-mono text-[10px] w-5 h-5 shrink-0 rounded-md flex items-center justify-center font-bold transition-colors ${
                          isActive 
                            ? 'bg-blue-500/20 text-blue-400' 
                            : 'bg-slate-950 text-slate-500 group-hover:bg-slate-900 group-hover:text-slate-400'
                        }`}>
                          {screen.id < 10 ? `0${screen.id}` : screen.id}
                        </span>
                        
                        {/* Screen Name */}
                        <div className="leading-tight">
                          <p className="text-[11.5px] truncate font-medium">{screen.name}</p>
                          <p className="text-[9.5px] text-slate-500 truncate mt-0.5 group-hover:text-slate-400 font-mono lowercase">
                            {screen.mockup.type}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {filteredScreens.length === 0 && (
          <div className="text-center py-8 text-slate-500 space-y-2">
            <Layers className="w-8 h-8 mx-auto text-slate-600 opacity-50" />
            <p className="text-xs">No screens matched your query</p>
          </div>
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 bg-slate-950/90 border-t border-slate-800 text-[10px] text-slate-500 font-mono text-center flex items-center justify-between">
        <span>LARA ENGINE v2.4.0</span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
          ACTIVE
        </span>
      </div>
    </aside>
  );
}
