import React, { useState } from 'react';
import { useLaundry } from '../context/LaundryContext';
import { 
  LogIn, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  UserCheck, 
  AlertCircle,
  Sparkles,
  ArrowRight,
  User
} from 'lucide-react';

export default function LoginPage({ setActivePage }) {
  const { loginUser } = useLaundry();

  const [roleTab, setRoleTab] = useState('resident'); // 'resident' or 'admin'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleRoleTabChange = (tab) => {
    setRoleTab(tab);
    setError('');
    setIdentifier('');
    setPassword('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError('Please provide your Room Number / Email and password.');
      return;
    }

    const res = await loginUser(identifier.trim(), password);
    if (res.success) {
      if (res.user?.role === 'admin') {
        setActivePage('admin');
      } else {
        setActivePage('home');
      }
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 px-4">
      <div className="bg-white rounded-[32px] sm:rounded-[36px] shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className={`p-8 text-white text-center transition-colors duration-300 ${
          roleTab === 'admin'
            ? 'bg-slate-950'
            : 'bg-slate-950'
        }`}>
          <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-full mx-auto flex items-center justify-center mb-3">
            {roleTab === 'admin' ? (
              <ShieldCheck className="w-7 h-7 text-white" />
            ) : (
              <LogIn className="w-7 h-7 text-white" />
            )}
          </div>
          <h2 className="text-2xl font-bold font-heading">
            {roleTab === 'admin' ? 'Hostel Warden Portal' : 'Block C Laundry Portal'}
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            {roleTab === 'admin'
              ? 'Authorized login for Warden K. Ramanathan'
              : 'Sign in to reserve machine slots and track laundry'}
          </p>
        </div>

        {/* Role Tab Switcher */}
        <div className="p-3 bg-slate-100 border-b border-slate-200 flex gap-2">
          <button
            type="button"
            onClick={() => handleRoleTabChange('resident')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-full transition flex items-center justify-center gap-1.5 ${
              roleTab === 'resident'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Resident Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => handleRoleTabChange('admin')}
            className={`flex-1 py-2.5 text-xs font-bold rounded-full transition flex items-center justify-center gap-1.5 ${
              roleTab === 'admin'
                ? 'bg-slate-950 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin / Warden</span>
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {roleTab === 'admin' && (
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-xs text-purple-900">
              <span className="font-bold">Warden Credentials:</span> Signing in here grants access to the restricted Admin Dashboard, machine toggle controls, and resident complaints.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {roleTab === 'admin' ? 'Warden Email' : 'Room Number or Email'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setError('');
                  }}
                  placeholder={roleTab === 'admin' ? 'warden@hostel.edu' : 'e.g. C-105 or aarav@hostel.edu'}
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex justify-between">
                <span>Password</span>
                <span className="text-[10px] text-slate-400">
                  {roleTab === 'admin' ? 'Default: admin123' : 'Default: password123'}
                </span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter your password"
                  required
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm rounded-full shadow-lg transition flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{roleTab === 'admin' ? 'Access Admin Dashboard' : 'SignIn to Resident Portal'}</span>
            </button>
          </form>

          {/* Footer Link to Register */}
          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              Don't have an account yet?{' '}
              <button
                onClick={() => setActivePage('register')}
                className="text-blue-600 hover:text-blue-800 font-bold hover:underline"
              >
                SignUp / Register
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
