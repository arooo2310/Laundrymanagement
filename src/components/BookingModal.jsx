import React, { useState, useEffect } from 'react';
import { useLaundry, WASH_TYPES } from '../context/LaundryContext';
import { 
  X, 
  Calendar, 
  Clock, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  Coins, 
  Layers, 
  User, 
  Building, 
  Timer
} from 'lucide-react';

export default function BookingModal() {
  const { 
    activeModal, 
    setActiveModal, 
    modalPrefill, 
    machines, 
    currentUser, 
    validateBooking, 
    createBooking,
    minutesToTime,
    timeToMinutes
  } = useLaundry();

  const [machineId, setMachineId] = useState('M1');
  const [washTypeId, setWashTypeId] = useState('normal');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('08:00');
  const [residentName, setResidentName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [validationResult, setValidationResult] = useState({ valid: true });

  // Handle prefill or logged in user defaults
  useEffect(() => {
    if (currentUser) {
      setResidentName(currentUser.name);
      setRoomNumber(currentUser.roomNumber);
    } else {
      setResidentName('Aarav S');
      setRoomNumber('C-105');
    }

    if (modalPrefill) {
      if (modalPrefill.machineId) setMachineId(modalPrefill.machineId);
      if (modalPrefill.startTime) setStartTime(modalPrefill.startTime);
      if (modalPrefill.washTypeId) setWashTypeId(modalPrefill.washTypeId);
    }
  }, [modalPrefill, currentUser]);

  // Real-time conflict validation whenever inputs change
  useEffect(() => {
    if (activeModal === 'booking' && machineId && startTime && washTypeId) {
      const res = validateBooking({
        machineId,
        startTime,
        washTypeId,
        date,
        residentName,
        roomNumber
      });
      setValidationResult(res);
    }
  }, [machineId, startTime, washTypeId, date, residentName, roomNumber, activeModal]);

  if (activeModal !== 'booking') return null;

  const selectedWash = WASH_TYPES[washTypeId];
  const selectedMachine = machines.find((m) => m.id === machineId);

  // Quick preset time buttons
  const timePresets = ['07:00', '08:00', '09:00', '10:30', '11:00', '16:00', '18:30', '20:00'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await createBooking({
      machineId,
      washTypeId,
      startTime,
      date,
      residentName,
      roomNumber
    });

    if (res.success) {
      setActiveModal(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-[32px] sm:rounded-[36px] max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-slate-950 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-heading">Book Laundry Time Slot</h3>
              <p className="text-slate-400 text-xs">Block C Laundry Room • Guaranteed Slot Reservation</p>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Machine Selection Grid */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              1. Select Washing Machine
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {machines.map((m) => {
                const isOutOfOrder = m.status === 'out_of_order';
                const isSelected = machineId === m.id;

                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={isOutOfOrder}
                    onClick={() => setMachineId(m.id)}
                    className={`p-3 rounded-xl border text-left transition flex flex-col justify-between relative ${
                      isOutOfOrder
                        ? 'bg-rose-50/70 border-rose-200 opacity-60 cursor-not-allowed'
                        : isSelected
                        ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/30'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-800">{m.name}</span>
                        {isOutOfOrder && (
                          <span className="text-[10px] bg-rose-600 text-white font-bold px-1.5 py-0.5 rounded">
                            Broken
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{m.location}</p>
                    </div>

                    <div className="mt-2 text-[10px] font-medium text-slate-400">
                      {m.capacity}
                    </div>
                  </button>
                );
              })}
            </div>
            {selectedMachine?.status === 'clothes_inside' && (
              <p className="mt-2 text-xs text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200">
                ⚠️ Note: {selectedMachine.name} currently has unattended clothes from 07:15 AM. Warden assistant is scheduled to clear it.
              </p>
            )}
          </div>

          {/* Wash Type Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              2. Select Wash Cycle & Duration
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {Object.values(WASH_TYPES).map((wash) => {
                const isSelected = washTypeId === wash.id;
                return (
                  <button
                    key={wash.id}
                    type="button"
                    onClick={() => setWashTypeId(wash.id)}
                    className={`p-3 rounded-xl border text-left transition relative ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/90 ring-2 ring-blue-500/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="font-bold text-sm text-slate-900">{wash.name}</div>
                    <div className="text-xs text-blue-700 font-semibold mt-0.5 flex items-center gap-1">
                      <Timer className="w-3 h-3" /> {wash.tag}
                    </div>
                    <div className="text-xs text-slate-600 font-bold mt-1.5 flex items-center gap-1">
                      <Coins className="w-3 h-3 text-amber-500" /> ₹{wash.price}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time & Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Start Time (06:00 - 23:00)
              </label>
              <div className="relative">
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  min="06:00"
                  max="22:30"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-mono text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Quick time pills */}
              <div className="flex flex-wrap gap-1 mt-2">
                {timePresets.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setStartTime(t)}
                    className={`text-[10px] px-2 py-0.5 rounded font-mono transition ${
                      startTime === t
                        ? 'bg-blue-600 text-white font-bold'
                        : 'bg-slate-200/80 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400 mt-1">Bookings open for next 3 days</p>
            </div>
          </div>

          {/* Resident Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Resident Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={residentName}
                  onChange={(e) => setResidentName(e.target.value)}
                  placeholder="e.g. Rahul S"
                  required
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Room Number (Block C)
              </label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g. C-102 or C-308"
                required
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400 mt-0.5">Required to distinguish residents with same name</p>
            </div>
          </div>

          {/* LIVE OVERLAP & VALIDATION BANNER */}
          <div className="pt-2">
            {!validationResult.valid ? (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold text-rose-950 mb-0.5">Booking Conflict Detected</p>
                  <p className="leading-relaxed">{validationResult.error}</p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div className="text-xs">
                    <span className="font-bold text-emerald-900">Slot Available: </span>
                    <span className="font-semibold text-slate-800">
                      {startTime} to {validationResult.endTime || '--:--'}
                    </span>
                    <span className="text-slate-500 ml-1">
                      ({selectedWash?.name} • {selectedWash?.duration} mins)
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                    ₹{selectedWash?.price} (1 Token)
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!validationResult.valid}
              className={`px-7 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white shadow-md transition flex items-center gap-2 ${
                validationResult.valid
                  ? 'bg-slate-950 hover:bg-slate-800 cursor-pointer shadow-slate-900/20'
                  : 'bg-slate-300 cursor-not-allowed opacity-60'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Confirm & Reserve Slot</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
