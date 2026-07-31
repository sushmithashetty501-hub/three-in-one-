export interface TaskItem {
  id: string;
  title: string;
  date: string; // 'Today', 'Tomorrow', 'Yesterday' or YYYY-MM-DD
  time: string;
  endTime?: string;
  type: 'Task' | 'Reminder' | 'Meeting' | 'Medicine';
  notes?: string;
  link?: string;
  completed: boolean;
  postponedCount: number;
  isOverdue?: boolean;
  isPublic?: boolean;
  priority?: 'P0 – Critical' | 'P1 – High' | 'P2 – Medium' | 'P3 – Low' | string;
}

export interface DietLogItem {
  id: string;
  name: string;
  calories: number;
  protein: number; // in grams
  carbs: number; // in grams
  fat: number; // in grams
  time: string;
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
}

export interface AlarmItem {
  id: string;
  title: string;
  time: string;
  repeat: string;
  volume: number;
  sound: string;
  offsetMinutes: number;
  active: boolean;
}

export interface MealReminderItem {
  id: string;
  type?: 'breakfast' | 'lunch' | 'snack' | 'dinner' | 'custom';
  title: string;
  icon: string;
  enabled: boolean;
  time: string;
  isCustom?: boolean;
}

export interface GlobalSimulatorState {
  // Profile settings
  userName: string;
  userEmail: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  height: number; // in cm
  weight: number; // in kg
  profession: string;
  goal: string;
  goals?: string[];
  activityLevel: 'Not Much' | 'Lightly Active' | 'Moderately Active' | 'Very Active';
  calorieTarget: number;
  
  // Daily Tracking
  caloriesConsumed: number;
  waterGlasses: number;
  steps: number;
  pedometerPermission: boolean;
  
  // Health Metrics
  sleepBedtime: string;
  sleepWaketime: string;
  sleepDuration: number;
  sleepQuality: 'Good' | 'Fair' | 'Poor';

  // Onboarding & Progressive Health Profile
  foodAllergies?: string[];
  foodAllergiesOtherText?: string;
  healthConditions?: string[];
  healthConditionsOtherText?: string;
  favoriteIngredients?: string[];
  favoriteIngredientsOtherText?: string;
  dislikedFoods?: string[];
  dislikedFoodsOtherText?: string;
  dietaryStyle?: string[];
  dietaryStyleOtherText?: string;
  promptStatus?: {
    foodScannerAllergiesDismissed?: boolean;
    dietCoachConditionsDismissed?: boolean;
    foodScanResultsIngredientsDismissed?: boolean;
    foodDiaryDislikedDismissed?: boolean;
    dietaryStyleDismissed?: boolean;
    scanCount?: number;
    mealLogCount?: number;
  };
  
  // Settings
  networkStatus: 'Online' | 'Offline';
  dndStatus: 'ON' | 'OFF';
  googleCalendarSynced: boolean;
  darkMode: boolean;
  masterNotifications: boolean;
  mealLogReminders: boolean;
  mealLogReminderTime: string;
  mealReminders?: MealReminderItem[];
  morningSummary: boolean;
  morningSummaryTime: string;
  eveningSummary: boolean;
  eveningSummaryTime: string;
  
  // Lists
  tasks: TaskItem[];
  dietLog: DietLogItem[];
  alarms: AlarmItem[];
  recentFoods?: {
    name: string;
    cal: number;
    pro: number;
    carb: number;
    fat: number;
    score: number;
    sodium: string;
    calcium: string;
    lastUsed?: string;
    icon?: string;
  }[];
}

export interface ScreenConfig {
  id: number;
  module: string;
  moduleIndex: number;
  name: string;
  purpose: string;
  sees: string[];
  mockup: {
    type: string;
    title: string;
    subtitle: string;
    details: string[];
  };
  specialRules: string[];
  actions: { label: string; targetId: number; description: string }[];
}

export const MODULE_CATEGORIES = [
  "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
  "MODULE 2: DASHBOARD & DAILY PLANNING",
  "MODULE 3: TASK, EVENT & CALENDAR MANAGEMENT",
  "MODULE 4: SMART NOTIFICATIONS & ADVANCED ALARMS",
  "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
  "MODULE 6: VOICE ASSISTANT & SMART SEARCH",
  "MODULE 7: REPORTS, REVIEWS & SETTINGS"
];

