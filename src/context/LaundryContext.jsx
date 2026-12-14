import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiClient, { TOKEN_STORAGE_KEY } from '../api/client';

const LaundryContext = createContext();

export const WASH_TYPES = {
  quick: { id: 'quick', name: 'Quick Wash', duration: 30, price: 15, tag: '30 min', color: 'emerald' },
  normal: { id: 'normal', name: 'Normal Wash', duration: 45, price: 20, tag: '45 min', color: 'blue' },
  heavy: { id: 'heavy', name: 'Heavy Wash', duration: 60, price: 25, tag: '60 min', color: 'indigo' }
};

export const LaundryProvider = ({ children }) => {
  const [machines, setMachines] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [notices, setNotices] = useState([]);
  const [issues, setIssues] = useState([]);
  const [currentUser, setCurrentUser] = useState(null); // Starts logged out

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeModal, setActiveModal] = useState(null);
  const [modalPrefill, setModalPrefill] = useState(null);
  const [toastNotification, setToastNotification] = useState(null);

  // Toast trigger helper
  const showToast = useCallback((message, type = 'info', title = '') => {
    setToastNotification({
      id: Date.now(),
      message,
      type,
      title: title || (type === 'error' ? 'Action Failed' : type === 'success' ? 'Success' : 'Notice')
    });
  }, []);

  const closeToast = useCallback(() => setToastNotification(null), []);

  // Time conversion helpers
  const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  const minutesToTime = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  // Fetch Public Data (Machines, Bookings, Notices)
  const fetchPublicData = useCallback(async () => {
    try {
      const [machinesData, bookingsData, noticesData] = await Promise.all([
        apiClient.get('/machines'),
        apiClient.get('/bookings'),
        apiClient.get('/notices')
      ]);

      setMachines(machinesData || []);
      setBookings(bookingsData || []);
      setNotices(noticesData || []);
    } catch (err) {
      console.error('Failed to load initial laundry data:', err);
      setError(err.message);
    }
  }, []);

  // Fetch Issues (Authenticated)
  const fetchIssues = useCallback(async () => {
    try {
      const data = await apiClient.get('/issues');
      setIssues(data || []);
    } catch (err) {
      console.warn('Could not fetch issues (requires auth):', err.message);
    }
  }, []);

  // Restore User Session on mount if JWT exists in localStorage
  const restoreSession = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      return null;
    }

    try {
      const res = await apiClient.get('/auth/me');
      if (res && res.user) {
        setCurrentUser(res.user);
        return res.user;
      }
    } catch (err) {
      console.warn('Session expired or invalid token:', err.message);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setCurrentUser(null);
    }
    return null;
  }, []);

  // Initial Load
  useEffect(() => {
    let isMounted = true;

    async function init() {
      setLoading(true);
      await fetchPublicData();
      const user = await restoreSession();
      if (user) {
        await fetchIssues();
      }
      if (isMounted) setLoading(false);
    }

    init();
    return () => {
      isMounted = false;
    };
  }, [fetchPublicData, restoreSession, fetchIssues]);

  // Polling bookings & machine statuses every 15 seconds so schedule grid stays fresh across devices
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const [freshBookings, freshMachines] = await Promise.all([
          apiClient.get('/bookings'),
          apiClient.get('/machines')
        ]);
        if (freshBookings) setBookings(freshBookings);
        if (freshMachines) setMachines(freshMachines);
      } catch (err) {
        // Silently catch background polling errors
      }
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  // Client-Side Validation helper (UX preview for modal)
  const validateBooking = ({ machineId, startTime, washTypeId, date }) => {
    const machine = machines.find((m) => m.id === machineId);
    if (!machine) {
      return { valid: false, error: 'Selected washing machine does not exist.' };
    }

    if (machine.status === 'out_of_order') {
      return {
        valid: false,
        error: `Cannot book ${machine.name}: It is currently OUT OF ORDER (${machine.issueNote || 'Maintenance pending'}).`
      };
    }

    const washType = WASH_TYPES[washTypeId];
    if (!washType) {
      return { valid: false, error: 'Please choose a valid wash cycle (Quick, Normal, or Heavy).' };
    }

    const startMin = timeToMinutes(startTime);
    const endMin = startMin + washType.duration;
    const endTime = minutesToTime(endMin);

    // Laundry hours: 06:00 to 23:00
    const openMin = timeToMinutes('06:00');
    const closeMin = timeToMinutes('23:00');

    if (startMin < openMin || endMin > closeMin) {
      return {
        valid: false,
        error: `Laundry room hours are 06:00 AM to 11:00 PM. A ${washType.name} (${washType.duration} mins) starting at ${startTime} finishes at ${endTime}, which is outside operational hours.`
      };
    }

    // Check overlap with local bookings
    const targetDate = date || new Date().toISOString().split('T')[0];
    const machineBookings = bookings.filter(
      (b) => b.machineId === machineId && b.date === targetDate && b.status !== 'cancelled'
    );

    for (const b of machineBookings) {
      const bStart = timeToMinutes(b.startTime);
      const bEnd = timeToMinutes(b.endTime);

      if (startMin < bEnd && endMin > bStart) {
        return {
          valid: false,
          error: `Slot Conflict! ${machine.name} is already booked from ${b.startTime} to ${b.endTime} by ${b.residentName} (${b.roomNumber}). Please pick another time or machine.`
        };
      }
    }

    return {
      valid: true,
      endTime,
      washType,
      machine
    };
  };

  // API Action: Create Booking
  const createBooking = async (bookingData) => {
    if (!currentUser) {
      showToast('Please sign in to reserve a laundry slot.', 'error', 'Authentication Required');
      return { success: false, error: 'Authentication required' };
    }

    try {
      const payload = {
        machineId: bookingData.machineId,
        washType: bookingData.washTypeId || bookingData.washType,
        date: bookingData.date || new Date().toISOString().split('T')[0],
        startTime: bookingData.startTime
      };

      const res = await apiClient.post('/bookings', payload);

      if (res && res.booking) {
        setBookings((prev) => [res.booking, ...prev.filter((b) => b.id !== res.booking.id)]);
        // Decrement token locally
        setCurrentUser((prev) => (prev ? { ...prev, tokens: Math.max(0, prev.tokens - 1) } : prev));
        showToast(res.message || 'Slot booked successfully!', 'success');
        return { success: true, booking: res.booking };
      }
      return { success: false, error: 'Failed to create booking' };
    } catch (err) {
      const title = err.status === 409 ? 'Booking Conflict' : 'Booking Error';
      showToast(err.message, 'error', title);
      return { success: false, error: err.message };
    }
  };

  // API Action: Cancel Booking
  const cancelBooking = async (bookingId) => {
    try {
      const res = await apiClient.patch(`/bookings/${bookingId}/cancel`);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
      );
      // Increment token back
      setCurrentUser((prev) => (prev ? { ...prev, tokens: prev.tokens + 1 } : prev));
      showToast(res.message || 'Booking cancelled successfully.', 'info');
      return { success: true };
    } catch (err) {
      showToast(err.message, 'error', 'Cancellation Failed');
      return { success: false, error: err.message };
    }
  };

  // API Action: Add Issue
  const addIssue = async (issueData) => {
    if (!currentUser) {
      showToast('Please sign in to report a laundry issue.', 'error', 'Authentication Required');
      return null;
    }

    try {
      const payload = {
        machineId: issueData.machineId === 'general' ? null : issueData.machineId,
        category: issueData.category,
        title: issueData.title,
        description: issueData.description,
        urgency: issueData.urgency || 'medium'
      };

      const res = await apiClient.post('/issues', payload);
      setIssues((prev) => [res, ...prev]);

      // Refresh machines in case counter changed
      const freshMachines = await apiClient.get('/machines');
      setMachines(freshMachines || []);

      showToast('Issue reported successfully to the Warden Office. It is now visible on the Issues Tracker.', 'success');
      return res;
    } catch (err) {
      showToast(err.message, 'error', 'Could not submit issue');
      return null;
    }
  };

  // API Action: Update Issue Status (Admin)
  const updateIssueStatus = async (issueId, status, adminNote) => {
    try {
      const res = await apiClient.patch(`/issues/${issueId}`, { status, adminNote });
      setIssues((prev) =>
        prev.map((iss) => (iss.id === issueId ? res : iss))
      );
      showToast(`Issue status updated to ${status}.`, 'info');
      return { success: true, issue: res };
    } catch (err) {
      showToast(err.message, 'error', 'Update Failed');
      return { success: false, error: err.message };
    }
  };

  // API Action: Toggle Machine Status (Admin)
  const toggleMachineStatus = async (machineId, newStatus, note = '') => {
    try {
      const res = await apiClient.patch(`/machines/${machineId}`, {
        status: newStatus,
        issueNote: note
      });

      setMachines((prev) =>
        prev.map((m) => (m.id === machineId ? res : m))
      );
      showToast(`Machine ${machineId} status updated to: ${newStatus.replace('_', ' ')}`, 'info');
      return { success: true, machine: res };
    } catch (err) {
      showToast(err.message, 'error', 'Machine Update Failed');
      return { success: false, error: err.message };
    }
  };

  // API Action: Add Notice (Admin)
  const addNotice = async (noticeData) => {
    try {
      const res = await apiClient.post('/notices', noticeData);
      setNotices((prev) => [res, ...prev]);
      showToast('New notice published to the student notice board.', 'success');
      return { success: true, notice: res };
    } catch (err) {
      showToast(err.message, 'error', 'Failed to publish notice');
      return { success: false, error: err.message };
    }
  };

  // API Action: Delete Notice (Admin)
  const deleteNotice = async (noticeId) => {
    try {
      await apiClient.delete(`/notices/${noticeId}`);
      setNotices((prev) => prev.filter((n) => n.id !== noticeId));
      showToast('Notice removed.', 'info');
      return { success: true };
    } catch (err) {
      showToast(err.message, 'error', 'Failed to remove notice');
      return { success: false, error: err.message };
    }
  };

  // API Action: Register User
  const registerUser = async (userData) => {
    try {
      const res = await apiClient.post('/auth/register', userData);
      localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      setCurrentUser(res.user);
      await fetchIssues();
      showToast(`Welcome ${res.user.name}! Your account has been registered with 3 starter tokens.`, 'success');
      return { success: true, user: res.user };
    } catch (err) {
      showToast(err.message, 'error', 'Registration Failed');
      return { success: false, error: err.message };
    }
  };

  // API Action: Login User
  const loginUser = async (emailOrRoom, password) => {
    try {
      const res = await apiClient.post('/auth/login', {
        identifier: emailOrRoom,
        password
      });

      localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      setCurrentUser(res.user);
      await fetchIssues();
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      return { success: true, user: res.user };
    } catch (err) {
      showToast(err.message, 'error', 'Sign In Failed');
      return { success: false, error: err.message };
    }
  };

  // API Action: Logout User
  const logoutUser = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setCurrentUser(null);
    showToast('You have been signed out.', 'info');
  };

  const openBookingModalWithPrefill = (prefillData) => {
    setModalPrefill(prefillData);
    setActiveModal('booking');
  };

  return (
    <LaundryContext.Provider
      value={{
        machines,
        bookings,
        notices,
        issues,
        currentUser,
        loading,
        error,
        activeModal,
        modalPrefill,
        toastNotification,
        setActiveModal,
        setModalPrefill,
        showToast,
        closeToast,
        validateBooking,
        createBooking,
        cancelBooking,
        addIssue,
        updateIssueStatus,
        toggleMachineStatus,
        addNotice,
        deleteNotice,
        registerUser,
        loginUser,
        logoutUser,
        openBookingModalWithPrefill,
        timeToMinutes,
        minutesToTime,
        fetchPublicData
      }}
    >
      {children}
    </LaundryContext.Provider>
  );
};

export const useLaundry = () => useContext(LaundryContext);
