import React, { useState } from 'react';
import { useLaundry } from '../context/LaundryContext';
import { 
  Sparkles, 
  CalendarClock, 
  AlertTriangle, 
  ShieldCheck, 
  UserPlus, 
  LogIn, 
  LogOut, 
  Bell, 
  Coins, 
  ChevronDown,
  Droplets,
  Layers
} from 'lucide-react';

export default function Navbar({ activePage, setActivePage }) {
  const { currentUser, logoutUser, showToast, openBookingModalWithPrefill } = useLaundry();
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const handleSimulateReminder = () => {
    showToast(
      '🔔 5-Minute Slot Reminder: Your Heavy Wash booking on Machine 1 begins in 5 minutes (at 10:15 AM). Please bring your detergent and load your laundry now!',
      'info',
      'Upcoming Slot Reminder'
    );
  };

  const handleSimulateMachineFree = () => {
    showToast(
      '✨ Machine Alert: Machine 4 (Terrace) is now FREE and sanitized. Next reserved slot starts in 45 minutes.',
      'success',
      'Machine Available Now'
    );
  };

  const scrollToSection = (id) => {
    if (activePage !== 'home') {
      setActivePage('home');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="w-full mb-6 relative z-50">
      {/* Top Banner Alert for hostel identity */}
      <div className="bg-white/80 backdrop-blur-md rounded-2xl px-4 py-2 border border-white/60 text-xs font-medium flex items-center justify-between shadow-xs mb-3 text-slate-700">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wider">
            Hostel Portal
          </span>
          <span className="hidden sm:inline">Kaveri Hostel Block C Laundry Room • Hours: 6:00 AM - 11:00 PM (240 Residents)</span>
          <span className="sm:hidden">Kaveri Block C (6 AM - 11 PM)</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSimulateReminder}
            className="hover:underline flex items-center gap-1 text-slate-600 hover:text-blue-700 transition"
            title="Test 5-min slot reminder feature"
          >
            <Bell className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden md:inline">5-Min Reminder</span>
          </button>
          <span className="opacity-40">|</span>
          <button
            onClick={handleSimulateMachineFree}
            className="hover:underline flex items-center gap-1 text-slate-600 hover:text-emerald-700 transition"
            title="Test machine free notification"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden md:inline">Notify Machine Free</span>
          </button>
        </div>
      </div>

      {/* Main Brand Header Navigation */}
      <div className="bg-white/95 backdrop-blur-md rounded-full px-6 py-3.5 border border-white/80 shadow-lg flex items-center justify-between relative z-50">
        {/* Brand Logo: RinseFlow */}
        <div 
          onClick={() => setActivePage('home')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          {/* Three bubble logo like RinseFlow */}
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-md shadow-blue-500/25 group-hover:scale-105 transition">
            <Droplets className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl text-slate-950 tracking-tight font-heading">
                RinseFlow
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase leading-none">
              Block C Laundry
            </p>
          </div>
        </div>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-3 text-xs font-bold text-slate-600">
          <button
            onClick={() => {
              setActivePage('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`px-3 py-1.5 rounded-full transition ${
              activePage === 'home'
                ? 'text-blue-600 font-extrabold'
                : 'hover:text-slate-900'
            }`}
          >
            Home
          </button>

          <button
            onClick={() => scrollToSection('slots-section')}
            className="px-3 py-1.5 rounded-full hover:text-slate-900 transition"
          >
            Time Slots
          </button>

          <button
            onClick={() => scrollToSection('notice-board-section')}
            className="px-3 py-1.5 rounded-full hover:text-slate-900 transition"
          >
            Notice Board
          </button>

          <button
            onClick={() => setActivePage('issues')}
            className={`px-3 py-1.5 rounded-full transition flex items-center gap-1 ${
              activePage === 'issues'
                ? 'text-amber-700 font-extrabold'
                : 'hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            <span>Raise Issues</span>
          </button>

          {/* Admin Dashboard: ONLY visible to users with Admin credentials */}
          {currentUser?.role === 'admin' && (
            <button
              onClick={() => setActivePage('admin')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition flex items-center gap-1 ${
                activePage === 'admin'
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Dashboard</span>
            </button>
          )}
        </nav>

        {/* Right Action: Pill Button + Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => openBookingModalWithPrefill({})}
            className="hidden sm:inline-flex px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs rounded-full shadow-md hover:shadow-lg transition"
          >
            Book a slot
          </button>

          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1.5 pl-3 bg-slate-100 hover:bg-slate-200/80 rounded-full transition border border-slate-200"
              >
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                    {currentUser.name}
                    {currentUser.role === 'admin' && (
                      <span className="text-[10px] bg-purple-100 text-purple-700 px-1 rounded">Warden</span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <span>{currentUser.roomNumber}</span>
                    <span>•</span>
                    <span className="text-emerald-600 font-semibold flex items-center">
                      <Coins className="w-2.5 h-2.5 mr-0.5 inline" /> {currentUser.tokens} tokens
                    </span>
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full bg-slate-950 text-white font-bold flex items-center justify-center text-xs">
                  {currentUser.name.charAt(0)}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Dropdown Menu */}
              {showUserDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowUserDropdown(false)}
                  />
                  <div 
                    className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200/90 py-2.5 z-50 ring-1 ring-slate-900/10 animate-in fade-in slide-in-from-top-2 duration-150"
                    onClick={() => setShowUserDropdown(false)}
                  >
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs text-slate-400 uppercase font-semibold">Signed in as</p>
                    <p className="text-sm font-bold text-slate-900">{currentUser.name}</p>
                    <p className="text-xs text-slate-500">{currentUser.email}</p>
                    <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                      <Coins className="w-3.5 h-3.5" /> {currentUser.tokens} Digital Tokens Available
                    </div>
                  </div>

                  <div className="py-1">
                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => setActivePage('admin')}
                        className="w-full text-left px-4 py-2 text-xs text-purple-700 hover:bg-purple-50 flex items-center gap-2 font-bold"
                      >
                        <ShieldCheck className="w-4 h-4 text-purple-600" />
                        Hostel Warden Console
                      </button>
                    )}
                    <button
                      onClick={() => setActivePage('issues')}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      Community Issues Tracker
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={logoutUser}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActivePage('login')}
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-slate-950 transition"
              >
                SignIn
              </button>
              <button
                onClick={() => setActivePage('register')}
                className="px-4 py-2 text-xs font-bold text-white bg-slate-950 hover:bg-slate-800 rounded-full shadow-xs transition"
              >
                SignUp
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
