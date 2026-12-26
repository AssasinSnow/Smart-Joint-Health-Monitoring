import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  UserCheck,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Sun,
  Moon,
  ArrowRight,
  KeyRound,
  CheckSquare
} from 'lucide-react';
import { AppLogo } from '../components/common/AppLogo';
import { useJointStore } from '../store/useJointStore';
import { UserRole } from '../types/auth';
import { DEMO_ACCOUNTS } from '../lib/auth';

export const LoginPage: React.FC = () => {
  const { loginUser, preferredLoginRole, isDarkMode, toggleTheme } = useJointStore();

  const [selectedRole, setSelectedRole] = useState<UserRole>(preferredLoginRole || 'operator');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setSelectedRole(preferredLoginRole || 'operator');
  }, [preferredLoginRole]);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMsg(null);
  };

  const handleQuickFill = (role: UserRole) => {
    const account = DEMO_ACCOUNTS[role];
    setSelectedRole(role);
    setUsername(account.username);
    setPassword(account.password);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginUser(selectedRole, username, password, rememberSession);
    if (!res.ok) {
      setErrorMsg(res.error || 'Authentication failed.');
    } else {
      setErrorMsg(null);
    }
  };

  const isAdmin = selectedRole === 'admin';

  return (
    <div className="min-h-[100dvh] bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-colors relative overflow-hidden">
      {/* Subtle electrical grid background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-copper-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl"
      />

      {/* Top Bar */}
      <div className="w-full max-w-md mx-auto flex items-center justify-between py-2 relative z-10">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Web &amp; Mobile Telemetry Portal</span>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center shadow-sm"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>
      </div>

      {/* Main Centered Login Card */}
      <main className="w-full max-w-md mx-auto my-auto py-4 relative z-10">
        <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700/90 rounded-3xl shadow-2xl overflow-hidden">
          {/* Card Header Banner */}
          <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 px-6 py-6 text-white border-b border-navy-800">
            <div className="flex items-center gap-3.5">
              <AppLogo className="w-12 h-12 sm:w-14 sm:h-14 flex-shrink-0 shadow-lg shadow-copper-500/20" />
              <div className="min-w-0">
                <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-copper-500/20 text-copper-300 border border-copper-500/30 mb-1">
                  B.Tech EEE Capstone
                </span>
                <h1 className="text-xl font-bold tracking-tight text-white truncate">
                  Smart Joint Monitor
                </h1>
                <p className="text-xs text-slate-300 truncate">
                  Bolted Busbar Health &amp; Access Control
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Role Selector Tabs (Operator vs Admin) */}
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Select Access Role
              </label>
              <div className="grid grid-cols-2 gap-2.5" role="tablist" aria-label="Login Role">
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedRole === 'operator'}
                  onClick={() => handleRoleSelect('operator')}
                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col gap-1 min-h-[76px] ${
                    selectedRole === 'operator'
                      ? 'bg-cyan-500/10 border-cyan-500 text-cyan-700 dark:text-cyan-300 shadow-sm ring-1 ring-cyan-500/30'
                      : 'bg-slate-50 dark:bg-navy-800/60 border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-navy-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <UserCheck className="w-4 h-4 flex-shrink-0" />
                    <span className="text-[10px] font-mono font-bold uppercase">Shift</span>
                  </div>
                  <span className="text-sm font-bold leading-tight">Operator</span>
                  <span className="text-[10px] opacity-80 leading-snug">
                    Telemetry &amp; Alerts
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedRole === 'admin'}
                  onClick={() => handleRoleSelect('admin')}
                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col gap-1 min-h-[76px] ${
                    selectedRole === 'admin'
                      ? 'bg-copper-500/10 border-copper-500 text-copper-700 dark:text-copper-300 shadow-sm ring-1 ring-copper-500/30'
                      : 'bg-slate-50 dark:bg-navy-800/60 border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-navy-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                    <span className="text-[10px] font-mono font-bold uppercase">Root</span>
                  </div>
                  <span className="text-sm font-bold leading-tight">Administrator</span>
                  <span className="text-[10px] opacity-80 leading-snug">
                    Calibration &amp; Config
                  </span>
                </button>
              </div>
            </div>

            {/* Active Role Scope Note */}
            <div
              className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                isAdmin
                  ? 'bg-copper-500/5 border-copper-500/20 text-copper-700 dark:text-copper-300'
                  : 'bg-cyan-500/5 border-cyan-500/20 text-cyan-700 dark:text-cyan-300'
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="w-4 h-4 flex-shrink-0" />
              ) : (
                <UserCheck className="w-4 h-4 flex-shrink-0" />
              )}
              <span>
                {isAdmin
                  ? 'Admin access unlocks MQTT/HTTP setup, JHI calibration & threshold tuning.'
                  : 'Operator access enables live dashboard monitoring, alert response & inspection logs.'}
              </span>
            </div>

            {/* Login Error Alert */}
            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2 font-medium"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {isAdmin ? 'Administrator ID' : 'Operator ID'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder={isAdmin ? 'Enter admin ID (e.g. admin)' : 'Enter operator ID (e.g. operator)'}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-copper-500 focus:ring-2 focus:ring-copper-500/20 min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-copper-500 focus:ring-2 focus:ring-copper-500/20 min-h-[44px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={e => setRememberSession(e.target.checked)}
                  className="rounded border-slate-300 dark:border-navy-600 text-copper-500 focus:ring-copper-500"
                />
                <span>Keep me signed in on this device</span>
              </label>

              <button
                type="submit"
                className={`w-full py-3 px-4 rounded-xl text-sm font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 min-h-[48px] ${
                  isAdmin
                    ? 'bg-copper-500 hover:bg-copper-600 shadow-copper-500/25'
                    : 'bg-cyan-600 hover:bg-cyan-700 shadow-cyan-600/25'
                }`}
              >
                <span>Sign In as {isAdmin ? 'Administrator' : 'Operator'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Demo Credentials Helper */}
            <div className="pt-4 border-t border-slate-200 dark:border-navy-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-copper-500" />
                  Demo Credentials (1-Tap Fill)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => handleQuickFill('operator')}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800/80 border border-slate-200 dark:border-navy-700 hover:border-cyan-500/60 text-left transition-colors"
                >
                  <div className="font-bold text-cyan-600 dark:text-cyan-400 flex items-center gap-1">
                    <CheckSquare className="w-3 h-3" />
                    <span>Fill Operator</span>
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    operator / op123
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickFill('admin')}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800/80 border border-slate-200 dark:border-navy-700 hover:border-copper-500/60 text-left transition-colors"
                >
                  <div className="font-bold text-copper-600 dark:text-copper-400 flex items-center gap-1">
                    <CheckSquare className="w-3 h-3" />
                    <span>Fill Admin</span>
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    admin / admin123
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center text-[11px] text-slate-400 font-mono relative z-10">
        Auxiliary Predictive Monitoring • Dedicated MCCB Protection Required
      </footer>
    </div>
  );
};
