import React, { useState } from 'react';
import { useLaundry, WASH_TYPES } from '../context/LaundryContext';
import { 
  ShieldCheck, 
  Settings, 
  Coins, 
  Wrench, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Bell, 
  Trash2, 
  Plus, 
  Users, 
  Sparkles, 
  RefreshCw,
  Send,
  Clock,
  Lock,
  KeyRound,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

export default function AdminDashboard({ setActivePage }) {
  const { 
    machines, 
    bookings, 
    issues, 
    notices, 
    currentUser, 
    toggleMachineStatus, 
    cancelBooking, 
    updateIssueStatus, 
    addNotice, 
    showToast,
    loginUser,
    loading
  } = useLaundry();

  const [activeTab, setActiveTab] = useState('machines'); // 'machines', 'bookings', 'issues', 'notices'
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [wardenNoteInput, setWardenNoteInput] = useState('');
  const [issueStatusInput, setIssueStatusInput] = useState('In Progress');

  // Machine status update modal state
  const [editingMachine, setEditingMachine] = useState(null);
  const [machineStatusInput, setMachineStatusInput] = useState('active');
  const [machineNoteInput, setMachineNoteInput] = useState('');

  // Admin login form state if not authenticated as admin
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');

  // ACCESS CONTROL: If not authenticated as admin, show Warden Credential Gatekeeper
  if (!currentUser || currentUser.role !== 'admin') {
    const handleAdminLogin = async (e) => {
      e.preventDefault();
      const res = await loginUser(adminEmail.trim(), adminPassword);
      if (!res.success || res.user?.role !== 'admin') {
        setAdminAuthError('Invalid admin credentials. Only Warden account can access this area.');
      } else {
        setAdminAuthError('');
      }
    };

    return (
      <div className="max-w-md mx-auto py-12 px-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-slate-900 p-8 text-white text-center">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl mx-auto flex items-center justify-center mb-3">
              <Lock className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-xl font-bold font-heading">Admin Credentials Required</h2>
            <p className="text-purple-200 text-xs mt-1">
              Hostel Warden Administration Area • Block C
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                This dashboard is restricted to authorized hostel staff (Warden K. Ramanathan). Please enter your administrator credentials to proceed.
              </span>
            </div>

            {adminAuthError && (
              <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-xs">
                {adminAuthError}
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Warden Email
                </label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="warden@hostel.edu"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex justify-between">
                  <span>Warden Password</span>
                  <span className="text-[10px] text-slate-400">admin123</span>
                </label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-800 hover:to-indigo-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>Verify Admin Credentials</span>
              </button>
            </form>

            <button
              type="button"
              onClick={() => setActivePage('home')}
              className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 transition flex items-center justify-center gap-1 font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Resident Home Page</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Calculate live stats
  const totalRevenue = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((acc, curr) => acc + (curr.paidAmount || 20), 0);

  const activeBookingsCount = bookings.filter((b) => b.status !== 'cancelled').length;
  const pendingIssuesCount = issues.filter((i) => i.status !== 'Resolved').length;
  const brokenMachinesCount = machines.filter((m) => m.status === 'out_of_order').length;

  const handleResolveIssue = async (issueId) => {
    await updateIssueStatus(issueId, issueStatusInput, wardenNoteInput || 'Handled by Warden Office.');
    setSelectedIssueId(null);
    setWardenNoteInput('');
  };

  const handleClearClothes = async (machineId) => {
    await toggleMachineStatus(machineId, 'active', '');
    showToast(`Clothes removed from ${machineId} and placed in laundry bin. Machine is now available for next resident!`, 'success');
  };

  const handleOpenEditMachine = (m) => {
    setEditingMachine(m);
    setMachineStatusInput(m.status);
    setMachineNoteInput(m.issueNote || '');
  };

  const handleSaveMachineStatus = async (e) => {
    e.preventDefault();
    if (!editingMachine) return;
    await toggleMachineStatus(
      editingMachine.id,
      machineStatusInput,
      machineStatusInput === 'active' ? '' : machineNoteInput.trim()
    );
    setEditingMachine(null);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Banner */}
      <div className="bg-slate-950 text-white rounded-[28px] sm:rounded-[36px] p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4 text-purple-300" />
            <span>Hostel Warden Administration Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading">
            Warden Control Dashboard
          </h1>
          <p className="text-purple-200 text-xs sm:text-sm mt-1">
            Supervise Block C Laundry Room • Manage 5 Machines • Resolve Grievances • Enforce On-Time Rules
          </p>
        </div>

        {/* Warden Profile Box */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-lg shadow-md">
            W
          </div>
          <div className="text-xs">
            <p className="font-bold text-white text-sm">Mr. K. Ramanathan</p>
            <p className="text-purple-200">Head Warden, Kaveri Block C</p>
            <p className="text-emerald-400 font-semibold mt-0.5">● Portal Active (Live Synced)</p>
          </div>
        </div>
      </div>

      {loading && (
        <div className="bg-purple-50 border border-purple-200 text-purple-900 text-xs font-semibold px-4 py-2.5 rounded-2xl flex items-center justify-center gap-2 animate-pulse">
          <RefreshCw className="w-3.5 h-3.5 text-purple-600 animate-spin" />
          <span>Synchronizing live fleet data with backend database...</span>
        </div>
      )}

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase">Total Bookings</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{activeBookingsCount}</div>
          <p className="text-[11px] text-slate-400 mt-1">Sunday Schedule</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase">Token Revenue</span>
            <Coins className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600">₹{totalRevenue}</div>
          <p className="text-[11px] text-slate-400 mt-1">Replaces lost paper tokens</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase">Pending Grievances</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-amber-600">{pendingIssuesCount}</div>
          <p className="text-[11px] text-slate-400 mt-1">Live complaints from residents</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase">Machines Out of Order</span>
            <Wrench className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-extrabold text-rose-600">{brokenMachinesCount}</div>
          <p className="text-[11px] text-slate-400 mt-1">Machine 3 drum motor belt</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 text-sm font-bold">
        <button
          onClick={() => setActiveTab('machines')}
          className={`px-4 py-2 rounded-full transition flex items-center gap-2 ${
            activeTab === 'machines'
              ? 'bg-slate-950 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Machine Fleet Status ({machines.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2 rounded-full transition flex items-center gap-2 ${
            activeTab === 'bookings'
              ? 'bg-slate-950 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>All Bookings & Slots ({bookings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('issues')}
          className={`px-4 py-2 rounded-full transition flex items-center gap-2 ${
            activeTab === 'issues'
              ? 'bg-slate-950 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Resident Grievances ({issues.length})</span>
        </button>
      </div>

      {/* TAB 1: MACHINE FLEET MANAGEMENT */}
      {activeTab === 'machines' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Block C Laundry Machines (M1 - M5)</h3>
                <p className="text-xs text-slate-500">Toggle active status or place machine under maintenance.</p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {machines.map((m) => {
                const isOutOfOrder = m.status === 'out_of_order';
                const isClothesInside = m.status === 'clothes_inside';

                return (
                  <div key={m.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-base shrink-0 ${
                          isOutOfOrder
                            ? 'bg-rose-100 text-rose-700 border border-rose-300'
                            : isClothesInside
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}
                      >
                        {m.id}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-slate-900 text-base">{m.name}</h4>
                          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {m.location}
                          </span>
                          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {m.capacity}
                          </span>
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                              isOutOfOrder
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : isClothesInside
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            }`}
                          >
                            {isOutOfOrder && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                            {isOutOfOrder ? 'Not Working (Out of Order)' : isClothesInside ? 'Clothes Idle Inside' : 'Working / Operational'}
                          </span>
                        </div>

                        {m.issueNote && (
                          <p className="text-xs text-rose-700 font-semibold mt-1.5 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg inline-block">
                            Maintenance Note: {m.issueNote}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Status & Control Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEditMachine(m)}
                        className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Update Working Status</span>
                      </button>

                      {isClothesInside && (
                        <button
                          type="button"
                          onClick={() => handleClearClothes(m.id)}
                          className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition"
                        >
                          Clear Clothes
                        </button>
                      )}

                      {isOutOfOrder ? (
                        <button
                          type="button"
                          onClick={() => toggleMachineStatus(m.id, 'active', '')}
                          className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1 shadow-sm"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Working</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenEditMachine(m)}
                          className="px-3 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-300 text-xs font-bold rounded-xl transition flex items-center gap-1"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                          <span>Mark Not Working</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALL BOOKINGS LIST */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Sunday Paper Sign-Up Master Log</h3>
              <p className="text-xs text-slate-500">Every scheduled slot across all 5 machines.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 uppercase font-bold text-[11px]">
                <tr>
                  <th className="py-3 px-4">Machine</th>
                  <th className="py-3 px-4">Slot Time</th>
                  <th className="py-3 px-4">Resident</th>
                  <th className="py-3 px-4">Room</th>
                  <th className="py-3 px-4">Wash Type</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => {
                  const isCancelled = b.status === 'cancelled';
                  const isClothesLeft = b.status === 'clothes_left';

                  return (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-blue-700">{b.machineId}</td>
                      <td className="py-3 px-4 font-mono font-semibold">
                        {b.startTime} - {b.endTime}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800">{b.residentName}</td>
                      <td className="py-3 px-4 font-semibold text-slate-600">{b.roomNumber}</td>
                      <td className="py-3 px-4 capitalize">{b.washType} Wash</td>
                      <td className="py-3 px-4 font-bold text-emerald-700">₹{b.paidAmount || 20}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            isCancelled
                              ? 'bg-slate-200 text-slate-700'
                              : isClothesLeft
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {!isCancelled && (
                          <button
                            onClick={() => cancelBooking(b.id)}
                            className="text-rose-600 hover:text-rose-800 font-bold hover:underline"
                          >
                            Cancel Slot
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: RESIDENT GRIEVANCES & RESOLUTION */}
      {activeTab === 'issues' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">Resident Complaints & Fault Reports</h3>
              <p className="text-xs text-slate-500">Respond directly to reported machine breakdowns and unattended clothes.</p>
            </div>

            <div className="divide-y divide-slate-100">
              {issues.map((iss) => (
                <div key={iss.id} className="p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{iss.title}</span>
                        <span className="text-[10px] bg-slate-100 font-bold px-2 py-0.5 rounded text-slate-700">
                          {iss.machineName || iss.machineId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Reported by <strong className="text-slate-700">{iss.reportedBy}</strong> ({iss.roomNumber}) • Phone: {iss.phone || 'N/A'} • {iss.date}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full self-start sm:self-auto ${
                        iss.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : iss.status === 'In Progress'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {iss.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    {iss.description}
                  </p>

                  {/* Warden Note Display or Update Action */}
                  {selectedIssueId === iss.id ? (
                    <div className="bg-purple-50 p-4 rounded-xl border border-purple-200 space-y-3">
                      <h5 className="text-xs font-bold text-purple-900">Update Resolution for Resident</h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-purple-900 mb-1">Status</label>
                          <select
                            value={issueStatusInput}
                            onChange={(e) => setIssueStatusInput(e.target.value)}
                            className="w-full text-xs p-2 bg-white rounded-lg border border-purple-200"
                          >
                            <option value="In Progress">In Progress (Technician Contacted)</option>
                            <option value="Resolved">Resolved (Repaired / Handled)</option>
                            <option value="Reported">Reported</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-purple-900 mb-1">Warden Note</label>
                          <input
                            type="text"
                            value={wardenNoteInput}
                            onChange={(e) => setWardenNoteInput(e.target.value)}
                            placeholder="e.g. Technician arriving Monday 10 AM"
                            className="w-full text-xs p-2 bg-white rounded-lg border border-purple-200"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedIssueId(null)}
                          className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200/60 rounded-lg"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolveIssue(iss.id)}
                          className="px-4 py-1.5 text-xs font-bold bg-purple-700 text-white rounded-lg hover:bg-purple-800"
                        >
                          Save Update
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs pt-1">
                      <div className="text-slate-500">
                        {iss.adminNote ? (
                          <span className="text-purple-800 font-medium">
                            <strong>Note:</strong> {iss.adminNote}
                          </span>
                        ) : (
                          <span className="italic text-slate-400">No warden note added yet.</span>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          setSelectedIssueId(iss.id);
                          setIssueStatusInput(iss.status);
                          setWardenNoteInput(iss.adminNote || '');
                        }}
                        className="text-xs font-bold text-purple-700 hover:text-purple-900 underline"
                      >
                        Update Ticket
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MACHINE STATUS UPDATE MODAL */}
      {editingMachine && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-950 p-6 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold font-heading">
                  Update {editingMachine.name} Status
                </h3>
                <p className="text-xs text-slate-400">
                  {editingMachine.location} • {editingMachine.capacity}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMachine(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveMachineStatus} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Operating Condition
                </label>
                <div className="space-y-2">
                  {[
                    {
                      id: 'active',
                      label: 'Working / Operational',
                      desc: 'Residents can book normal, quick & heavy slots.',
                      color: 'border-emerald-300 bg-emerald-50 text-emerald-950'
                    },
                    {
                      id: 'out_of_order',
                      label: 'Not Working / Out of Order',
                      desc: 'Halt all bookings. Shows maintenance banner to residents.',
                      color: 'border-rose-300 bg-rose-50 text-rose-950'
                    },
                    {
                      id: 'clothes_inside',
                      label: 'Clothes Left Inside Idle',
                      desc: 'Cycle ended but clothes have not been picked up.',
                      color: 'border-amber-300 bg-amber-50 text-amber-950'
                    }
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition ${
                        machineStatusInput === opt.id
                          ? `${opt.color} ring-2 ring-slate-950 font-bold`
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <input
                        type="radio"
                        name="machineStatus"
                        value={opt.id}
                        checked={machineStatusInput === opt.id}
                        onChange={(e) => setMachineStatusInput(e.target.value)}
                        className="mt-1 text-slate-950 focus:ring-0"
                      />
                      <div>
                        <div className="text-xs font-bold">{opt.label}</div>
                        <div className="text-[11px] font-normal text-slate-500 mt-0.5">{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {machineStatusInput === 'out_of_order' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Public Maintenance Note (Visible to all residents)
                  </label>
                  <input
                    type="text"
                    value={machineNoteInput}
                    onChange={(e) => setMachineNoteInput(e.target.value)}
                    placeholder="e.g. Drum not spinning. Technician visit scheduled."
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Residents will see this note in the live time slots grid and booking form.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingMachine(null)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-md transition"
                >
                  Save & Broadcast Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