export const SCREENS_DATA: ScreenConfig[] = [
  // --- MODULE 1 (1 to 16) ---
  {
    id: 1,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Splash / Launch Screen",
    purpose: "Autodetects session, initializes security, and guides the user into the LARA application flow.",
    sees: [
      "Centered glowing LARA & Diet Coach pulse logo with glowing animation ring",
      "Dynamic loader bar indicating 'Sensing environment... 94%'",
      "Cosmic slate theme visual background",
      "Software version marker 'v2.4.0-Production'",
      "Interactive bypass buttons for simulation testing"
    ],
    mockup: {
      type: "splash",
      title: "LARA Assistant",
      subtitle: "Personal Assistant • Smart Alarms • Diet Coach",
      details: [
        "Verifying session tokens...",
        "Database handshake: OK",
        "DND Focus Vault initialized"
      ]
    },
    specialRules: [
      "On mount, runs automated token validation check.",
      "If Google Account OAuth session is detected, bypasses login directly to Screen 17 (Main Dashboard) in 1.2 seconds."
    ],
    actions: [
      { label: "New User: Start Onboarding", targetId: 2, description: "Launches credentials registration flow" },
      { label: "Existing User: Go to Home Dashboard", targetId: 17, description: "Simulates active token bypass straight to Dashboard" }
    ]
  },
  {
    id: 2,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Login Screen",
    purpose: "Allows existing users to sign in using their email and secure password with secondary OAuth options.",
    sees: [
      "Email and Password secure credential fields",
      "Password visibility toggles and active validation icons",
      "'Continue with Google' branded OAuth connection button",
      "Login / Sign Up navigational redirects"
    ],
    mockup: {
      type: "login",
      title: "Welcome Back",
      subtitle: "Login to sync LARA with your schedules.",
      details: [
        "Input: email, password",
        "OAuth: Google Accounts linked",
        "Link: Forgot Password?"
      ]
    },
    specialRules: [
      "Checks credential formats locally before dispatching to security validation layers."
    ],
    actions: [
      { label: "Login Successful", targetId: 17, description: "Logs in and displays Home Dashboard" },
      { label: "Forgot Password?", targetId: 6, description: "Launches credentials recovery workflow" },
      { label: "Google Sign-In", targetId: 13, description: "Bypasses credentials and starts Goal wizard" },
      { label: "Sign Up", targetId: 3, description: "Loads account registration view" }
    ]
  },
  {
    id: 3,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Sign Up Screen",
    purpose: "Registration panel for new users to configure username, email, and secure password.",
    sees: [
      "Full Name, Email, and Password registration fields",
      "Password strength checklist (numbers, symbols, caps)",
      "Agreement box for Terms of Service",
      "Redirect button: 'Back to Login'"
    ],
    mockup: {
      type: "signup",
      title: "Create Account",
      subtitle: "Join thousands improving productivity.",
      details: [
        "Input: Name, Email, Password",
        "Indicator: Weak / Medium / Strong Password",
        "Button: Register"
      ]
    },
    specialRules: [
      "Password must have at least 6 characters, uppercase, and a special character."
    ],
    actions: [
      { label: "Register Account", targetId: 4, description: "Dispatches verification OTP code" },
      { label: "Back to Login", targetId: 2, description: "Returns to credentials gate" }
    ]
  },
  {
    id: 4,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "OTP Verification",
    purpose: "Ensures multi-factor authentication by requiring a 6-digit passcode sent via email or SMS.",
    sees: [
      "6-digit numeric verification block",
      "15-minute countdown clock",
      "Resend code button triggered after delay",
      "SMS dispatcher fallback link"
    ],
    mockup: {
      type: "otp",
      title: "Verify Identity",
      subtitle: "Enter the code sent to your device.",
      details: [
        "Code entry: [4] [8] [9] [2] [0] [1]",
        "Resend in: 59 seconds",
        "Attempts remaining: 3"
      ]
    },
    specialRules: [
      "Locks account for 30 minutes after 3 failed OTP entries."
    ],
    actions: [
      { label: "Verify & Continue", targetId: 9, description: "Authenticates OTP and launches onboarding slides" },
      { label: "Change Details", targetId: 2, description: "Aborts OTP validation and returns to login gate" }
    ]
  },
  {
    id: 5,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Mobile Login Screen",
    purpose: "Alternative login gateway bypassing passwords by verifying ownership via cellphone number and SMS OTP.",
    sees: [
      "Country code selection strip and mobile input field",
      "'Send OTP' progress triggers",
      "Back button returning to secure email credential gates",
      "Instructional note explaining SMS rates"
    ],
    mockup: {
      type: "mobile_login",
      title: "Phone Authentication",
      subtitle: "Secure passwordless mobile entry.",
      details: [
        "Phone: +91 [9876543210]",
        "SMS dispatch queueing state: OK",
        "Option: Return to Email login"
      ]
    },
    specialRules: [
      "Validates country code formats to verify international cellular standards."
    ],
    actions: [
      { label: "Send OTP Code", targetId: 4, description: "Dispatches SMS passcode and loads verification screen" },
      { label: "Back to Login", targetId: 2, description: "Returns to main login panel" }
    ]
  },
  {
    id: 6,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Forgot Password - Email Entry",
    purpose: "Initiates secure credentials recovery by prompting for the user's registered email address.",
    sees: [
      "Email entry field with validation markers",
      "Safety tips text block warning against phishing",
      "Return to login navigation arrows",
      "'Send Reset Link' interactive progress button"
    ],
    mockup: {
      type: "forgot_email",
      title: "Reset Password",
      subtitle: "Enter email to locate your credentials profile.",
      details: [
        "Email address field",
        "Status: Online security check active",
        "Button: Send Verification Code"
      ]
    },
    specialRules: [
      "To prevent enumeration attacks, returns generic link dispatched indicator if email isn't in database."
    ],
    actions: [
      { label: "Send Reset Link", targetId: 7, description: "Sends recovery code and loads OTP confirmation page" },
      { label: "Cancel", targetId: 2, description: "Aborts recovery flow" }
    ]
  },
  {
    id: 7,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Forgot Password - OTP Reset",
    purpose: "Validates account ownership for password recovery using an SMS/email reset code.",
    sees: [
      "6-digit numeric input boxes for recovery code",
      "Expiration countdown status timer",
      "Alternative email helpdesk referral links",
      "'Validate Code' action button"
    ],
    mockup: {
      type: "forgot_otp",
      title: "Enter Recovery Code",
      subtitle: "MFA code verification for reset permissions.",
      details: [
        "Recovery entry: [1] [9] [3] [2] [4] [0]",
        "Security token status: Verified",
        "Attempts used: 1 of 3"
      ]
    },
    specialRules: [
      "Tokens expire precisely 10 minutes after generation."
    ],
    actions: [
      { label: "Validate Reset Code", targetId: 8, description: "Confirms permission token and opens password builder" },
      { label: "Resend Code", targetId: 7, description: "Regenerates and dispatches a new verification token" }
    ]
  },
  {
    id: 8,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Forgot Password - New Password Setup",
    purpose: "Allows users to establish new strong password credentials after verification.",
    sees: [
      "New password input and confirmation match field",
      "Real-time password match indicators",
      "Password strength scale indicators",
      "'Update Password' action button"
    ],
    mockup: {
      type: "forgot_newpass",
      title: "Set New Password",
      subtitle: "Re-establish secure credentials.",
      details: [
        "New Password input field",
        "Verify Password input field",
        "Indicator: Password matches perfectly ✓"
      ]
    },
    specialRules: [
      "Bans reuse of previous password to preserve credentials safety."
    ],
    actions: [
      { label: "Commit New Password", targetId: 2, description: "Saves new secure credentials and returns to login gate" }
    ]
  },
  {
    id: 9,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Onboarding Slide 1 (Snap Your Food)",
    purpose: "Introduces users to LARA's AI food scanning camera functionality.",
    sees: [
      "Visual carousel indicators representing slide 1 of 4",
      "High-contrast food scanner mockup overlaying a recipe",
      "Introductory heading: 'Snap Your Food'",
      "Next and Skip slide triggers"
    ],
    mockup: {
      type: "onboarding_1",
      title: "Onboarding (1 of 4)",
      subtitle: "AI Food Scanning Camera",
      details: [
        "Snap photos of Indian & global meals",
        "Instant caloric, protein & macronutrient reports",
        "Action: Next Slide"
      ]
    },
    specialRules: [
      "Onboarding slides launch once for new users, then set walkthrough flags."
    ],
    actions: [
      { label: "Next Slide", targetId: 10, description: "Loads calorie tracking details slide" },
      { label: "Skip Tutorial", targetId: 13, description: "Skips walkthrough straight to Profile Setup wizard" }
    ]
  },
  {
    id: 10,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Onboarding Slide 2 (Track Calories)",
    purpose: "Introduces LARA's automatic calorie target calculations and goals tracking.",
    sees: [
      "Visual carousel indicators representing slide 2 of 4",
      "Macronutrient progression charts graphics",
      "Objective heading: 'Track Caloric Budgets'",
      "Back and Next slideshow buttons"
    ],
    mockup: {
      type: "onboarding_2",
      title: "Onboarding (2 of 4)",
      subtitle: "Calorie Budget Tracking",
      details: [
        "Calculates deficits based on BMR",
        "Logs food journal, hydration, and steps",
        "Action: Swipe left or right"
      ]
    },
    specialRules: [
      "Swipe gestures mapped dynamically to change indices."
    ],
    actions: [
      { label: "Next Slide", targetId: 11, description: "Loads AI chat coaching guide slide" },
      { label: "Back Slide", targetId: 9, description: "Returns to scanner intro slide" }
    ]
  },
  {
    id: 11,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Onboarding Slide 3 (Your AI Coach)",
    purpose: "Showcases the 24/7 conversational chat diet nutritionist expert.",
    sees: [
      "Visual carousel indicators representing slide 3 of 4",
      "Conversational chatbot message thread graphic mockup",
      "Header heading: 'Your Chat Diet Coach'",
      "Back and Next navigation buttons"
    ],
    mockup: {
      type: "onboarding_3",
      title: "Onboarding (3 of 4)",
      subtitle: "AI Expert Diet Coaching",
      details: [
        "Chat with personal 24/7 nutritionist expert",
        "Localized food swaps, custom diet charts, tips",
        "Action: Swipe left or right"
      ]
    },
    specialRules: [
      "Preloads demo chatbot replies to increase onboarding user engagement."
    ],
    actions: [
      { label: "Next Slide", targetId: 12, description: "Loads smart assistant features slide" },
      { label: "Back Slide", targetId: 10, description: "Returns to calorie budget slide" }
    ]
  },
  {
    id: 12,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Onboarding Slide 4 (Your Smart Assistant)",
    purpose: "Demonstrates natural language speech task scheduling and smart alarms.",
    sees: [
      "Visual carousel indicators representing slide 4 of 4",
      "Speech wave sound visualizer mockup",
      "Title: 'Your Smart Assistant'",
      "Back and Complete Onboarding actions"
    ],
    mockup: {
      type: "onboarding_4",
      title: "Onboarding (4 of 4)",
      subtitle: "Natural Speech Voice Assistant",
      details: [
        "Speak requests to automate your calendar",
        "Sets smart wake triggers & handles overlaps",
        "Action: Click Let's Start"
      ]
    },
    specialRules: [
      "Bypasses slides on button trigger and commits walkthrough flags to localStorage."
    ],
    actions: [
      { label: "Complete Onboarding", targetId: 13, description: "Launches metabolic Goal setup wizard" },
      { label: "Back Slide", targetId: 11, description: "Returns to Chat Coach slide" }
    ]
  },
  {
    id: 13,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Profile Setup Screen 1 (Physical parameters)",
    purpose: "Captures primary physical parameters (Age, Height, Weight, Gender) to calibrate BMR.",
    sees: [
      "Wizard progress indicator: 'Step 1 of 3'",
      "Age picker, height slider, weight input field",
      "Sex choice selection pills (Male | Female | Other)",
      "'Save & Next' action button"
    ],
    mockup: {
      type: "profile_1",
      title: "Profile Setup (1 of 3)",
      subtitle: "Physical Parameters",
      details: [
        "Age: 28 yrs | Height: 172 cm | Weight: 68.0 kg",
        "Sex: Female",
        "Status: Computing metabolic rates..."
      ]
    },
    specialRules: [
      "Calibrates baseline BMR dynamically based on biometric metrics on input change."
    ],
    actions: [
      { label: "Next: Objectives", targetId: 14, description: "Loads goals objective selection wizard" }
    ]
  },
  {
    id: 14,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Profile Setup Screen 2 (Objectives)",
    purpose: "Selects user's primary objectives: Weight Loss, Weight Gain, Yoga, or General Fitness.",
    sees: [
      "Wizard progress indicator: 'Step 2 of 3'",
      "Objective choice grid cards with descriptive icons",
      "Brief descriptions detailing goals outcome",
      "Back and Next progress buttons"
    ],
    mockup: {
      type: "profile_2",
      title: "Profile Setup (2 of 3)",
      subtitle: "Primary Fitness Objective",
      details: [
        "Objectives: Weight Loss (Caloric Deficit Mode)",
        "Goals: Safely target -500 kcal deficit daily",
        "Status: Calibrating limits..."
      ]
    },
    specialRules: [
      "Goal modes automatically decide whether caloric targets are deficit-based (-500) or surplus-based (+400)."
    ],
    actions: [
      { label: "Next: Activity Levels", targetId: 15, description: "Loads activity and exercise setup wizard" },
      { label: "Back: Biometrics", targetId: 13, description: "Returns to physical biometrics form" }
    ]
  },
  {
    id: 15,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Profile Setup Screen 3 (Activity Level)",
    purpose: "Selects daily physical exercise and activity levels to finalize calorie targets.",
    sees: [
      "Wizard progress indicator: 'Step 3 of 3'",
      "Segmented slider for activity levels (Not Much | Lightly | Moderately | Very)",
      "Daily Target Summary Box showing calculations results",
      "Back and Finish Setup buttons"
    ],
    mockup: {
      type: "profile_3",
      title: "Profile Setup (3 of 3)",
      subtitle: "Activity Level & Caloric Target",
      details: [
        "Selected Activity Level: Lightly Active",
        "BMR: 1,446 kcal | Maintenance: 1,988 kcal",
        "Calculated Daily Target: 1,650 kcal"
      ]
    },
    specialRules: [
      "GOAL-BASED CALORIE RULE: BMR calculated as (10 * weight) + (6.25 * height) - (5 * age) + (gender factor). Deficit subtracts 500 kcal."
    ],
    actions: [
      { label: "Finish Setup & Start LARA", targetId: 17, description: "Saves calculations metrics and loads main Home Dashboard" },
      { label: "Back: Objectives", targetId: 14, description: "Returns to goals selection wizard" }
    ]
  },
  {
    id: 16,
    module: "MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE",
    moduleIndex: 1,
    name: "Connect Email Accounts Screen (Linked integrations)",
    purpose: "Integrates external Google Workspace and Microsoft Outlook accounts to sync schedules.",
    sees: [
      "List of syncable corporate and personal calendars",
      "Green active/yellow syncing status indicators",
      "'Add Google Workspace Account' Google OAuth button",
      "'Sync Calendars Now' interactive button"
    ],
    mockup: {
      type: "sync_accounts",
      title: "Linked Integrations",
      subtitle: "Aggregate calendar schedules and tasks.",
      details: [
        "1. sushmitha@vriksha.ai (Google Workspace - Active ✓)",
        "2. sushmitha.personal@outlook.com (Outlook - Syncing ⟳)",
        "Interval: Chronological sync loops every 15 minutes"
      ]
    },
    specialRules: [
      "Scans imported external calendar entries to check and flag scheduling overlaps."
    ],
    actions: [
      { label: "Back to Settings", targetId: 46, description: "Returns to settings panel gateway" }
    ]
  },

  // --- MODULE 2 (17 to 19) ---
  {
    id: 17,
    module: "MODULE 2: DASHBOARD & DAILY PLANNING",
    moduleIndex: 2,
    name: "Main Dashboard (Home Tab)",
    purpose: "Primary cockpit displaying time-aware greets, active alarm alerts, and core summary widgets.",
    sees: [
      "Time-aware welcoming message ('Good Morning, Sushmitha!')",
      "Pending tasks count banner with alert badges for overdue task lists",
      "Quick highlights widgets (Hydration glass count, sleep details)",
      "Floating microphone button to trigger speech voice commands",
      "Bottom navigation menu (Home | Planner | Diet | Settings)"
    ],
    mockup: {
      type: "home_dashboard",
      title: "LARA Command Center",
      subtitle: "Good Morning, Sushmitha!",
      details: [
        "Schedules: 3 tasks pending, 1 overdue",
        "Upcoming: Architecture Review (11:00 AM Zoom link)",
        "Hydration: 4 / 8 glasses logged"
      ]
    },
    specialRules: [
      "Greeting changes automatically based on time: Morning (5AM-12PM), Afternoon (12PM-5PM), Evening (5PM-5AM)."
    ],
    actions: [
      { label: "Activate LARA Voice", targetId: 39, description: "Launches speech voice capture" },
      { label: "Go to Daily Planner", targetId: 18, description: "Opens Planner timeline" },
      { label: "Go to Diet Coach", targetId: 19, description: "Opens Health & Diet cockpit" },
      { label: "View Alerts History", targetId: 23, description: "Opens notification logs inbox" }
    ]
  },
  {
    id: 18,
    module: "MODULE 2: DASHBOARD & DAILY PLANNING",
    moduleIndex: 2,
    name: "Daily Planner Screen (Daily Scheduler)",
    purpose: "Chronological vertical timeline logging meetings, tasks, and medications.",
    sees: [
      "Horizontal calendar date selection switcher",
      "Status sub-tabs row (Pending | Completed | Postponed | Overdue)",
      "Vertical chronological schedule list with icons (Task / Meeting / Medicine)",
      "'Voice Reader' text-to-speech schedule synthesiser button",
      "Floating '+' creator button"
    ],
    mockup: {
      type: "daily_planner",
      title: "Daily Scheduler",
      subtitle: "Planner for: Today, July 6th",
      details: [
        "09:00 AM: Gym Workout (Completed ✓)",
        "11:00 AM: Architecture Review (Meeting - zoom.us/j/123456)",
        "01:15 PM: Log Lunch Metrics (Reminder - Pending)"
      ]
    },
    specialRules: [
      "SMART EVENT FILTERING: Skips holidays or cancelled schedules automatically.",
      "Postponed tasks remain under 'Postponed' tab on original date, but spawn a new pending copy on the new date."
    ],
    actions: [
      { label: "Add Activity (+)", targetId: 20, description: "Opens activity creation sheet" },
      { label: "Tap Activity Card", targetId: 21, description: "Opens task detail editor" },
      { label: "Speak Schedule (TTS)", targetId: 18, description: "Synthesises TTS and reads planner text aloud" }
    ]
  },
  {
    id: 19,
    module: "MODULE 2: DASHBOARD & DAILY PLANNING",
    moduleIndex: 2,
    name: "Health & Diet Home Screen (Diet Tab)",
    purpose: "Nutrition hub tracking calorie rings, macronutrients, hydration cups, weight trends, and streaks.",
    sees: [
      "Calorie remaining ring displays (Target vs Consumed calories)",
      "Macronutrient progression bars (Protein, Carbs, Fats)",
      "🔥 Logging streak count banner badge",
      "Hydration water card tracker and body weight metrics card",
      "Collapsible meal logs slots (Breakfast, Lunch, Dinner, Snacks)"
    ],
    mockup: {
      type: "diet_dashboard",
      title: "Fitness & Nutrition Cockpit",
      subtitle: "🔥 5-Day Logging Streak!",
      details: [
        "Target: 1,650 kcal | Consumed: 1,120 kcal | Remaining: 530 kcal",
        "Macros: Protein 72g / 120g | Carbs 120g / 180g | Fat 32g / 55g",
        "Steps: 7,840 steps | Hydration: 4 / 8 glasses"
      ]
    },
    specialRules: [
      "Caches scanned food photos locally if cellular connection is lost, executing scans once network is restored."
    ],
    actions: [
      { label: "Scan Food (AI Camera)", targetId: 29, description: "Launches food capture camera" },
      { label: "Open Multi-Metric Trackers", targetId: 33, description: "Opens details panel for water, weight, sleep, exercises, and steps" },
      { label: "Ask Chat Diet Coach", targetId: 32, description: "Launches nutritionist advisor chat" }
    ]
  },

  // --- MODULE 3 (20 to 23) ---
  {
    id: 20,
    module: "MODULE 3: TASK, EVENT & CALENDAR MANAGEMENT",
    moduleIndex: 3,
    name: "Add New Activity Screen (Event Creator)",
    purpose: "Interactive configuration sheet to log tasks, meetings, reminders, or medicines.",
    sees: [
      "Segmented type controls: Task | Reminder | Meeting | Medicine",
      "Title input text box and description textarea",
      "Date picker field and time selector wheel",
      "Video URL input box for Zoom/Meet links"
    ],
    mockup: {
      type: "add_activity",
      title: "Configure Activity",
      subtitle: "Create a new event entry.",
      details: [
        "Selected: Meeting | Title: Product Architecture Sync",
        "Time: 11:00 AM (Checks schedules conflict...)",
        "Notes: Review database schemas with team"
      ]
    },
    specialRules: [
      "MEETING OVERLAP RULE: Meetings are subject to overlap checks. Collision triggers a warning banner before saving."
    ],
    actions: [
      { label: "Save & Commit Activity", targetId: 18, description: "Saves event data to planner list" },
      { label: "Cancel", targetId: 18, description: "Discards draft and returns to planner" }
    ]
  },
  {
    id: 21,
    module: "MODULE 3: TASK, EVENT & CALENDAR MANAGEMENT",
    moduleIndex: 3,
    name: "Task Detail / Edit Screen",
    purpose: "Enables editing of titles, times, priorities, notes, postponement counters, or deletes.",
    sees: [
      "Editable parameter input fields",
      "Star icon toggle to prioritize critical schedules",
      "Reschedule / Postpone button",
      "Delete button with confirmation prompt modal"
    ],
    mockup: {
      type: "edit_activity",
      title: "Modify Activity Details",
      subtitle: "Edit, reschedule, or remove event.",
      details: [
        "Title: Architecture Review zoom sync",
        "Category: Meeting | Priority: High Starred ★",
        "Postpone count: 0 shifts logged"
      ]
    },
    specialRules: [
      "Postponing schedules increments a delay log, alerting settings reports to possible procrastination trends."
    ],
    actions: [
      { label: "Save Changes", targetId: 18, description: "Updates record and returns to planner list" },
      { label: "Delete Activity", targetId: 18, description: "Permanently purges task from system" },
      { label: "Cancel", targetId: 18, description: "Aborts edit state" }
    ]
  },
  {
    id: 22,
    module: "MODULE 3: TASK, EVENT & CALENDAR MANAGEMENT",
    moduleIndex: 3,
    name: "Task Search Screen",
    purpose: "Fuzzy text search engine parsing calendar entries and tasks with natural date keywords.",
    sees: [
      "Search textbox with keyboard focus and natural text placeholder",
      "Real-time filtering scroll lists matching query strings",
      "Highlighter indicators on query search hits",
      "Clear query cross button"
    ],
    mockup: {
      type: "task_search",
      title: "Query Schedules",
      subtitle: "Fuzzy search with natural-date parse.",
      details: [
        "Search text: 'meeting'",
        "Results: 2 matches found in calendar",
        "1. Tech Sync (Today, 11:00 AM) | 2. Client Sync (Friday)"
      ]
    },
    specialRules: [
      "Translates natural terms like 'tomorrow', 'next week', 'yesterday' into calendar date ranges."
    ],
    actions: [
      { label: "Select Search Result", targetId: 21, description: "Opens edit panel for selected task record" },
      { label: "Exit Search", targetId: 17, description: "Returns to main Dashboard" }
    ]
  },
  {
    id: 23,
    module: "MODULE 3: TASK, EVENT & CALENDAR MANAGEMENT",
    moduleIndex: 3,
    name: "Notification History Screen",
    purpose: "Stores and manages system notifications, smart nudges, and historical alerts.",
    sees: [
      "Vertical chronological stack list of notification cards",
      "Severity badges (High-Priority, Smart Nudge, Complete Nudge)",
      "Swipable actions to clear individual cards",
      "'Clear All Alerts' action button"
    ],
    mockup: {
      type: "notification_hub",
      title: "System Alert Logs",
      subtitle: "Historical register of LARA reminders.",
      details: [
        "⏰ Smart Nudge (10:45 AM): Tech Sync starts in 15 mins",
        "✓ Completed (09:02 AM): Gym workout logged successfully",
        "💧 Nudge: Hydration water target is lagging behind"
      ]
    },
    specialRules: [
      "SMART DE-CLUTTERING RULE: Triggering a due-time alarm automatically clears redundant early nudges from notifications center."
    ],
    actions: [
      { label: "Tap Notification Details", targetId: 21, description: "Loads related schedule card inside editor" },
      { label: "Purge All Alerts", targetId: 23, description: "Wipes alert stack history" },
      { label: "Back to Home", targetId: 17, description: "Returns to main Dashboard" }
    ]
  },

  // --- MODULE 4 (24 to 28) ---
  {
    id: 24,
    module: "MODULE 4: SMART NOTIFICATIONS & ADVANCED ALARMS",
    moduleIndex: 4,
    name: "Alarm Setup Screen",
    purpose: "Sets smart wakeup alarms with custom sound files, volume parameters, and advance meeting offsets.",
    sees: [
      "Large digital clock AM/PM hour-minute dial wheel picker",
      "Alarm Label input textbox and sound file list options",
      "Interactive sliding volume scale bar",
      "Day repeat selector checklist grid",
      "Advance reminder offset numerical selector"
    ],
    mockup: {
      type: "alarm_setup",
      title: "Configure Smart Alarm",
      subtitle: "Bypasses silences on critical triggers.",
      details: [
        "Time: 07:30 AM | Sound: Cosmic Harmony | Volume: 80%",
        "Days: Weekdays (Mon-Fri)",
        "Offset: Sound alarm 42 mins prior to calendar sync"
      ]
    },
    specialRules: [
      "CUSTOM ADVANCE REMINDER RULE: Triggers alarm sound precisely at offset minutes prior to synchronized meeting times."
    ],
    actions: [
      { label: "Save Smart Alarm", targetId: 18, description: "Saves alarm parameters and loads Planner timeline" },
      { label: "Cancel", targetId: 18, description: "Aborts draft" }
    ]
  },
  {
    id: 25,
    module: "MODULE 4: SMART NOTIFICATIONS & ADVANCED ALARMS",
    moduleIndex: 4,
    name: "Full-Screen Alarm UI (Active alarm trigger)",
    purpose: "Pulsing neon alert screen that sounds during alarms, overriding system silencers.",
    sees: [
      "Pulsing fullscreen visual warning ring overlays",
      "Huge digital time clock displaying hours, minutes, and seconds",
      "Custom alarm titles displayed at screen center",
      "High-contrast, easy-touch 'STOP' and 'SNOOZE' buttons"
    ],
    mockup: {
      type: "active_alarm",
      title: "07:30 AM",
      subtitle: "ALARM: Wake Up & Gym Workout!",
      details: [
        "🔊 Playing: Cosmic Harmony (Maximum Volume)",
        "Action: Snooze (10 mins) or Stop Alarm"
      ]
    },
    specialRules: [
      "Bypasses locks, system silencers, and sleep mode caps to guarantee critical wakeup calls."
    ],
    actions: [
      { label: "STOP", targetId: 17, description: "Terminates sound and opens Main Dashboard" },
      { label: "SNOOZE", targetId: 17, description: "Postpones alarm for 10 minutes and exits fullscreen" }
    ]
  },
  {
    id: 26,
    module: "MODULE 4: SMART NOTIFICATIONS & ADVANCED ALARMS",
    moduleIndex: 4,
    name: "Smart Notification Banner Overlay",
    purpose: "Dispatches sliding overlay alerts during early warnings or meeting sync checks.",
    sees: [
      "Top-sliding glowing overlay alert popup card",
      "Category indicators detailing warning levels",
      "Brief context snippet of triggering alert",
      "'Dismiss' and 'Snooze' tap actions"
    ],
    mockup: {
      type: "notification_banner",
      title: "Smart Alert Overlay",
      subtitle: "Slide-down overlay popup card.",
      details: [
        "⏰ Early Warning: Technology Review starting in 15 mins",
        "Notes: Calendar checks flag a zoom collision link",
        "Action: Tap to Dismiss | Click to View"
      ]
    },
    specialRules: [
      "Banners auto-dismiss after 6 seconds of user silence to prevent screen clutter."
    ],
    actions: [
      { label: "Tap Banner Details", targetId: 21, description: "Loads related schedule details editor" },
      { label: "Dismiss Banner", targetId: 17, description: "Closes overlay and returns to active dashboard" }
    ]
  },
  {
    id: 27,
    module: "MODULE 4: SMART NOTIFICATIONS & ADVANCED ALARMS",
    moduleIndex: 4,
    name: "Post-Meeting Follow-Up Screen",
    purpose: "Prompts task logging or rescheduling decisions right after a synchronized meeting terminates.",
    sees: [
      "Follow-up popup question: 'Did you finish Tech Sync?'",
      "Checklist to write actionable follow-up items",
      "Calendar reschedule date picker field",
      "Save and Postpone task action controls"
    ],
    mockup: {
      type: "followup_card",
      title: "Post-Meeting Followup",
      subtitle: "Tech Sync just ended. Reschedule or log?",
      details: [
        "Option: Mark complete ✓ | Postpone / Reschedule",
        "Log: Create related actionable action item",
        "Action: Submit logs details"
      ]
    },
    specialRules: [
      "Triggers automatically 1 minute after calendar synchronized meetings end."
    ],
    actions: [
      { label: "Commit Logs & Complete", targetId: 18, description: "Saves task decisions to planner logs" },
      { label: "Postpone Event", targetId: 18, description: "Reschedules meeting follow-up items" }
    ]
  },
  {
    id: 28,
    module: "MODULE 4: SMART NOTIFICATIONS & ADVANCED ALARMS",
    moduleIndex: 4,
    name: "Hold Vault Screen (DND Meeting Shield)",
    purpose: "Aggregates and silences incoming notifications during active meetings.",
    sees: [
      "Quiet mode active indicators stating 'Shield Active'",
      "Counter listing number of notifications currently locked inside the vault",
      "Timeline listing silenced notifications details and original timestamps",
      "'Release & Clear Vault' action button"
    ],
    mockup: {
      type: "dnd_vault",
      title: "DND Focus Shield Active",
      subtitle: "Silenced alerts collected during active meeting.",
      details: [
        "Captured alerts: 2 items held back",
        "1. Reminder: Drink water (11:15 AM)",
        "2. Medication: Multivitamin reminder (11:30 AM)"
      ]
    },
    specialRules: [
      "DND MEETING SHIELD: Silences incoming nudges completely when calendar shows meeting is active, presenting a combined digest afterwards."
    ],
    actions: [
      { label: "Clear Vault & Release", targetId: 18, description: "Acknowledges all held notifications and opens Planner" }
    ]
  },

  // --- MODULE 5 (29 to 38) ---
  {
    id: 29,
    module: "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
    moduleIndex: 5,
    name: "Food Scanner / Camera",
    purpose: "Captures meal snapshots for automated AI macro and nutritional evaluation.",
    sees: [
      "Live camera viewfinder feed with central targeting frame overlays",
      "Circular shutter capture button and photo album gallery button",
      "Manual text description search bar",
      "Composition analyzer animation overlay"
    ],
    mockup: {
      type: "camera_scanner",
      title: "AI Nutrition Scanner",
      subtitle: "Align meal inside the guide circle.",
      details: [
        "Input text: 'Paneer Butter Masala with 2 Rotis'",
        "Status: Viewfinder active, network online",
        "Button: Press circular shutter to scan"
      ]
    },
    specialRules: [
      "OFFLINE QUEUEING: Scans can be cached locally when offline, then analyzed once internet connection is restored."
    ],
    actions: [
      { label: "Capture Meal Shutter", targetId: 30, description: "Captures snapshot and runs nutritional analysis" },
      { label: "Upload from Gallery", targetId: 30, description: "Selects file and begins neural scan checks" },
      { label: "Cancel", targetId: 19, description: "Closes camera and opens Diet dashboard" }
    ]
  },
  {
    id: 30,
    module: "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
    moduleIndex: 5,
    name: "Food Scan Results Screen",
    purpose: "Displays identified food ingredients, health index scores, and exact caloric breakdowns.",
    sees: [
      "Identified dish name banner title",
      "Dietary Health Score pill indicator (e.g. '7.2 / 10')",
      "Caloric and macronutrient breakdowns chart card",
      "Micronutrient Daily Value (DV) indicators",
      "Coaching advice bullet card warns on sodium/fats",
      "'Add to Journal Log' action button"
    ],
    mockup: {
      type: "scanner_results",
      title: "Nutritional Analysis Results",
      subtitle: "AI food scan evaluation complete.",
      details: [
        "Detected: Paneer Butter Masala & 2 Wheat Rotis",
        "Score: 7.2 / 10 (Good protein, high sodium)",
        "Macros: Calories 580 kcal | Pro 22g | Carbs 65g | Fat 24g"
      ]
    },
    specialRules: [
      "Health scores weight sugars/trans fats as negatives, while counting fibers/proteins/vitamins as score boosts."
    ],
    actions: [
      { label: "Add to Daily Diary Log", targetId: 31, description: "Saves meal macro data to daily food history" },
      { label: "Re-scan Meal", targetId: 29, description: "Re-opens scanner camera viewfinder" }
    ]
  },
  {
    id: 31,
    module: "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
    moduleIndex: 5,
    name: "Food Diary Log",
    purpose: "Logs historical breakfast, lunch, dinner, and snack entries chronologically.",
    sees: [
      "Vertical chronological meal slots columns",
      "Calorie remaining ring status summaries",
      "List of items consumed during current day with delete crosses",
      "Quick access buttons to log meals via camera scanner"
    ],
    mockup: {
      type: "food_diary",
      title: "Calorie & Nutrition Log",
      subtitle: "Chronological food consumption journal.",
      details: [
        "Breakfast Oats: 340 kcal logged ✓",
        "Lunch Paneer & Roti: 580 kcal logged ✓",
        "Dinner / Snacks slots: empty (Remaining 730 kcal)"
      ]
    },
    specialRules: [
      "Meal diary additions update Settings reports and macro trend charts in real time."
    ],
    actions: [
      { label: "Add Breakfast Item", targetId: 29, description: "Loads camera to scan breakfast" },
      { label: "Add Lunch Item", targetId: 29, description: "Loads camera to scan lunch" },
      { label: "Add Dinner Item", targetId: 29, description: "Loads camera to scan dinner" },
      { label: "Back to Diet Home", targetId: 19, description: "Returns to general Health & Diet tab" }
    ]
  },
  {
    id: 32,
    module: "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
    moduleIndex: 5,
    name: "Personal Chat Coach",
    purpose: "Provides expert conversational chat counseling on health, recipe swaps, and diet routines.",
    sees: [
      "Caloric target progression stats bar",
      "Expert chat feed interface demonstrating conversational dialogues",
      "Submit query keyboard textbox field",
      "'Generate Custom Day Diet Plan' quick recommendation card"
    ],
    mockup: {
      type: "chat_coach",
      title: "Nutritionist Chat Coach",
      subtitle: "Chat with your AI nutrition assistant.",
      details: [
        "User: 'How do I reach my protein targets safely?'",
        "Coach: 'I can assemble a high protein meal plan tailored to your Weight Loss deficit goals.'",
        "[ Generate Protein-Focused Diet Plan ]"
      ]
    },
    specialRules: [
      "Persona uses text-only professional formatting, disallowing emojis to convey a professional nutritionist's tone."
    ],
    actions: [
      { label: "Generate Custom Plan", targetId: 32, description: "Compiles meal plan aligned with calorie targets" },
      { label: "Back to Diet Home", targetId: 19, description: "Returns to Health & Diet hub" }
    ]
  },
  {
    id: 33,
    module: "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
    moduleIndex: 5,
    name: "Water Intake Tracker",
    purpose: "Logs water intake metrics and provides animated hydration counters.",
    sees: [
      "Horizontal trackers sub-tabs row (Water highlighted)",
      "Hydration cup gauge showing exact progress status (e.g. '4 / 8 glasses logged')",
      "Animated water glass grid displaying logged volume",
      "Hydration increment '+' and decrement '-' buttons"
    ],
    mockup: {
      type: "water_tracker",
      title: "Hydration Intake Tracker",
      subtitle: "Track and log daily water cups.",
      details: [
        "Cups Consumed: 4 of 8 | Volume: 1.0 Liters",
        "Streak: 4 consecutive days logged",
        "Status: Drink 4 more glasses to hit baseline target"
      ]
    },
    specialRules: [
      "Logs water metrics to local health history, updating overall reports."
    ],
    actions: [
      { label: "Back to Diet Home", targetId: 19, description: "Returns to general Health & Diet Dashboard" }
    ]
  },
  {
    id: 34,
    module: "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
    moduleIndex: 5,
    name: "Sleep Tracking",
    purpose: "Logs sleep bedside habits, bedtime/waketime offsets, and checks quality index.",
    sees: [
      "Bedtime and Waketime dial wheel selectors",
      "Elapsed sleep duration counter",
      "Sleep quality index dropdown (Good | Fair | Poor)",
      "Weekly sleep analysis history bars"
    ],
    mockup: {
      type: "sleep_tracker",
      title: "Sleep Log & Quality Tracker",
      subtitle: "Monitor overnight sleep durations.",
      details: [
        "Bedtime: 11:15 PM | Waketime: 06:45 AM",
        "Calculated Sleep Duration: 7.5 hours",
        "Quality Rank: Good (Quality index check: Normal)"
      ]
    },
    specialRules: [
      "Sleep durations calculate elapsed time over midnight thresholds automatically."
    ],
    actions: [
      { label: "Back to Diet Home", targetId: 19, description: "Returns to Health & Diet Dashboard" }
    ]
  },
  {
    id: 35,
    module: "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
    moduleIndex: 5,
    name: "Body Weight Progress",
    purpose: "Displays weight metrics, tracking goals progress with linear trend lines.",
    sees: [
      "Current body weight numeric input box",
      "Target weight goal metric indicators",
      "SVG trend lines showing weight decline history",
      "Progress bar indicating percentage of target goal accomplished"
    ],
    mockup: {
      type: "weight_tracker",
      title: "Weight Trend Analytics",
      subtitle: "Monitor weight shifts against objective goals.",
      details: [
        "Current weight: 68.0 kg | Target: 65.0 kg",
        "Decline Trend: -0.2 kg since last week ↓",
        "Completed: 54% of Weight Loss goal"
      ]
    },
    specialRules: [
      "Input weight changes update metabolic BMR metrics and calorie calculations."
    ],
    actions: [
      { label: "Back to Diet Home", targetId: 19, description: "Returns to Health & Diet Dashboard" }
    ]
  },
  {
    id: 36,
    module: "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
    moduleIndex: 5,
    name: "Exercise Log Screen",
    purpose: "Registers calorie burning gym workouts and cardiorespiratory training routines.",
    sees: [
      "Workouts database search field and manual log inputs",
      "Duration slider with live calorie burn calculations",
      "Intensity level segmented control (Light | Medium | Hard)",
      "Daily exercise summary log details"
    ],
    mockup: {
      type: "exercise_log",
      title: "Physical Activity Log",
      subtitle: "Log burned exercise calories.",
      details: [
        "Logged Activity: Gym Workout (45 minutes, Medium)",
        "Calorie Burn rate: 0.04 kcal / step scale equivalent",
        "Net impact: -320 kcal subtracted from consumption"
      ]
    },
    specialRules: [
      "CALORIE ALLOWANCE ADJUSTMENT: Calories burned in workouts append to daily remaining calorie targets."
    ],
    actions: [
      { label: "Back to Diet Home", targetId: 19, description: "Returns to Health & Diet Dashboard" }
    ]
  },
  {
    id: 37,
    module: "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
    moduleIndex: 5,
    name: "Step Counter",
    purpose: "Displays daily walking steps and integrates synchronized wearable pedometer logs.",
    sees: [
      "Circular steps gauge showing current count vs daily target",
      "Pedometer integration toggle (Apple Health / Google Fit sync)",
      "Calories burned from walking calculations display",
      "Weekly steps progress bar charts"
    ],
    mockup: {
      type: "step_counter",
      title: "Daily Steps Pedometer",
      subtitle: "Monitor walking step counters.",
      details: [
        "Steps Logged: 7,840 steps | Goal: 10,000 steps",
        "Burned: 313 kcal | Google Fit: Linked & Syncing ✓",
        "Progress: 78% of daily step target reached"
      ]
    },
    specialRules: [
      "Calculates distance walked assuming average stride lengths of 0.75m."
    ],
    actions: [
      { label: "Back to Diet Home", targetId: 19, description: "Returns to Health & Diet Dashboard" }
    ]
  },
  {
    id: 38,
    module: "MODULE 5: AI FOOD SCANNER & PERSONAL DIET COACH",
    moduleIndex: 5,
    name: "Daily Workout Videos",
    purpose: "Recommends exercise tutorial streams tailored to the user's primary physical goals.",
    sees: [
      "Recommends video cards grids based on user goals",
      "Play duration, instructor name, and difficulty badges",
      "Targeted workout routine categories selector",
      "'Play Video' trigger overlay cards"
    ],
    mockup: {
      type: "workout_videos",
      title: "Goal Workout Streams",
      subtitle: "Custom workouts aligned with Weight Loss.",
      details: [
        "1. Full Body Cardio Burn (20 mins, Cardio - High)",
        "2. Fat Burning Incline Walk (15 mins, Incline - Medium)",
        "Video recommendation matched: Weight Loss (Active)"
      ]
    },
    specialRules: [
      "Recommends cardio routines for Weight Loss, yoga for Yoga, and hypertrophy routines for Weight Gain."
    ],
    actions: [
      { label: "Back to Diet Home", targetId: 19, description: "Returns to Health & Diet Dashboard" }
    ]
  },

  // --- MODULE 6 (39 to 45) ---
  {
    id: 39,
    module: "MODULE 6: VOICE ASSISTANT & SMART SEARCH",
    moduleIndex: 6,
    name: "Voice Listening",
    purpose: "Captures voice commands through an animated microphone wave capture.",
    sees: [
      "Pulsing mic icon with neon active soundwave animations",
      "Spoken text transcript preview boxes",
      "Command suggestions pills ('remind me to...', 'log oats breakfast...')",
      "'Re-record' and 'Save' command controls"
    ],
    mockup: {
      type: "voice_listening",
      title: "LARA Voice Assistant",
      subtitle: "Speak a task to automate schedules.",
      details: [
        "Spoken Text: 'remind me to meet Dr. Sharma tomorrow at 4 PM'",
        "Status: Listening... Soundwave amplitude high",
        "Tip: Try 'log Oats for breakfast'"
      ]
    },
    specialRules: [
      "Automatically triggers NLP entity parsing layers when recording ends."
    ],
    actions: [
      { label: "Continue to Parsed Review", targetId: 40, description: "Reviews NLP parsed task details" },
      { label: "Cancel Voice Hub", targetId: 17, description: "Aborts recording and returns to Dashboard" }
    ]
  },
  {
    id: 40,
    module: "MODULE 6: VOICE ASSISTANT & SMART SEARCH",
    moduleIndex: 6,
    name: "Voice Parsed Review",
    purpose: "Displays parsed speech details, enabling edits before confirmation to planner.",
    sees: [
      "Parsed fields overview boxes (Title, Category, Schedule, Date)",
      "Editable inputs to modify parsed details",
      "Validation checks overlays mapping conflicts",
      "'Confirm & Save Event' action button"
    ],
    mockup: {
      type: "voice_review",
      title: "Parsed Command Review",
      subtitle: "Verify speech interpretation details.",
      details: [
        "Parsed Title: Meet Dr. Sharma | Category: Reminder",
        "Parsed Schedule: Tomorrow at 04:00 PM",
        "Status: Validation checks show zero conflict conflicts"
      ]
    },
    specialRules: [
      "Editing interpreted fields triggers re-extraction checks in background."
    ],
    actions: [
      { label: "Confirm & Commit Schedule", targetId: 18, description: "Saves verified event record and loads Planner timeline" },
      { label: "Re-record Command", targetId: 39, description: "Re-opens listening microphone" }
    ]
  },
  {
    id: 41,
    module: "MODULE 6: VOICE ASSISTANT & SMART SEARCH",
    moduleIndex: 6,
    name: "Voice Hotel - City Entry",
    purpose: "Interprets target hotel destinations and queries GPS coords.",
    sees: [
      "Active mic listener and spoken text review boxes",
      "Target destination location validation indicators",
      "Fuzzy mapping progress status displays",
      "Back button to exit"
    ],
    mockup: {
      type: "hotel_city",
      title: "Hotel Search - City (1 of 4)",
      subtitle: "Voice GPS Booking Assistant",
      details: [
        "Spoken Destination: 'search hotels near Bangalore'",
        "Mapped Destination: Bangalore (12.9716° N, 77.5946° E)",
        "Progress: 25% completed"
      ]
    },
    specialRules: [
      "Uses GPS backups to center coordinates when verbal destination references fail."
    ],
    actions: [
      { label: "Next: Select Budget", targetId: 42, description: "Loads budget range choices" },
      { label: "Back to Home", targetId: 17, description: "Aborts hotel search and returns to Dashboard" }
    ]
  },
  {
    id: 42,
    module: "MODULE 6: VOICE ASSISTANT & SMART SEARCH",
    moduleIndex: 6,
    name: "Voice Hotel - Budget Select",
    purpose: "Saves budget tiers (Budget, Mid-Range, Luxury) via voice choices.",
    sees: [
      "Wizard step 2 of 4 indicator",
      "Voice budget options cards (💰 Budget | 🏨 Mid-Range | ⭐ Luxury)",
      "Active mic state tracking speech selections",
      "Previous step back navigations"
    ],
    mockup: {
      type: "hotel_budget",
      title: "Hotel Search - Budget (2 of 4)",
      subtitle: "Voice Budget Selection",
      details: [
        "Selected Budget: Mid-Range (₹3,000 - ₹7,000 / night)",
        "Target search area: Bangalore central bounds",
        "Progress: 50% completed"
      ]
    },
    specialRules: [
      "Budgets calibrate star filter criteria on subsequent listings."
    ],
    actions: [
      { label: "Next: View Hotels", targetId: 43, description: "Loads hotel recommendation cards list" },
      { label: "Back: City Destination", targetId: 41, description: "Returns to target destination city entry form" }
    ]
  },
  {
    id: 43,
    module: "MODULE 6: VOICE ASSISTANT & SMART SEARCH",
    moduleIndex: 6,
    name: "Voice Hotel - Hotel List",
    purpose: "Sells hotel stays sorted by rating with direct dial protocol actions.",
    sees: [
      "Wizard step 3 of 4 indicator",
      "Hotel recommendation list card components sorted by rating",
      "Pricing, star rating, and distance statistics",
      "Call reception button icon"
    ],
    mockup: {
      type: "hotel_list",
      title: "Hotel Search - List (3 of 4)",
      subtitle: "Recommendations sorted by rating.",
      details: [
        "1. Royal Orchid (4.5 ★, ₹4,500/night, 2.1km away)",
        "2. The Oberoi (4.9 ★, ₹12,000/night, 3.2km away)",
        "Priced within requested Mid-Range tiers"
      ]
    },
    specialRules: [
      "Filters results strictly within budget boundaries of the previous screen."
    ],
    actions: [
      { label: "Select Hotel Room", targetId: 44, description: "Loads review booking card" },
      { label: "Back: Change Budget", targetId: 42, description: "Returns to budget selector form" }
    ]
  },
  {
    id: 44,
    module: "MODULE 6: VOICE ASSISTANT & SMART SEARCH",
    moduleIndex: 6,
    name: "Voice Hotel - Confirm & Call",
    purpose: "Executes final hotel phone dial connection protocols.",
    sees: [
      "Wizard step 4 of 4 indicator",
      "Detailed invoice reservation card reviews",
      "Direct 'Confirm Booking & Call Reception' green button",
      "Cancellation return anchors"
    ],
    mockup: {
      type: "hotel_confirm",
      title: "Hotel Search - Review (4 of 4)",
      subtitle: "Verify details & place telephone dial.",
      details: [
        "Destination: Royal Orchid (Bangalore)",
        "Price: ₹4,500 / night | Stay: July 7th - 1 Night",
        "Call Protocol: dial +91 80 2345 6789"
      ]
    },
    specialRules: [
      "HOTEL CALL RULE: Clicking call action invokes direct tel: dialer protocol connecting to hotel desks."
    ],
    actions: [
      { label: "Confirm & Call Front Desk", targetId: 17, description: "Launches cell dialer and opens Dashboard" },
      { label: "Back: Recommendations", targetId: 43, description: "Returns to list of recommended hotels" }
    ]
  },
  {
    id: 45,
    module: "MODULE 6: VOICE ASSISTANT & SMART SEARCH",
    moduleIndex: 6,
    name: "Map & Location Search",
    purpose: "Interactive digital GPS map displaying hospital, restaurant, and hotel pins.",
    sees: [
      "Interactive digital GPS map layout container",
      "Filter toggles: Hotels | Restaurants | Hospitals",
      "Custom pins with popups showing distance",
      "Return button to dashboard"
    ],
    mockup: {
      type: "map_view",
      title: "GPS Location Concierge",
      subtitle: "Hospital, restaurant, and hotel location search.",
      details: [
        "GPS: Bangalore (12.9716° N, 77.5946° E)",
        "Hospitals nearby: Fortis Clinic (1.4km away, +91 80 4321 0987)",
        "Hotels nearby: Royal Orchid (2.1km away)"
      ]
    },
    specialRules: [
      "Centers on nearby hospital pins within 15km automatically if emergency filters are selected."
    ],
    actions: [
      { label: "Back to Home", targetId: 17, description: "Returns to main Dashboard" }
    ]
  },

  // --- MODULE 7 (46 to 48) ---
  {
    id: 46,
    module: "MODULE 7: REPORTS, REVIEWS & SETTINGS",
    moduleIndex: 7,
    name: "Settings & Reports Gateway",
    purpose: "Settings panel to toggle DND Meeting shields, sound modes, or export PDF digests.",
    sees: [
      "Control switches row: DND Meeting Shield, Master Notifications, Dark Mode",
      "Clock selector pickers for Morning and Evening summary alerts",
      "Links to corporate email accounts integrations sync",
      "Buttons: 'Export Productivity PDF' | 'Export Nutrition PDF'"
    ],
    mockup: {
      type: "settings_gateway",
      title: "Settings & Analytics Control",
      subtitle: "Configure LARA features and view reports.",
      details: [
        "DND Meeting Shield: ON | Master Alerts: Active",
        "Morning Summary: 08:00 AM | Evening Summary: 09:00 PM",
        "Linked integration: Google Calendar (sushmitha@vriksha.ai)"
      ]
    },
    specialRules: [
      "Fires a warning dialog if summary timers are set to past hours in current session."
    ],
    actions: [
      { label: "Manage Linked Accounts", targetId: 16, description: "Opens corporate sync credentials view" },
      { label: "View Productivity Reports", targetId: 47, description: "Opens performance graphs analytics screen" },
      { label: "View Health Reports", targetId: 48, description: "Opens nutrition progress screen" },
      { label: "Back to Home", targetId: 17, description: "Returns to main Dashboard" }
    ]
  },
  {
    id: 47,
    module: "MODULE 7: REPORTS, REVIEWS & SETTINGS",
    moduleIndex: 7,
    name: "Task Productivity Report",
    purpose: "Renders SVG linear charts comparing weekly task completions and procrastination triggers.",
    sees: [
      "SVG line graphics illustrating task completions",
      "Procrastination metric card logs (Postponement rates counts)",
      "Daily completions averages data badges",
      "Back button returning to Settings panel gateway"
    ],
    mockup: {
      type: "productivity_report",
      title: "Task Completion Analytics",
      subtitle: "Weekly task completions & delay logs.",
      details: [
        "Completions average: 94% | Consecutive Streak: 12 days",
        "Postponement rate: 1.2 average shifts per task",
        "Analytics check: High performance focus verified"
      ]
    },
    specialRules: [
      "Completions and postponement trend calculations refresh dynamically on entry."
    ],
    actions: [
      { label: "Export PDF Report", targetId: 47, description: "Compiles local data and triggers printable PDF toast" },
      { label: "Back", targetId: 46, description: "Returns to Settings & Reports cockpit gateway" }
    ]
  },
  {
    id: 48,
    module: "MODULE 7: REPORTS, REVIEWS & SETTINGS",
    moduleIndex: 7,
    name: "Health & Diet Progress Report",
    purpose: "Renders custom SVG nutrition graphs mapping water, steps, weight, and caloric deficit compliance.",
    sees: [
      "SVG bar charts tracing daily caloric intake deficits trends",
      "Weekly water, steps, weight history metrics grids",
      "Deficit targets compliance indicators badge",
      "Back button returning to settings panel"
    ],
    mockup: {
      type: "health_report",
      title: "Nutrition & Health Analytics",
      subtitle: "Weekly calories, hydration, steps & weights logs.",
      details: [
        "Daily Average intake: 1,580 kcal (Calorie target deficit hit)",
        "Water Average: 6.8 cups/day | Step Average: 8,420 steps/day",
        "Weight shift trend: -0.4kg / week average"
      ]
    },
    specialRules: [
      "Assembles logs, caloric objectives, steps entries, and weight histories into a progress sheet."
    ],
    actions: [
      { label: "Export Health PDF", targetId: 48, description: "Compiles water/food logs into progress sheet" },
      { label: "Back", targetId: 46, description: "Returns to Settings & Reports cockpit gateway" }
    ]
  },
  {
    id: 49,
    module: "MODULE 3: TASK, EVENT & CALENDAR MANAGEMENT",
    moduleIndex: 3,
    name: "LARA Smart Meeting Scheduler",
    purpose: "Automated group availability analyzer and meeting scheduler with Google Calendar sync.",
    sees: [
      "Participant email inputs (a@company.com, b@gmail.com, c@gmail.com, etc.)",
      "Interactive 9-step wizard flow checking free/busy times",
      "Real-time availability status grid with details of check permissions",
      "Best meeting time auto-recommendation Engine",
      "Google Meet link generation and RSVP tracking screen"
    ],
    mockup: {
      type: "meeting_scheduler",
      title: "LARA Smart Scheduler",
      subtitle: "Automated group availability check.",
      details: [
        "Title: Product Discussion | Date: 20 July",
        "Participants: 5 emails added",
        "Recommendation: 11:00 AM (4 of 4 checked available)"
      ]
    },
    specialRules: [
      "Respects privacy boundaries: LARA can only query free/busy and never retrieves event titles, descriptions, or locations."
    ],
    actions: [
      { label: "Check Availability", targetId: 49, description: "Launches multi-participant schedule sweep" },
      { label: "Schedule Meeting", targetId: 18, description: "Creates Calendar event & generates Meet link" }
    ]
  }
];
