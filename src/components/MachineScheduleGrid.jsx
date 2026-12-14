import React, { useState } from 'react';
import { useLaundry, WASH_TYPES } from '../context/LaundryContext';
import { 
  Plus, 
  Clock, 
  MapPin, 
  AlertOctagon, 
  CheckCircle, 
  Filter, 
  Info, 
  Sparkles,
  Search,
  Timer
} from 'lucide-react';

export default function MachineScheduleGrid() {
  const { machines, bookings, openBookingModalWithPrefill, loading } = useLaundry();
  const [floorFilter, setFloorFilter] = useState('all'); // 'all', 'ground', 'terrace'
  const [searchQuery, setSearchQuery] = useState('');

  const today = new Date().toISOString().split('T')[0];

  // Filter machines based on selected tab
  const filteredMachines = machines.filter((m) => {
    if (floorFilter === 'ground') return m.location.includes('Ground');
    if (floorFilter === 'terrace') return m.location.includes('Terrace');
    return true;
  });

  // Time slots intervals for visualization (e.g. from 06:00 to 22:00 in standard hourly blocks)
  const timeSlots = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', 
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', 
    '18:00', '19:00', '20:00', '21:00', '22:00'
  ];

  return (
    <div className="bg-white rounded-[28px] sm:rounded-[36px] shadow-md border border-slate-200 overflow-hidden">
      {/* Board Header & Controls */}
      <div className="p-6 sm:p-8 border-b border-slate-200 bg-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-slate-950 font-heading">
                Live Laundry Time Slots Board
              </h2>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-0.5 rounded-full flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Today's Schedule
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Check real-time machine availability before bringing buckets down from floors 1-4.
            </p>
          </div>

          {/* Filter Pills & CTA */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-full bg-slate-100 p-1 border border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setFloorFilter('all')}
                className={`px-4 py-1.5 rounded-full transition ${
                  floorFilter === 'all'
                    ? 'bg-white text-slate-950 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Machines ({machines.length})
              </button>
              <button
                onClick={() => setFloorFilter('ground')}
                className={`px-4 py-1.5 rounded-full transition ${
                  floorFilter === 'ground'
                    ? 'bg-white text-slate-950 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Ground Floor (M1 - M3)
              </button>
              <button
                onClick={() => setFloorFilter('terrace')}
                className={`px-4 py-1.5 rounded-full transition ${
                  floorFilter === 'terrace'
                    ? 'bg-white text-slate-950 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Terrace (M4 - M5)
              </button>
            </div>

            <button
              onClick={() => openBookingModalWithPrefill({})}
              className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold rounded-full shadow-md hover:shadow-lg transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Book Time Slot</span>
            </button>
          </div>
        </div>

        {/* Legend strip */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-blue-500"></div>
              <span>Booked Slot</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-emerald-500"></div>
              <span>Available / Free</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-amber-500"></div>
              <span>Clothes Left Inside</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-rose-500"></div>
              <span>Out of Order</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-500">
            Laundry Hours: <span className="font-semibold text-slate-700">6:00 AM – 11:00 PM</span>
          </div>
        </div>
      </div>

      {/* Machine Cards / Table Rows */}
      <div className="divide-y divide-slate-100">
        {loading && machines.length === 0 ? (
          <div className="p-8 space-y-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="animate-pulse space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-200 rounded-xl"></div>
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                    <div className="h-3 bg-slate-100 rounded w-1/3"></div>
                  </div>
                </div>
                <div className="h-12 bg-slate-100 rounded-xl"></div>
              </div>
            ))}
          </div>
        ) : (
          filteredMachines.map((machine) => {
          const isOutOfOrder = machine.status === 'out_of_order';
          const isClothesInside = machine.status === 'clothes_inside';

          // Get machine bookings for today
          const machineBookings = bookings.filter(
            (b) => b.machineId === machine.id && b.status !== 'cancelled'
          );

          return (
            <div key={machine.id} className="p-5 sm:p-6 transition hover:bg-slate-50/50">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                {/* Machine Info */}
                <div className="flex items-start gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 shadow-xs ${
                      isOutOfOrder
                        ? 'bg-rose-100 text-rose-700 border border-rose-200'
                        : isClothesInside
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-blue-100 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {machine.id}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-base">{machine.name}</h3>
                      <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-slate-100 text-slate-700">
                        {machine.capacity}
                      </span>
                      {isOutOfOrder && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-rose-100 text-rose-800 flex items-center gap-1">
                          <AlertOctagon className="w-3 h-3" /> Out of Order
                        </span>
                      )}
                      {isClothesInside && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800">
                          ⚠️ Finished Wash Sitting Idle
                        </span>
                      )}
                      {!isOutOfOrder && !isClothesInside && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Operational
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {machine.location}
                      </span>
                      {machine.issueNote && (
                        <span className="text-rose-600 font-medium">
                          Note: {machine.issueNote}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Action Button for this machine */}
                {!isOutOfOrder && (
                  <button
                    onClick={() => openBookingModalWithPrefill({ machineId: machine.id })}
                    className="self-start lg:self-center px-3.5 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Book on {machine.id}
                  </button>
                )}
              </div>

              {/* Bookings Timeline / Pills for this Machine */}
              {isOutOfOrder ? (
                <div className="bg-rose-50/80 border border-rose-200 rounded-xl p-4 text-xs text-rose-800 flex items-center justify-between">
                  <div>
                    <span className="font-bold">Maintenance Halt: </span>
                    {machine.issueNote || 'Drum stopped spinning. Technician visit scheduled.'}
                  </div>
                  <span className="text-[11px] font-semibold text-rose-600 bg-white/70 px-2 py-1 rounded border border-rose-200">
                    Bookings Disabled
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Today's Bookings ({machineBookings.length} reserved slots):
                  </div>

                  {machineBookings.length === 0 ? (
                    <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-900">
                      <span>No active bookings yet today. All hours from 06:00 to 23:00 are available!</span>
                      <button
                        onClick={() => openBookingModalWithPrefill({ machineId: machine.id, startTime: '08:00' })}
                        className="text-emerald-700 hover:text-emerald-900 font-bold underline text-xs"
                      >
                        Reserve First Slot
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                      {machineBookings.map((b) => {
                        const washConfig = WASH_TYPES[b.washType] || { name: 'Wash', tag: 'Cycle' };
                        const isDivyaClothesLeft = b.status === 'clothes_left';

                        return (
                          <div
                            key={b.id}
                            className={`p-3 rounded-xl border transition text-xs flex flex-col justify-between ${
                              isDivyaClothesLeft
                                ? 'bg-amber-50 border-amber-300 text-amber-950 ring-1 ring-amber-400'
                                : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-300'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between font-bold">
                                <span className="font-mono text-blue-700 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  {b.startTime} - {b.endTime}
                                </span>
                                <span
                                  className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                                    isDivyaClothesLeft
                                      ? 'bg-amber-200 text-amber-900'
                                      : 'bg-blue-100 text-blue-800'
                                  }`}
                                >
                                  {washConfig.tag}
                                </span>
                              </div>

                              <div className="font-semibold text-slate-900 mt-1">
                                {b.residentName} <span className="text-slate-500 font-normal">({b.roomNumber})</span>
                              </div>
                            </div>

                            <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                              <span>{washConfig.name}</span>
                              {isDivyaClothesLeft ? (
                                <span className="font-bold text-amber-700">Clothes inside!</span>
                              ) : (
                                <span className="text-emerald-700 font-medium">Reserved</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Free slots suggestion strip */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">Quick Book Free Slots:</span>
                    {['08:00', '11:00', '14:00', '16:00', '19:00', '21:00'].map((slotTime) => {
                      // Check if slotTime is already covered
                      const isTaken = machineBookings.some((b) => b.startTime === slotTime);
                      if (isTaken) return null;

                      return (
                        <button
                          key={slotTime}
                          onClick={() =>
                            openBookingModalWithPrefill({ machineId: machine.id, startTime: slotTime })
                          }
                          className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded font-mono font-medium transition"
                          title={`Quick book slot at ${slotTime}`}
                        >
                          + {slotTime}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        }))}
      </div>
    </div>
  );
}
