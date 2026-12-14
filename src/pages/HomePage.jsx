import React from 'react';
import { useLaundry, WASH_TYPES } from '../context/LaundryContext';
import ShowcaseCarousel from '../components/ShowcaseCarousel';
import MachineScheduleGrid from '../components/MachineScheduleGrid';
import NoticeBoard from '../components/NoticeBoard';
import { 
  Sparkles, 
  CalendarClock, 
  AlertTriangle, 
  ShieldCheck, 
  Coins, 
  Users, 
  Clock, 
  CheckCircle2, 
  ArrowRight,
  Zap,
  Info,
  Layers,
  Flame,
  ArrowDown
} from 'lucide-react';

export default function HomePage({ setActivePage }) {
  const { 
    currentUser, 
    machines, 
    bookings, 
    openBookingModalWithPrefill,
    loading
  } = useLaundry();

  const activeMachinesCount = machines.filter((m) => m.status === 'active' || m.status === 'clothes_inside').length;
  const brokenMachinesCount = machines.filter((m) => m.status === 'out_of_order').length;
  const todayBookingsCount = bookings.filter((b) => b.status !== 'cancelled').length;

  return (
    <div className="space-y-12 pb-16">
      {loading && machines.length === 0 && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold px-4 py-2.5 rounded-2xl flex items-center justify-center gap-2 animate-pulse">
          <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Connecting to Block C Laundry backend server...</span>
        </div>
      )}

      {/* 1. TOP INTERACTIVE SHOWCASE DECK (Matching reference images) */}
      <section>
        <ShowcaseCarousel setActivePage={setActivePage} />
      </section>

      {/* 2. TIME SLOTS AVAILABLE TABLE */}
      <section id="slots-section" className="scroll-mt-24">
        <MachineScheduleGrid />
      </section>

      {/* 3. NEWS AREA / NOTICE BOARD */}
      <section id="notice-board-section" className="scroll-mt-24">
        <NoticeBoard />
      </section>

      {/* 4. BUTTON FOR RISING THE ISSUE */}
      <section className="bg-white rounded-[28px] sm:rounded-[36px] p-8 sm:p-10 border border-slate-200 shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="flex items-start gap-5 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
            <AlertTriangle className="w-7 h-7 text-amber-600" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider mb-2">
              Official Grievance Channel
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-950 font-heading">
              Found a Problem in the Laundry Room?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">
              Machine 3 drum not spinning for 9 days? Someone left wet clothes in Machine 4 for 50 minutes? Don't spam the WhatsApp group—raise an official ticket directly to Warden Ramanathan.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActivePage('issues')}
          className="px-8 py-4 bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition shrink-0 flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <span>Raise an Issue Ticket</span>
        </button>
      </section>
    </div>
  );
}
