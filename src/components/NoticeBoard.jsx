import React, { useState, useEffect, useRef } from 'react';
import { useLaundry } from '../context/LaundryContext';
import { 
  Pin, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause, 
  ShieldAlert, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  Clock, 
  Sparkles, 
  Layers, 
  Grid, 
  Film,
  Building,
  Bell
} from 'lucide-react';

export default function NoticeBoard() {
  const { notices, currentUser, addNotice, deleteNotice } = useLaundry();
  const [filter, setFilter] = useState('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [viewMode, setViewMode] = useState('slideshow'); // 'slideshow' or 'grid'

  const [showAddNoticeModal, setShowAddNoticeModal] = useState(false);
  const [newNoticeTitle, setNewNoticeTitle] = useState('');
  const [newNoticeMessage, setNewNoticeMessage] = useState('');
  const [newNoticePriority, setNewNoticePriority] = useState('normal');
  const [newNoticeBadge, setNewNoticeBadge] = useState('Announcement');

  const filteredNotices = notices.filter((n) => {
    if (filter === 'urgent') return n.priority === 'urgent' || n.priority === 'high';
    return true;
  });

  // Ensure currentIndex stays within bounds when notices or filter changes
  useEffect(() => {
    if (currentIndex >= filteredNotices.length) {
      setCurrentIndex(0);
    }
  }, [filteredNotices.length, currentIndex]);

  // Slideshow auto-advance interval (5 seconds per slide)
  useEffect(() => {
    if (!isPlaying || isHovered || viewMode !== 'slideshow' || filteredNotices.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % filteredNotices.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [isPlaying, isHovered, viewMode, filteredNotices.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? filteredNotices.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % filteredNotices.length);
  };

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    if (!newNoticeTitle || !newNoticeMessage) return;

    await addNotice({
      title: newNoticeTitle,
      message: newNoticeMessage,
      priority: newNoticePriority,
      badge: newNoticeBadge
    });

    setNewNoticeTitle('');
    setNewNoticeMessage('');
    setShowAddNoticeModal(false);
  };

  const currentNotice = filteredNotices[currentIndex] || filteredNotices[0];
  const isUrgent = currentNotice?.priority === 'urgent' || currentNotice?.priority === 'high';

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Notice Board Header */}
      <div className="p-5 sm:p-6 border-b border-slate-200 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-transparent flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
            <Pin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 font-heading">
                Block C Laundry Notice Board
              </h2>
              <span className="text-[11px] bg-amber-100 text-amber-900 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-ping"></span>
                Official Bulletins
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Live updates, maintenance announcements, and hostel rules broadcast by Warden Ramanathan
            </p>
          </div>
        </div>

        {/* View mode toggle, Filter & Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View mode toggle */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setViewMode('slideshow')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                viewMode === 'slideshow'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Slide Show View (one after another)"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Slideshow</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                viewMode === 'grid'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="View all cards in a grid"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>All Cards</span>
            </button>
          </div>

          {/* Urgent filter */}
          <button
            onClick={() => {
              setFilter(filter === 'urgent' ? 'all' : 'urgent');
              setCurrentIndex(0);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1 ${
              filter === 'urgent'
                ? 'bg-rose-100 border-rose-300 text-rose-800 font-bold'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            <span>Urgent ({notices.filter((n) => n.priority === 'urgent' || n.priority === 'high').length})</span>
          </button>

          {/* Admin Post Notice */}
          {currentUser?.role === 'admin' && (
            <button
              onClick={() => setShowAddNoticeModal(true)}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post Notice</span>
            </button>
          )}
        </div>
      </div>

      {/* SLIDESHOW VIEW (One after another) */}
      {viewMode === 'slideshow' && currentNotice && (
        <div 
          className="relative p-6 sm:p-8 overflow-hidden transition-all duration-300"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Animated Progress Bar for auto-slideshow */}
          {isPlaying && !isHovered && filteredNotices.length > 1 && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-slate-100 overflow-hidden">
              <div 
                key={currentIndex} 
                className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 animate-[progress_5s_linear_infinite]"
                style={{
                  animation: 'widthProgress 5s linear infinite'
                }}
              />
            </div>
          )}

          {/* Slide Card Container */}
          <div
            key={currentNotice.id}
            className={`rounded-2xl p-6 sm:p-8 border transition-all duration-300 shadow-sm relative ${
              isUrgent
                ? 'bg-gradient-to-br from-rose-50/90 via-orange-50/60 to-white border-rose-300 ring-1 ring-rose-300/50'
                : 'bg-gradient-to-br from-blue-50/70 via-indigo-50/50 to-white border-blue-200'
            }`}
          >
            {/* Top row: Badge, Counter & Admin Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs uppercase tracking-wider font-extrabold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                    isUrgent
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-blue-600 text-white'
                  }`}
                >
                  {isUrgent && <AlertTriangle className="w-3.5 h-3.5" />}
                  {currentNotice.badge || 'Hostel Announcement'}
                </span>

                <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {currentNotice.date}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-500 bg-white/80 px-2.5 py-1 rounded-lg border border-slate-200">
                  Notice {currentIndex + 1} of {filteredNotices.length}
                </span>

                {currentUser?.role === 'admin' && (
                  <button
                    onClick={() => deleteNotice(currentNotice.id)}
                    className="text-slate-400 hover:text-rose-600 transition p-1 bg-white rounded-lg border border-slate-200"
                    title="Delete notice"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Notice Title & Message */}
            <div className="py-2">
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-heading leading-tight mb-3">
                {currentNotice.title}
              </h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-4xl">
                {currentNotice.message}
              </p>
            </div>

            {/* Notice Footer: Issuer & Priority note */}
            <div className="mt-6 pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                  W
                </div>
                <div>
                  <span className="font-bold text-slate-800">Issued by: {currentNotice.author}</span>
                  <span className="text-slate-400 ml-1.5">• Warden Office Block C</span>
                </div>
              </div>

              {isUrgent ? (
                <span className="text-rose-700 font-extrabold flex items-center gap-1 bg-rose-100/80 px-2.5 py-1 rounded-lg">
                  <ShieldAlert className="w-4 h-4" /> Strict Compliance Required
                </span>
              ) : (
                <span className="text-blue-700 font-medium flex items-center gap-1 bg-blue-100/60 px-2.5 py-1 rounded-lg">
                  <Sparkles className="w-3.5 h-3.5" /> General Advisory
                </span>
              )}
            </div>
          </div>

          {/* SLIDESHOW NAVIGATION BAR */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Slide Indicator Dots */}
            <div className="flex items-center gap-2">
              {filteredNotices.map((n, idx) => (
                <button
                  key={n.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    currentIndex === idx
                      ? 'w-8 bg-blue-600'
                      : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                  title={n.title}
                />
              ))}
            </div>

            {/* Play/Pause & Arrow Navigation */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-2 rounded-xl border text-xs font-semibold transition flex items-center gap-1.5 ${
                  isPlaying
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200'
                }`}
                title={isPlaying ? 'Pause slideshow' : 'Auto-play slideshow'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Auto Play'}</span>
              </button>

              <button
                onClick={handlePrev}
                className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 transition shadow-xs flex items-center gap-1 text-xs font-semibold"
                aria-label="Previous Slide"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              <button
                onClick={handleNext}
                className="p-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-xs flex items-center gap-1"
                aria-label="Next Slide"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Preview Thumbnails Strip below slideshow */}
          <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {filteredNotices.map((n, idx) => (
              <button
                key={n.id}
                onClick={() => setCurrentIndex(idx)}
                className={`text-left p-2.5 rounded-xl border transition text-xs flex flex-col justify-between ${
                  currentIndex === idx
                    ? 'bg-blue-50/90 border-blue-500 ring-2 ring-blue-500/20'
                    : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100 text-slate-600'
                }`}
              >
                <div className="font-bold text-slate-800 line-clamp-1 mb-1">
                  {idx + 1}. {n.title}
                </div>
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span className="truncate">{n.badge}</span>
                  {n.priority === 'urgent' && <span className="text-rose-600 font-bold">● Urgent</span>}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* GRID VIEW (Alternative if user clicks 'All Cards') */}
      {viewMode === 'grid' && (
        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotices.map((notice, idx) => {
            const isItemUrgent = notice.priority === 'urgent' || notice.priority === 'high';

            return (
              <div
                key={notice.id}
                className={`rounded-2xl p-5 border transition hover:shadow-xs flex flex-col justify-between relative ${
                  isItemUrgent
                    ? 'bg-rose-50/70 border-rose-300 text-rose-950'
                    : 'bg-slate-50/70 border-slate-200 text-slate-900'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full ${
                        isItemUrgent
                          ? 'bg-rose-200 text-rose-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {notice.badge || 'Hostel Notice'}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">{notice.date}</span>
                      {currentUser?.role === 'admin' && (
                        <button
                          onClick={() => deleteNotice(notice.id)}
                          className="text-slate-400 hover:text-rose-600 transition p-0.5"
                          title="Delete notice"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-snug mb-1.5">
                    {notice.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {notice.message}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-700">Issued by: {notice.author}</span>
                  {isItemUrgent && (
                    <span className="text-rose-700 font-bold flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5" /> High Priority
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Add Notice Modal */}
      {showAddNoticeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 font-heading mb-4">
              Post Official Notice to Block C
            </h3>
            <form onSubmit={handleCreateNotice} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Notice Title
                </label>
                <input
                  type="text"
                  value={newNoticeTitle}
                  onChange={(e) => setNewNoticeTitle(e.target.value)}
                  placeholder="e.g. Sunday Laundry Schedule Update"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Category Badge
                </label>
                <select
                  value={newNoticeBadge}
                  onChange={(e) => setNewNoticeBadge(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Hostel Rule">Hostel Rule</option>
                  <option value="Urgent Maintenance">Urgent Maintenance</option>
                  <option value="Sunday Guidelines">Sunday Guidelines</option>
                  <option value="Token Update">Token Update</option>
                  <option value="Announcement">General Announcement</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Message Content
                </label>
                <textarea
                  value={newNoticeMessage}
                  onChange={(e) => setNewNoticeMessage(e.target.value)}
                  rows={3}
                  placeholder="Provide instructions or updates for residents..."
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddNoticeModal(false)}
                  className="px-4 py-2 border rounded-xl text-sm text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow-xs"
                >
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
