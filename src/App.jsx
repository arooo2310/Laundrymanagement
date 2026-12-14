import React, { useState } from 'react';
import { LaundryProvider, useLaundry } from './context/LaundryContext';
import Navbar from './components/Navbar';
import BookingModal from './components/BookingModal';
import NotificationToast from './components/NotificationToast';
import HomePage from './pages/HomePage';
import AdminDashboard from './pages/AdminDashboard';
import RaiseIssuePage from './pages/RaiseIssuePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { Sparkles, Building, Droplets, Clock, Phone } from 'lucide-react';

function LaundryApp() {
  const [activePage, setActivePage] = useState('home');
  const { currentUser } = useLaundry();

  return (
    <div className="min-h-screen flex flex-col sky-frame-bg text-slate-900 font-sans p-3 sm:p-6 lg:p-8">
      <div className="max-w-7xl w-full mx-auto flex-1 flex flex-col">
        <Navbar activePage={activePage} setActivePage={setActivePage} />

        <main className="flex-1 w-full relative z-10">
          {activePage === 'home' && <HomePage setActivePage={setActivePage} />}
          {activePage === 'admin' && <AdminDashboard setActivePage={setActivePage} />}
          {activePage === 'issues' && <RaiseIssuePage setActivePage={setActivePage} />}
          {activePage === 'login' && <LoginPage setActivePage={setActivePage} />}
          {activePage === 'register' && <RegisterPage setActivePage={setActivePage} />}
        </main>

        <BookingModal />
        <NotificationToast />

        {/* Footer */}
        <footer className="bg-slate-950 text-slate-400 text-xs py-10 px-8 rounded-[28px] sm:rounded-[36px] shadow-xl border border-slate-800 mt-12 mb-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-white font-bold text-base font-heading">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white">
                    <Droplets className="w-5 h-5" />
                  </div>
                  <span>RinseFlow Block C</span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Smart laundry scheduling and grievance management portal designed for Kaveri Hostel, Block C (240 Residents).
                </p>
              </div>

              <div>
                <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Facility Setup</h4>
                <ul className="space-y-1.5 text-xs">
                  <li>• M1, M2, M3: Ground Floor Washroom</li>
                  <li>• M4, M5: Terrace (4th Floor) Washroom</li>
                  <li>• Laundry Hours: 6:00 AM – 11:00 PM</li>
                  <li>• Token Value: ₹15 / ₹20 / ₹25</li>
                </ul>
              </div>

              <div>
                <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Quick Navigation</h4>
                <ul className="space-y-1.5 text-xs">
                  <li>
                    <button onClick={() => setActivePage('home')} className="hover:text-white transition">
                      Home & Showcase
                    </button>
                  </li>
                  <li>
                    <button onClick={() => setActivePage('issues')} className="hover:text-white transition">
                      Raise an Issue / Tracker
                    </button>
                  </li>
                  {currentUser?.role === 'admin' ? (
                    <li>
                      <button onClick={() => setActivePage('admin')} className="text-purple-400 hover:text-white transition font-bold">
                        Warden Control Dashboard
                      </button>
                    </li>
                  ) : (
                    <li>
                      <button onClick={() => setActivePage('login')} className="hover:text-white transition">
                        Warden Administration Portal
                      </button>
                    </li>
                  )}
                  <li>
                    <button onClick={() => setActivePage('login')} className="hover:text-white transition">
                      Resident Login
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Hostel Office Contact</h4>
                <p className="text-xs text-slate-400 leading-relaxed mb-2">
                  Warden Office: Ground Floor, Block C<br />
                  Emergency Contact: 98765-99999
                </p>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
                  Rule: "If you don't turn up on time, you lose your slot. Collect clothes within 10 min."
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-900 text-center text-[11px] text-slate-500">
              © 2026 RinseFlow • Kaveri Hostel Block C • Digital Laundry Operations System
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LaundryProvider>
      <LaundryApp />
    </LaundryProvider>
  );
}
