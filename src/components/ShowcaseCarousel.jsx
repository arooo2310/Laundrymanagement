import React, { useState, useEffect } from 'react';
import { useLaundry, WASH_TYPES } from '../context/LaundryContext';
import { 
  ChevronLeft, 
  ChevronRight, 
  Pause, 
  Play, 
  Sparkles, 
  ArrowRight, 
  Clock, 
  Check, 
  ShieldCheck, 
  Home, 
  Droplet, 
  MessageSquare, 
  HeartHandshake,
  CalendarCheck,
  Coins
} from 'lucide-react';

export default function ShowcaseCarousel({ setActivePage }) {
  const { openBookingModalWithPrefill } = useLaundry();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const totalSlides = 3;

  // Auto-slide every 6 seconds unless paused or hovered
  useEffect(() => {
    if (!isPlaying || isHovered) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPlaying, isHovered]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % totalSlides);
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div 
      className="relative bg-white rounded-[28px] sm:rounded-[36px] shadow-2xl overflow-hidden border border-slate-100 min-h-[560px] lg:min-h-[620px] flex flex-col justify-between"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* =========================================================================
          SLIDE 1: HERO (Effortless laundry care to simplify life)
          ========================================================================= */}
      {currentSlide === 0 && (
        <div className="p-6 sm:p-12 lg:p-16 flex-1 flex flex-col justify-between relative overflow-hidden animate-in fade-in duration-500">
          {/* Background sunny sky & bubble graphic on right */}
          <div className="absolute right-0 top-0 bottom-0 w-full lg:w-1/2 pointer-events-none opacity-90 lg:opacity-100 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/70 to-transparent z-10 lg:w-24"></div>
            <img 
              src="https://images.unsplash.com/photo-1582735689369-4fe89db7114c?auto=format&fit=crop&w=1200&q=80" 
              alt="Fresh white laundry on clothesline with blue sky"
              className="w-full h-full object-cover object-center filter saturate-110"
            />
            {/* Floating soap bubbles */}
            <div className="absolute top-12 left-10 w-24 h-24 rounded-full border-2 border-white/60 bg-white/20 backdrop-blur-xs shadow-inner animate-pulse"></div>
            <div className="absolute top-36 left-28 w-16 h-16 rounded-full border-2 border-white/60 bg-white/20 backdrop-blur-xs shadow-inner"></div>
            <div className="absolute bottom-24 left-16 w-20 h-20 rounded-full border-2 border-white/60 bg-white/20 backdrop-blur-xs shadow-inner"></div>
          </div>

          {/* Left Column Content */}
          <div className="relative z-20 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping"></span>
              <span>Kaveri Hostel • Block C Digital Laundry</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 font-heading tracking-tight leading-[1.1] mb-6">
              Effortless laundry care to simplify life
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8 max-w-md">
              Doorstep laundry scheduling for busy students and Block C residents, ensuring clean, fresh, folded clothes every time with speed — delivering unmatched convenience through reliable, on-time care.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => openBookingModalWithPrefill({})}
                className="px-7 py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition flex items-center gap-2"
              >
                <span>Schedule a wash</span>
              </button>

              <button
                onClick={() => scrollToSection('slots-section')}
                className="px-6 py-3.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold text-sm rounded-full transition"
              >
                Check Free Machines
              </button>
            </div>
          </div>

          {/* Bottom Metrics Bar */}
          <div className="relative z-20 mt-12 pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-6 max-w-lg">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-950 font-heading">240+</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">Hostel residents</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-950 font-heading">5</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">Laundry machines</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-950 font-heading">100%</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">Zero slot overlaps</div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SLIDE 2: ABOUT US (Experience the ease of professional laundry care...)
          ========================================================================= */}
      {currentSlide === 1 && (
        <div className="p-6 sm:p-12 lg:p-16 flex-1 flex flex-col justify-between animate-in fade-in duration-500">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
              <span className="w-2 h-2 rounded-full bg-slate-900"></span>
              <span>ABOUT US</span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 font-heading tracking-tight max-w-3xl leading-snug">
              Experience the ease of smart laundry care to refresh your hostel life and free your time <span className="inline-block">🧺</span>
            </h2>
          </div>

          <div className="my-8 pt-8 border-t border-slate-200/80 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Card: Stacked Towels & Detergent */}
            <div className="lg:col-span-4 rounded-2xl overflow-hidden shadow-md border border-slate-100 bg-slate-50 relative group">
              <img 
                src="https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=600&q=80" 
                alt="Stacked soft clean towels"
                className="w-full h-48 sm:h-56 object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="p-4 bg-white">
                <span className="text-[11px] font-bold text-blue-600 uppercase">Block C Washrooms</span>
                <p className="text-xs font-semibold text-slate-800 mt-0.5">Ground Floor (M1-M3) & Terrace (M4-M5)</p>
              </div>
            </div>

            {/* Middle Description & Button */}
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                We're a dedicated hostel laundry service committed to quality, convenience, and care — making laundry day stress-free for all 240 residents across 4 floors with timely bookings and spotless results.
              </p>
              <button
                onClick={() => scrollToSection('slots-section')}
                className="px-6 py-3 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-full shadow-md transition"
              >
                More details & Slots
              </button>
            </div>

            {/* Right: Clothesline with clean clothes */}
            <div className="lg:col-span-4 rounded-2xl overflow-hidden shadow-md border border-slate-100 bg-sky-50 relative h-48 sm:h-56">
              <img 
                src="https://images.unsplash.com/photo-1545173168-9f1947eebb7f?auto=format&fit=crop&w=600&q=80" 
                alt="Fresh laundry drying"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent flex items-end p-4">
                <p className="text-white text-xs font-bold">100% Guaranteed Spotless & On-Time</p>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            Open daily: <strong className="text-slate-700">6:00 AM – 11:00 PM</strong> • Managed by Warden Office Block C
          </div>
        </div>
      )}

      {/* =========================================================================
          SLIDE 3: SERVICES (Laundry solutions we offer)
          ========================================================================= */}
      {currentSlide === 2 && (
        <div className="p-6 sm:p-12 lg:p-16 flex-1 flex flex-col justify-between animate-in fade-in duration-500">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
              <span className="w-2 h-2 rounded-full bg-slate-900"></span>
              <span>SERVICES</span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 font-heading tracking-tight">
              Laundry solutions we offer
            </h2>
          </div>

          {/* 3 Service Cards */}
          <div className="my-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Quick Wash */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition group flex flex-col justify-between">
              <div>
                <div className="h-40 rounded-xl overflow-hidden mb-4 bg-white">
                  <img 
                    src="https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=500&q=80" 
                    alt="Neatly folded clothes"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-bold text-slate-900">Quick Wash & Fold</h3>
                  <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">₹15</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Freshly cleaned, neatly folded clothes in 30 minutes—ready for your daily gym and college wear.
                </p>
              </div>
              <button 
                onClick={() => openBookingModalWithPrefill({ washTypeId: 'quick' })}
                className="mt-4 w-full py-2 bg-white hover:bg-slate-900 hover:text-white border border-slate-200 text-xs font-bold rounded-xl transition"
              >
                Book Quick Wash (30m)
              </button>
            </div>

            {/* Card 2: Normal Wash */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition group flex flex-col justify-between">
              <div>
                <div className="h-40 rounded-xl overflow-hidden mb-4 bg-white">
                  <img 
                    src="https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=500&q=80" 
                    alt="Washing machine steam and care"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-bold text-slate-900">Normal Deep Wash</h3>
                  <span className="text-xs font-extrabold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">₹20</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Balanced 45-minute cycle with temperature control for shirts, trousers, cottons, and linens.
                </p>
              </div>
              <button 
                onClick={() => openBookingModalWithPrefill({ washTypeId: 'normal' })}
                className="mt-4 w-full py-2 bg-white hover:bg-slate-900 hover:text-white border border-slate-200 text-xs font-bold rounded-xl transition"
              >
                Book Normal Wash (45m)
              </button>
            </div>

            {/* Card 3: Heavy Duty */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition group flex flex-col justify-between">
              <div>
                <div className="h-40 rounded-xl overflow-hidden mb-4 bg-white">
                  <img 
                    src="https://images.unsplash.com/photo-1545173168-9f1947eebb7f?auto=format&fit=crop&w=500&q=80" 
                    alt="Heavy blankets and towels"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-bold text-slate-900">Heavy Blanket & Denim</h3>
                  <span className="text-xs font-extrabold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full">₹25</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Powerful 60-minute intensive soak and high-speed extraction for thick winter blankets and denim.
                </p>
              </div>
              <button 
                onClick={() => openBookingModalWithPrefill({ washTypeId: 'heavy' })}
                className="mt-4 w-full py-2 bg-white hover:bg-slate-900 hover:text-white border border-slate-200 text-xs font-bold rounded-xl transition"
              >
                Book Heavy Wash (60m)
              </button>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            All wash cycles include automated spin drying and direct digital token deduction.
          </div>
        </div>
      )}

      {/* =========================================================================
          CAROUSEL CONTROLS: PREV, NEXT, FROSTED CAPSULE PILL, PLAY/PAUSE
          ========================================================================= */}
      
      {/* Left Circular Arrow Button */}
      <button
        onClick={prevSlide}
        className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 hover:bg-white text-slate-800 shadow-xl border border-slate-200/80 flex items-center justify-center transition-all hover:scale-105 z-30"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* Right Circular Arrow Button */}
      <button
        onClick={nextSlide}
        className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 hover:bg-white text-slate-800 shadow-xl border border-slate-200/80 flex items-center justify-center transition-all hover:scale-105 z-30"
        aria-label="Next Slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Bottom Centered Frosted Capsule Pill with 3 Dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30">
        <div className="bg-slate-950/20 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2.5 shadow-md border border-white/30">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`rounded-full transition-all duration-300 ${
                currentSlide === idx
                  ? 'w-4 h-4 bg-white ring-2 ring-white/60 scale-110 shadow-sm'
                  : 'w-2.5 h-2.5 bg-white/60 hover:bg-white'
              }`}
              aria-label={`Jump to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Right Play / Pause Toggle Button */}
      <div className="absolute bottom-5 right-6 z-30">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-8 h-8 rounded-full bg-slate-950/80 hover:bg-slate-950 text-white flex items-center justify-center shadow-md transition"
          title={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
        </button>
      </div>
    </div>
  );
}
