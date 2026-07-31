import { useState, useEffect } from 'react';
import { GlobalSimulatorState } from '../types';
import { Sparkles, Mail, Lock, User, Phone, CheckCircle, ArrowRight, ArrowLeft, ShieldCheck, Flame, Dumbbell, Heart, HelpCircle, Chrome, Calendar, Mic, Layers, Bell, MapPin, Map, Brain, Moon, Smile, Check } from 'lucide-react';

interface ModuleRendererProps {
  activeScreenId: number;
  state: GlobalSimulatorState;
  onChangeState: (updater: (prev: GlobalSimulatorState) => GlobalSimulatorState) => void;
  onNavigate: (id: number) => void;
}

export default function PhoneScreensModule1({
  activeScreenId,
  state,
  onChangeState,
  onNavigate
}: ModuleRendererProps) {
  
  // States for interactive fields in Module 1
  const [emailInput, setEmailInput] = useState(state.userEmail);
  const [passwordInput, setPasswordInput] = useState('password123');
  const [nameInput, setNameInput] = useState(state.userName);
  const [otpInputs, setOtpInputs] = useState(['4', '8', '9', '2', '0', '1']);
  const [phoneInput, setPhoneInput] = useState('9876543210');
  const [otpResetInputs, setOtpResetInputs] = useState(['1', '9', '3', '2', '4', '0']);
  const [newPass, setNewPass] = useState('');
  const [newPassConfirm, setNewPassConfirm] = useState('');

  // Synchronize state changes back to global context when profile setup changes
  const updateProfileMetric = (field: string, value: any) => {
    onChangeState(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Run dynamic Deficit / Surplus calculation
  const calculatedBMR = Math.round(
    10 * state.weight + 6.25 * state.height - 5 * state.age + (state.gender === 'Female' ? -161 : state.gender === 'Male' ? 5 : -80)
  );
  
  const multiplierMap = {
    'Not Much': 1.2,
    'Lightly Active': 1.375,
    'Moderately Active': 1.55,
    'Very Active': 1.725
  };
  const maintenance = Math.round(calculatedBMR * multiplierMap[state.activityLevel]);
  let computedDailyTarget = maintenance;
  if (state.goal === 'Weight Loss') computedDailyTarget = maintenance - 500;
  else if (state.goal === 'Weight Gain') computedDailyTarget = maintenance + 400;

  // Handle OTP inputs focus hopping
  const handleOtpChange = (index: number, val: string) => {
    const updated = [...otpInputs];
    updated[index] = val.slice(-1);
    setOtpInputs(updated);
  };

  return (
    <div className={`w-full h-full bg-slate-950 flex flex-col text-slate-100 font-sans select-none relative custom-scrollbar ${activeScreenId === 1 ? 'overflow-hidden p-3' : 'overflow-y-auto p-4'}`}>
      
      {/* 1. INTRO SCREEN — What is LARA? */}
      {activeScreenId === 1 && (
        <div className="flex-1 flex flex-col justify-between py-1.5 animate-fade-in" id="screen-splash">

          {/* Header */}
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center mb-1 shadow-[0_0_20px_rgba(16,185,129,0.12)] animate-pulse">
              <Sparkles className="w-5 h-5 text-emerald-500" />
            </div>
            <h1 className="text-xl font-black text-white tracking-tight text-center">
              LARA <span className="text-emerald-400">Assistant</span>
            </h1>
            <p className="text-[10px] text-slate-400 text-center max-w-[180px] mt-0.5 leading-tight font-medium">
              I'm LARA. Let's manage your schedule, health, and tasks together.
            </p>
          </div>

          {/* 4 Features inside ONE circle — quadrant wheel */}
          <div className="flex justify-center my-2">
            <div className="relative w-[240px] h-[240px] rounded-full border-2 border-slate-700/60 bg-slate-900/60 shadow-[0_0_30px_rgba(16,185,129,0.06)]">

              {/* Center dot / LARA label */}
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="w-8 h-8 rounded-full bg-slate-950 border-2 border-emerald-500/40 flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </div>

              {/* Divider lines through center */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="absolute w-full h-px bg-slate-700/50" />
                <div className="absolute h-full w-px bg-slate-700/50" />
              </div>

              {/* Top-Left: Personal Assistant */}
              <div className="absolute top-[8%] left-[8%] w-[38%] h-[38%] flex flex-col items-center justify-center text-center">
                <div className="w-7 h-7 rounded-full bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mb-0.5">
                  <Bell className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <p className="text-[8.5px] font-bold text-slate-200 leading-tight">Personal<br/>Assistant</p>
                <p className="text-[7px] text-slate-400 leading-none mt-0.5">Tasks & Alerts</p>
              </div>

              {/* Top-Right: Smart Calendar */}
              <div className="absolute top-[8%] right-[8%] w-[38%] h-[38%] flex flex-col items-center justify-center text-center">
                <div className="w-7 h-7 rounded-full bg-blue-500/15 border border-blue-500/30 flex items-center justify-center mb-0.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-400" />
                </div>
                <p className="text-[8.5px] font-bold text-slate-200 leading-tight">Smart<br/>Calendar</p>
                <p className="text-[7px] text-slate-400 leading-none mt-0.5">Custom Alarms</p>
              </div>

              {/* Bottom-Left: Health & Wellness */}
              <div className="absolute bottom-[8%] left-[8%] w-[38%] h-[38%] flex flex-col items-center justify-center text-center">
                <div className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-0.5">
                  <Heart className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <p className="text-[8.5px] font-bold text-slate-200 leading-tight">Health &<br/>Wellness</p>
                <p className="text-[7px] text-slate-400 leading-none mt-0.5">AI Food Scan</p>
              </div>

              {/* Bottom-Right: Nearby Places & Hotels */}
              <div className="absolute bottom-[8%] right-[8%] w-[38%] h-[38%] flex flex-col items-center justify-center text-center">
                <div className="w-7 h-7 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mb-0.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <p className="text-[8.5px] font-bold text-slate-200 leading-tight">Nearby Places<br/>& Hotels</p>
                <p className="text-[7px] text-slate-400 leading-none mt-0.5">Search & Book</p>
              </div>

            </div>
          </div>

          {/* Bottom Actions */}
          <div className="space-y-1.5 px-0.5">
            <button
              onClick={() => onNavigate(3)}
              className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10 cursor-pointer"
            >
              Create an Account <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onNavigate(2)}
              className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-[10.5px] text-slate-400 font-semibold cursor-pointer transition-colors text-center"
            >
              Already have an account? <span className="text-emerald-400 font-bold">Log In</span>
            </button>
          </div>
        </div>
      )}


      {/* 2. LOGIN SCREEN */}
      {activeScreenId === 2 && (
        <div className="flex-1 flex flex-col justify-between py-6 animate-fade-in" id="screen-login">
          <div className="space-y-6 pt-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white tracking-tight">Welcome Back</h2>
              <p className="text-xs text-slate-400">Login to sync LARA with your schedules and meals.</p>
            </div>

            {/* Inputs */}
            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Password</label>
                  <button onClick={() => onNavigate(6)} className="text-[10px] text-emerald-400 hover:underline">Forgot Password?</button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => {
                  onChangeState(prev => ({ ...prev, userEmail: emailInput }));
                  onNavigate(9);
                }}
                disabled={emailInput.length < 5 || passwordInput.length < 6}
                className="w-full py-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-semibold shadow-lg shadow-emerald-500/15 transition-all text-center"
              >
                Login
              </button>

              <button
                onClick={() => {
                  onChangeState(prev => ({ ...prev, userName: 'Sushmitha', userEmail: 'sushmitha@vriksha.ai' }));
                  onNavigate(9);
                }}
                className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 font-semibold transition-all flex items-center justify-center gap-2"
              >
                <Chrome className="w-3.5 h-3.5 text-red-400" />
                Continue with Google
              </button>
            </div>
          </div>

          <div className="space-y-4 text-center">
            <button onClick={() => onNavigate(5)} className="text-[11px] text-slate-400 hover:text-white transition-colors underline decoration-slate-700">
              Login with Mobile Number
            </button>
            <p className="text-[11px] text-slate-500">
              New to LARA? <button onClick={() => onNavigate(3)} className="text-emerald-400 hover:underline font-semibold">Sign Up</button>
            </p>
          </div>
        </div>
      )}

      {/* 3. SIGN UP SCREEN */}
      {activeScreenId === 3 && (
        <div className="flex-1 flex flex-col justify-between py-6 animate-fade-in" id="screen-signup">
          <div className="space-y-5 pt-2">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white tracking-tight">Create Account</h2>
              <p className="text-xs text-slate-400">Join thousands improving productivity & nutrition.</p>
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Full Name</label>
                <div className="relative">
                  <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Sushmitha"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    placeholder="sushmitha@vriksha.ai"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Password</label>
                <div className="relative">
                  <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40"
                  />
                </div>
                {/* password meter */}
                <div className="flex gap-1 mt-1.5">
                  <div className="h-1 flex-1 bg-emerald-500 rounded-full"></div>
                  <div className="h-1 flex-1 bg-emerald-500 rounded-full"></div>
                  <div className="h-1 flex-1 bg-emerald-500 rounded-full"></div>
                  <div className="h-1 flex-1 bg-slate-800 rounded-full"></div>
                </div>
                <span className="text-[9px] text-emerald-400 font-medium">Strong Password</span>
              </div>
            </div>

            <button
              onClick={() => {
                onChangeState(prev => ({ ...prev, userName: nameInput, userEmail: emailInput }));
                onNavigate(4);
              }}
              className="w-full py-2 mt-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-semibold shadow-lg transition-all"
            >
              Sign Up
            </button>
          </div>

          <div className="text-center pt-2">
            <p className="text-[11px] text-slate-500">
              Already have an account? <button onClick={() => onNavigate(2)} className="text-emerald-400 hover:underline font-semibold">Login</button>
            </p>
          </div>
        </div>
      )}

      {/* 4. OTP VERIFICATION */}
      {activeScreenId === 4 && (
        <div className="flex-1 flex flex-col justify-between py-6 animate-fade-in" id="screen-otp">
          <div className="space-y-6 pt-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white tracking-tight">Enter Code</h2>
              <p className="text-xs text-slate-400">A 6-digit passcode has been sent to your inbox.</p>
            </div>

            {/* Code inputs */}
            <div className="flex justify-between gap-2 px-1">
              {otpInputs.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  className="w-10 h-11 bg-slate-900 border border-slate-800 text-slate-100 rounded-lg text-center text-sm font-semibold focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              ))}
            </div>

            <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>Expires in 14:32</span>
              <button className="text-slate-600 cursor-not-allowed">Resend OTP (Inactive)</button>
            </div>

            <button
              onClick={() => onNavigate(9)}
              className="w-full py-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-semibold transition-all"
            >
              Verify OTP
            </button>
          </div>

          <div className="text-center">
            <button onClick={() => onNavigate(3)} className="text-[11px] text-slate-400 hover:underline">
              Back to Sign Up
            </button>
          </div>
        </div>
      )}

      {/* 5. MOBILE LOGIN SCREEN */}
      {activeScreenId === 5 && (
        <div className="flex-1 flex flex-col justify-between py-6 animate-fade-in" id="screen-login-mobile">
          <div className="space-y-6 pt-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white tracking-tight">Mobile Login</h2>
              <p className="text-xs text-slate-400">Enter phone number to receive a temporary login code.</p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Mobile Number</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 font-mono">+91</span>
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full pl-12 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40 font-mono"
                />
              </div>
            </div>

            <button
              onClick={() => onNavigate(4)}
              className="w-full py-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-semibold transition-all"
            >
              Send OTP
            </button>
          </div>

          <div className="text-center">
            <button onClick={() => onNavigate(2)} className="text-[11px] text-emerald-400 hover:underline">
              Back to Email Login
            </button>
          </div>
        </div>
      )}

      {/* 6. FORGOT PASSWORD - EMAIL ENTRY */}
      {activeScreenId === 6 && (
        <div className="flex-1 flex flex-col justify-between py-6 animate-fade-in" id="screen-forgot-email">
          <div className="space-y-6 pt-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white tracking-tight">Reset Password</h2>
              <p className="text-xs text-slate-400">Retrieve access to your LARA profile instantly.</p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40"
                />
              </div>
            </div>

            <button
              onClick={() => onNavigate(7)}
              className="w-full py-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-semibold transition-all"
            >
              Send OTP
            </button>
          </div>

          <div className="text-center">
            <button onClick={() => onNavigate(2)} className="text-[11px] text-slate-400 hover:underline">
              Back to Login
            </button>
          </div>
        </div>
      )}

      {/* 7. FORGOT PASSWORD - OTP RESET */}
      {activeScreenId === 7 && (
        <div className="flex-1 flex flex-col justify-between py-6 animate-fade-in" id="screen-forgot-otp">
          <div className="space-y-6 pt-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white tracking-tight">Reset Verification</h2>
              <p className="text-xs text-slate-400">Enter security code sent to verify password reset.</p>
            </div>

            {/* Code inputs */}
            <div className="flex justify-between gap-2 px-1">
              {otpResetInputs.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const next = [...otpResetInputs];
                    next[idx] = e.target.value.slice(-1);
                    setOtpResetInputs(next);
                  }}
                  className="w-10 h-11 bg-slate-900 border border-slate-800 text-slate-100 rounded-lg text-center text-sm font-semibold focus:outline-none focus:border-emerald-500"
                />
              ))}
            </div>

            <div className="text-xs text-amber-400 bg-amber-500/5 p-2 rounded border border-amber-500/20 text-center font-mono">
              Session: Valid for 5 minutes
            </div>

            <button
              onClick={() => onNavigate(8)}
              className="w-full py-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-semibold transition-all"
            >
              Verify OTP
            </button>
          </div>

          <div className="text-center">
            <button onClick={() => onNavigate(6)} className="text-[11px] text-slate-400 hover:underline">
              Back to Reset Email
            </button>
          </div>
        </div>
      )}

      {/* 8. FORGOT PASSWORD - NEW PASSWORD SETUP */}
      {activeScreenId === 8 && (
        <div className="flex-1 flex flex-col justify-between py-6 animate-fade-in" id="screen-forgot-newpass">
          <div className="space-y-6 pt-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white tracking-tight">Secure Password</h2>
              <p className="text-xs text-slate-400">Set your new password to regain dashboard entry.</p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">New Password</label>
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Confirm New Password</label>
                <input
                  type="password"
                  value={newPassConfirm}
                  onChange={(e) => setNewPassConfirm(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40"
                />
              </div>
            </div>

            <button
              onClick={() => onNavigate(2)}
              className="w-full py-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-semibold transition-all"
            >
              Save Password
            </button>
          </div>
        </div>
      )}

      {/* 9 - 10. ONBOARDING SLIDES (Merged to 2 screens) */}
      {activeScreenId >= 9 && activeScreenId <= 11 && (
        <div className="flex-1 flex flex-col justify-between py-6 animate-fade-in" id={`screen-onboarding-${activeScreenId}`}>
          {/* Top skip link */}
          <div className="flex justify-end">
            {activeScreenId < 11 ? (
              <button onClick={() => onNavigate(13)} className="text-xs text-slate-500 hover:text-slate-300 cursor-pointer">
                Skip
              </button>
            ) : (
              <div className="h-4"></div>
            )}
          </div>

          {/* Graphics Area */}
          <div className="flex-1 flex flex-col items-center justify-center p-4 space-y-6 my-auto">
            {activeScreenId === 9 && (
              <div className="w-full max-w-[200px] aspect-square rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex flex-col items-center justify-center p-4 text-center space-y-3 shadow-lg shadow-indigo-500/5">
                <div className="flex gap-2">
                  <div className="relative w-10 h-10 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-indigo-400">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="relative w-10 h-10 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-indigo-400">
                    <Mic className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Assistant & Planner</h4>
                  <p className="text-[10px] text-slate-400 mt-1 font-medium">Use voice or text to manage tasks, schedules, and smart alarms.</p>
                </div>
              </div>
            )}

            {activeScreenId === 10 && (
              <div className="w-full max-w-[200px] aspect-square rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col items-center justify-center p-4 text-center space-y-3 shadow-lg shadow-emerald-500/5">
                <div className="flex gap-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-emerald-400">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-emerald-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Health & Wellness</h4>
                  <p className="text-[10px] text-slate-400 mt-1 font-medium">Log meals with AI, track steps, monitor hydration, and optimize sleep.</p>
                </div>
              </div>
            )}

            {/* Slide 3: Nearby Search & Hotels */}
            {activeScreenId === 11 && (
              <div className="w-full max-w-[200px] aspect-square rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col items-center justify-center p-4 text-center space-y-3 shadow-lg shadow-amber-500/5">
                <div className="flex gap-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-amber-400">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-amber-400">
                    <Map className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Search Nearby Places & Hotels</h4>
                  <p className="text-[10px] text-slate-400 mt-1 font-medium">Search nearby places and find budget-friendly hotels with just one tap.</p>
                </div>
              </div>
            )}

          </div>

          {/* Bottom navigation bar */}
          <div className="space-y-4">
            {/* Progress Dots — 3 slides */}
            <div className="flex justify-center gap-1.5">
              {[9, 10, 11].map((s) => (
                <div key={s} className={`h-1.5 rounded-full transition-all ${s === activeScreenId ? 'w-4 bg-emerald-400' : 'w-1.5 bg-slate-800'}`} />
              ))}
            </div>

            <div className="flex justify-between items-center px-2">
              {activeScreenId > 9 ? (
                <button onClick={() => onNavigate(activeScreenId - 1)} className="text-xs font-semibold text-slate-400 hover:text-white px-2 py-1 cursor-pointer">
                  Back
                </button>
              ) : (
                <div className="w-12"></div>
              )}

              {activeScreenId < 11 ? (
                <button
                  onClick={() => onNavigate(activeScreenId + 1)}
                  className="px-4 py-1.5 bg-emerald-500 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={() => onNavigate(13)}
                  className="px-5 py-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-bold shadow-lg shadow-emerald-500/15 cursor-pointer transition-all"
                >
                  Get Started
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 13. PROFILE SETUP SCREEN 1 */}
      {activeScreenId === 13 && (
        <div className="flex-1 flex flex-col justify-between py-4 animate-fade-in" id="screen-profile-1">
          <div className="space-y-4">
            {/* Header / Step Indicator */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>PROFILE ONBOARDING</span>
                <span>STEP 1 OF 3</span>
              </div>
              <div className="h-1 bg-slate-900 rounded-full">
                <div className="h-full w-1/3 bg-emerald-500 rounded-full"></div>
              </div>
            </div>

            <div className="space-y-1">
              <h2 className="text-base font-bold text-white">Physical Metrics</h2>
              <p className="text-[11px] text-slate-400 leading-tight">We calculate your unique BMR based on these data points.</p>
            </div>

            <div className="space-y-3 bg-slate-900/40 p-3 rounded-lg border border-slate-800/80">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Name</label>
                <input
                  type="text"
                  value={state.userName}
                  onChange={(e) => updateProfileMetric('userName', e.target.value)}
                  className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Age</label>
                  <input
                    type="number"
                    value={state.age}
                    onChange={(e) => updateProfileMetric('age', parseInt(e.target.value) || 28)}
                    className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Gender</label>
                  <select
                    value={state.gender}
                    onChange={(e: any) => updateProfileMetric('gender', e.target.value)}
                    className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Height (cm)</label>
                  <input
                    type="number"
                    value={state.height}
                    onChange={(e) => updateProfileMetric('height', parseInt(e.target.value) || 172)}
                    className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-mono font-bold uppercase">Weight (kg)</label>
                  <input
                    type="number"
                    value={state.weight}
                    onChange={(e) => updateProfileMetric('weight', parseFloat(e.target.value) || 68.0)}
                    className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 font-mono"
                  />
                </div>
              </div>

            </div>
          </div>

          <div className="space-y-2 mt-4">
            <button
              onClick={() => onNavigate(14)}
              disabled={state.age < 13 || state.height < 100 || state.weight < 30}
              className="w-full py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              Next Step <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeState(prev => ({
                  ...prev,
                  userName: prev.userName || 'Sushmitha',
                  profession: prev.profession || 'Student'
                }));
                onNavigate(17);
              }}
              className="w-full text-center py-1.5 text-slate-500 hover:text-slate-300 text-[10px] font-semibold underline cursor-pointer"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* 14. PROFILE SETUP SCREEN 2 */}
      {activeScreenId === 14 && (() => {
        const selectedGoalsList = Array.isArray(state.goals) && state.goals.length > 0
          ? state.goals
          : (state.goal ? state.goal.split(',').map(s => s.trim()).filter(Boolean) : ['Weight Loss']);

        const toggleGoal = (goalId: string) => {
          let updated: string[];
          if (selectedGoalsList.includes(goalId)) {
            if (selectedGoalsList.length === 1) return; // Keep at least 1 selected
            updated = selectedGoalsList.filter(g => g !== goalId);
          } else {
            updated = [...selectedGoalsList, goalId];
          }
          onChangeState(prev => ({
            ...prev,
            goals: updated,
            goal: updated.join(', ')
          }));
        };

        return (
          <div className="flex-1 flex flex-col justify-between py-2 animate-fade-in" id="screen-profile-2">
            <div className="space-y-3">
              {/* Header / Step Indicator */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>GOAL IDENTIFICATION</span>
                  <span>STEP 2 OF 3</span>
                </div>
                <div className="h-1 bg-slate-900 rounded-full">
                  <div className="h-full w-2/3 bg-emerald-500 rounded-full"></div>
                </div>
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-0.5">
                <h2 className="text-base font-bold text-white">What is your goal?</h2>
                <p className="text-[10px] text-slate-400 leading-tight">Choose one or more goals that matter to you.</p>
              </div>

              {/* Primary Goals - Stacked Full Width Cards */}
              <div className="space-y-2">
                {[
                  {
                    id: 'Weight Loss',
                    label: 'Weight Loss',
                    desc: 'Burn fat and achieve a healthy weight.',
                    bgColor: 'bg-emerald-500/15 text-emerald-400',
                    icon: <Flame className="w-4 h-4" />
                  },
                  {
                    id: 'Weight Gain',
                    label: 'Weight Gain',
                    desc: 'Build healthy body weight and muscle.',
                    bgColor: 'bg-purple-500/15 text-purple-400',
                    icon: <Dumbbell className="w-4 h-4" />
                  },
                  {
                    id: 'Stay Healthy (Wellness)',
                    label: 'Stay Healthy (Wellness)',
                    desc: 'Maintain overall health and well-being.',
                    bgColor: 'bg-blue-500/15 text-blue-400',
                    icon: <ShieldCheck className="w-4 h-4" />
                  }
                ].map((item) => {
                  const isSel = selectedGoalsList.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleGoal(item.id)}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isSel
                          ? 'bg-slate-900 border-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/30'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${item.bgColor}`}>
                          {item.icon}
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-slate-100 leading-tight">{item.label}</p>
                          <p className="text-[9px] text-slate-400 mt-0.5 leading-snug">{item.desc}</p>
                        </div>
                      </div>
                      <div className="shrink-0 ml-2">
                        {isSel ? (
                          <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-slate-700" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Wellness Preference (Optional) */}
              <div className="space-y-1.5 pt-1">
                <div>
                  <h3 className="text-[11px] font-bold text-slate-200">Wellness Preference (Optional)</h3>
                  <p className="text-[9px] text-slate-400">Choose one or more areas you'd like to improve.</p>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'Better Focus', label: 'Better Focus', icon: <Brain className="w-4 h-4 text-emerald-400" /> },
                    { id: 'Better Sleep', label: 'Better Sleep', icon: <Moon className="w-4 h-4 text-purple-400" /> },
                    { id: 'Less Stress', label: 'Less Stress', icon: <Smile className="w-4 h-4 text-amber-400" /> }
                  ].map((w) => {
                    const isSel = selectedGoalsList.includes(w.id);
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => toggleGoal(w.id)}
                        className={`p-2 rounded-xl border flex flex-col items-center justify-between text-center relative transition-all cursor-pointer ${
                          isSel
                            ? 'bg-slate-900 border-emerald-500/80 ring-1 ring-emerald-500/30'
                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <div className="absolute top-1.5 right-1.5">
                          {isSel ? (
                            <div className="w-3.5 h-3.5 rounded bg-emerald-500 flex items-center justify-center text-slate-950">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </div>
                          ) : (
                            <div className="w-3.5 h-3.5 rounded border border-slate-700" />
                          )}
                        </div>
                        <div className="my-1.5 p-1.5 rounded-full bg-slate-950 border border-slate-800">
                          {w.icon}
                        </div>
                        <p className="text-[9.5px] font-bold text-slate-200 leading-tight">{w.label}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Banner note at bottom */}
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-[9px] text-emerald-300 leading-snug">
                  Based on your selections and health conditions, LARA will recommend the best nutrition, workouts and wellness activities for you.
                </p>
              </div>

            </div>

            <div className="space-y-2 mt-3">
              <div className="flex gap-2">
                <button onClick={() => onNavigate(13)} className="flex-1 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-400 font-bold cursor-pointer">
                  Back
                </button>
                <button
                  onClick={() => onNavigate(15)}
                  className="flex-[2] py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs cursor-pointer transition-all"
                >
                  Next Step
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onChangeState(prev => ({
                    ...prev,
                    userName: prev.userName || 'Sushmitha',
                    profession: prev.profession || 'Student'
                  }));
                  onNavigate(17);
                }}
                className="w-full text-center py-1.5 text-slate-500 hover:text-slate-300 text-[10px] font-semibold underline cursor-pointer"
              >
                Skip
              </button>
            </div>
          </div>
        );
      })()}

      {/* 15. PROFILE SETUP SCREEN 3 */}
      {activeScreenId === 15 && (
        <div className="flex-1 flex flex-col justify-between py-4 animate-fade-in" id="screen-profile-3">
          <div className="space-y-4">
            {/* Header / Step Indicator */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>METABOLIC COEFFICIENT</span>
                <span>STEP 3 OF 3</span>
              </div>
              <div className="h-1 bg-slate-900 rounded-full">
                <div className="h-full w-full bg-emerald-500 rounded-full"></div>
              </div>
            </div>

            <div className="space-y-1">
              <h2 className="text-base font-bold text-white">How active are you?</h2>
            </div>

            {/* Selector list */}
            <div className="space-y-2">
              {[
                { val: 'Not Much', label: 'Not Much (Sedentary)', fact: '1.2x' },
                { val: 'Lightly Active', label: 'Lightly Active (1-3 days)', fact: '1.375x' },
                { val: 'Moderately Active', label: 'Moderately Active (3-5 days)', fact: '1.55x' },
                { val: 'Very Active', label: 'Very Active (6-7 days)', fact: '1.725x' },
              ].map((act) => {
                const isSel = state.activityLevel === act.val;
                return (
                  <button
                    key={act.val}
                    onClick={() => updateProfileMetric('activityLevel', act.val)}
                    className={`w-full p-2 px-3 rounded-lg border text-left flex justify-between items-center transition-all cursor-pointer ${
                      isSel
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400'
                    }`}
                  >
                    <span className="text-xs font-semibold">{act.label}</span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-950 text-slate-500">
                      {act.fact}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Target Budget box displaying calculations dynamically */}
            <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2 text-center shadow-lg shadow-emerald-500/5">
              <p className="text-[10px] font-mono text-slate-500 tracking-wider">YOUR METABOLIC DAILY TARGET</p>
              <h3 className="text-xl font-extrabold text-white font-sans tracking-tight">
                {computedDailyTarget} <span className="text-xs font-normal text-emerald-400">kcal</span>
              </h3>
              <p className="text-[9.5px] text-slate-400 leading-tight px-1.5">
                BMR of <span className="font-mono text-white">{calculatedBMR} kcal</span> multiplied by <span className="font-semibold text-emerald-400">{state.activityLevel}</span> multiplier, adjusted for your <span className="font-semibold text-emerald-400">{state.goal}</span> deficit/surplus limits.
              </p>
            </div>
          </div>

          <div className="space-y-2 mt-4">
            <div className="flex gap-2">
              <button onClick={() => onNavigate(14)} className="flex-1 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-400 font-bold cursor-pointer">
                Back
              </button>
              <button
                onClick={() => {
                  onChangeState(prev => ({
                    ...prev,
                    calorieTarget: computedDailyTarget,
                    userName: state.userName || 'Sushmitha',
                    profession: state.profession || 'Student'
                  }));
                  onNavigate(17);
                }}
                className="flex-[2] py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs cursor-pointer transition-all"
              >
                Finish Setup
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                onChangeState(prev => ({
                  ...prev,
                  userName: prev.userName || 'Sushmitha',
                  profession: prev.profession || 'Student'
                }));
                onNavigate(17);
              }}
              className="w-full text-center py-1.5 text-slate-500 hover:text-slate-300 text-[10px] font-semibold underline cursor-pointer"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* 16. CONNECT EMAIL ACCOUNTS SCREEN */}
      {activeScreenId === 16 && (
        <div className="flex-1 flex flex-col justify-between py-4 animate-fade-in" id="screen-connect-email">
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-white">Connected Accounts</h2>
              <p className="text-xs text-slate-400">Connect workspace accounts to feed LARA.</p>
            </div>

            <div className="space-y-2">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-white">sushmitha@vriksha.ai</p>
                  <p className="text-[10px] text-slate-500 font-mono uppercase mt-0.5">Google Workspace: Active</p>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full font-bold">Active</span>
              </div>

              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-white">personal.sush@outlook.com</p>
                  <p className="text-[10px] text-slate-500 font-mono uppercase mt-0.5">Outlook Calendar: Syncing</p>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 bg-yellow-500/10 text-yellow-500 rounded-full font-bold">Syncing</span>
              </div>
            </div>

            <button
              onClick={() => alert('Simulating Google/Outlook account connector popup OAuth authentication...')}
              className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 font-semibold flex items-center justify-center gap-1.5"
            >
              <Chrome className="w-3.5 h-3.5 text-red-400" />
              Add Corporate Account
            </button>
          </div>

          <button
            onClick={() => onNavigate(46)}
            className="w-full py-2 bg-slate-900 hover:bg-slate-850 border border-slate-850 text-slate-300 font-bold rounded-lg text-xs"
          >
            Back to Settings
          </button>
        </div>
      )}

    </div>
  );
}
