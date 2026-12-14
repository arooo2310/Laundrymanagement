import React, { useState } from 'react';
import { useLaundry } from '../context/LaundryContext';
import { 
  AlertTriangle, 
  Send, 
  CheckCircle2, 
  Clock, 
  Wrench, 
  Shirt, 
  Droplet, 
  Flame, 
  User, 
  Building, 
  Phone,
  MessageSquare,
  ShieldCheck,
  Filter
} from 'lucide-react';

export default function RaiseIssuePage({ setActivePage }) {
  const { issues, machines, currentUser, addIssue, loading } = useLaundry();

  const [machineId, setMachineId] = useState('M3');
  const [category, setCategory] = useState('Broken Machine / Drum Fault');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reportedBy, setReportedBy] = useState(currentUser ? currentUser.name : '');
  const [roomNumber, setRoomNumber] = useState(currentUser ? currentUser.roomNumber : '');
  const [phone, setPhone] = useState(currentUser ? currentUser.phone : '');
  const [urgency, setUrgency] = useState('medium');
  const [filterStatus, setFilterStatus] = useState('all');

  // Quick problem presets from the real hostel case study
  const problemPresets = [
    {
      title: 'Machine 3 drum not spinning',
      category: 'Broken Machine / Drum Fault',
      machineId: 'M3',
      desc: 'Machine fills with water, but drum makes a buzzing sound and does not spin at all.'
    },
    {
      title: 'Wet clothes left idle in Machine 4',
      category: 'Clothes Left Behind',
      machineId: 'M4',
      desc: 'Wash ended over 45 minutes ago. Full bucket of clothes inside, blocking the machine.'
    },
    {
      title: 'Water leaking around drain hose',
      category: 'Water Leakage / Drainage',
      machineId: 'M1',
      desc: 'Drain pipe is loose at the bottom. Floor gets flooded during spin cycle.'
    }
  ];

  const handleApplyPreset = (p) => {
    setTitle(p.title);
    setCategory(p.category);
    setMachineId(p.machineId);
    setDescription(p.desc);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !reportedBy || !roomNumber) {
      alert('Please fill out all required fields.');
      return;
    }

    await addIssue({
      machineId,
      category,
      title,
      description,
      reportedBy,
      roomNumber,
      phone,
      urgency
    });

    setTitle('');
    setDescription('');
  };

  const filteredIssues = issues.filter((iss) => {
    if (filterStatus === 'all') return true;
    return iss.status.toLowerCase() === filterStatus.toLowerCase();
  });

  return (
    <div className="space-y-10 pb-16">
      {/* Top Header Banner */}
      <div className="bg-white rounded-[28px] sm:rounded-[36px] p-6 sm:p-10 shadow-md border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold uppercase tracking-wider mb-3 border border-amber-200">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Hostel Maintenance & Grievance Portal</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-950 font-heading mb-2">
            Raise Laundry Room Issue
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
            Direct ticket dispatch to Hostel Warden Ramanathan. Solve broken drums, forgotten clothes in machines, and token issues without chaotic WhatsApp messages.
          </p>
        </div>
      </div>

      {/* Main Grid: Form on Left/Top, Community Tracker on Right/Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Raise Issue Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 font-heading mb-1 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-amber-600" />
              <span>Submit Issue Ticket</span>
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Tickets are routed straight to warden staff & displayed on the community board.
            </p>

            {/* Quick Presets */}
            <div className="mb-5">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Quick autofill common hostel issues:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {problemPresets.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(p)}
                    className="text-left text-[11px] px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg transition"
                  >
                    ⚡ {p.title}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Machine selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Affected Machine
                </label>
                <select
                  value={machineId}
                  onChange={(e) => setMachineId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {machines.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.location}) {m.status === 'out_of_order' ? '— OUT OF ORDER' : ''}
                    </option>
                  ))}
                  <option value="general">General Laundry Facility (Room lights, taps, floor)</option>
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Issue Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="Broken Machine / Drum Fault">Broken Machine / Drum not spinning</option>
                  <option value="Clothes Left Behind">Clothes left behind (&gt; 30 min idle)</option>
                  <option value="Water Leakage / Drainage">Water leakage / Drainage blocked</option>
                  <option value="Door Lock Jam">Door lock stuck / Won't open</option>
                  <option value="Electrical / Coin Box">Electrical / Token mechanism jam</option>
                  <option value="Other">Other grievance</option>
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Issue Summary / Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Machine 3 drum not rotating"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Detailed Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe what happened, any sounds, error codes on display, etc."
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Reporter Info */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={reportedBy}
                    onChange={(e) => setReportedBy(e.target.value)}
                    placeholder="e.g. Rahul S"
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Room Number
                  </label>
                  <input
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="e.g. C-102"
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm uppercase focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Urgency */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Urgency Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'low', label: 'Low', color: 'border-slate-200 text-slate-700' },
                    { id: 'medium', label: 'Medium', color: 'border-amber-300 text-amber-800' },
                    { id: 'high', label: 'High / Critical', color: 'border-rose-400 text-rose-800 font-bold' }
                  ].map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setUrgency(lvl.id)}
                      className={`p-2 rounded-xl border text-xs text-center transition ${
                        urgency === lvl.id
                          ? 'bg-amber-100 border-amber-600 font-bold text-amber-950 ring-1 ring-amber-500'
                          : 'bg-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm rounded-full shadow-md transition flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Submit Grievance to Warden</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Live Community Issues Tracker (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base font-heading flex items-center gap-2">
                  <span>Community Issues Board</span>
                  <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                    {issues.length} Tickets
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Check if someone already reported the issue before filing again.
                </p>
              </div>

              {/* Status Filter */}
              <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200 text-xs font-semibold">
                <button
                  onClick={() => setFilterStatus('all')}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    filterStatus === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterStatus('Reported')}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    filterStatus === 'Reported' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Reported
                </button>
                <button
                  onClick={() => setFilterStatus('In Progress')}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    filterStatus === 'In Progress' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  In Progress
                </button>
                <button
                  onClick={() => setFilterStatus('Resolved')}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    filterStatus === 'Resolved' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Resolved
                </button>
              </div>
            </div>

            {/* Issues List */}
            <div className="divide-y divide-slate-100">
              {loading && issues.length === 0 ? (
                <div className="p-6 space-y-4">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="animate-pulse space-y-2 p-3 bg-slate-50 rounded-xl">
                      <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                      <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                      <div className="h-3 bg-slate-100 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : filteredIssues.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-xs">
                  {!currentUser ? (
                    <div>
                      <p className="font-semibold text-slate-700 mb-1">Sign in to view registered issues</p>
                      <p>Active issues logged by hostel residents require sign in.</p>
                    </div>
                  ) : (
                    <p>No issues found for this filter.</p>
                  )}
                </div>
              ) : (
                filteredIssues.map((iss) => {
                const isResolved = iss.status === 'Resolved';
                const isInProgress = iss.status === 'In Progress';
                const isReported = iss.status === 'Reported';

                return (
                  <div key={iss.id} className="p-5 hover:bg-slate-50/70 transition space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                            {iss.machineName || iss.machineId}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            • {iss.category}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            • {iss.date}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-1">
                          {iss.title}
                        </h4>
                      </div>

                      {/* Status badge */}
                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                          isResolved
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : isInProgress
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {iss.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/80 p-2.5 rounded-xl border border-slate-100">
                      {iss.description}
                    </p>

                    {/* Warden Resolution Note if present */}
                    {iss.adminNote && (
                      <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-3 text-xs flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-purple-900">Warden Office Update: </span>
                          <span className="text-purple-800">{iss.adminNote}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>Reported by: <strong className="text-slate-600">{iss.reportedBy}</strong> ({iss.roomNumber})</span>
                      <span className="uppercase text-[10px] font-semibold text-slate-500">
                        Urgency: {iss.urgency}
                      </span>
                    </div>
                  </div>
                );
              }))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
