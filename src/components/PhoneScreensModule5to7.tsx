import React, { useState, useEffect } from 'react';
import { GlobalSimulatorState, DietLogItem, TaskItem, MealReminderItem } from '../types';
import { 
  Sparkles, Camera, ArrowLeft, Plus, Trash2, Heart, Eye, ArrowRight, Phone, MapPin, Map,
  MessageSquare, Sliders, Wifi, Bell, Calendar, User, Footprints, ShieldCheck, Edit3, Check,
  Flame, Dumbbell, CheckCircle, X, LogOut
} from 'lucide-react';

interface ModuleRendererProps {
  activeScreenId: number;
  state: GlobalSimulatorState;
  onChangeState: (updater: (prev: GlobalSimulatorState) => GlobalSimulatorState) => void;
  onNavigate: (id: number) => void;
}

// Reusable Progressive Onboarding Prompt Modal Component
interface OnboardingPromptModalProps {
  stepNumber: number;
  screenTitle: string;
  question: string;
  presets: string[];
  selectedValues: string[];
  otherTextValue: string;
  onSave: (selected: string[], text: string) => void;
  onSkip: () => void;
}

function OnboardingPromptModal({
  stepNumber,
  screenTitle,
  question,
  presets,
  selectedValues,
  otherTextValue,
  onSave,
  onSkip
}: OnboardingPromptModalProps) {
  const [localSelected, setLocalSelected] = useState<string[]>(selectedValues || []);
  const [localText, setLocalText] = useState<string>(otherTextValue || '');

  const isOtherSelected = localSelected.includes('Other');
  const showTextField = isOtherSelected;

  const toggleOption = (opt: string) => {
    let updated = [...localSelected];
    if (updated.includes(opt)) {
      updated = updated.filter(x => x !== opt);
    } else {
      updated.push(opt);
    }
    setLocalSelected(updated);
  };

  return (
    <div className="absolute inset-0 bg-slate-950/92 backdrop-blur-md z-50 p-3.5 flex flex-col justify-center animate-fade-in select-none">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-4 space-y-3 shadow-2xl relative">
        {/* Question Heading */}
        <div className="space-y-1">
          <h3 className="text-xs font-bold text-white leading-snug">{question}</h3>
          <p className="text-[9.5px] text-slate-400">Select options below or choose Other / None to type custom answers.</p>
        </div>

        {/* Option Chips Cloud */}
        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto custom-scrollbar p-0.5">
          {presets.map(opt => {
            const isSel = localSelected.includes(opt);
            const isSpecial = opt === 'Other' || opt === 'None';
            return (
              <button
                key={opt}
                type="button"
                onClick={() => toggleOption(opt)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all border cursor-pointer ${
                  isSel
                    ? isSpecial
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-400/70 ring-1 ring-indigo-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/70 ring-1 ring-emerald-500/30'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700/80 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {isSel ? '✓ ' : ''}{opt}
              </button>
            );
          })}
        </div>

        {/* Dynamic Text Field when 'Other' or 'None' is selected */}
        {showTextField && (
          <div className="space-y-1.5 pt-1.5 border-t border-slate-800/80 animate-fade-in">
            <label className="text-[9.5px] text-indigo-300 font-mono font-bold uppercase flex items-center justify-between">
              <span>{isOtherSelected ? 'Specify Other Answer:' : 'Details / Note (Optional):'}</span>
              <span className="text-[8.5px] text-slate-500 font-normal">Type whatever response you want</span>
            </label>
            <input
              type="text"
              value={localText}
              onChange={e => setLocalText(e.target.value)}
              placeholder={
                isOtherSelected
                  ? "Mention your custom answer here..."
                  : "Type any note or answer details..."
              }
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-indigo-500/50 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-400 shadow-inner"
              autoFocus
            />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onSkip}
            className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-400 font-semibold rounded-lg text-xs transition-colors"
          >
            Skip for Now
          </button>
          <button
            type="button"
            onClick={() => onSave(localSelected, localText)}
            className="flex-[2] py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs transition-all shadow-lg"
          >
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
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

export default function PhoneScreensModule5to7({
  activeScreenId,
  state,
  onChangeState,
  onNavigate
}: ModuleRendererProps) {
  
  // Local states for Scanner and coach
  const [selectedFoodIndex, setSelectedFoodIndex] = useState(0);
  const [customFoodDesc, setCustomFoodDesc] = useState('');
  const [scanning, setScanning] = useState(false);
  const [selectedFoodObj, setSelectedFoodObj] = useState<any>(null);
  
  // Water Tracker
  const [waterCups, setWaterCups] = useState(state.waterGlasses);

  // Chat Coach local state
  const [chatLog, setChatLog] = useState<Array<{ sender: 'user' | 'coach', text: string }>>([
    { sender: 'coach', text: 'Hello! I am LARA, your personal Diet Coach. Send a photo of your food or ask a question.' },
    { sender: 'user', text: 'Can I eat paneer on a weight loss diet?' },
    { sender: 'coach', text: 'Yes, paneer is an excellent protein source for weight loss. Ensure moderate portion limits and prefer low-fat versions to manage fats.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [typing, setTyping] = useState(false);

  // Hotel search wizard
  const [hotelCity, setHotelCity] = useState('Bangalore');
  const [hotelBudget, setHotelBudget] = useState<'Budget' | 'Mid-Range' | 'Luxury'>('Mid-Range');
  const [hotelSelectedId, setHotelSelectedId] = useState(1);

  // Voice setup
  const [spokenPhrase, setSpokenPhrase] = useState('remind me to meet Dr. Sharma tomorrow at 4 PM');
  const [voiceTitle, setVoiceTitle] = useState('Meet Dr. Sharma');
  const [voiceTime, setVoiceTime] = useState('04:00 PM');
  const [voiceDate, setVoiceDate] = useState('Tomorrow');

  // Exercise log form
  const [exType, setExType] = useState('Gym Workout');
  const [exDuration, setExDuration] = useState(45);

  // Progressive Onboarding Modal local state
  const [activePromptStep, setActivePromptStep] = useState<number | null>(null);

  const ALLERGY_PRESETS = ['Peanuts', 'Milk', 'Eggs', 'Shellfish', 'Soy', 'Tree Nuts', 'Wheat', 'Fish', 'Sesame', 'Other'];
  const CONDITION_PRESETS = ['Diabetes', 'High Blood Pressure', 'PCOS', 'Thyroid', 'Heart Disease', 'Cholesterol', 'Asthma', 'Other'];
  const INGREDIENT_PRESETS = ['Paneer', 'Avocado', 'Oats', 'Chicken', 'Eggs', 'Spinach', 'Salmon', 'Mushrooms', 'Berries', 'Other'];
  const DISLIKED_PRESETS = ['Brinjal', 'Bitter Gourd', 'Broccoli', 'Seafood', 'Raw Onions', 'Mushrooms', 'Eggplant', 'Olives', 'Cilantro', 'Other'];
  const DIETARY_PRESETS = ['Vegetarian', 'Vegan', 'Keto', 'Gluten-Free', 'High Protein', 'Jain', 'Low Carb', 'Intermittent Fasting', 'Other'];

  // Health Profile inline editing state inside Settings
  const [editingHealthField, setEditingHealthField] = useState<'allergies' | 'conditions' | 'ingredients' | 'disliked' | 'dietary' | null>(null);
  const [tempHealthSelected, setTempHealthSelected] = useState<string[]>([]);
  const [tempHealthText, setTempHealthText] = useState<string>('');

  const openHealthFieldEditor = (field: 'allergies' | 'conditions' | 'ingredients' | 'disliked' | 'dietary') => {
    setEditingHealthField(field);
    if (field === 'allergies') {
      setTempHealthSelected(state.foodAllergies || []);
      setTempHealthText(state.foodAllergiesOtherText || '');
    } else if (field === 'conditions') {
      setTempHealthSelected(state.healthConditions || []);
      setTempHealthText(state.healthConditionsOtherText || '');
    } else if (field === 'ingredients') {
      setTempHealthSelected(state.favoriteIngredients || []);
      setTempHealthText(state.favoriteIngredientsOtherText || '');
    } else if (field === 'disliked') {
      setTempHealthSelected(state.dislikedFoods || []);
      setTempHealthText(state.dislikedFoodsOtherText || '');
    } else if (field === 'dietary') {
      setTempHealthSelected(state.dietaryStyle || []);
      setTempHealthText(state.dietaryStyleOtherText || '');
    }
  };

  const saveHealthFieldEditor = (field: 'allergies' | 'conditions' | 'ingredients' | 'disliked' | 'dietary') => {
    onChangeState(prev => {
      if (field === 'allergies') {
        return { ...prev, foodAllergies: tempHealthSelected, foodAllergiesOtherText: tempHealthText };
      } else if (field === 'conditions') {
        return { ...prev, healthConditions: tempHealthSelected, healthConditionsOtherText: tempHealthText };
      } else if (field === 'ingredients') {
        return { ...prev, favoriteIngredients: tempHealthSelected, favoriteIngredientsOtherText: tempHealthText };
      } else if (field === 'disliked') {
        return { ...prev, dislikedFoods: tempHealthSelected, dislikedFoodsOtherText: tempHealthText };
      } else if (field === 'dietary') {
        return { ...prev, dietaryStyle: tempHealthSelected, dietaryStyleOtherText: tempHealthText };
      }
      return prev;
    });
    setEditingHealthField(null);
  };

  const toggleTempHealthOption = (opt: string) => {
    if (opt === 'None') {
      setTempHealthSelected(['None']);
      setTempHealthText('');
    } else {
      let updated = tempHealthSelected.filter(x => x !== 'None');
      if (updated.includes(opt)) {
        updated = updated.filter(x => x !== opt);
      } else {
        updated.push(opt);
      }
      setTempHealthSelected(updated);
    }
  };

  const removeItemFromField = (field: 'allergies' | 'conditions' | 'ingredients' | 'disliked' | 'dietary', itemToRemove: string) => {
    onChangeState(prev => {
      if (field === 'allergies') {
        return { ...prev, foodAllergies: (prev.foodAllergies || []).filter(i => i !== itemToRemove) };
      } else if (field === 'conditions') {
        return { ...prev, healthConditions: (prev.healthConditions || []).filter(i => i !== itemToRemove) };
      } else if (field === 'ingredients') {
        return { ...prev, favoriteIngredients: (prev.favoriteIngredients || []).filter(i => i !== itemToRemove) };
      } else if (field === 'disliked') {
        return { ...prev, dislikedFoods: (prev.dislikedFoods || []).filter(i => i !== itemToRemove) };
      } else if (field === 'dietary') {
        return { ...prev, dietaryStyle: (prev.dietaryStyle || []).filter(i => i !== itemToRemove) };
      }
      return prev;
    });
  };

  // Settings panel local states
  const [defaultPublic, setDefaultPublic] = useState(false);
  const [mealLogTimeError, setMealLogTimeError] = useState('');
  const [morningTimeError, setMorningTimeError] = useState('');
  const [eveningTimeError, setEveningTimeError] = useState('');
  const [connectedAccounts, setConnectedAccounts] = useState<string[]>(['sushmitha@gmail.com']);
  const [newAccount, setNewAccount] = useState('');
  const [showAddAccount, setShowAddAccount] = useState(false);

  // Edit Profile Popup Modal state
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [tempProfileName, setTempProfileName] = useState('');
  const [tempProfileProfession, setTempProfileProfession] = useState('');
  const [tempProfileAge, setTempProfileAge] = useState(28);
  const [tempProfileGender, setTempProfileGender] = useState('Female');
  const [tempProfileHeight, setTempProfileHeight] = useState(172);
  const [tempProfileWeight, setTempProfileWeight] = useState(68);
  const [tempProfileGoals, setTempProfileGoals] = useState<string[]>(['Weight Loss']);
  const [tempProfileActivity, setTempProfileActivity] = useState('Lightly Active');

  // Health & Dietary 5 fields in Edit Profile Modal
  const [tempFoodAllergies, setTempFoodAllergies] = useState<string[]>([]);
  const [tempFoodAllergiesText, setTempFoodAllergiesText] = useState('');
  const [tempHealthConditions, setTempHealthConditions] = useState<string[]>([]);
  const [tempHealthConditionsText, setTempHealthConditionsText] = useState('');
  const [tempFavoriteIngredients, setTempFavoriteIngredients] = useState<string[]>([]);
  const [tempFavoriteIngredientsText, setTempFavoriteIngredientsText] = useState('');
  const [tempDislikedFoods, setTempDislikedFoods] = useState<string[]>([]);
  const [tempDislikedFoodsText, setTempDislikedFoodsText] = useState('');
  const [tempDietaryStyle, setTempDietaryStyle] = useState<string[]>([]);
  const [tempDietaryStyleText, setTempDietaryStyleText] = useState('');

  const openEditProfileModal = () => {
    setTempProfileName(state.userName || 'Sushmitha');
    setTempProfileProfession(state.profession || 'Student');
    setTempProfileAge(state.age || 28);
    setTempProfileGender(state.gender || 'Female');
    setTempProfileHeight(state.height || 172);
    setTempProfileWeight(state.weight || 68);
    
    let initialGoals: string[] = [];
    if (state.goals && Array.isArray(state.goals) && state.goals.length > 0) {
      initialGoals = state.goals;
    } else if (state.goal) {
      initialGoals = state.goal.split(',').map(s => s.trim()).filter(Boolean);
    }
    if (initialGoals.length === 0) initialGoals = ['Weight Loss'];
    setTempProfileGoals(initialGoals);

    setTempProfileActivity(state.activityLevel || 'Lightly Active');

    setTempFoodAllergies(state.foodAllergies || []);
    setTempFoodAllergiesText(state.foodAllergiesOtherText || '');
    setTempHealthConditions(state.healthConditions || []);
    setTempHealthConditionsText(state.healthConditionsOtherText || '');
    setTempFavoriteIngredients(state.favoriteIngredients || []);
    setTempFavoriteIngredientsText(state.favoriteIngredientsOtherText || '');
    setTempDislikedFoods(state.dislikedFoods || []);
    setTempDislikedFoodsText(state.dislikedFoodsOtherText || '');
    setTempDietaryStyle(state.dietaryStyle || []);
    setTempDietaryStyleText(state.dietaryStyleOtherText || '');

    setShowEditProfileModal(true);
  };

  const toggleProfileGoal = (goalId: string) => {
    setTempProfileGoals(prev => {
      if (prev.includes(goalId)) {
        if (prev.length === 1) return prev; // keep at least 1 selected goal
        return prev.filter(g => g !== goalId);
      } else {
        return [...prev, goalId];
      }
    });
  };

  const toggleModalPillOption = (
    list: string[], 
    setList: React.Dispatch<React.SetStateAction<string[]>>, 
    opt: string
  ) => {
    let updated = [...list];
    if (updated.includes(opt)) {
      updated = updated.filter(x => x !== opt);
    } else {
      updated.push(opt);
    }
    setList(updated);
  };

  // Calculate modal BMR & TDEE
  let modalBmr = (10 * (tempProfileWeight || 68)) + (6.25 * (tempProfileHeight || 172)) - (5 * (tempProfileAge || 28));
  if (tempProfileGender === 'Male') modalBmr += 5;
  else modalBmr -= 161;

  let modalMult = 1.2;
  if (tempProfileActivity === 'Lightly Active') modalMult = 1.375;
  else if (tempProfileActivity === 'Moderately Active') modalMult = 1.55;
  else if (tempProfileActivity === 'Very Active') modalMult = 1.725;

  let modalTdee = Math.round(modalBmr * modalMult);
  if (tempProfileGoals.includes('Weight Loss')) modalTdee -= 500;
  if (tempProfileGoals.includes('Weight Gain')) modalTdee += 400;

  const modalDailyTarget = Math.max(1200, modalTdee);

  const saveProfileModal = () => {
    const joinedGoals = tempProfileGoals.join(', ');
    onChangeState(prev => ({
      ...prev,
      userName: tempProfileName || 'Sushmitha',
      profession: tempProfileProfession || 'Student',
      age: tempProfileAge || 28,
      gender: tempProfileGender || 'Female',
      height: tempProfileHeight || 172,
      weight: tempProfileWeight || 68,
      goal: joinedGoals || 'Weight Loss',
      goals: tempProfileGoals,
      activityLevel: tempProfileActivity || 'Lightly Active',
      calorieTarget: modalDailyTarget,
      foodAllergies: tempFoodAllergies,
      foodAllergiesOtherText: tempFoodAllergiesText,
      healthConditions: tempHealthConditions,
      healthConditionsOtherText: tempHealthConditionsText,
      favoriteIngredients: tempFavoriteIngredients,
      favoriteIngredientsOtherText: tempFavoriteIngredientsText,
      dislikedFoods: tempDislikedFoods,
      dislikedFoodsOtherText: tempDislikedFoodsText,
      dietaryStyle: tempDietaryStyle,
      dietaryStyleOtherText: tempDietaryStyleText
    }));
    setShowEditProfileModal(false);
  };

  // Custom and Meal Reminders local state
  const [newCustomTitle, setNewCustomTitle] = useState('');
  const [newCustomTime24, setNewCustomTime24] = useState('16:00');
  const [showAddCustomReminder, setShowAddCustomReminder] = useState(false);

  const defaultReminders: MealReminderItem[] = [
    { id: 'breakfast', type: 'breakfast', title: 'Breakfast', icon: '🍳', enabled: true, time: '08:00 AM', isCustom: false },
    { id: 'lunch', type: 'lunch', title: 'Lunch', icon: '🍛', enabled: true, time: '01:30 PM', isCustom: false },
    { id: 'snack', type: 'snack', title: 'Snack', icon: '🍎', enabled: true, time: '04:30 PM', isCustom: false },
    { id: 'dinner', type: 'dinner', title: 'Dinner', icon: '🍽️', enabled: true, time: '08:30 PM', isCustom: false },
  ];

  const currentReminders = (state.mealReminders && state.mealReminders.length > 0) ? state.mealReminders : defaultReminders;

  const handleToggleReminder = (id: string) => {
    onChangeState(prev => {
      const list = (prev.mealReminders && prev.mealReminders.length > 0) ? prev.mealReminders : defaultReminders;
      const updated = list.map(item => item.id === id ? { ...item, enabled: !item.enabled } : item);
      return { ...prev, mealReminders: updated };
    });
  };

  const handleUpdateReminderTime = (id: string, time24h: string) => {
    const time12h = to12h(time24h);
    onChangeState(prev => {
      const list = (prev.mealReminders && prev.mealReminders.length > 0) ? prev.mealReminders : defaultReminders;
      const updated = list.map(item => item.id === id ? { ...item, time: time12h } : item);
      return { ...prev, mealReminders: updated };
    });
  };

  const handleAddCustomReminder = () => {
    if (!newCustomTitle.trim()) return;
    const newItem: MealReminderItem = {
      id: `custom-${Date.now()}`,
      type: 'custom',
      title: newCustomTitle.trim(),
      icon: '⏰',
      enabled: true,
      time: to12h(newCustomTime24),
      isCustom: true
    };
    onChangeState(prev => {
      const list = (prev.mealReminders && prev.mealReminders.length > 0) ? prev.mealReminders : defaultReminders;
      return { ...prev, mealReminders: [...list, newItem] };
    });
    setNewCustomTitle('');
    setShowAddCustomReminder(false);
  };

  const handleDeleteReminder = (id: string) => {
    onChangeState(prev => {
      const list = (prev.mealReminders && prev.mealReminders.length > 0) ? prev.mealReminders : defaultReminders;
      const updated = list.filter(item => item.id !== id);
      return { ...prev, mealReminders: updated };
    });
  };

  const now = new Date();
  const currentTimeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

  const handleMealLogTime = (val: string) => {
    onChangeState(prev => ({ ...prev, mealLogReminderTime: to12h(val) }));
    setMealLogTimeError(val < currentTimeStr ? 'Time already passed today — will apply from tomorrow.' : '');
  };

  const handleMorningSummaryTime = (val: string) => {
    onChangeState(prev => ({ ...prev, morningSummaryTime: to12h(val) }));
    setMorningTimeError(val < currentTimeStr ? 'Time already passed today — will apply from tomorrow.' : '');
  };

  const handleEveningSummaryTime = (val: string) => {
    onChangeState(prev => ({ ...prev, eveningSummaryTime: to12h(val) }));
    setEveningTimeError(val < currentTimeStr ? 'Time already passed today — will apply from tomorrow.' : '');
  };

  const [insightTab, setInsightTab] = useState<'Today' | 'Weekly' | 'Monthly'>('Weekly');

  const POPULAR_FALLBACKS = [
    { name: "Avocado Toast with Egg", cal: 320, pro: 14, carb: 28, fat: 18, score: 9.3, sodium: '150mg', calcium: '6%', icon: "🥑" },
    { name: "Grilled Chicken Salad", cal: 420, pro: 38, carb: 12, fat: 14, score: 9.5, sodium: '310mg', calcium: '8%', icon: "🥗" },
    { name: "Mixed Berry Smoothie", cal: 180, pro: 5, carb: 36, fat: 2, score: 8.8, sodium: '40mg', calcium: '10%', icon: "🥤" },
    { name: "Quinoa Veggie Bowl", cal: 350, pro: 12, carb: 54, fat: 8, score: 9.0, sodium: '240mg', calcium: '6%', icon: "🍲" },
    { name: "Greek Yogurt & Berries", cal: 210, pro: 15, carb: 22, fat: 4, score: 9.4, sodium: '65mg', calcium: '15%', icon: "🥛" },
    { name: "Paneer Butter Masala & 2 Rotis", cal: 580, pro: 22, carb: 65, fat: 24, score: 7.2, sodium: '450mg', calcium: '12%', icon: "🍛" },
    { name: "Oats with Honey & Banana", cal: 340, pro: 10, carb: 58, fat: 5, score: 9.1, sodium: '20mg', calcium: '4%', icon: "🥣" },
    { name: "Chicken Biryani (Portion)", cal: 680, pro: 35, carb: 78, fat: 22, score: 6.4, sodium: '850mg', calcium: '6%', icon: "🍗" },
    { name: "Masala Dosa with Chutney", cal: 410, pro: 8, carb: 62, fat: 12, score: 8.0, sodium: '380mg', calcium: '8%', icon: "🥞" }
  ];

  const getFoodItemByDesc = (desc: string) => {
    const cleanDesc = desc.trim();
    const found = POPULAR_FALLBACKS.find(f => 
      f.name.toLowerCase().includes(cleanDesc.toLowerCase()) ||
      cleanDesc.toLowerCase().includes(f.name.split(' ')[0].toLowerCase())
    );
    if (found) return found;

    const seed = cleanDesc.length;
    const cal = 150 + (seed * 12) % 350;
    const pro = 5 + (seed * 3) % 25;
    const fat = 2 + (seed * 2) % 15;
    const carb = Math.max(10, Math.round((cal - (pro * 4) - (fat * 9)) / 4));
    const score = parseFloat((7.0 + (seed % 25) / 10).toFixed(1));
    const sodium = `${100 + (seed * 15) % 600}mg`;
    const calcium = `${4 + (seed * 2) % 16}%`;

    let icon = "🥗";
    const lower = cleanDesc.toLowerCase();
    if (lower.includes('egg') || lower.includes('omelet')) icon = "🍳";
    else if (lower.includes('shake') || lower.includes('smoothie') || lower.includes('juice') || lower.includes('drink')) icon = "🥤";
    else if (lower.includes('oats') || lower.includes('cereal') || lower.includes('porridge')) icon = "🥣";
    else if (lower.includes('sandwich') || lower.includes('toast') || lower.includes('bread')) icon = "🥪";
    else if (lower.includes('paneer') || lower.includes('curry') || lower.includes('gravy')) icon = "🍛";
    else if (lower.includes('chicken') || lower.includes('meat') || lower.includes('fish') || lower.includes('biryani')) icon = "🍗";
    else if (lower.includes('dosa') || lower.includes('pancake')) icon = "🥞";
    else if (lower.includes('milk') || lower.includes('yogurt')) icon = "🥛";
    else if (lower.includes('rice') || lower.includes('quinoa') || lower.includes('bowl')) icon = "🍲";
    else if (lower.includes('fruit') || lower.includes('apple') || lower.includes('banana') || lower.includes('berry')) icon = "🍎";

    return {
      name: cleanDesc,
      cal,
      pro,
      carb,
      fat,
      score,
      sodium,
      calcium,
      icon
    };
  };

  const userRecentList = state.recentFoods || [];
  const displayFoods = userRecentList.length > 0 ? userRecentList : POPULAR_FALLBACKS.slice(0, 5);
  const activeFood = selectedFoodObj || displayFoods[0] || POPULAR_FALLBACKS[0];

  // Start food scanning timer
  const handleScanTrigger = () => {
    let resolvedFood = activeFood;
    if (customFoodDesc.trim() && customFoodDesc.trim() !== activeFood.name) {
      resolvedFood = getFoodItemByDesc(customFoodDesc);
      setSelectedFoodObj(resolvedFood);
    }
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      onChangeState(prev => ({
        ...prev,
        promptStatus: {
          ...prev.promptStatus,
          scanCount: (prev.promptStatus?.scanCount || 0) + 1
        }
      }));
      onNavigate(30); // results screen
    }, 1800);
  };

  // One tap add helper
  const handleOneTapAdd = (food: any) => {
    const newItem: DietLogItem = {
      id: `food-${Date.now()}`,
      name: food.name,
      calories: food.cal,
      protein: food.pro,
      carbs: food.carb,
      fat: food.fat,
      time: '1:15 PM',
      mealType: food.name.toLowerCase().includes('oats') ? 'Breakfast' : 'Lunch'
    };

    onChangeState(prev => {
      const existingRecent = prev.recentFoods || [];
      const filteredRecent = existingRecent.filter(f => f.name.toLowerCase() !== food.name.toLowerCase());
      
      const newRecentItem = {
        name: food.name,
        cal: food.cal,
        pro: food.pro,
        carb: food.carb,
        fat: food.fat,
        score: food.score || 8.5,
        sodium: food.sodium || '150mg',
        calcium: food.calcium || '5%',
        lastUsed: 'Recently Added',
        icon: food.icon || '🍛'
      };

      const updatedRecent = [newRecentItem, ...filteredRecent].slice(0, 10);

      return {
        ...prev,
        caloriesConsumed: prev.caloriesConsumed + food.cal,
        dietLog: [newItem, ...prev.dietLog],
        recentFoods: updatedRecent
      };
    });

    alert(`✓ Added ${food.name} (${food.cal} kcal) to today's Food Log!`);
  };

  // Add food scan result directly to log state
  const handleAddFoodToLog = () => {
    const newItem: DietLogItem = {
      id: `food-${Date.now()}`,
      name: activeFood.name,
      calories: activeFood.cal,
      protein: activeFood.pro,
      carbs: activeFood.carb,
      fat: activeFood.fat,
      time: '1:15 PM',
      mealType: activeFood.name.toLowerCase().includes('oats') ? 'Breakfast' : 'Lunch'
    };

    onChangeState(prev => {
      const existingRecent = prev.recentFoods || [];
      const filteredRecent = existingRecent.filter(f => f.name.toLowerCase() !== activeFood.name.toLowerCase());
      
      const newRecentItem = {
        name: activeFood.name,
        cal: activeFood.cal,
        pro: activeFood.pro,
        carb: activeFood.carb,
        fat: activeFood.fat,
        score: activeFood.score || 8.5,
        sodium: activeFood.sodium || '150mg',
        calcium: activeFood.calcium || '5%',
        lastUsed: 'Recently Added',
        icon: activeFood.icon || '🍛'
      };

      const updatedRecent = [newRecentItem, ...filteredRecent].slice(0, 10);

      return {
        ...prev,
        caloriesConsumed: prev.caloriesConsumed + activeFood.cal,
        dietLog: [newItem, ...prev.dietLog],
        recentFoods: updatedRecent
      };
    });

    setSelectedFoodObj(null);
    setCustomFoodDesc('');
    onNavigate(31); // food log diary
  };

  // Chat message submission
  const handleSendChatMessage = (textToSend?: string) => {
    const query = textToSend || chatInput;
    if (!query.trim()) return;

    setChatLog(prev => [...prev, { sender: 'user', text: query }]);
    setChatInput('');
    setTyping(true);

    setTimeout(() => {
      let coachResponse = "I have received your query. Please stay on portion guidelines.";
      if (query.toLowerCase().includes('plan') || query.toLowerCase().includes('generate')) {
        coachResponse = "LARA Core Day Diet Plan:\n\nBreakfast (8 AM): 40g Oats with honey + almonds (340 kcal)\nLunch (1 PM): 100g Grilled Paneer + 2 Rotis + salad (520 kcal)\nSnack (4 PM): Green tea + roasted makhana (110 kcal)\nDinner (8 PM): Moong dal khichdi + curd (380 kcal)\n\nCumulative target total: 1350 kcal.";
      } else if (query.toLowerCase().includes('paneer')) {
        coachResponse = "Paneer is rich in casein protein which digests slowly and helps with satiety, preventing overeating. Stick to low-fat cow paneer for calorie deficits.";
      } else if (query.toLowerCase().includes('dinner')) {
        coachResponse = "For dinner, prefer easily digestible warm foods like vegetable soups, dal khichdi, or egg-white scrambles, logged before 8:00 PM.";
      }

      setChatLog(prev => [...prev, { sender: 'coach', text: coachResponse }]);
      setTyping(false);
    }, 1200);
  };

  // Trigger test dial call
  const triggerTelCall = (phone: string) => {
    alert(`Triggering system telephone link: tel:${phone}. Initiating direct dial protocol to Royal Orchid Hotel reservation desk...`);
  };

  return (
    <div className={`w-full h-full bg-slate-950 flex flex-col text-slate-100 font-sans select-none relative custom-scrollbar ${activeScreenId === 30 ? 'overflow-hidden p-3' : 'overflow-y-auto p-4'}`}>
      
      {/* 29. FOOD SCANNER / CAMERA */}
      {activeScreenId === 29 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-camera">
          <div className="flex justify-between items-center px-1">
            <button onClick={() => onNavigate(19)} className="p-1 text-slate-400 hover:text-white">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">AI Lens Viewfinder</span>
            <div className="w-4"></div>
          </div>

          {/* Camera Frame Viewport */}
          <div className="relative aspect-[4/3] bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden mt-3 mb-2.5 flex items-center justify-center shrink-0">
            {/* Holographic scanner grid lines overlay */}
            <div className="absolute inset-x-4 h-0.5 bg-emerald-500/30 animate-pulse top-1/2"></div>

            {scanning ? (
              <div className="text-center space-y-2 animate-pulse">
                <Camera className="w-10 h-10 text-emerald-400 mx-auto animate-spin" />
                <p className="text-xs font-mono text-emerald-400 font-bold">Analyzing composition...</p>
              </div>
            ) : (
              <div className="text-center p-4 space-y-1.5">
                <Camera className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-[10px] text-slate-500 font-medium px-4">Place your meal inside the camera viewfinder</p>
                <div className="bg-slate-950/80 border border-slate-800/80 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 max-w-[200px]">
                  <span className="text-[11px] shrink-0">{activeFood.icon || '🍛'}</span>
                  <p className="text-[9.5px] font-mono text-slate-400 truncate font-bold uppercase">
                    {activeFood.name}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Recently Used Foods or Popular Healthy Fallback Section */}
          <div className="space-y-1.5 shrink-0" id="recent-used-foods-container">
            <div className="flex justify-between items-center px-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                {userRecentList.length > 0 ? "Recently Used Foods" : "Popular Healthy Suggestions"}
              </span>
              {userRecentList.length > 0 && (
                <span className="text-[7.5px] font-mono font-bold px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 rounded-full uppercase">
                  Personalized
                </span>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto py-1 pr-1 custom-scrollbar">
              {displayFoods.map((f: any, idx: number) => {
                const isSelected = activeFood.name === f.name;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setSelectedFoodObj(f);
                      setCustomFoodDesc(f.name);
                    }}
                    className={`shrink-0 w-[112px] p-2 bg-slate-900 border rounded-xl flex flex-col justify-between cursor-pointer hover:border-slate-700 transition-all relative ${
                      isSelected 
                        ? 'border-emerald-500 bg-slate-900/90 shadow-[0_0_12px_rgba(16,185,129,0.1)]' 
                        : 'border-slate-800'
                    }`}
                  >
                    {/* One-tap Add button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOneTapAdd(f);
                      }}
                      title="Add instantly"
                      className="absolute top-1.5 right-1.5 w-4.5 h-4.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-full flex items-center justify-center font-bold text-[10px] shadow transition-colors cursor-pointer"
                    >
                      +
                    </button>

                    {/* Food Emoji */}
                    <div className="text-xl mb-1 mt-0.5">{f.icon || '🍛'}</div>

                    {/* Title & Stats */}
                    <div className="space-y-1">
                      <p className="text-[9px] font-bold text-slate-200 leading-tight line-clamp-2 h-6">
                        {f.name}
                      </p>
                      <div className="flex justify-between text-[8px] font-mono text-slate-500 leading-none">
                        <span>{f.cal} cal</span>
                        <span className={`font-semibold ${f.lastUsed ? 'text-emerald-400/80' : 'text-slate-600'}`}>
                          {f.lastUsed ? 'Recent' : 'Suggest'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 pt-0.5">
            {/* Optional text input */}
            <input
              type="text"
              placeholder="Describe food (optional) e.g., paneer butter masala"
              value={customFoodDesc}
              onChange={(e) => setCustomFoodDesc(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-300 placeholder-slate-600 focus:outline-none"
            />

            <div className="flex gap-2">
              <button
                onClick={() => handleScanTrigger()}
                className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs shadow-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-slate-950" />
                Capture Photo
              </button>
              <button
                onClick={() => {
                  const randomFood = displayFoods[Math.floor(Math.random() * displayFoods.length)] || POPULAR_FALLBACKS[0];
                  setSelectedFoodObj(randomFood);
                  setCustomFoodDesc(randomFood.name);
                  setTimeout(() => {
                    handleScanTrigger();
                  }, 100);
                }}
                className="py-2 px-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 font-semibold rounded-lg text-xs cursor-pointer transition-colors"
              >
                Upload Gallery
              </button>
            </div>
          </div>

          {/* Step 1 Onboarding Modal: Food Allergies */}
          {(activePromptStep === 1 || (!state.promptStatus?.foodScannerAllergiesDismissed && activePromptStep === null)) && (
            <OnboardingPromptModal
              stepNumber={1}
              screenTitle="Screen 29 – Food Scanner"
              question="Want better recommendations? Tell us about any food allergies."
              presets={ALLERGY_PRESETS}
              selectedValues={state.foodAllergies || []}
              otherTextValue={state.foodAllergiesOtherText || ''}
              onSave={(sel, txt) => {
                onChangeState(prev => ({
                  ...prev,
                  foodAllergies: sel,
                  foodAllergiesOtherText: txt,
                  promptStatus: { ...prev.promptStatus, foodScannerAllergiesDismissed: true }
                }));
                setActivePromptStep(null);
              }}
              onSkip={() => {
                onChangeState(prev => ({
                  ...prev,
                  promptStatus: { ...prev.promptStatus, foodScannerAllergiesDismissed: true }
                }));
                setActivePromptStep(null);
              }}
            />
          )}
        </div>
      )}

      {/* 30. FOOD SCAN RESULTS SCREEN */}
      {activeScreenId === 30 && (
        <div className="flex-1 flex flex-col justify-between py-1 animate-fade-in" id="screen-scan-results">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Scan Complete</span>
              <span className="text-[9.5px] font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                Score: {activeFood.score}
              </span>
            </div>

            <div className="space-y-0.5">
              <h2 className="text-xs font-bold text-white leading-tight">{activeFood.name}</h2>
              <p className="text-[9.5px] text-slate-400 font-sans leading-none">Portion: Standard Single Serving</p>
            </div>

            {/* Nutrients summaries */}
            <div className="grid grid-cols-4 gap-1 text-center font-mono text-[10px]">
              <div className="bg-slate-900 p-1 rounded border border-slate-850">
                <span className="text-[8px] text-slate-500 block">KCAL</span>
                <p className="font-extrabold text-white mt-0.5">{activeFood.cal}</p>
              </div>
              <div className="bg-slate-900 p-1 rounded border border-slate-850">
                <span className="text-[8px] text-slate-500 block">PRO</span>
                <p className="font-extrabold text-emerald-400 mt-0.5">{activeFood.pro}g</p>
              </div>
              <div className="bg-slate-900 p-1 rounded border border-slate-850">
                <span className="text-[8px] text-slate-500 block">CARB</span>
                <p className="font-extrabold text-slate-300 mt-0.5">{activeFood.carb}g</p>
              </div>
              <div className="bg-slate-900 p-1 rounded border border-slate-850">
                <span className="text-[8px] text-slate-500 block">FAT</span>
                <p className="font-extrabold text-orange-400 mt-0.5">{activeFood.fat}g</p>
              </div>
            </div>

            {/* Micro details */}
            <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-800 text-[10px] space-y-1 font-mono">
              <div className="flex justify-between leading-none">
                <span className="text-slate-500">Sodium Count:</span>
                <span className="text-slate-300">{activeFood.sodium}</span>
              </div>
              <div className="flex justify-between leading-none">
                <span className="text-slate-500">Calcium % DV:</span>
                <span className="text-slate-300">{activeFood.calcium}</span>
              </div>
            </div>

            {/* Diet Coach advice text card */}
            <div className="bg-emerald-500/5 p-2 rounded-lg border border-emerald-500/10 space-y-1">
              <div className="flex items-center gap-1 text-emerald-400 font-semibold text-[10px] uppercase tracking-wider">
                <Heart className="w-3 h-3" />
                <span>Coach Advice</span>
              </div>
              <ul className="text-[9.5px] text-slate-400 list-disc pl-3.5 space-y-0.5">
                <li>Control gravy volumes to manage sugars.</li>
                <li>Add cucumber salad for dietary fiber.</li>
                <li>Drink 2 cups of water after 45 mins.</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-1.5 pt-1">
            <button
              onClick={() => onNavigate(29)}
              className="flex-1 py-1.5 bg-slate-900 border border-slate-800 text-slate-400 font-bold rounded-lg text-[10.5px]"
            >
              Re-scan 🔄
            </button>
            <button
              onClick={() => handleAddFoodToLog()}
              className="flex-[2] py-1.5 bg-emerald-500 text-slate-950 font-bold rounded-lg text-[10.5px]"
            >
              Add to Today's Log ✓
            </button>
          </div>

          {/* Step 3 Onboarding Modal: Favorite Ingredients */}
          {(activePromptStep === 3 || (!state.promptStatus?.foodScanResultsIngredientsDismissed && (state.promptStatus?.scanCount || 0) >= 2 && activePromptStep === null)) && (
            <OnboardingPromptModal
              stepNumber={3}
              screenTitle="Screen 30 – Food Scan Results"
              question="Tell us your favorite ingredients so we can suggest recipes you'll love."
              presets={INGREDIENT_PRESETS}
              selectedValues={state.favoriteIngredients || []}
              otherTextValue={state.favoriteIngredientsOtherText || ''}
              onSave={(sel, txt) => {
                onChangeState(prev => ({
                  ...prev,
                  favoriteIngredients: sel,
                  favoriteIngredientsOtherText: txt,
                  promptStatus: { ...prev.promptStatus, foodScanResultsIngredientsDismissed: true }
                }));
                setActivePromptStep(null);
              }}
              onSkip={() => {
                onChangeState(prev => ({
                  ...prev,
                  promptStatus: { ...prev.promptStatus, foodScanResultsIngredientsDismissed: true }
                }));
                setActivePromptStep(null);
              }}
            />
          )}
        </div>
      )}

      {/* 31. FOOD DIARY LOG */}
      {activeScreenId === 31 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-food-diary">
          <div className="space-y-3.5">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-sm font-bold text-white">Nutrition Diary</h2>
                <p className="text-[9.5px] text-slate-500 font-mono">Date: Today, July 7th</p>
              </div>
              <button onClick={() => onNavigate(32)} className="text-[10px] text-emerald-400 hover:underline">Coach Chat</button>
            </div>

            {/* Summation box */}
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 font-mono text-center text-xs flex justify-between">
              <div>
                <span className="text-[9px] text-slate-500 font-bold">TARGET BUDGET</span>
                <p className="font-extrabold text-slate-300 mt-0.5">{state.calorieTarget} kcal</p>
              </div>
              <div className="border-l border-slate-800 px-4">
                <span className="text-[9px] text-slate-500 font-bold">LOGGED INTAKE</span>
                <p className="font-extrabold text-emerald-400 mt-0.5">{state.caloriesConsumed} kcal</p>
              </div>
              <div>
                <span className="text-[9px] text-slate-500 font-bold">REMAINING</span>
                <p className="font-extrabold text-slate-100 mt-0.5">{state.calorieTarget - state.caloriesConsumed} kcal</p>
              </div>
            </div>

            {/* List meal diaries */}
            <div className="space-y-2 max-h-[180px] overflow-y-auto custom-scrollbar pr-1">
              {/* breakfast */}
              <div className="p-2.5 bg-slate-900/60 border border-slate-850 rounded-xl">
                <p className="text-[9px] font-mono text-slate-500 font-bold uppercase">Breakfast (8:30 AM)</p>
                <div className="flex justify-between text-xs text-slate-300 font-semibold mt-1">
                  <span>Oats with Honey & Banana</span>
                  <span>340 kcal</span>
                </div>
              </div>

              {/* Lunch */}
              {state.dietLog.map((f) => (
                <div key={f.id} className="p-2.5 bg-slate-900 border border-slate-850 rounded-xl space-y-1">
                  <div className="flex justify-between text-[9px] font-mono text-slate-500">
                    <span className="font-bold uppercase">{f.mealType} ({f.time})</span>
                    <button
                      onClick={() => {
                        onChangeState(prev => ({
                          ...prev,
                          caloriesConsumed: Math.max(0, prev.caloriesConsumed - f.calories),
                          dietLog: prev.dietLog.filter(x => x.id !== f.id)
                        }));
                      }}
                      className="text-rose-400 hover:text-rose-200"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="flex justify-between text-xs text-slate-200 font-semibold">
                    <span>{f.name}</span>
                    <span>{f.calories} kcal</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              onClick={() => onNavigate(29)}
              className="w-full py-1.5 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs text-center"
            >
              Add Food Segment
            </button>
            <button onClick={() => onNavigate(19)} className="w-full py-1 text-slate-500 hover:text-slate-300 text-xs font-semibold">
              Back to Health Home
            </button>
          </div>

          {/* Step 4 Onboarding Modal: Disliked Foods */}
          {(activePromptStep === 4 || (!state.promptStatus?.foodDiaryDislikedDismissed && activePromptStep === null)) && (
            <OnboardingPromptModal
              stepNumber={4}
              screenTitle="Screen 31 – Food Diary"
              question="Any foods you absolutely don't like? We'll avoid suggesting them."
              presets={DISLIKED_PRESETS}
              selectedValues={state.dislikedFoods || []}
              otherTextValue={state.dislikedFoodsOtherText || ''}
              onSave={(sel, txt) => {
                onChangeState(prev => ({
                  ...prev,
                  dislikedFoods: sel,
                  dislikedFoodsOtherText: txt,
                  promptStatus: { ...prev.promptStatus, foodDiaryDislikedDismissed: true }
                }));
                setActivePromptStep(null);
              }}
              onSkip={() => {
                onChangeState(prev => ({
                  ...prev,
                  promptStatus: { ...prev.promptStatus, foodDiaryDislikedDismissed: true }
                }));
                setActivePromptStep(null);
              }}
            />
          )}
        </div>
      )}

      {/* 32. PERSONAL CHAT COACH */}
      {activeScreenId === 32 && (
        <div className="flex-1 flex flex-col justify-between py-1 animate-fade-in" id="screen-chat-coach">
          <div className="space-y-2">
            <div className="flex items-center gap-1">
              <button onClick={() => onNavigate(19)} className="p-1 text-slate-400 hover:text-white">
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">AI Diet Companion</span>
            </div>

            {/* Chat feed */}
            <div className="bg-slate-900/30 border border-slate-900 rounded-xl p-2.5 h-[180px] overflow-y-auto custom-scrollbar space-y-2 text-[10.5px]">
              {chatLog.map((m, idx) => (
                <div key={idx} className={`max-w-[85%] p-2 rounded-lg leading-normal ${
                  m.sender === 'user' 
                    ? 'ml-auto bg-slate-800 text-slate-100 rounded-tr-none' 
                    : 'bg-emerald-500/5 text-slate-300 border border-emerald-500/10 rounded-tl-none whitespace-pre-wrap'
                }`}>
                  {m.text}
                </div>
              ))}
              {typing && (
                <div className="p-2 text-slate-500 italic font-mono text-[9.5px]">
                  LARA is typing meal suggestions...
                </div>
              )}
            </div>

            {/* Quick Prompts */}
            <div className="flex gap-1.5 overflow-x-auto py-1 custom-scrollbar">
              <button
                onClick={() => handleSendChatMessage('Generate Full Day Diet Plan')}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-full text-[9.5px] text-slate-400 shrink-0 font-semibold"
              >
                Generate Diet Plan
              </button>
              <button
                onClick={() => handleSendChatMessage('Suggest low-calorie dinner options')}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-full text-[9.5px] text-slate-400 shrink-0 font-semibold"
              >
                Low-cal Dinner ideas
              </button>
            </div>
          </div>

          {/* Form input messaging */}
          <div className="flex gap-1.5 pt-2 border-t border-slate-900">
            <input
              type="text"
              placeholder="Ask coach on localized recipes..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
              className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={() => handleSendChatMessage()}
              className="px-3 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
            >
              Send
            </button>
          </div>

          {/* Step 2 Onboarding Modal: Health Conditions */}
          {(activePromptStep === 2 || (!state.promptStatus?.dietCoachConditionsDismissed && activePromptStep === null)) && (
            <OnboardingPromptModal
              stepNumber={2}
              screenTitle="Screen 32 – AI Diet Coach"
              question="Do you have any health conditions I should know about?"
              presets={CONDITION_PRESETS}
              selectedValues={state.healthConditions || []}
              otherTextValue={state.healthConditionsOtherText || ''}
              onSave={(sel, txt) => {
                onChangeState(prev => ({
                  ...prev,
                  healthConditions: sel,
                  healthConditionsOtherText: txt,
                  promptStatus: { ...prev.promptStatus, dietCoachConditionsDismissed: true }
                }));
                setActivePromptStep(null);
              }}
              onSkip={() => {
                onChangeState(prev => ({
                  ...prev,
                  promptStatus: { ...prev.promptStatus, dietCoachConditionsDismissed: true }
                }));
                setActivePromptStep(null);
              }}
            />
          )}
        </div>
      )}

      {/* 33. WATER INTAKE TRACKER */}
      {activeScreenId === 33 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in text-center" id="screen-water">
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <button onClick={() => onNavigate(19)} className="p-1 text-slate-400 hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Hydration Track Log</span>
              <div className="w-4"></div>
            </div>

            {/* Central Cup Gauge */}
            <div className="relative w-28 h-36 border-4 border-slate-800 border-t-transparent rounded-b-3xl mx-auto overflow-hidden bg-slate-950 shadow-inner flex flex-col justify-end">
              {/* Dynamic water level fluid height */}
              <div 
                className="w-full bg-emerald-500/20 border-t-2 border-emerald-400 transition-all duration-500"
                style={{ height: `${Math.min(100, (state.waterGlasses / 8) * 100)}%` }}
              >
                <span className="text-[10px] text-emerald-400 font-mono font-bold block py-2">{Math.round((state.waterGlasses / 8) * 100)}%</span>
              </div>
            </div>

            <div className="space-y-1 px-4">
              <h3 className="text-sm font-bold text-white">{state.waterGlasses} / 8 Glasses Logged</h3>
              <p className="text-[10px] text-slate-500 leading-normal">
                Hydration Nudge sends alerts every 2 hours if daily consumption falls below progressive target rates.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onChangeState(prev => ({ ...prev, waterGlasses: Math.max(0, prev.waterGlasses - 1) }))}
                className="py-2 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg text-xs font-bold"
              >
                - Glass
              </button>
              <button
                onClick={() => onChangeState(prev => ({ ...prev, waterGlasses: prev.waterGlasses + 1 }))}
                className="py-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-bold"
              >
                + Glass
              </button>
            </div>
            <button onClick={() => onNavigate(19)} className="text-slate-500 hover:text-slate-300 text-xs font-semibold">
              Back to Health Dashboard
            </button>
          </div>
        </div>
      )}

      {/* 34. SLEEP TRACKING */}
      {activeScreenId === 34 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in text-center" id="screen-sleep">
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <button onClick={() => onNavigate(19)} className="p-1 text-slate-400 hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Sleep Tracking</span>
              <div className="w-4"></div>
            </div>

            {/* Simulated Dials clock */}
            <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl space-y-3">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[9px] text-slate-500 font-mono">BEDTIME</span>
                  <p className="text-white font-bold font-mono mt-1">{state.sleepBedtime}</p>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-mono">WAKETIME</span>
                  <p className="text-white font-bold font-mono mt-1">{state.sleepWaketime}</p>
                </div>
              </div>
              
              <div className="border-t border-slate-800 pt-3">
                <span className="text-[9.5px] text-slate-500 font-mono">CALCULATED SLEEP HOURS</span>
                <p className="text-lg font-extrabold text-white font-mono mt-1">7.5 Hours</p>
                <span className="text-[9px] font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-full mt-2 inline-block">
                  Good Quality (🟢)
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate(19)}
            className="w-full py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
          >
            Save Sleep Log
          </button>
        </div>
      )}

      {/* 35. BODY WEIGHT PROGRESS */}
      {activeScreenId === 35 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in text-center" id="screen-weight-tracker">
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <button onClick={() => onNavigate(19)} className="p-1 text-slate-400 hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Weight Tracker</span>
              <div className="w-4"></div>
            </div>

            <div className="space-y-2 bg-slate-900 border border-slate-850 p-4 rounded-xl">
              <span className="text-[10px] text-slate-500 font-mono">LOG CURRENT WEIGHT</span>
              <div className="flex justify-center items-center gap-1 text-lg font-extrabold text-white font-mono">
                <input
                  type="number"
                  step="0.1"
                  value={state.weight}
                  onChange={(e) => onChangeState(prev => ({ ...prev, weight: parseFloat(e.target.value) || 68.0 }))}
                  className="w-20 bg-slate-950 border border-slate-800 rounded px-2 text-center text-white"
                />
                <span>kg</span>
              </div>
              <p className="text-[9px] text-slate-500 leading-normal">
                Trend: Weight trending down ↓ (-0.4kg this week)
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate(19)}
            className="w-full py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
          >
            Save Weight Log
          </button>
        </div>
      )}

      {/* 36. EXERCISE LOG SCREEN */}
      {activeScreenId === 36 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-exercise">
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <button onClick={() => onNavigate(19)} className="p-1 text-slate-400 hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Exercise Workouts Log</span>
              <div className="w-4"></div>
            </div>

            <div className="space-y-3 bg-slate-900 border border-slate-850 p-4 rounded-xl text-xs">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Workout Activity</label>
                <select value={exType} onChange={(e) => setExType(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200">
                  <option value="Gym Workout">Gym Workout (Deficit surplus adjusted)</option>
                  <option value="Yoga Session">Yoga Session</option>
                  <option value="HIIT Cardio">HIIT Cardio Burn</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Duration (minutes)</label>
                <input
                  type="number"
                  value={exDuration}
                  onChange={(e) => setExDuration(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-0.5 text-slate-200 text-center font-mono"
                />
              </div>

              <div className="p-2 bg-slate-950 rounded text-center text-emerald-400 font-mono text-[10.5px]">
                Calculated Energy Burn: -320 kcal
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              // Add exercise calories offset
              onChangeState(prev => ({
                ...prev,
                calorieTarget: prev.calorieTarget + 320 // Calorie Allowance Adjustment rule
              }));
              onNavigate(19);
            }}
            className="w-full py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
          >
            Save Exercise
          </button>
        </div>
      )}

      {/* 37. STEP COUNTER */}
      {activeScreenId === 37 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in text-center" id="screen-step-counter">
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <button onClick={() => onNavigate(19)} className="p-1 text-slate-400 hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Pedometer Steps</span>
              <div className="w-4"></div>
            </div>

            <div className="relative w-32 h-32 rounded-full border-4 border-slate-800 border-t-emerald-400 flex flex-col items-center justify-center mx-auto shadow shadow-emerald-500/5">
              <Footprints className="w-6 h-6 text-emerald-400 mb-1" />
              <p className="text-lg font-extrabold text-white font-mono leading-none">{state.steps}</p>
              <span className="text-[9px] text-slate-500 font-mono mt-1">/ 10,000 steps</span>
            </div>

            <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl text-xs space-y-1">
              <p className="text-slate-300 font-bold">Burn Equivalent: 313.6 kcal</p>
              <p className="text-[10px] text-slate-500">Pedometer permissions granted. Automatic sync enabled.</p>
            </div>
          </div>

          <button onClick={() => onNavigate(19)} className="w-full py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-400 font-bold">
            Back
          </button>
        </div>
      )}

      {/* 38. DAILY WORKOUT VIDEOS */}
      {activeScreenId === 38 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-workout-videos">
          <div className="space-y-3">
            <div className="flex items-center gap-1">
              <button onClick={() => onNavigate(19)} className="p-1 text-slate-400 hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Curated Workouts</span>
            </div>

            <div className="p-3.5 bg-slate-900/60 border border-slate-850 rounded-xl space-y-2">
              <span className="text-[8.5px] font-mono font-bold uppercase bg-orange-500/15 text-orange-400 px-1.5 py-0.5 rounded border border-orange-500/20">
                Goal Match: Deficit Cardio
              </span>
              <h3 className="text-xs font-bold text-slate-200 leading-tight">20-min Cardio Burn HIIT Workout</h3>
              <p className="text-[9.5px] text-slate-500">Perfect morning caloric offset burn routine.</p>
            </div>

            <p className="text-[9px] text-slate-600 font-mono text-center">Daily rotative list populated from goal configurations.</p>
          </div>

          <button onClick={() => onNavigate(19)} className="w-full py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-400 font-bold">
            Back to Diet cockpit
          </button>
        </div>
      )}

      {/* 39. VOICE LISTENING */}
      {activeScreenId === 39 && (
        <div className="flex-1 flex flex-col justify-between py-6 animate-fade-in text-center" id="screen-voice-listening">
          <div className="space-y-6 mt-4">
            <span className="text-[9.5px] font-mono text-slate-500 font-bold uppercase tracking-widest">LARA VOICE CO-PROCESSOR</span>
            
            {/* Animated waveforms indicator */}
            <div className="flex gap-1.5 justify-center py-6 h-12 items-center">
              <div className="w-1.5 h-6 bg-emerald-400 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-12 bg-emerald-400 rounded-full animate-bounce delay-75"></div>
              <div className="w-1.5 h-16 bg-emerald-400 rounded-full animate-bounce delay-150"></div>
              <div className="w-1.5 h-8 bg-emerald-400 rounded-full animate-bounce delay-75"></div>
            </div>

            <div className="space-y-2 px-3">
              <p className="text-xs font-semibold text-emerald-400">Listening... Speak now</p>
              <p className="text-[10.5px] text-slate-400 italic bg-slate-900 p-2.5 rounded-lg border border-slate-850">
                "{spokenPhrase}"
              </p>
            </div>
          </div>

          {/* Quick choices to simulate parsed commands */}
          <div className="space-y-2">
            <div className="flex gap-1.5 overflow-x-auto py-1 custom-scrollbar">
              <button
                onClick={() => {
                  setSpokenPhrase('remind me to meet Dr. Sharma tomorrow at 4 PM');
                  setVoiceTitle('Meet Dr. Sharma');
                  setVoiceTime('04:00 PM');
                  setVoiceDate('Tomorrow');
                }}
                className="px-2 py-1 bg-slate-900 hover:bg-slate-850 text-[9px] rounded-full shrink-0"
              >
                "Meet Dr. Sharma"
              </button>
              <button
                onClick={() => {
                  setSpokenPhrase('log dinner butter chicken at 8 PM');
                  setVoiceTitle('Log Chicken Biryani');
                  setVoiceTime('08:00 PM');
                  setVoiceDate('Today');
                }}
                className="px-2 py-1 bg-slate-900 hover:bg-slate-850 text-[9px] rounded-full shrink-0"
              >
                "Log Chicken Biryani"
              </button>
            </div>

            <button
              onClick={() => onNavigate(40)}
              className="w-full py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
            >
              Stop & Parse Voice
            </button>
            <button onClick={() => onNavigate(17)} className="text-[11px] text-slate-500 hover:text-slate-300">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* 40. VOICE PARSED REVIEW */}
      {activeScreenId === 40 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-voice-review">
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-white">Extracted Activities</h2>
              <p className="text-xs text-slate-400">Verify LARA voice interpretations.</p>
            </div>

            <div className="space-y-3 bg-slate-900 border border-slate-850 p-3 rounded-xl text-xs">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono">Parsed Title</label>
                <input
                  type="text"
                  value={voiceTitle}
                  onChange={(e) => setVoiceTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Parsed Date</label>
                  <input
                    type="text"
                    value={voiceDate}
                    onChange={(e) => setVoiceDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono">Parsed Time</label>
                  <input
                    type="text"
                    value={voiceTime}
                    onChange={(e) => setVoiceTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={() => onNavigate(39)} className="flex-1 py-2 bg-slate-900 border border-slate-800 text-slate-400 font-bold rounded-lg text-xs">
              Re-record 🔄
            </button>
            <button
              onClick={() => {
                // Save task based on voice input
                const newTask: TaskItem = {
                  id: `task-voice-${Date.now()}`,
                  title: voiceTitle,
                  date: voiceDate,
                  time: voiceTime,
                  type: voiceTitle.includes('Log') ? 'Reminder' : 'Task',
                  notes: 'Extracted from voice prompt session NLP model',
                  completed: false,
                  postponedCount: 0
                };
                onChangeState(prev => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
                onNavigate(18); // Return to Planner
              }}
              className="flex-[2] py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
            >
              Confirm & Save
            </button>
          </div>
        </div>
      )}

      {/* 41. VOICE HOTEL - CITY ENTRY */}
      {activeScreenId === 41 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-hotel-city">
          <div className="space-y-4">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Hotel Wizard: Step 1 of 4</span>
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-white">Where would you like to stay?</h2>
              <p className="text-xs text-slate-400">Speak or enter destination city name.</p>
            </div>

            <div className="space-y-3 bg-slate-900/40 p-3 rounded-xl border border-slate-800 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono uppercase">Destination City</label>
                <input
                  type="text"
                  value={hotelCity}
                  onChange={(e) => setHotelCity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1 text-slate-200"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>GPS Fallback coords enabled</span>
                <span className="font-mono text-[10px] text-slate-400">Bangalore, IN</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={() => onNavigate(17)} className="flex-1 py-2 bg-slate-900 border border-slate-800 text-slate-400 font-bold rounded-lg text-xs">
              Cancel
            </button>
            <button onClick={() => onNavigate(42)} className="flex-[2] py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs">
              Search Hotels
            </button>
          </div>
        </div>
      )}

      {/* 42. VOICE HOTEL - BUDGET SELECT */}
      {activeScreenId === 42 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-hotel-budget">
          <div className="space-y-4">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Hotel Wizard: Step 2 of 4</span>
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-white">Choose your budget class:</h2>
            </div>

            {/* Giant selectors */}
            <div className="space-y-2">
              {[
                { id: 'Budget', label: '💰 Budget', price: '< ₹2,500 / night' },
                { id: 'Mid-Range', label: '🏨 Mid-Range', price: '₹2,500 - ₹6,000' },
                { id: 'Luxury', label: '⭐ Luxury', price: '> ₹6,000' }
              ].map((b) => {
                const isSel = hotelBudget === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => setHotelBudget(b.id as any)}
                    className={`w-full p-3.5 rounded-xl border text-left flex justify-between items-center transition-all ${
                      isSel 
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 ring-1 ring-emerald-500/20'
                        : 'bg-slate-900 border-slate-850 hover:border-slate-800 text-slate-400'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-200">{b.label}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{b.price}</p>
                    </div>
                    {isSel && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={() => onNavigate(41)} className="flex-1 py-2 bg-slate-900 border border-slate-800 text-slate-400 font-bold rounded-lg text-xs">
              Back
            </button>
            <button onClick={() => onNavigate(43)} className="flex-[2] py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs">
              Select Budget
            </button>
          </div>
        </div>
      )}

      {/* 43. VOICE HOTEL - HOTEL LIST */}
      {activeScreenId === 43 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-hotel-list">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Hotel Wizard: Step 3 of 4</span>
              <span className="text-[9.5px] text-slate-400 font-mono">{hotelBudget}</span>
            </div>

            <div className="space-y-1">
              <h2 className="text-sm font-bold text-white">Nearby sorted results:</h2>
              <p className="text-[9px] text-slate-500 font-mono uppercase">Sorted by highest star rating first • GPS 15km</p>
            </div>

            {/* Render results list */}
            <div className="space-y-2 max-h-[180px] overflow-y-auto custom-scrollbar">
              {[
                { id: 1, name: 'Royal Orchid Hotel', stars: '4.5 ★', rate: '₹4,500/night', dist: '2.1 km away' },
                { id: 2, name: 'Iris Hotel Bangalore', stars: '4.2 ★', rate: '₹3,800/night', dist: '3.4 km away' },
                { id: 3, name: 'Citrus Business Hotel', stars: '4.0 ★', rate: '₹3,100/night', dist: '4.2 km away' }
              ].map((h) => (
                <div
                  key={h.id}
                  onClick={() => { setHotelSelectedId(h.id); onNavigate(44); }}
                  className="p-2.5 bg-slate-900 border border-slate-850 rounded-xl flex items-center justify-between cursor-pointer hover:border-slate-800 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                      <span>{h.name}</span>
                      <span className="text-amber-400 font-mono font-medium text-[10.5px]">{h.stars}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">{h.rate} • {h.dist}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600" />
                </div>
              ))}
            </div>
          </div>

          <button onClick={() => onNavigate(42)} className="w-full py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-400 font-bold">
            Back
          </button>
        </div>
      )}

      {/* 44. VOICE HOTEL - CONFIRM & CALL */}
      {activeScreenId === 44 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-hotel-confirm">
          <div className="space-y-4">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Hotel Wizard: Step 4 of 4</span>
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-white">Final Confirmation</h2>
            </div>

            <div className="p-4 bg-slate-900 border border-slate-850 rounded-xl space-y-3">
              <div>
                <p className="text-[9px] text-emerald-400 font-mono font-bold uppercase">SELECTED HOTEL</p>
                <h3 className="text-sm font-bold text-slate-100 mt-1">Royal Orchid Hotel, Bangalore</h3>
                <p className="text-[10.5px] text-slate-400 leading-snug mt-1">Address: Old Airport Road, Domlur, Bengaluru</p>
              </div>

              <div className="border-t border-slate-850 pt-2 font-mono text-xs flex justify-between text-slate-400">
                <span>Daily rate:</span>
                <span className="text-white font-bold">₹4,500 / night</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => triggerTelCall('+91 80 2345 6789')}
              className="w-full py-2.5 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs text-center shadow-lg"
            >
              Confirm & Call Hotel 📞
            </button>
            <button onClick={() => onNavigate(43)} className="w-full py-1 text-slate-500 hover:text-slate-300 text-xs font-semibold">
              Back to results
            </button>
          </div>
        </div>
      )}

      {/* 45. MAP & LOCATION SEARCH */}
      {activeScreenId === 45 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-map">
          <div className="space-y-3">
            <div className="flex justify-between items-center px-1">
              <button onClick={() => onNavigate(17)} className="p-1 text-slate-400 hover:text-white">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Location Map View</span>
              <div className="w-4"></div>
            </div>

            <div className="relative h-24 bg-slate-900 border border-slate-850 rounded-xl flex items-center justify-center overflow-hidden">
              {/* Simulated Map wireframe */}
              <div className="absolute inset-0 bg-slate-950/60 opacity-20">
                {/* mesh lines */}
                <div className="absolute w-full h-0.5 bg-slate-800 top-1/3"></div>
                <div className="absolute w-full h-0.5 bg-slate-800 top-2/3"></div>
                <div className="absolute h-full w-0.5 bg-slate-800 left-1/3"></div>
                <div className="absolute h-full w-0.5 bg-slate-800 left-2/3"></div>
              </div>
              <div className="z-10 text-center space-y-1">
                <MapPin className="w-5 h-5 text-red-500 mx-auto animate-bounce" />
                <p className="text-[10px] text-slate-400 font-medium">Fortis Hospital, Bangalore (1.2 km away)</p>
              </div>
            </div>

            <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl text-xs space-y-1.5">
              <div className="flex justify-between font-bold text-slate-200">
                <span>Fortis Hospital</span>
                <span className="text-emerald-400">4.6 ★</span>
              </div>
              <p className="text-[10px] text-slate-500">Emergency & multi-specialty trauma units active 24/7</p>
              <div className="flex gap-1.5 justify-end pt-1">
                <button onClick={() => alert('Opening direction maps directions layout...')} className="py-1 px-2.5 bg-slate-800 text-slate-300 rounded text-[9px] font-medium">Get Directions</button>
                <button onClick={() => triggerTelCall('+91 80 1234 5678')} className="py-1 px-2.5 bg-emerald-500 text-slate-950 rounded text-[9px] font-bold">Call Now</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 46. SETTINGS & REPORTS GATEWAY */}
      {activeScreenId === 46 && (
        <div className="flex-1 flex flex-col justify-between py-1 animate-fade-in text-xs" id="screen-settings">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-white">Settings</h2>

            {/* Edit Profile */}
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
              <p className="text-[9px] text-slate-500 font-mono uppercase font-bold tracking-wider">Active Profile</p>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white">{state.userName}</h3>
                  <p className="text-[10px] text-slate-400">{state.goal}</p>
                </div>
                <button onClick={openEditProfileModal} className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-indigo-300 rounded-lg text-[10px] font-bold cursor-pointer">
                  Edit Profile
                </button>
              </div>
            </div>



            {/* Notifications */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <p className="text-[9px] text-slate-500 font-mono uppercase font-bold tracking-wider px-3 pt-2.5 pb-1">Notifications</p>
              <div className="divide-y divide-slate-800">

                {/* Push Notifications */}
                <div className="flex items-center justify-between px-3 py-2">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-200">Push Notifications</p>
                    <p className="text-[9.5px] text-slate-500">Alerts for tasks, alarms & health</p>
                  </div>
                  <button onClick={() => onChangeState(prev => ({ ...prev, masterNotifications: !prev.masterNotifications }))}
                    className={`relative w-10 h-5 rounded-full transition-colors ${state.masterNotifications ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${state.masterNotifications ? 'left-5' : 'left-0.5'}`} />
                  </button>
                </div>

                {/* Meal Log Reminders (Enhanced Default & Custom Reminders) */}
                <div className="px-3 py-2.5 space-y-2 bg-slate-950/40">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-200">Meal Log Reminders</p>
                      <p className="text-[9.5px] text-slate-500">Nudge when meals aren't logged</p>
                    </div>
                    <button onClick={() => onChangeState(prev => ({ ...prev, mealLogReminders: !prev.mealLogReminders }))}
                      className={`relative w-10 h-5 rounded-full transition-colors ${state.mealLogReminders ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${state.mealLogReminders ? 'left-5' : 'left-0.5'}`} />
                    </button>
                  </div>

                  {state.mealLogReminders && (
                    <div className="space-y-2.5 pt-1">
                      {/* Default Meal Reminders List */}
                      <div className="space-y-1.5">
                        <p className="text-[9px] text-slate-400 font-mono font-bold uppercase tracking-wider">Default Meal Reminders</p>
                        <div className="space-y-1">
                          {currentReminders.filter(r => !r.isCustom).map(r => (
                            <div key={r.id} className="flex items-center justify-between bg-slate-800/60 p-1.5 px-2 rounded-lg border border-slate-800">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm">{r.icon}</span>
                                <span className="text-[10.5px] font-medium text-slate-200">{r.title}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <input
                                  type="time"
                                  value={to24h(r.time)}
                                  onChange={e => handleUpdateReminderTime(r.id, e.target.value)}
                                  disabled={!r.enabled}
                                  className="px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-[10px] text-slate-200 w-20 text-center disabled:opacity-40"
                                />
                                <button
                                  onClick={() => handleToggleReminder(r.id)}
                                  className={`relative w-8 h-4 rounded-full transition-colors ${r.enabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
                                >
                                  <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${r.enabled ? 'left-4.5' : 'left-0.5'}`} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Custom Reminders List */}
                      <div className="space-y-1.5 pt-1 border-t border-slate-800/60">
                        <div className="flex items-center justify-between">
                          <p className="text-[9px] text-indigo-300 font-mono font-bold uppercase tracking-wider">Custom Reminders</p>
                          <button
                            onClick={() => setShowAddCustomReminder(prev => !prev)}
                            className="text-[9.5px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20"
                          >
                            <Plus className="w-3 h-3" /> Add Custom
                          </button>
                        </div>

                        {currentReminders.filter(r => r.isCustom).length === 0 && !showAddCustomReminder && (
                          <p className="text-[9.5px] text-slate-500 italic py-1">No custom reminders added yet.</p>
                        )}

                        <div className="space-y-1">
                          {currentReminders.filter(r => r.isCustom).map(r => (
                            <div key={r.id} className="flex items-center justify-between bg-slate-800/60 p-1.5 px-2 rounded-lg border border-slate-800">
                              <div className="flex items-center gap-1.5 flex-1 mr-2 min-w-0">
                                <span className="text-sm">{r.icon || '⏰'}</span>
                                <span className="text-[10.5px] font-medium text-slate-200 truncate">{r.title}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="time"
                                  value={to24h(r.time)}
                                  onChange={e => handleUpdateReminderTime(r.id, e.target.value)}
                                  disabled={!r.enabled}
                                  className="px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-[10px] text-slate-200 w-20 text-center disabled:opacity-40"
                                />
                                <button
                                  onClick={() => handleToggleReminder(r.id)}
                                  className={`relative w-8 h-4 rounded-full transition-colors ${r.enabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
                                >
                                  <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${r.enabled ? 'left-4.5' : 'left-0.5'}`} />
                                </button>
                                <button
                                  onClick={() => handleDeleteReminder(r.id)}
                                  className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                                  title="Delete custom reminder"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Inline Form to Add Custom Reminder */}
                        {showAddCustomReminder && (
                          <div className="p-2.5 bg-slate-800/90 border border-indigo-500/30 rounded-lg space-y-2 mt-1">
                            <p className="text-[10px] font-bold text-indigo-200">New Custom Reminder</p>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="e.g. Protein Shake, Green Tea"
                                value={newCustomTitle}
                                onChange={e => setNewCustomTitle(e.target.value)}
                                className="flex-1 px-2 py-1 bg-slate-900 border border-slate-700 rounded text-[10px] text-slate-200 placeholder-slate-500"
                              />
                              <input
                                type="time"
                                value={newCustomTime24}
                                onChange={e => setNewCustomTime24(e.target.value)}
                                className="px-2 py-1 bg-slate-900 border border-slate-700 rounded text-[10px] text-slate-200 w-22"
                              />
                            </div>
                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                onClick={() => setShowAddCustomReminder(false)}
                                className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded text-[10px] font-semibold"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={handleAddCustomReminder}
                                disabled={!newCustomTitle.trim()}
                                className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold rounded text-[10px]"
                              >
                                Add
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Morning Summary */}
                <div className="px-3 py-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-200">Morning Summary</p>
                      <p className="text-[9.5px] text-slate-500">Daily brief sent each morning</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="time" value={to24h(state.morningSummaryTime)} onChange={e => handleMorningSummaryTime(e.target.value)}
                        className="px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-[10px] text-slate-200 w-24" />
                      <button onClick={() => onChangeState(prev => ({ ...prev, morningSummary: !prev.morningSummary }))}
                        className={`relative w-10 h-5 rounded-full transition-colors ${state.morningSummary ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${state.morningSummary ? 'left-5' : 'left-0.5'}`} />
                      </button>
                    </div>
                  </div>
                  {morningTimeError && <p className="text-[9px] text-amber-400">⚠ {morningTimeError}</p>}
                </div>

                {/* Evening Summary */}
                <div className="px-3 py-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-200">Evening Summary</p>
                      <p className="text-[9.5px] text-slate-500">End-of-day recap notification</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="time" value={to24h(state.eveningSummaryTime)} onChange={e => handleEveningSummaryTime(e.target.value)}
                        className="px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-[10px] text-slate-200 w-24" />
                      <button onClick={() => onChangeState(prev => ({ ...prev, eveningSummary: !prev.eveningSummary }))}
                        className={`relative w-10 h-5 rounded-full transition-colors ${state.eveningSummary ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${state.eveningSummary ? 'left-5' : 'left-0.5'}`} />
                      </button>
                    </div>
                  </div>
                  {eveningTimeError && <p className="text-[9px] text-amber-400">⚠ {eveningTimeError}</p>}
                </div>

                {/* DND Focus */}
                <div className="flex items-center justify-between px-3 py-2">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-200">DND Focus Silencer</p>
                    <p className="text-[9.5px] text-slate-500">Mute non-critical alerts during work</p>
                  </div>
                  <button onClick={() => onChangeState(prev => ({ ...prev, dndStatus: prev.dndStatus === 'ON' ? 'OFF' : 'ON' }))}
                    className={`relative w-10 h-5 rounded-full transition-colors ${state.dndStatus === 'ON' ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${state.dndStatus === 'ON' ? 'left-5' : 'left-0.5'}`} />
                  </button>
                </div>

              </div>
            </div>

            {/* Preferences */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <p className="text-[9px] text-slate-500 font-mono uppercase font-bold tracking-wider px-3 pt-2.5 pb-1">Preferences</p>
              <div className="divide-y divide-slate-800">

                {/* Dark / Light Mode */}
                <div className="flex items-center justify-between px-3 py-2">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-200">App Theme</p>
                    <p className="text-[9.5px] text-slate-500">{state.darkMode ? '🌙 Dark Mode' : '☀️ Light Mode'}</p>
                  </div>
                  <button onClick={() => onChangeState(prev => ({ ...prev, darkMode: !prev.darkMode }))}
                    className={`relative w-10 h-5 rounded-full transition-colors ${state.darkMode ? 'bg-indigo-500' : 'bg-amber-400'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${state.darkMode ? 'left-5' : 'left-0.5'}`} />
                  </button>
                </div>

                {/* Default Event Visibility */}
                <div className="flex items-center justify-between px-3 py-2">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-200">Default Event Visibility</p>
                    <p className="text-[9.5px] text-slate-500">{defaultPublic ? '🌐 Public — visible to coworkers' : '🔒 Private — hidden by default'}</p>
                  </div>
                  <button onClick={() => setDefaultPublic(p => !p)}
                    className={`relative w-10 h-5 rounded-full transition-colors ${defaultPublic ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${defaultPublic ? 'left-5' : 'left-0.5'}`} />
                  </button>
                </div>

              </div>
            </div>

            {/* Google Account Sync */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
                <p className="text-[9px] text-slate-500 font-mono uppercase font-bold tracking-wider">Google Account Sync</p>
                <button onClick={() => setShowAddAccount(p => !p)} className="text-[9px] text-indigo-400 font-bold">+ Add</button>
              </div>
              <div className="divide-y divide-slate-800">
                {connectedAccounts.map((acc, i) => (
                  <div key={i} className="flex items-center justify-between px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">🔴</span>
                      <div>
                        <p className="text-[10.5px] font-semibold text-slate-200 truncate max-w-[160px]">{acc}</p>
                        <p className="text-[9px] text-emerald-400">✓ Synced</p>
                      </div>
                    </div>
                    <button onClick={() => setConnectedAccounts(prev => prev.filter((_, idx) => idx !== i))}
                      className="text-[9px] text-rose-400 font-bold px-2 py-0.5 bg-rose-500/10 border border-rose-500/20 rounded">
                      Remove
                    </button>
                  </div>
                ))}
                {showAddAccount && (
                  <div className="px-3 py-2 flex gap-2">
                    <input type="email" value={newAccount} onChange={e => setNewAccount(e.target.value)}
                      placeholder="Add Google account email"
                      className="flex-1 px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-[10px] text-slate-200" />
                    <button onClick={() => { if (newAccount) { setConnectedAccounts(p => [...p, newAccount]); setNewAccount(''); setShowAddAccount(false); } }}
                      className="px-2.5 py-1 bg-indigo-500 text-white rounded-lg text-[10px] font-bold">
                      Add
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Account & Session / Log Out */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-200">Account Session</p>
                <p className="text-[9.5px] text-slate-500">Log out of your current account</p>
              </div>
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to log out?')) {
                    onNavigate(1); // Navigate to Welcome / Auth Screen
                  }
                }}
                className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-lg text-[10.5px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>

          </div>

          {/* Edit Profile Popup Modal */}
          {showEditProfileModal && (
            <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2 animate-fade-in">
              <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-h-[98%] p-3 space-y-2.5 shadow-2xl relative flex flex-col my-auto">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-500/20 border border-indigo-500/30 rounded-lg text-indigo-400">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Edit Profile</h3>
                      <p className="text-[9.5px] text-slate-400">Personal info & fitness targets</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowEditProfileModal(false)}
                    className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1 flex-1 py-1">
                  {/* Personal Details */}
                  <div className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
                    <p className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Personal Details</p>
                    <div className="space-y-1">
                      <label className="text-[8.5px] text-slate-500 font-mono font-bold uppercase">Name</label>
                      <input
                        type="text"
                        value={tempProfileName}
                        onChange={e => setTempProfileName(e.target.value)}
                        placeholder="Name"
                        className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Physical Metrics */}
                  <div className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
                    <p className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Physical Metrics</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[8.5px] text-slate-500 font-mono font-bold uppercase">Age</label>
                        <input
                          type="number"
                          value={tempProfileAge}
                          onChange={e => setTempProfileAge(parseInt(e.target.value) || 28)}
                          className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8.5px] text-slate-500 font-mono font-bold uppercase">Gender</label>
                        <select
                          value={tempProfileGender}
                          onChange={e => setTempProfileGender(e.target.value)}
                          className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                        >
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[8.5px] text-slate-500 font-mono font-bold uppercase">Height (cm)</label>
                        <input
                          type="number"
                          value={tempProfileHeight}
                          onChange={e => setTempProfileHeight(parseInt(e.target.value) || 172)}
                          className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8.5px] text-slate-500 font-mono font-bold uppercase">Weight (kg)</label>
                        <input
                          type="number"
                          value={tempProfileWeight}
                          onChange={e => setTempProfileWeight(parseFloat(e.target.value) || 68)}
                          className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Goal */}
                  <div className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Fitness Goals (Select Multiple)</p>
                      <span className="text-[8.5px] text-emerald-400 font-mono font-bold">{tempProfileGoals.length} selected</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'Weight Loss', label: 'Weight Loss', desc: 'Calorie deficit', icon: <Flame className="w-3 h-3 text-orange-400" /> },
                        { id: 'Weight Gain', label: 'Weight Gain', desc: 'Calorie surplus', icon: <Dumbbell className="w-3 h-3 text-blue-400" /> },
                        { id: 'Yoga', label: 'Yoga & Focus', desc: 'Maintenance', icon: <Heart className="w-3 h-3 text-teal-400" /> },
                        { id: 'General Fitness', label: 'General Fitness', desc: 'Activity focus', icon: <CheckCircle className="w-3 h-3 text-emerald-400" /> },
                      ].map(g => {
                        const isSel = tempProfileGoals.includes(g.id);
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => toggleProfileGoal(g.id)}
                            className={`p-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                              isSel
                                ? 'bg-emerald-500/20 border-emerald-500 text-white font-bold ring-1 ring-emerald-500/30'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-0.5">
                              <div className="flex items-center gap-1">
                                {g.icon}
                                <span className="text-[9.5px] font-bold">{g.label}</span>
                              </div>
                              {isSel && <Check className="w-3 h-3 text-emerald-400" />}
                            </div>
                            <p className="text-[8px] text-slate-500 leading-tight">{g.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Activity Level */}
                  <div className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1.5">
                    <p className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Activity Level</p>
                    <div className="space-y-1">
                      {[
                        { val: 'Not Much', label: 'Not Much (Sedentary)', fact: '1.2x' },
                        { val: 'Lightly Active', label: 'Lightly Active (1-3 days)', fact: '1.375x' },
                        { val: 'Moderately Active', label: 'Moderately Active (3-5 days)', fact: '1.55x' },
                        { val: 'Very Active', label: 'Very Active (6-7 days)', fact: '1.725x' },
                      ].map(act => {
                        const isSel = tempProfileActivity === act.val;
                        return (
                          <button
                            key={act.val}
                            type="button"
                            onClick={() => setTempProfileActivity(act.val)}
                            className={`w-full p-1 px-2 rounded-lg border text-left flex justify-between items-center transition-all cursor-pointer ${
                              isSel
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                            }`}
                          >
                            <span className="text-[9.5px]">{act.label}</span>
                            <span className="text-[8px] font-mono px-1 py-0.5 rounded bg-slate-950 text-slate-400">
                              {act.fact}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Target summary */}
                  <div className="p-2 bg-slate-950 rounded-xl border border-slate-800 text-center space-y-0.5">
                    <p className="text-[8px] font-mono text-slate-500 uppercase tracking-wider">Calculated Metabolic Target</p>
                    <p className="text-sm font-extrabold text-white">
                      {modalDailyTarget} <span className="text-[10px] font-normal text-emerald-400">kcal / day</span>
                    </p>
                  </div>

                  {/* 5 Health & Dietary Details Section */}
                  <div className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2.5">
                    <p className="text-[9px] font-bold text-indigo-300 uppercase font-mono tracking-wider flex items-center justify-between">
                      <span>Health & Dietary Details</span>
                      <span className="text-[8px] text-slate-500 font-normal">5 Onboarding Steps</span>
                    </p>

                    {/* 1. Food Allergies */}
                    <div className="space-y-1.5 bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
                      <div className="flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono font-bold text-[9px] border border-indigo-500/30">1</span>
                        <span className="text-[10px] font-bold text-white uppercase tracking-wider font-mono">Food Allergies</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {ALLERGY_PRESETS.map(opt => {
                          const isSel = tempFoodAllergies.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleModalPillOption(tempFoodAllergies, setTempFoodAllergies, opt)}
                              className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-medium border transition-all cursor-pointer ${
                                isSel
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              {isSel ? '✓ ' : ''}{opt}
                            </button>
                          );
                        })}
                      </div>
                      {tempFoodAllergies.includes('Other') && (
                        <input
                          type="text"
                          value={tempFoodAllergiesText}
                          onChange={e => setTempFoodAllergiesText(e.target.value)}
                          placeholder="Custom allergies (comma separated)..."
                          className="w-full px-2 py-1 mt-1 bg-slate-950 border border-indigo-500/40 rounded text-[9.5px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-400 animate-fade-in"
                          autoFocus
                        />
                      )}
                    </div>

                    {/* 2. Health Conditions */}
                    <div className="space-y-1.5 bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
                      <div className="flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono font-bold text-[9px] border border-indigo-500/30">2</span>
                        <span className="text-[10px] font-bold text-white uppercase tracking-wider font-mono">Health Conditions</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {CONDITION_PRESETS.map(opt => {
                          const isSel = tempHealthConditions.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleModalPillOption(tempHealthConditions, setTempHealthConditions, opt)}
                              className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-medium border transition-all cursor-pointer ${
                                isSel
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              {isSel ? '✓ ' : ''}{opt}
                            </button>
                          );
                        })}
                      </div>
                      {tempHealthConditions.includes('Other') && (
                        <input
                          type="text"
                          value={tempHealthConditionsText}
                          onChange={e => setTempHealthConditionsText(e.target.value)}
                          placeholder="Custom health conditions..."
                          className="w-full px-2 py-1 mt-1 bg-slate-950 border border-indigo-500/40 rounded text-[9.5px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-400 animate-fade-in"
                          autoFocus
                        />
                      )}
                    </div>

                    {/* 3. Favorite Ingredients */}
                    <div className="space-y-1.5 bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
                      <div className="flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono font-bold text-[9px] border border-indigo-500/30">3</span>
                        <span className="text-[10px] font-bold text-white uppercase tracking-wider font-mono">Favorite Ingredients</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {INGREDIENT_PRESETS.map(opt => {
                          const isSel = tempFavoriteIngredients.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleModalPillOption(tempFavoriteIngredients, setTempFavoriteIngredients, opt)}
                              className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-medium border transition-all cursor-pointer ${
                                isSel
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              {isSel ? '✓ ' : ''}{opt}
                            </button>
                          );
                        })}
                      </div>
                      {tempFavoriteIngredients.includes('Other') && (
                        <input
                          type="text"
                          value={tempFavoriteIngredientsText}
                          onChange={e => setTempFavoriteIngredientsText(e.target.value)}
                          placeholder="Favorite ingredients..."
                          className="w-full px-2 py-1 mt-1 bg-slate-950 border border-indigo-500/40 rounded text-[9.5px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-400 animate-fade-in"
                          autoFocus
                        />
                      )}
                    </div>

                    {/* 4. Foods You Don't Like */}
                    <div className="space-y-1.5 bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
                      <div className="flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono font-bold text-[9px] border border-indigo-500/30">4</span>
                        <span className="text-[10px] font-bold text-white uppercase tracking-wider font-mono">Foods You Don't Like</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {DISLIKED_PRESETS.map(opt => {
                          const isSel = tempDislikedFoods.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleModalPillOption(tempDislikedFoods, setTempDislikedFoods, opt)}
                              className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-medium border transition-all cursor-pointer ${
                                isSel
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              {isSel ? '✓ ' : ''}{opt}
                            </button>
                          );
                        })}
                      </div>
                      {tempDislikedFoods.includes('Other') && (
                        <input
                          type="text"
                          value={tempDislikedFoodsText}
                          onChange={e => setTempDislikedFoodsText(e.target.value)}
                          placeholder="Disliked foods..."
                          className="w-full px-2 py-1 mt-1 bg-slate-950 border border-indigo-500/40 rounded text-[9.5px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-400 animate-fade-in"
                          autoFocus
                        />
                      )}
                    </div>

                    {/* 5. Dietary Style */}
                    <div className="space-y-1.5 bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
                      <div className="flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono font-bold text-[9px] border border-indigo-500/30">5</span>
                        <span className="text-[10px] font-bold text-white uppercase tracking-wider font-mono">Dietary Style</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {DIETARY_PRESETS.map(opt => {
                          const isSel = tempDietaryStyle.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleModalPillOption(tempDietaryStyle, setTempDietaryStyle, opt)}
                              className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-medium border transition-all cursor-pointer ${
                                isSel
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              {isSel ? '✓ ' : ''}{opt}
                            </button>
                          );
                        })}
                      </div>
                      {tempDietaryStyle.includes('Other') && (
                        <input
                          type="text"
                          value={tempDietaryStyleText}
                          onChange={e => setTempDietaryStyleText(e.target.value)}
                          placeholder="Custom dietary style..."
                          className="w-full px-2 py-0.5 mt-1 bg-slate-950 border border-indigo-500/40 rounded text-[9.5px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-400 animate-fade-in"
                          autoFocus
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-800 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowEditProfileModal(false)}
                    className="px-3 py-1 bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveProfileModal}
                    className="px-4 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer shadow-lg shadow-emerald-500/20"
                  >
                    Save Profile
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 5 Onboarding Modal: Dietary Style (triggered manually) */}
          {activePromptStep === 5 && (
            <OnboardingPromptModal
              stepNumber={5}
              screenTitle="Screen 46 – Settings → Health Profile"
              question="Do you follow any dietary style?"
              presets={DIETARY_PRESETS}
              selectedValues={state.dietaryStyle || []}
              otherTextValue={state.dietaryStyleOtherText || ''}
              onSave={(sel, txt) => {
                onChangeState(prev => ({
                  ...prev,
                  dietaryStyle: sel,
                  dietaryStyleOtherText: txt,
                  promptStatus: { ...prev.promptStatus, dietaryStyleDismissed: true }
                }));
                setActivePromptStep(null);
              }}
              onSkip={() => {
                onChangeState(prev => ({
                  ...prev,
                  promptStatus: { ...prev.promptStatus, dietaryStyleDismissed: true }
                }));
                setActivePromptStep(null);
              }}
            />
          )}

          {/* Manual editing modals triggered from Settings for steps 1-4 */}
          {activePromptStep === 1 && (
            <OnboardingPromptModal
              stepNumber={1}
              screenTitle="Screen 29 – Food Scanner"
              question="Want better recommendations? Tell us about any food allergies."
              presets={ALLERGY_PRESETS}
              selectedValues={state.foodAllergies || []}
              otherTextValue={state.foodAllergiesOtherText || ''}
              onSave={(sel, txt) => {
                onChangeState(prev => ({
                  ...prev,
                  foodAllergies: sel,
                  foodAllergiesOtherText: txt,
                  promptStatus: { ...prev.promptStatus, foodScannerAllergiesDismissed: true }
                }));
                setActivePromptStep(null);
              }}
              onSkip={() => setActivePromptStep(null)}
            />
          )}

          {activePromptStep === 2 && (
            <OnboardingPromptModal
              stepNumber={2}
              screenTitle="Screen 32 – AI Diet Coach"
              question="Do you have any health conditions I should know about?"
              presets={CONDITION_PRESETS}
              selectedValues={state.healthConditions || []}
              otherTextValue={state.healthConditionsOtherText || ''}
              onSave={(sel, txt) => {
                onChangeState(prev => ({
                  ...prev,
                  healthConditions: sel,
                  healthConditionsOtherText: txt,
                  promptStatus: { ...prev.promptStatus, dietCoachConditionsDismissed: true }
                }));
                setActivePromptStep(null);
              }}
              onSkip={() => setActivePromptStep(null)}
            />
          )}

          {activePromptStep === 3 && (
            <OnboardingPromptModal
              stepNumber={3}
              screenTitle="Screen 30 – Food Scan Results"
              question="Tell us your favorite ingredients so we can suggest recipes you'll love."
              presets={INGREDIENT_PRESETS}
              selectedValues={state.favoriteIngredients || []}
              otherTextValue={state.favoriteIngredientsOtherText || ''}
              onSave={(sel, txt) => {
                onChangeState(prev => ({
                  ...prev,
                  favoriteIngredients: sel,
                  favoriteIngredientsOtherText: txt,
                  promptStatus: { ...prev.promptStatus, foodScanResultsIngredientsDismissed: true }
                }));
                setActivePromptStep(null);
              }}
              onSkip={() => setActivePromptStep(null)}
            />
          )}

          {activePromptStep === 4 && (
            <OnboardingPromptModal
              stepNumber={4}
              screenTitle="Screen 31 – Food Diary"
              question="Any foods you absolutely don't like? We'll avoid suggesting them."
              presets={DISLIKED_PRESETS}
              selectedValues={state.dislikedFoods || []}
              otherTextValue={state.dislikedFoodsOtherText || ''}
              onSave={(sel, txt) => {
                onChangeState(prev => ({
                  ...prev,
                  dislikedFoods: sel,
                  dislikedFoodsOtherText: txt,
                  promptStatus: { ...prev.promptStatus, foodDiaryDislikedDismissed: true }
                }));
                setActivePromptStep(null);
              }}
              onSkip={() => setActivePromptStep(null)}
            />
          )}

        </div>
      )}

      {/* 47. INSIGHTS SCREEN (Replacing old Reports) */}
      {activeScreenId === 47 && (
        <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-insights">
          <div className="space-y-4">
            <div className="flex items-center gap-1 text-left">
              <span className="text-[14px] font-bold text-white tracking-wide">Insights</span>
            </div>

            {/* Time Range Selector */}
            <div className="flex gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
              {(['Today', 'Weekly', 'Monthly'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setInsightTab(tab)}
                  className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                    insightTab === tab
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-sm'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="space-y-3 pb-8">
              
              {/* Task Management Performance */}
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="text-emerald-400">📊</span> Task Productivity Report
                  </h3>
                  <span className="text-[9px] text-slate-500 font-mono">Completion: 94%</span>
                </div>
                
                {/* SVG Line Graph representation of performance */}
                <div className="flex flex-col justify-between">
                  <svg className="w-full h-16" viewBox="0 0 100 50">
                    {/* line */}
                    <path d="M 5,45 L 20,35 L 35,42 L 50,20 L 65,15 L 80,10 L 95,5" fill="none" stroke="#10b981" strokeWidth="2.5"></path>
                    {/* dots */}
                    <circle cx="5" cy="45" r="2" fill="#10b981"></circle>
                    <circle cx="20" cy="35" r="2" fill="#10b981"></circle>
                    <circle cx="35" cy="42" r="2" fill="#10b981"></circle>
                    <circle cx="50" cy="20" r="2" fill="#10b981"></circle>
                    <circle cx="65" cy="15" r="2" fill="#10b981"></circle>
                    <circle cx="80" cy="10" r="2" fill="#10b981"></circle>
                    <circle cx="95" cy="5" r="2" fill="#10b981"></circle>
                  </svg>
                  <div className="flex justify-between text-[8px] font-mono text-slate-600 px-1 mt-1">
                    <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span>
                  </div>
                </div>
              </div>

              {/* Food & Diet Performance */}
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="text-amber-400">🍎</span> Health, Food & Diet Report
                  </h3>
                  <span className="text-[9px] text-slate-500 font-mono">Avg: 1580 kcal</span>
                </div>
                
                {/* SVG Bar Chart representing calories */}
                <div className="flex items-end justify-around h-16 px-2 mt-2">
                  {/* Bars */}
                  {[40, 60, 50, 75, 55, 65, 80].map((h, idx) => (
                    <div key={idx} className="w-3 space-y-1">
                      <div className="bg-amber-400/40 w-full rounded-t" style={{height: `${h}%`}}></div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[8px] font-mono text-slate-600 px-1">
                  <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span>
                </div>
              </div>

            </div>
          </div>

          <div className="space-y-2 pb-1">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => alert('Downloading Insights...')}
                className="py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg text-xs"
              >
                📥 Download
              </button>
              <button
                onClick={() => alert('Opening share sheet...')}
                className="py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg text-xs"
              >
                🔗 Share
              </button>
            </div>
            <button
              onClick={() => alert('Exporting full data as PDF...')}
              className="w-full py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs"
            >
              Export Full Report
            </button>
          </div>


        </div>
      )}

      {/* Unified Global Bottom Navigation for Module5to7 */}
      {[17, 18, 19, 46, 47].includes(activeScreenId) && 
       !showEditProfileModal && 
       activePromptStep === null && (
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

    </div>
  );
}
