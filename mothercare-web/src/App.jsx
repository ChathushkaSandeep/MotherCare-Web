import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Stethoscope,
  Calendar,
  Clock,
  AlertTriangle,
  HeartPulse,
  Activity,
  Baby,
  Pill,
  FileText,
  BookOpen,
  Apple,
  Bell,
  Star,
  Search,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  LogOut,
  ShieldCheck,
  MapPin,
  Sparkles,
  Printer,
  RefreshCw,
  Send,
  X,
  Check,
  ArrowLeft,
  Eye,
  ChevronRight,
  ChevronLeft,
  Menu,
  CheckCheck,
  Info,
  Hash
} from 'lucide-react';
import { api } from './api';
import { ToastProvider, useToast } from './components/Toast';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';

/* ═══════════════════════════════════════════════════════════════════════════
   PREGNANCY BABY SIZE HELPER (Visual 40-Week Comparison)
   ═══════════════════════════════════════════════════════════════════════════ */
function getBabySize(week) {
  const w = Number(week) || 12;
  if (w <= 8) return { fruit: 'Raspberry', emoji: '🫐', weight: '1 g', length: '1.6 cm' };
  if (w <= 12) return { fruit: 'Lime', emoji: '🍋', weight: '14 g', length: '5.4 cm' };
  if (w <= 16) return { fruit: 'Avocado', emoji: '🥑', weight: '100 g', length: '11.6 cm' };
  if (w <= 20) return { fruit: 'Banana', emoji: '🍌', weight: '300 g', length: '25.6 cm' };
  if (w <= 24) return { fruit: 'Cantaloupe', emoji: '🍈', weight: '600 g', length: '30.0 cm' };
  if (w <= 28) return { fruit: 'Eggplant', emoji: '🍆', weight: '1,000 g', length: '37.6 cm' };
  if (w <= 32) return { fruit: 'Squash', emoji: '🥥', weight: '1,700 g', length: '42.4 cm' };
  if (w <= 36) return { fruit: 'Honeydew Melon', emoji: '🍈', weight: '2,600 g', length: '47.4 cm' };
  return { fruit: 'Watermelon', emoji: '🍉', weight: '3,400 g', length: '51.2 cm' };
}

/* ═══════════════════════════════════════════════════════════════════════════
   STATUS BADGE COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
function StatusBadge({ status }) {
  if (!status) return <span className="badge-pill gray">—</span>;
  const s = String(status).trim();
  if (s === 'High Risk' || s === 'Critical') {
    return <span className="badge-pill high-risk">{s}</span>;
  }
  if (s === 'Confirmed') {
    return <span className="badge-pill confirmed"><Check size={12} /> Confirmed</span>;
  }
  if (s === 'Pending') {
    return <span className="badge-pill pending"><Clock size={12} /> Pending</span>;
  }
  if (s === 'Completed') {
    return <span className="badge-pill completed"><CheckCircle2 size={12} /> Completed</span>;
  }
  if (s === 'Active') {
    return <span className="badge-pill active">Active</span>;
  }
  return <span className="badge-pill gray">{s}</span>;
}

/* ═══════════════════════════════════════════════════════════════════════════
   MODAL WINDOW COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
function Modal({ title, onClose, children, footer }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-box-header">
          <h2>{title}</h2>
          <button className="modal-close-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-box-body">{children}</div>
        {footer && <div className="modal-box-footer">{footer}</div>}
      </div>
    </div>
  );
}

function ConfirmModal({ title, message, confirmLabel = 'Confirm Delete', onConfirm, onCancel }) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-primary" style={{ background: '#ef4444' }} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
        <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-full)', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <AlertTriangle size={20} />
        </div>
        <p style={{ fontSize: '0.92rem', color: 'var(--slate-700)', lineHeight: 1.6 }}>{message}</p>
      </div>
    </Modal>
  );
}

function LoadingSpinner() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 0', color: 'var(--slate-500)' }}>
      <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', color: 'var(--rose-500)', marginBottom: '1rem' }} />
      <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>Loading Healthcare Data...</p>
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   GLOBAL SEARCH MODAL — Spotlight-style, role-aware
   ═══════════════════════════════════════════════════════════════════════════ */
function GlobalSearchModal({ user, onClose, onNavigate }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ mothers: [], doctors: [], midwives: [], appointments: [] });
  const [loading, setLoading] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef(null);
  const isAdmin = user?.role === 'admin';

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ mothers: [], doctors: [], midwives: [], appointments: [] });
      return;
    }
    setLoading(true);
    const q = query.toLowerCase();

    const tasks = isAdmin
      ? [api.getMothers(), api.getAdminAppointments(), api.getDoctors(), api.getMidwives()]
      : [api.doctorPatients(user?.doctor_id), api.doctorAppointments(user?.doctor_id)];

    Promise.all(tasks).then(([mothers, appointments, doctors = [], midwives = []]) => {
      setResults({
        mothers: mothers.filter(m =>
          (m.name || '').toLowerCase().includes(q) ||
          (m.phone || '').includes(q) ||
          (m.address || '').toLowerCase().includes(q) ||
          (m.email || '').toLowerCase().includes(q)
        ).slice(0, 5),
        appointments: appointments.filter(a =>
          (a.motherName || '').toLowerCase().includes(q) ||
          (a.doctorName || '').toLowerCase().includes(q) ||
          (a.reason || '').toLowerCase().includes(q)
        ).slice(0, 4),
        doctors: doctors.filter(d =>
          (d.name || '').toLowerCase().includes(q) ||
          (d.specialization || '').toLowerCase().includes(q) ||
          (d.email || '').toLowerCase().includes(q)
        ).slice(0, 3),
        midwives: midwives.filter(w =>
          (w.name || '').toLowerCase().includes(q) ||
          (w.area || '').toLowerCase().includes(q)
        ).slice(0, 3),
      });
      setLoading(false);
      setActiveIdx(0);
    });
  }, [query, isAdmin]);

  // Flatten results for keyboard nav
  const allResults = [
    ...results.mothers.map(m => ({ type: 'mother', data: m, label: m.name, sub: m.phone, action: () => onNavigate('patient-dossier', m.motherId) })),
    ...results.appointments.map(a => ({ type: 'appointment', data: a, label: a.motherName, sub: `${a.appointmentDate} · ${a.doctorName}`, action: () => onNavigate('appointments') })),
    ...results.doctors.map(d => ({ type: 'doctor', data: d, label: d.name, sub: d.specialization, action: () => onNavigate('doctors') })),
    ...results.midwives.map(w => ({ type: 'midwife', data: w, label: w.name, sub: w.area, action: () => onNavigate('midwives') })),
  ];

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, allResults.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && allResults[activeIdx]) { allResults[activeIdx].action(); onClose(); }
    if (e.key === 'Escape') onClose();
  };

  const totalCount = allResults.length;
  const hasResults = totalCount > 0;

  const typeIcon = {
    mother: <Baby size={15} color="var(--rose-500)" />,
    appointment: <Calendar size={15} color="var(--sky-500)" />,
    doctor: <Stethoscope size={15} color="var(--indigo-500)" />,
    midwife: <HeartPulse size={15} color="var(--emerald-500)" />,
  };
  const typeLabel = { mother: 'Mother', appointment: 'Appointment', doctor: 'Doctor', midwife: 'Midwife' };
  const typeBadgeStyle = {
    mother: { background: 'var(--rose-50)', color: 'var(--rose-600)' },
    appointment: { background: 'var(--sky-50)', color: 'var(--sky-600)' },
    doctor: { background: 'var(--indigo-50)', color: 'var(--indigo-600)' },
    midwife: { background: 'var(--emerald-50)', color: 'var(--emerald-600)' },
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '6rem 1rem 1rem',
        animation: 'fadeIn 0.15s ease',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%', maxWidth: 640,
          background: '#fff', borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-xl), 0 0 60px rgba(168,85,247,0.15)',
          overflow: 'hidden',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.25rem', borderBottom: '1px solid var(--slate-100)' }}>
          <Search size={20} color="var(--rose-500)" style={{ flexShrink: 0 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isAdmin ? 'Search mothers, doctors, midwives, appointments...' : 'Search patients, appointments...'}
            style={{
              flex: 1, border: 'none', outline: 'none', fontSize: '1.05rem',
              fontFamily: 'inherit', color: 'var(--slate-900)',
              background: 'transparent',
            }}
          />
          {loading && <RefreshCw size={16} color="var(--slate-400)" style={{ animation: 'spin 1s linear infinite' }} />}
          {query && !loading && (
            <button onClick={() => setQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--slate-400)', display: 'flex' }}>
              <X size={16} />
            </button>
          )}
          <kbd style={{ padding: '0.2rem 0.5rem', background: 'var(--slate-100)', borderRadius: 6, fontSize: '0.72rem', color: 'var(--slate-500)', fontFamily: 'inherit', flexShrink: 0 }}>Esc</kbd>
        </div>

        {/* Results */}
        <div style={{ maxHeight: 420, overflowY: 'auto' }}>
          {!query.trim() && (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--slate-400)', fontSize: '0.88rem' }}>
              <Search size={32} style={{ margin: '0 auto 0.75rem', display: 'block', opacity: 0.3 }} />
              {isAdmin ? 'Search mothers, doctors, midwives & appointments' : 'Search your patients & appointments'}
            </div>
          )}

          {query.trim() && !loading && !hasResults && (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--slate-400)', fontSize: '0.88rem' }}>
              <X size={32} style={{ margin: '0 auto 0.75rem', display: 'block', opacity: 0.3 }} />
              No results found for "<strong>{query}</strong>"
            </div>
          )}

          {hasResults && (() => {
            let globalIdx = 0;
            const sections = [
              { key: 'mothers', label: 'Registered Mothers', items: results.mothers },
              { key: 'appointments', label: 'Clinical Appointments', items: results.appointments },
              { key: 'doctors', label: 'Obstetricians & Doctors', items: results.doctors },
              { key: 'midwives', label: 'Public Health Midwives', items: results.midwives },
            ];
            return sections.filter(s => s.items.length > 0).map(section => (
              <div key={section.key}>
                <div style={{ padding: '0.5rem 1.25rem 0.25rem', fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--slate-400)', textTransform: 'uppercase' }}>
                  {section.label}
                </div>
                {section.items.map((item) => {
                  const flatItem = allResults[globalIdx];
                  const isActive = activeIdx === globalIdx;
                  const idx = globalIdx;
                  globalIdx++;
                  return (
                    <div
                      key={idx}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => { flatItem.action(); onClose(); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.85rem',
                        padding: '0.65rem 1.25rem', cursor: 'pointer',
                        background: isActive ? 'var(--rose-50)' : 'transparent',
                        borderLeft: isActive ? '3px solid var(--rose-500)' : '3px solid transparent',
                        transition: 'all 0.1s ease',
                      }}
                    >
                      <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--slate-100)', flexShrink: 0 }}>
                        {typeIcon[flatItem.type]}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--slate-900)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {flatItem.label}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {flatItem.sub}
                        </div>
                      </div>
                      <span style={{ padding: '0.15rem 0.55rem', borderRadius: 'var(--radius-full)', fontSize: '0.68rem', fontWeight: 700, flexShrink: 0, ...typeBadgeStyle[flatItem.type] }}>
                        {typeLabel[flatItem.type]}
                      </span>
                      {isActive && <ChevronRight size={15} color="var(--rose-400)" style={{ flexShrink: 0 }} />}
                    </div>
                  );
                })}
              </div>
            ));
          })()}
        </div>

        {/* Footer hint */}
        <div style={{ padding: '0.65rem 1.25rem', borderTop: '1px solid var(--slate-100)', display: 'flex', gap: '1.25rem', fontSize: '0.72rem', color: 'var(--slate-400)' }}>
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
          {hasResults && <span style={{ marginLeft: 'auto' }}>{totalCount} result{totalCount !== 1 ? 's' : ''}</span>}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   TOP NAVIGATION HEADER (Ex-Inspired: Mobile Menu, Page Title, Interactive Bell, User Chip)
   ═══════════════════════════════════════════════════════════════════════════ */
function Topbar({
  user,
  pageTitle,
  onNewMotherClick,
  notificationsCount,
  onOpenNotifications,
  canGoBack,
  onBack,
  onOpenSearch,
  onOpenMobile,
  onOpenProfile,
  onRefreshCounts,
}) {
  const isOnline = api.isBackendOnline();
  const [bellOpen, setBellOpen] = useState(false);
  const [previewNotifs, setPreviewNotifs] = useState([]);
  const [readIds, setReadIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mc_read_notifs') || '[]'); } catch { return []; }
  });
  const bellRef = useRef(null);

  // Ctrl+K opens search modal
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        onOpenSearch();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onOpenSearch]);

  useEffect(() => {
    if (bellOpen) {
      api.getNotifications().then((list) => {
        setPreviewNotifs(Array.isArray(list) ? list.slice(0, 5) : []);
      });
    }
  }, [bellOpen]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const markAllRead = () => {
    const ids = previewNotifs.map((n) => n.id);
    const merged = Array.from(new Set([...readIds, ...ids]));
    setReadIds(merged);
    localStorage.setItem('mc_read_notifs', JSON.stringify(merged));
    if (onRefreshCounts) onRefreshCounts();
  };

  const unreadCount = previewNotifs.length > 0
    ? previewNotifs.filter((n) => !readIds.includes(n.id)).length
    : notificationsCount;

  const initials = (user?.name || 'MC').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
        <button
          className="mobile-menu-btn"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          title="Open menu"
        >
          <Menu size={18} />
        </button>

        {canGoBack && (
          <button
            className="btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}
            onClick={onBack}
            title="Go back to previous screen"
          >
            <ArrowLeft size={16} /> Back
          </button>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, marginRight: '0.5rem' }}>
          <span style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--slate-900)', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {pageTitle}
          </span>
          <span style={{ fontSize: '0.7rem', color: 'var(--slate-400)', fontWeight: 500 }}>
            MotherCare+ Clinical Suite
          </span>
        </div>

        {/* Search trigger button — opens modal */}
        <button
          onClick={onOpenSearch}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.6rem',
            padding: '0.5rem 0.9rem 0.5rem 0.8rem',
            background: 'var(--slate-50)', border: '1.5px solid var(--slate-200)',
            borderRadius: 'var(--radius-md)', cursor: 'pointer',
            color: 'var(--slate-400)', fontSize: '0.84rem',
            minWidth: 220, fontFamily: 'inherit',
            transition: 'var(--transition)',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--rose-400)'; e.currentTarget.style.color = 'var(--slate-600)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--slate-200)'; e.currentTarget.style.color = 'var(--slate-400)'; }}
          title="Open global search (Ctrl+K)"
        >
          <Search size={14} />
          <span style={{ flex: 1, textAlign: 'left' }}>Search...</span>
          <kbd style={{ padding: '0.1rem 0.4rem', background: 'var(--slate-200)', borderRadius: 4, fontSize: '0.66rem', color: 'var(--slate-500)', fontFamily: 'inherit' }}>Ctrl K</kbd>
        </button>
      </div>

      <div className="topbar-actions">
        {/* Backend Connectivity Status */}
        <div className={`system-status-indicator ${isOnline !== false ? 'live' : 'demo'}`}>
          {isOnline !== false ? 'Live API Connected' : 'Demo State Mode'}
        </div>

        {/* Quick Add Mother Button */}
        <button className="btn-primary btn-sm" onClick={onNewMotherClick}>
          <Plus size={15} /> New Mother
        </button>

        {/* Interactive Notification Bell Dropdown */}
        <div ref={bellRef} style={{ position: 'relative' }}>
          <button
            className="btn-icon-topbar"
            onClick={() => setBellOpen((o) => !o)}
            title="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="topbar-badge-dot" />}
          </button>

          {bellOpen && (
            <div className="notif-dropdown">
              <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--slate-100)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--slate-900)' }}>Clinical Notifications</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--slate-500)' }}>{unreadCount} unread alert{unreadCount === 1 ? '' : 's'}</div>
                </div>
                <button
                  onClick={markAllRead}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', fontWeight: 700, color: 'var(--rose-600)', background: 'var(--rose-50)', border: 'none', padding: '0.3rem 0.6rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                >
                  <CheckCheck size={13} /> Mark all read
                </button>
              </div>
              <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                {previewNotifs.length === 0 ? (
                  <div style={{ padding: '1.5rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--slate-400)' }}>No notifications</div>
                ) : (
                  previewNotifs.map((n) => {
                    const isRead = readIds.includes(n.id);
                    const isUrgent = n.type === 'Urgent Alert';
                    return (
                      <div
                        key={n.id}
                        onClick={() => {
                          setBellOpen(false);
                          onOpenNotifications();
                        }}
                        style={{
                          display: 'flex', alignItems: 'flex-start', gap: '0.7rem',
                          padding: '0.75rem 1rem', cursor: 'pointer',
                          borderBottom: '1px solid var(--slate-50)',
                          background: isRead ? 'transparent' : 'var(--rose-50)',
                        }}
                      >
                        <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: isUrgent ? '#fee2e2' : 'var(--indigo-50)', color: isUrgent ? '#dc2626' : 'var(--indigo-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {isUrgent ? <AlertTriangle size={14} /> : <Info size={14} />}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--slate-900)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {n.title}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--slate-500)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {n.message}
                          </div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--slate-400)', marginTop: 2 }}>{n.createdAt}</div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <div style={{ padding: '0.65rem 1rem', borderTop: '1px solid var(--slate-100)', textAlign: 'center', background: 'var(--slate-50)' }}>
                <button
                  onClick={() => { setBellOpen(false); onOpenNotifications(); }}
                  style={{ background: 'none', border: 'none', fontSize: '0.78rem', fontWeight: 700, color: 'var(--rose-600)', cursor: 'pointer' }}
                >
                  View All Notifications →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Initials Chip */}
        <button
          onClick={onOpenProfile}
          title={user?.name || 'Profile'}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.25rem 0.6rem 0.25rem 0.25rem',
            borderRadius: 'var(--radius-full)', border: '1px solid var(--slate-200)',
            background: 'var(--white)', cursor: 'pointer',
          }}
        >
          <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-full)', background: 'var(--grad-rose)', color: '#fff', fontSize: '0.72rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {initials}
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--slate-700)', maxWidth: 110, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {(user?.name || 'User').split(' ')[0]}
          </span>
        </button>
      </div>
    </header>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MODERN SIDEBAR NAVIGATION (Collapsible Desktop + Mobile Drawer)
   ═══════════════════════════════════════════════════════════════════════════ */
function Sidebar({ user, page, setPage, onLogout, highRiskCount, pendingAppCount, onOpenProfile, isCollapsed, onToggleCollapse, isMobileOpen, onCloseMobile }) {
  const isAdmin = user.role === 'admin';

  const adminNav = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard Overview' },
    { id: 'radar', icon: AlertTriangle, label: 'High-Risk Radar', badge: highRiskCount, badgeType: 'danger' },
    { id: 'mothers', icon: Users, label: 'Registered Mothers' },
    { id: 'appointments', icon: Calendar, label: 'Clinical Appointments', badge: pendingAppCount, badgeType: 'warning' },
    { id: 'doctors', icon: Stethoscope, label: 'Obstetricians & Doctors' },
    { id: 'midwives', icon: HeartPulse, label: 'Public Health Midwives' },
  ];

  const adminContentNav = [
    { id: 'articles', icon: BookOpen, label: 'Health Articles' },
    { id: 'exercises', icon: Activity, label: 'Exercise & Yoga Plans' },
    { id: 'nutrition', icon: Apple, label: 'Nutrition & Diets' },
    { id: 'notifications', icon: Bell, label: 'Broadcast Notifications' },
    { id: 'feedback', icon: Star, label: 'Mother Feedback & Reviews' },
  ];

  const doctorNav = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Clinical Dashboard' },
    { id: 'radar', icon: AlertTriangle, label: 'High-Risk Triage', badge: highRiskCount, badgeType: 'danger' },
    { id: 'appointments', icon: Calendar, label: 'My Appointments', badge: pendingAppCount, badgeType: 'warning' },
    { id: 'patients', icon: Users, label: 'My Assigned Patients' },
    { id: 'notifications', icon: Send, label: 'Send Alert / Message' },
  ];

  const items = isAdmin ? adminNav : doctorNav;
  const initials = (user.name || 'MC').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  const handleNav = (id) => {
    setPage(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {isMobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
            <div className="sidebar-logo-icon">
              <Baby size={24} />
            </div>
            <div className="sidebar-brand-text">
              <h2>Mother<span>Care+</span></h2>
              <p>Maternity Hospital Suite</p>
            </div>
          </div>
          <button
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-group">
            <div className="sidebar-group-title">{isAdmin ? 'Clinical Core' : 'Doctor Workflow'}</div>
            {items.map((n) => {
              const Icon = n.icon;
              const isActive = page === n.id;
              return (
                <button
                  key={n.id}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => handleNav(n.id)}
                  title={isCollapsed ? n.label : undefined}
                >
                  <div className="nav-link-left">
                    <Icon size={18} className="icon" />
                    <span>{n.label}</span>
                  </div>
                  {n.badge > 0 && (
                    <span className={`nav-badge ${n.badgeType || ''}`}>{n.badge}</span>
                  )}
                </button>
              );
            })}
          </div>

          {isAdmin && (
            <div className="sidebar-group">
              <div className="sidebar-group-title">Patient Resources & Education</div>
              {adminContentNav.map((n) => {
                const Icon = n.icon;
                const isActive = page === n.id;
                return (
                  <button
                    key={n.id}
                    className={`nav-link ${isActive ? 'active' : ''}`}
                    onClick={() => handleNav(n.id)}
                    title={isCollapsed ? n.label : undefined}
                  >
                    <div className="nav-link-left">
                      <Icon size={18} className="icon" />
                      <span>{n.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          <div
            className="sidebar-user-card"
            onClick={onOpenProfile}
            title="Click to view & edit profile"
            style={{ cursor: 'pointer' }}
          >
            <div className="sidebar-user-info">
              <div className="user-avatar-circle">{initials}</div>
              <div className="user-details">
                <h4>{user.name}</h4>
                <span>{isAdmin ? 'Administrator' : (user.specialization || 'Consultant Doctor')}</span>
              </div>
            </div>
          </div>
          <div className="sidebar-footer-actions">
            <button className="btn-sidebar-profile" onClick={onOpenProfile} title="View & Edit My Profile">
              <UserCheck size={14} /> Profile
            </button>
            <button className="btn-sidebar-logout" onClick={onLogout} title="Sign Out of Session">
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ADMIN DASHBOARD (Top-Tier Visual Analytics)
   ═══════════════════════════════════════════════════════════════════════════ */
function AdminDashboard({ setPage, setSelectedMother }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.adminStats().then(setStats);
  }, []);

  if (!stats) return <LoadingSpinner />;

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><LayoutDashboard size={28} color="var(--rose-500)" /> Healthcare Operations Dashboard</h1>
          <p>Real-time maternal statistics, clinical monitoring, and midwife allocations</p>
        </div>
        <button className="btn-primary" onClick={() => setPage('radar')}>
          <AlertTriangle size={16} /> Open Risk Radar
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card-modern">
          <div className="stat-card-top">
            <div className="stat-icon-wrapper rose"><Baby size={22} /></div>
            <span className="stat-trend-tag positive">+14% Growth</span>
          </div>
          <div className="stat-number">{stats.totalMothers}</div>
          <div className="stat-label-text">Registered Mothers</div>
        </div>

        <div className="stat-card-modern">
          <div className="stat-card-top">
            <div className="stat-icon-wrapper amber"><AlertTriangle size={22} /></div>
            <span className="stat-trend-tag alert">Needs Attention</span>
          </div>
          <div className="stat-number" style={{ color: 'var(--rose-600)' }}>{stats.highRiskPregnancies}</div>
          <div className="stat-label-text">High-Risk Pregnancies</div>
        </div>

        <div className="stat-card-modern">
          <div className="stat-card-top">
            <div className="stat-icon-wrapper sky"><Calendar size={22} /></div>
            <span className="stat-trend-tag positive">Active</span>
          </div>
          <div className="stat-number">{stats.totalAppointments}</div>
          <div className="stat-label-text">Total Appointments</div>
        </div>

        <div className="stat-card-modern">
          <div className="stat-card-top">
            <div className="stat-icon-wrapper indigo"><Stethoscope size={22} /></div>
            <span className="stat-trend-tag positive">Consultants</span>
          </div>
          <div className="stat-number">{stats.totalDoctors}</div>
          <div className="stat-label-text">Specialist Doctors</div>
        </div>

        <div className="stat-card-modern">
          <div className="stat-card-top">
            <div className="stat-icon-wrapper emerald"><HeartPulse size={22} /></div>
            <span className="stat-trend-tag positive">On Field</span>
          </div>
          <div className="stat-number">{stats.totalMidwives}</div>
          <div className="stat-label-text">Public Health Midwives</div>
        </div>
      </div>

      {/* Dual Tables Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card-modern">
          <div className="card-modern-header">
            <h2><Users size={18} color="var(--rose-500)" /> Recent Mothers</h2>
            <button className="btn-secondary btn-sm" onClick={() => setPage('mothers')}>View All</button>
          </div>
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Mother Name</th>
                  <th>Week</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(stats.recentMothers || []).map((m) => (
                  <tr
                    key={m.motherId}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedMother(m.motherId);
                      setPage('patient-dossier');
                    }}
                  >
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{m.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{m.phone}</div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>Week {m.currentWeek || '—'}</span>
                    </td>
                    <td><StatusBadge status={m.pregnancyStatus || m.riskLevel} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-modern">
          <div className="card-modern-header">
            <h2><Calendar size={18} color="var(--sky-500)" /> Scheduled Appointments</h2>
            <button className="btn-secondary btn-sm" onClick={() => setPage('appointments')}>View All</button>
          </div>
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Mother & Doctor</th>
                  <th>Schedule</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(stats.recentAppointments || []).map((a) => (
                  <tr key={a.appointmentId}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{a.motherName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{a.doctorName}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{a.appointmentDate}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{a.appointmentTime}</div>
                    </td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   NEW OPTION: HIGH-RISK MOTHER RADAR (Triage & Emergency Alert Center)
   ═══════════════════════════════════════════════════════════════════════════ */
function HighRiskRadar({ setPage, setSelectedMother, onBack, isAdmin, user }) {
  const [mothers, setMothers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertSentId, setAlertSentId] = useState(null);

  useEffect(() => {
    setLoading(true);
    const fetchPromise = isAdmin
      ? api.getMothers()
      : api.doctorPatients(user?.doctor_id);
    fetchPromise
      .then((all) => {
        const highRisk = (Array.isArray(all) ? all : []).filter(
          (m) =>
            m.pregnancyStatus === 'High Risk' ||
            m.riskLevel === 'High Risk' ||
            m.riskLevel === 'Critical'
        );
        setMothers(highRisk);
      })
      .catch(() => setMothers([]))
      .finally(() => setLoading(false));
  }, [isAdmin, user?.doctor_id]);

  const triggerUrgentAlert = async (m) => {
    await api.sendNotification({
      motherId: m.motherId,
      title: `URGENT CLINICAL ALERT: ${m.name}`,
      message: `Immediate blood pressure and fetal well-being evaluation requested for ${m.name}. PHM ${m.midwifeName || 'Assigned Nurse'} notified.`,
      type: 'Urgent Alert',
    });
    setAlertSentId(m.motherId);
    setTimeout(() => setAlertSentId(null), 3000);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><AlertTriangle size={28} color="var(--rose-600)" /> High-Risk Mother Radar & Triage</h1>
          <p>Prioritized clinical surveillance for preeclampsia, gestational hypertension, and critical cases</p>
        </div>
        <button className="btn-secondary" onClick={onBack || (() => setPage('dashboard'))}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : mothers.length === 0 ? (
        <div className="card-modern">
          <div className="empty-state-box">
            <CheckCircle2 size={48} color="var(--emerald-500)" className="empty-icon" />
            <h3>No Critical Patients Under Watch</h3>
            <p>All monitored pregnancies currently exhibit stable vitals.</p>
          </div>
        </div>
      ) : (
        <div className="radar-grid">
          {mothers.map((m) => (
            <div className="radar-card" key={m.motherId}>
              <div className="radar-card-accent" />
              <div className="radar-card-header">
                <div>
                  <h3>{m.name}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>Blood Group: <strong>{m.bloodGroup || 'O+'}</strong></p>
                </div>
                <StatusBadge status="High Risk" />
              </div>

              <div className="radar-reason-box">
                <p>⚠️ {m.riskReason || 'Gestational Hypertension / Borderline Amniotic Fluid Index'}</p>
              </div>

              <div className="radar-vitals-row">
                <div>Gestational: <strong>Week {m.currentWeek}</strong></div>
                <div>Due Date: <strong>{m.dueDate}</strong></div>
              </div>

              <div style={{ fontSize: '0.82rem', color: 'var(--slate-600)', marginBottom: '1.25rem' }}>
                <MapPin size={14} style={{ display: 'inline', marginRight: 4 }} />
                {m.address}
              </div>

              <div className="btn-group" style={{ width: '100%', justifyContent: 'space-between' }}>
                <button
                  className="btn-secondary btn-sm"
                  onClick={() => {
                    setSelectedMother(m.motherId);
                    setPage('patient-dossier');
                  }}
                >
                  <FileText size={14} /> Open Chart
                </button>

                <button
                  className="btn-primary btn-sm"
                  onClick={() => triggerUrgentAlert(m)}
                  disabled={alertSentId === m.motherId}
                >
                  <Send size={14} />
                  {alertSentId === m.motherId ? 'Alert Dispatched!' : 'Send Urgent Alert'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ADMIN MOTHERS DIRECTORY & MIDWIFE ALLOCATION
   ═══════════════════════════════════════════════════════════════════════════ */
function AdminMothers({ setPage, setSelectedMother, onOpenNewMother, onBack, isAdmin, user, searchQuery }) {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [midwives, setMidwives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignModal, setAssignModal] = useState(null); // mother object
  const [selectedMidwifeId, setSelectedMidwifeId] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');

  const load = () => {
    setLoading(true);
    if (isAdmin) {
      Promise.all([api.getMothers(), api.getMidwives()])
        .then(([mList, midList]) => {
          setData(Array.isArray(mList) ? mList : []);
          setMidwives(Array.isArray(midList) ? midList : []);
        })
        .catch(() => {
          setData([]);
          setMidwives([]);
        })
        .finally(() => setLoading(false));
    } else {
      api.doctorPatients(user?.doctor_id)
        .then((mList) => {
          setData(Array.isArray(mList) ? mList : []);
        })
        .catch(() => setData([]))
        .finally(() => setLoading(false));
    }
  };

  useEffect(load, [isAdmin, user?.doctor_id]);

  const handleAssignSave = async () => {
    if (!selectedMidwifeId) return;
    await api.assignMidwife(assignModal.motherId, Number(selectedMidwifeId));
    toast.success('Midwife Assigned', `Public Health Midwife assigned to ${assignModal.name}.`);
    setAssignModal(null);
    load();
  };

  const q = (localSearch || searchQuery || '').toLowerCase();
  const filteredData = data.filter((m) => {
    const matchesQuery = !q ||
      (m.name || '').toLowerCase().includes(q) ||
      (m.phone || '').includes(q) ||
      (m.address || '').toLowerCase().includes(q);
    const status = m.pregnancyStatus || m.riskLevel || 'Active';
    const matchesStatus = statusFilter === 'All' || status === statusFilter || (statusFilter === 'High Risk' && m.riskLevel === 'Critical');
    return matchesQuery && matchesStatus;
  });

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><Users size={28} color="var(--rose-500)" /> {isAdmin ? 'Registered Mothers Directory' : 'My Assigned Patients'}</h1>
          <p>Complete maternal database with gestation tracking and midwife assignments</p>
        </div>
        <div className="btn-group">
          {onBack && (
            <button className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} /> Back
            </button>
          )}
          <button className="btn-primary" onClick={onOpenNewMother}>
            <Plus size={16} /> Register New Mother
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-modern">
          <div className="table-toolbar">
            <div className="filter-pills">
              {['All', 'Active', 'High Risk'].map((st) => (
                <button
                  key={st}
                  className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>
            <div style={{ position: 'relative', minWidth: 230 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
              <input
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filter by name, phone, address..."
                style={{ width: '100%', padding: '0.45rem 0.75rem 0.45rem 2rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--slate-200)', fontSize: '0.82rem' }}
              />
            </div>
          </div>
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Mother Name & Contact</th>
                  <th>Address & Ward</th>
                  <th>Gestation</th>
                  <th>Due Date</th>
                  <th>Risk Status</th>
                  <th>Public Health Midwife</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--slate-400)' }}>
                      No matching mothers found.
                    </td>
                  </tr>
                ) : filteredData.map((m) => (
                  <tr key={m.motherId}>
                    <td
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setSelectedMother(m.motherId);
                        setPage('patient-dossier');
                      }}
                    >
                      <div style={{ fontWeight: 700, color: 'var(--rose-600)' }}>{m.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{m.phone}</div>
                    </td>
                    <td>{m.address}</td>
                    <td><strong>Week {m.currentWeek || '—'}</strong></td>
                    <td>{m.dueDate || '—'}</td>
                    <td><StatusBadge status={m.pregnancyStatus || m.riskLevel} /></td>
                    <td>
                      {m.midwifeName ? (
                        <span style={{ fontWeight: 600, color: 'var(--slate-800)' }}>{m.midwifeName}</span>
                      ) : (
                        <span className="badge-pill gray">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <div className="btn-group">
                        <button
                          className="btn-secondary btn-sm"
                          onClick={() => {
                            setSelectedMother(m.motherId);
                            setPage('patient-dossier');
                          }}
                        >
                          <FileText size={14} /> Dossier
                        </button>
                        <button
                          className="btn-indigo btn-sm"
                          onClick={() => {
                            setAssignModal(m);
                            setSelectedMidwifeId(m.midwifeId || '');
                          }}
                        >
                          <HeartPulse size={14} /> Assign
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Midwife Allocation Modal */}
      {assignModal && (
        <Modal
          title={`Assign Public Health Midwife to ${assignModal.name}`}
          onClose={() => setAssignModal(null)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setAssignModal(null)}>Cancel</button>
              <button className="btn-primary" onClick={handleAssignSave}>Confirm Assignment</button>
            </>
          }
        >
          <div className="form-group">
            <label>Select Field Public Health Midwife (PHM)</label>
            <select
              value={selectedMidwifeId}
              onChange={(e) => setSelectedMidwifeId(e.target.value)}
            >
              <option value="">Select a midwife...</option>
              {midwives.map((mid) => (
                <option key={mid.midwifeId} value={mid.midwifeId}>
                  {mid.name} — ({mid.area})
                </option>
              ))}
            </select>
          </div>
        </Modal>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   CRUD PAGE HELPER (Doctors, Midwives)
   ═══════════════════════════════════════════════════════════════════════════ */
function CrudPage({ title, icon: Icon, fetchFn, createFn, updateFn, deleteFn, columns, formFields, idKey, onBack }) {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | item
  const [viewItem, setViewItem] = useState(null); // null | item
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [form, setForm] = useState({});

  const load = useCallback(() => {
    setLoading(true);
    fetchFn().then((d) => {
      setData(d);
      setLoading(false);
    });
  }, [fetchFn]);

  useEffect(load, [load]);

  const openAdd = () => {
    setForm({});
    setModal('add');
  };
  const openEdit = (item) => {
    setForm({ ...item, password: '' });
    setModal(item);
  };
  const close = () => {
    setModal(null);
    setForm({});
  };

  const save = async () => {
    if (modal === 'add') {
      await createFn(form);
      toast.success(`${title.slice(0, -1)} Registered`, `New ${title.slice(0, -1).toLowerCase()} added successfully.`);
    } else {
      await updateFn(modal[idKey], form);
      toast.success('Profile Updated', `${title.slice(0, -1)} profile updated successfully.`);
    }
    close();
    load();
  };

  const remove = (id) => {
    setConfirmDeleteId(id);
  };

  const confirmRemove = async () => {
    if (!confirmDeleteId) return;
    await deleteFn(confirmDeleteId);
    toast.info(`${title.slice(0, -1)} Removed`, `The ${title.slice(0, -1).toLowerCase()} profile has been removed.`);
    setConfirmDeleteId(null);
    load();
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><Icon size={28} color="var(--rose-500)" /> {title} Management</h1>
          <p>Register, inspect clinical credentials, and update healthcare personnel profiles</p>
        </div>
        <div className="btn-group">
          {onBack && (
            <button className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} /> Back
            </button>
          )}
          <button className="btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add New {title.slice(0, -1)}
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-modern">
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.key}>{c.label}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr key={item[idKey]}>
                    {columns.map((c) => (
                      <td key={c.key}>{c.render ? c.render(item) : item[c.key]}</td>
                    ))}
                    <td>
                      <div className="btn-group">
                        <button className="btn-secondary btn-sm" onClick={() => setViewItem(item)} title="View Complete Profile">
                          <Eye size={14} /> Profile
                        </button>
                        <button className="btn-secondary btn-sm" onClick={() => openEdit(item)} title="Edit Profile Details">
                          <Edit3 size={14} /> Edit
                        </button>
                        <button className="btn-secondary btn-sm" style={{ color: 'var(--rose-600)' }} onClick={() => remove(item[idKey])}>
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Complete Profile Modal */}
      {viewItem && (
        <Modal
          title={`${title.slice(0, -1)} Profile`}
          onClose={() => setViewItem(null)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setViewItem(null)}>Close</button>
              <button
                className="btn-primary"
                onClick={() => {
                  const it = viewItem;
                  setViewItem(null);
                  openEdit(it);
                }}
              >
                <Edit3 size={15} /> Edit Profile
              </button>
            </>
          }
        >
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 'var(--radius-full)',
                background: 'var(--grad-rose)',
                color: '#fff',
                fontSize: '1.75rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 0.75rem',
                boxShadow: 'var(--shadow-rose)',
              }}
            >
              {(viewItem.name || '').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--slate-900)' }}>{viewItem.name}</h3>
            <span className="badge-pill active" style={{ marginTop: '0.4rem', display: 'inline-flex' }}>
              {viewItem.specialization || viewItem.area || 'Verified Clinical Staff'}
            </span>
          </div>

          <div
            style={{
              background: 'var(--slate-50)',
              padding: '1.25rem',
              borderRadius: 'var(--radius-md)',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              fontSize: '0.88rem',
            }}
          >
            <div>
              <span style={{ color: 'var(--slate-500)', fontSize: '0.75rem', display: 'block' }}>Official Email</span>
              <strong>{viewItem.email || '—'}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--slate-500)', fontSize: '0.75rem', display: 'block' }}>Contact Phone</span>
              <strong>{viewItem.phone || '—'}</strong>
            </div>
            {viewItem.specialization && (
              <div style={{ gridColumn: 'span 2' }}>
                <span style={{ color: 'var(--slate-500)', fontSize: '0.75rem', display: 'block' }}>Clinical Specialization</span>
                <strong>{viewItem.specialization}</strong>
              </div>
            )}
            {viewItem.area && (
              <div style={{ gridColumn: 'span 2' }}>
                <span style={{ color: 'var(--slate-500)', fontSize: '0.75rem', display: 'block' }}>Assigned Public Health Area / MOH Ward</span>
                <strong>{viewItem.area}</strong>
              </div>
            )}
            <div>
              <span style={{ color: 'var(--slate-500)', fontSize: '0.75rem', display: 'block' }}>Portal Status</span>
              <span style={{ color: 'var(--emerald-600)', fontWeight: 700 }}>● Active & Registered</span>
            </div>
          </div>
        </Modal>
      )}

      {/* Add / Edit Profile Modal */}
      {modal !== null && (
        <Modal
          title={modal === 'add' ? `Register New ${title.slice(0, -1)}` : `Update ${title.slice(0, -1)} Profile`}
          onClose={close}
          footer={
            <>
              <button className="btn-secondary" onClick={close}>Cancel</button>
              <button className="btn-primary" onClick={save}>
                {modal === 'add' ? 'Save & Register' : 'Save Changes'}
              </button>
            </>
          }
        >
          {formFields.map((f) => (
            <div className="form-group" key={f.key}>
              <label>{f.label}</label>
              <input
                type={f.type || 'text'}
                value={form[f.key] || ''}
                placeholder={f.placeholder || ''}
                onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
              />
            </div>
          ))}
        </Modal>
      )}

      {confirmDeleteId && (
        <ConfirmModal
          title={`Remove ${title.slice(0, -1)}`}
          message={`Are you sure you want to remove this ${title.slice(0, -1).toLowerCase()} profile? This action cannot be undone.`}
          onConfirm={confirmRemove}
          onCancel={() => setConfirmDeleteId(null)}
        />
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   APPOINTMENTS VIEW (Admin & Doctor shared workflow)
   ═══════════════════════════════════════════════════════════════════════════ */
function AppointmentsView({ isAdmin, user, setPage, setSelectedMother, setSelectedAppointment, onBack, searchQuery }) {
  const toast = useToast();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newAppModal, setNewAppModal] = useState(false);
  const [mothers, setMothers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appForm, setAppForm] = useState({ motherId: '', doctorId: '', appointmentDate: '', appointmentTime: '', reason: '' });
  const [statusFilter, setStatusFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');

  const load = () => {
    setLoading(true);
    const fetcher = isAdmin ? api.getAdminAppointments : () => api.doctorAppointments(user.doctor_id);
    fetcher().then((d) => {
      setData(d);
      setLoading(false);
    });
  };

  useEffect(load, [isAdmin, user]);

  useEffect(() => {
    if (newAppModal) {
      Promise.all([api.getMothers(), api.getDoctors()]).then(([mList, dList]) => {
        setMothers(mList);
        setDoctors(dList);
      });
    }
  }, [newAppModal]);

  const updateStatus = async (id, status) => {
    const updater = isAdmin ? api.updateAdminAppointmentStatus : api.updateAppointmentStatus;
    await updater(id, status);
    toast.success(`Appointment ${status}`, `Clinical appointment status updated to ${status}.`);
    load();
  };

  const handleCreateAppointment = async () => {
    if (!appForm.motherId || !appForm.doctorId || !appForm.appointmentDate) {
      toast.warning('Missing Details', 'Please select a mother, doctor, and date.');
      return;
    }
    await api.createAppointment(appForm);
    toast.success('Appointment Scheduled', 'New clinical appointment added to the schedule.');
    setNewAppModal(false);
    setAppForm({ motherId: '', doctorId: '', appointmentDate: '', appointmentTime: '', reason: '' });
    load();
  };

  const q = (localSearch || searchQuery || '').toLowerCase();
  const filteredData = data.filter((a) => {
    const matchesQuery = !q ||
      (a.motherName || '').toLowerCase().includes(q) ||
      (a.doctorName || '').toLowerCase().includes(q) ||
      (a.reason || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><Calendar size={28} color="var(--sky-500)" /> Clinical Appointments Management</h1>
          <p>Approve consultations, manage prenatal examination schedules, and diagnostic reviews</p>
        </div>
        <div className="btn-group">
          {onBack && (
            <button className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} /> Back
            </button>
          )}
          <button className="btn-primary" onClick={() => setNewAppModal(true)}>
            <Plus size={16} /> New Appointment
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-modern">
          <div className="table-toolbar">
            <div className="filter-pills">
              {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>
            <div style={{ position: 'relative', minWidth: 230 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
              <input
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filter by mother, doctor, reason..."
                style={{ width: '100%', padding: '0.45rem 0.75rem 0.45rem 2rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--slate-200)', fontSize: '0.82rem' }}
              />
            </div>
          </div>
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Mother Name</th>
                  <th>Consultant Doctor</th>
                  <th>Date & Time</th>
                  <th>Clinical Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((a) => (
                  <tr key={a.appointmentId}>
                    <td>
                      <div
                        style={{ fontWeight: 700, color: 'var(--rose-600)', cursor: 'pointer' }}
                        onClick={() => {
                          setSelectedMother(a.motherId);
                          setPage('patient-dossier');
                        }}
                      >
                        {a.motherName}
                      </div>
                    </td>
                    <td>{a.doctorName}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{a.appointmentDate}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{a.appointmentTime}</div>
                    </td>
                    <td style={{ maxWidth: 220 }}>{a.reason}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td>
                      <div className="btn-group">
                        {a.status === 'Pending' && (
                          <button
                            className="btn-primary btn-sm"
                            style={{ background: 'var(--grad-emerald)' }}
                            onClick={() => updateStatus(a.appointmentId, 'Confirmed')}
                          >
                            <Check size={14} /> Approve
                          </button>
                        )}
                        {!isAdmin && a.status === 'Confirmed' && (
                          <button
                            className="btn-indigo btn-sm"
                            onClick={() => {
                              setSelectedAppointment(a);
                              setPage('diagnose');
                            }}
                          >
                            <Stethoscope size={14} /> Diagnose
                          </button>
                        )}
                        {(a.status === 'Pending' || a.status === 'Confirmed') && (
                          <button
                            className="btn-secondary btn-sm"
                            style={{ color: 'var(--rose-600)' }}
                            onClick={() => updateStatus(a.appointmentId, 'Cancelled')}
                          >
                            <X size={14} /> Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Appointment Modal */}
      {newAppModal && (
        <Modal
          title="Schedule New Clinical Appointment"
          onClose={() => setNewAppModal(false)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setNewAppModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleCreateAppointment}>Create Appointment</button>
            </>
          }
        >
          <div className="form-group">
            <label>Patient (Mother)</label>
            <select
              value={appForm.motherId}
              onChange={(e) => setAppForm((p) => ({ ...p, motherId: e.target.value }))}
            >
              <option value="">Select a patient...</option>
              {mothers.map((m) => (
                <option key={m.motherId} value={m.motherId}>{m.name} — {m.phone}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Consultant Doctor</label>
            <select
              value={appForm.doctorId}
              onChange={(e) => setAppForm((p) => ({ ...p, doctorId: e.target.value }))}
            >
              <option value="">Select a doctor...</option>
              {doctors.map((d) => (
                <option key={d.doctorId} value={d.doctorId}>{d.name} — {d.specialization}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Appointment Date</label>
              <input
                type="date"
                value={appForm.appointmentDate}
                onChange={(e) => setAppForm((p) => ({ ...p, appointmentDate: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Appointment Time</label>
              <input
                type="time"
                value={appForm.appointmentTime}
                onChange={(e) => setAppForm((p) => ({ ...p, appointmentTime: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Clinical Reason / Purpose</label>
            <input
              value={appForm.reason}
              onChange={(e) => setAppForm((p) => ({ ...p, reason: e.target.value }))}
              placeholder="e.g. Routine 28-week prenatal check"
            />
          </div>
        </Modal>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PATIENT DOSSIER (With 40-Week Timeline, Fruit Comparison & Clinical Chart)
   ═══════════════════════════════════════════════════════════════════════════ */
function PatientDossier({ motherId, onBack }) {
  const toast = useToast();
  const [d, setD] = useState(null);
  const [vitalsModal, setVitalsModal] = useState(false);
  const [vitalsForm, setVitalsForm] = useState({
    weight: '',
    bloodPressure: '',
    bloodSugar: '',
    waterIntake: '',
    notes: '',
  });
  const [savingVitals, setSavingVitals] = useState(false);

  const [vaccineModal, setVaccineModal] = useState(false);
  const [vaccineForm, setVaccineForm] = useState({
    vaccineName: '',
    vaccinationDate: new Date().toISOString().slice(0, 10),
    nextDate: '',
    status: 'Scheduled',
  });
  const [savingVaccine, setSavingVaccine] = useState(false);

  const [growthModal, setGrowthModal] = useState(false);
  const [growthForm, setGrowthForm] = useState({
    week: '',
    weight: '',
    length: '',
    notes: '',
  });
  const [savingGrowth, setSavingGrowth] = useState(false);

  const loadDossier = useCallback(() => {
    api.patientDossier(motherId).then(setD);
  }, [motherId]);

  useEffect(() => {
    loadDossier();
  }, [loadDossier]);

  if (!d) return <LoadingSpinner />;

  const m = d.mother;
  const currentWeek = d.pregnancy ? d.pregnancy.currentWeek : 24;
  const babySize = getBabySize(currentWeek);
  const progressPercent = Math.min(100, Math.round((currentWeek / 40) * 100));
  const latestRecord = (d.healthRecords && d.healthRecords[0]) || {};

  const handleSaveVitals = async () => {
    if (!vitalsForm.weight && !vitalsForm.bloodPressure) return;
    setSavingVitals(true);
    await api.addHealthRecord(motherId, vitalsForm);
    setSavingVitals(false);
    setVitalsModal(false);
    setVitalsForm({ weight: '', bloodPressure: '', bloodSugar: '', waterIntake: '', notes: '' });
    loadDossier();
  };

  const handleSaveVaccination = async () => {
    if (!vaccineForm.vaccineName.trim()) {
      toast.error('Missing Vaccine Name', 'Please enter a vaccine name.');
      return;
    }
    setSavingVaccine(true);
    try {
      await api.addVaccination({
        motherId: Number(motherId),
        vaccineName: vaccineForm.vaccineName.trim(),
        vaccinationDate: vaccineForm.vaccinationDate || new Date().toISOString().slice(0, 10),
        nextDate: vaccineForm.nextDate || null,
        status: vaccineForm.status || 'Scheduled',
      });
      toast.success('Vaccination Saved', `${vaccineForm.vaccineName} has been added and mother notified.`);
      setVaccineModal(false);
      setVaccineForm({
        vaccineName: '',
        vaccinationDate: new Date().toISOString().slice(0, 10),
        nextDate: '',
        status: 'Scheduled',
      });
      loadDossier();
    } catch (e) {
      toast.error('Save Failed', e.message || 'Unable to save vaccination record.');
    } finally {
      setSavingVaccine(false);
    }
  };

  const handleSaveGrowth = async () => {
    const pregnancyId = d?.pregnancy?.pregnancyId;
    if (!pregnancyId) {
      toast.error('No Active Pregnancy', 'This mother does not have an active pregnancy record.');
      return;
    }
    if (!growthForm.week || !growthForm.weight) {
      toast.error('Missing Fields', 'Please enter gestation week and estimated fetal weight.');
      return;
    }
    setSavingGrowth(true);
    try {
      await api.addBabyGrowth({
        pregnancyId: Number(pregnancyId),
        week: Number(growthForm.week),
        weight: Number(growthForm.weight),
        length: growthForm.length ? Number(growthForm.length) : 0,
        notes: growthForm.notes || '',
      });
      toast.success('Baby Growth Recorded', `Week ${growthForm.week} milestone saved.`);
      setGrowthModal(false);
      setGrowthForm({ week: '', weight: '', length: '', notes: '' });
      loadDossier();
    } catch (e) {
      toast.error('Save Failed', e.message || 'Unable to save baby growth milestone.');
    } finally {
      setSavingGrowth(false);
    }
  };

  const printChart = () => {
    window.print();
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><FileText size={28} color="var(--rose-500)" /> {m.name} — Clinical Dossier</h1>
          <p>{m.email} · Phone: {m.phone} · Blood Group: <strong>{m.bloodGroup || 'O+'}</strong></p>
        </div>
        <div className="btn-group">
          <button className="btn-secondary" onClick={printChart}>
            <Printer size={16} /> Print Chart
          </button>
          <button className="btn-secondary" onClick={onBack}>
            ← Back
          </button>
        </div>
      </div>

      {/* NEW OPTION: 40-Week Pregnancy Timeline & Fruit Milestone Card */}
      <div className="timeline-card">
        <div className="timeline-milestone-header">
          <div>
            <span className="badge-pill active" style={{ marginBottom: '0.5rem' }}>
              Gestational Progress · Trimester {currentWeek <= 13 ? '1' : currentWeek <= 26 ? '2' : '3'}
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--slate-900)' }}>
              Week {currentWeek} of 40
            </h2>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.88rem' }}>
              Due Date: <strong>{d.pregnancy?.dueDate || m.dueDate}</strong> ({40 - currentWeek} weeks remaining)
            </p>
          </div>

          <div className="milestone-fruit-box">
            <span className="fruit-emoji-large">{babySize.emoji}</span>
            <div className="fruit-details">
              <h4>Baby Size Reference</h4>
              <h3>Size of a {babySize.fruit}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--slate-600)' }}>
                Avg: {babySize.weight} · {babySize.length}
              </p>
            </div>
          </div>
        </div>

        <div className="timeline-progress-track">
          <div className="timeline-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="timeline-labels">
          <span>Conception (W1)</span>
          <span>1st Trimester (W13)</span>
          <span>2nd Trimester (W26)</span>
          <span>Full Term (W40)</span>
        </div>
      </div>

      {/* Clinical Grid Details */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card-modern">
          <div className="card-modern-header">
            <h2><UserCheck size={18} color="var(--rose-500)" /> Patient Profile & Contact</h2>
          </div>
          <div className="card-modern-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.88rem' }}>
              <div>
                <span style={{ color: 'var(--slate-500)', display: 'block', fontSize: '0.78rem' }}>Address</span>
                <strong>{m.address || '—'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--slate-500)', display: 'block', fontSize: '0.78rem' }}>Date of Birth</span>
                <strong>{m.dateOfBirth || '—'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--slate-500)', display: 'block', fontSize: '0.78rem' }}>Assigned PHM Midwife</span>
                <strong>{m.midwifeName || 'Kumari Perera'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--slate-500)', display: 'block', fontSize: '0.78rem' }}>Risk Stratification</span>
                <StatusBadge status={m.pregnancyStatus || m.riskLevel} />
              </div>
            </div>
          </div>
        </div>

        <div className="card-modern">
          <div className="card-modern-header">
            <h2><Activity size={18} color="var(--emerald-500)" /> Maternal Vitals & Trends</h2>
          </div>
          <div className="card-modern-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', textAlign: 'center' }}>
              <div style={{ padding: '0.85rem', background: 'var(--rose-50)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--rose-600)', fontWeight: 700 }}>Blood Pressure</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--rose-700)' }}>{latestRecord.bloodPressure || '120/80'}</h3>
                <span style={{ fontSize: '0.7rem', color: 'var(--rose-500)' }}>{latestRecord.recordDate || 'Latest'}</span>
              </div>
              <div style={{ padding: '0.85rem', background: 'var(--indigo-50)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--indigo-600)', fontWeight: 700 }}>Maternal Weight</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--indigo-700)' }}>{latestRecord.weight ? `${latestRecord.weight} kg` : '68.5 kg'}</h3>
                <span style={{ fontSize: '0.7rem', color: 'var(--indigo-500)' }}>Latest Checkup</span>
              </div>
              <div style={{ padding: '0.85rem', background: 'var(--emerald-50)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--emerald-600)', fontWeight: 700 }}>Blood Glucose</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--emerald-700)' }}>{latestRecord.bloodSugar || '92 mg/dL'}</h3>
                <span style={{ fontSize: '0.7rem', color: 'var(--emerald-500)' }}>Fasting</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Health Records Table */}
      <div className="card-modern">
        <div className="card-modern-header">
          <h2><HeartPulse size={18} color="var(--rose-500)" /> Antenatal Clinical Checkup Records</h2>
          <button className="btn-primary btn-sm" onClick={() => setVitalsModal(true)}>
            <Plus size={14} /> Add Health Record
          </button>
        </div>
        <div className="table-responsive">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Record Date</th>
                <th>Weight (kg)</th>
                <th>Blood Pressure</th>
                <th>Blood Sugar</th>
                <th>Hydration</th>
                <th>Clinical Notes</th>
              </tr>
            </thead>
            <tbody>
              {(d.healthRecords || []).map((h, i) => (
                <tr key={i}>
                  <td><strong>{h.recordDate}</strong></td>
                  <td>{h.weight} kg</td>
                  <td><span className="badge-pill active">{h.bloodPressure}</span></td>
                  <td>{h.bloodSugar}</td>
                  <td>{h.waterIntake}</td>
                  <td>{h.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vaccinations & Baby Growth */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card-modern">
          <div className="card-modern-header">
            <h2><ShieldCheck size={18} color="var(--emerald-500)" /> Vaccinations & Immunizations</h2>
            <button className="btn-primary btn-sm" onClick={() => setVaccineModal(true)}>
              <Plus size={14} /> Add Vaccination
            </button>
          </div>
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Vaccine</th>
                  <th>Date Administered</th>
                  <th>Next Dose</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(d.vaccinations || []).length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--slate-400)', padding: '1.5rem' }}>
                      No vaccination records yet.
                    </td>
                  </tr>
                ) : (
                  (d.vaccinations || []).map((v, i) => (
                    <tr key={i}>
                      <td><strong>{v.vaccineName}</strong></td>
                      <td>{v.vaccinationDate}</td>
                      <td>{v.nextDate || '—'}</td>
                      <td><StatusBadge status={v.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-modern">
          <div className="card-modern-header">
            <h2><Pill size={18} color="var(--indigo-500)" /> Prescriptions & Medications</h2>
          </div>
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {(d.diagnoses?.[0]?.prescriptions || []).map((p, i) => (
                  <tr key={i}>
                    <td><strong>{p.medicineName}</strong></td>
                    <td>{p.dosage}</td>
                    <td>{p.frequency}</td>
                    <td>{p.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {/* Baby Growth Milestones */}
      <div className="card-modern" style={{ marginBottom: '1.5rem' }}>
        <div className="card-modern-header">
          <h2><Baby size={18} color="var(--rose-500)" /> Baby Growth Milestones & Ultrasound Tracking</h2>
          <button
            className="btn-primary btn-sm"
            onClick={() => {
              setGrowthForm((p) => ({ ...p, week: p.week || String(currentWeek) }));
              setGrowthModal(true);
            }}
          >
            <Plus size={14} /> Add Growth / Ultrasound
          </button>
        </div>
        <div className="table-responsive">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Gestation Week</th>
                <th>Estimated Fetal Weight</th>
                <th>Crown-to-Heel Length</th>
                <th>Sonography & Clinical Notes</th>
              </tr>
            </thead>
            <tbody>
              {(d.babyGrowths || []).length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--slate-400)', padding: '1.5rem' }}>
                    No baby growth or ultrasound records yet.
                  </td>
                </tr>
              ) : (
                (d.babyGrowths || []).map((g, i) => (
                  <tr key={i}>
                    <td><strong>Week {g.week}</strong></td>
                    <td><span className="badge-pill active">{g.weight} g</span></td>
                    <td>{g.length} cm</td>
                    <td>{g.notes || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submitted Pregnancy Symptom Reports */}
      <div className="card-modern" style={{ marginBottom: '1.5rem' }}>
        <div className="card-modern-header">
          <h2><AlertTriangle size={18} color="var(--rose-500)" /> Reported Pregnancy Symptoms</h2>
        </div>
        <div className="table-responsive">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Symptom</th>
                <th>Severity</th>
                <th>Description</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(d.symptomReports || []).length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--slate-400)', padding: '1.5rem' }}>
                    No pregnancy symptoms reported by this mother yet.
                  </td>
                </tr>
              ) : (
                (d.symptomReports || []).map((s, i) => (
                  <tr key={s.symptomId || i}>
                    <td>{s.reportedDate}</td>
                    <td><strong>{s.symptomName}</strong></td>
                    <td>
                      <span
                        className={`badge-pill ${
                          s.severity === 'Severe'
                            ? 'high-risk'
                            : s.severity === 'Moderate'
                            ? 'pending'
                            : 'completed'
                        }`}
                      >
                        {s.severity}
                      </span>
                    </td>
                    <td style={{ maxWidth: 320 }}>{s.description || '—'}</td>
                    <td><StatusBadge status={s.status || 'Submitted'} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Vaccination Modal */}
      {vaccineModal && (
        <Modal
          title={`Add Vaccination — ${m.name}`}
          onClose={() => setVaccineModal(false)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setVaccineModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleSaveVaccination} disabled={savingVaccine}>
                {savingVaccine ? 'Saving...' : 'Save Vaccination'}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label>Vaccine Name</label>
            <input
              type="text"
              value={vaccineForm.vaccineName}
              onChange={(e) => setVaccineForm((p) => ({ ...p, vaccineName: e.target.value }))}
              placeholder="e.g. Tetanus Toxoid (TT 1), Tdap, Influenza"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Date Administered / Scheduled</label>
              <input
                type="date"
                value={vaccineForm.vaccinationDate}
                onChange={(e) => setVaccineForm((p) => ({ ...p, vaccinationDate: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Next Dose Date (Optional)</label>
              <input
                type="date"
                value={vaccineForm.nextDate}
                onChange={(e) => setVaccineForm((p) => ({ ...p, nextDate: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select
              value={vaccineForm.status}
              onChange={(e) => setVaccineForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </Modal>
      )}

      {/* Add Baby Growth / Ultrasound Modal */}
      {growthModal && (
        <Modal
          title={`Log Baby Growth & Ultrasound — ${m.name}`}
          onClose={() => setGrowthModal(false)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setGrowthModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleSaveGrowth} disabled={savingGrowth}>
                {savingGrowth ? 'Saving...' : 'Save Growth Record'}
              </button>
            </>
          }
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Gestation Week</label>
              <input
                type="number"
                min="1"
                max="42"
                value={growthForm.week}
                onChange={(e) => setGrowthForm((p) => ({ ...p, week: e.target.value }))}
                placeholder="e.g. 24"
              />
            </div>
            <div className="form-group">
              <label>Fetal Weight (g)</label>
              <input
                type="number"
                step="0.1"
                value={growthForm.weight}
                onChange={(e) => setGrowthForm((p) => ({ ...p, weight: e.target.value }))}
                placeholder="e.g. 600"
              />
            </div>
            <div className="form-group">
              <label>Length (cm)</label>
              <input
                type="number"
                step="0.1"
                value={growthForm.length}
                onChange={(e) => setGrowthForm((p) => ({ ...p, length: e.target.value }))}
                placeholder="e.g. 30"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Sonography & Clinical Notes</label>
            <textarea
              rows={3}
              value={growthForm.notes}
              onChange={(e) => setGrowthForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="e.g. Normal fetal heart rate 144 bpm, placenta posterior, normal amniotic fluid..."
            />
          </div>
        </Modal>
      )}

      {/* Add Health Record / Vitals Modal */}
      {vitalsModal && (
        <Modal
          title={`Log Antenatal Vitals — ${m.name}`}
          onClose={() => setVitalsModal(false)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setVitalsModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleSaveVitals} disabled={savingVitals}>
                {savingVitals ? 'Saving...' : 'Save Health Record'}
              </button>
            </>
          }
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Maternal Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={vitalsForm.weight}
                onChange={(e) => setVitalsForm((p) => ({ ...p, weight: e.target.value }))}
                placeholder="e.g. 69.2"
              />
            </div>
            <div className="form-group">
              <label>Blood Pressure (mmHg)</label>
              <input
                value={vitalsForm.bloodPressure}
                onChange={(e) => setVitalsForm((p) => ({ ...p, bloodPressure: e.target.value }))}
                placeholder="e.g. 120/80"
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Blood Sugar</label>
              <input
                value={vitalsForm.bloodSugar}
                onChange={(e) => setVitalsForm((p) => ({ ...p, bloodSugar: e.target.value }))}
                placeholder="e.g. 92 mg/dL"
              />
            </div>
            <div className="form-group">
              <label>Daily Hydration</label>
              <input
                value={vitalsForm.waterIntake}
                onChange={(e) => setVitalsForm((p) => ({ ...p, waterIntake: e.target.value }))}
                placeholder="e.g. 2.8L"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Clinical Notes & Fetal Heart Rate</label>
            <textarea
              rows={3}
              value={vitalsForm.notes}
              onChange={(e) => setVitalsForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="e.g. Fetal heart rate 144 bpm, normal fundal height..."
            />
          </div>
        </Modal>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   DIAGNOSE FORM (With 1-Click Clinical Medication Presets)
   ═══════════════════════════════════════════════════════════════════════════ */
function DiagnoseForm({ appointment, user, onBack }) {
  const [form, setForm] = useState({
    diagnosis: '',
    notes: '',
    prescriptions: [{ medicineName: 'Folic Acid', dosage: '5 mg', frequency: 'Once daily (Morning)', duration: '30 days' }],
  });
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const presets = [
    { name: 'Folic Acid', dosage: '5 mg', freq: 'Once daily (Morning)', dur: '30 days' },
    { name: 'Ferrous Sulfate (Iron)', dosage: '200 mg', freq: 'Once daily with meals', dur: '60 days' },
    { name: 'Calcium Carbonate', dosage: '500 mg', freq: 'Twice daily', dur: '60 days' },
    { name: 'Vitamin C', dosage: '100 mg', freq: 'Once daily', dur: '30 days' },
  ];

  const applyPreset = (p) => {
    setForm((prev) => ({
      ...prev,
      prescriptions: [...prev.prescriptions, { medicineName: p.name, dosage: p.dosage, frequency: p.freq, duration: p.dur }],
    }));
  };

  const addRx = () =>
    setForm((p) => ({
      ...p,
      prescriptions: [...p.prescriptions, { medicineName: '', dosage: '', frequency: '', duration: '' }],
    }));

  const removeRx = (i) =>
    setForm((p) => ({
      ...p,
      prescriptions: p.prescriptions.filter((_, j) => j !== i),
    }));

  const updateRx = (i, key, val) =>
    setForm((p) => ({
      ...p,
      prescriptions: p.prescriptions.map((rx, j) => (j === i ? { ...rx, [key]: val } : rx)),
    }));

  const save = async () => {
    setSaving(true);
    await api.createDiagnosis({
      appointmentId: appointment.appointmentId,
      doctorId: user.doctor_id,
      ...form,
    });
    setSaving(false);
    setDone(true);
  };

  if (done) {
    return (
      <div className="card-modern" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <CheckCircle2 size={56} color="var(--emerald-500)" style={{ margin: '0 auto 1.5rem' }} />
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.5rem' }}>Diagnosis Recorded Successfully!</h2>
        <p style={{ color: 'var(--slate-500)', marginBottom: '1.5rem' }}>
          Appointment has been completed and digital prescription sent to the patient portal.
        </p>
        <button className="btn-primary" onClick={onBack}>
          ← Back to Appointments Schedule
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><Stethoscope size={28} color="var(--indigo-500)" /> Patient Clinical Diagnosis & Prescription</h1>
          <p>Consultation for {appointment.motherName} on {appointment.appointmentDate} at {appointment.appointmentTime}</p>
        </div>
        <button className="btn-secondary" onClick={onBack}>← Back</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card-modern">
          <div className="card-modern-header">
            <h2>Appointment Consultation Context</h2>
          </div>
          <div className="card-modern-body">
            <div style={{ fontSize: '0.9rem', lineHeight: 1.8 }}>
              <div>Patient: <strong>{appointment.motherName}</strong></div>
              <div>Consultation Reason: <strong>{appointment.reason}</strong></div>
              <div>Time: <strong>{appointment.appointmentDate} ({appointment.appointmentTime})</strong></div>
            </div>
          </div>
        </div>

        <div className="card-modern">
          <div className="card-modern-header">
            <h2>Diagnosis & Clinical Observations</h2>
          </div>
          <div className="card-modern-body">
            <div className="form-group">
              <label>Diagnosis Summary</label>
              <textarea
                rows={2}
                value={form.diagnosis}
                onChange={(e) => setForm((p) => ({ ...p, diagnosis: e.target.value }))}
                placeholder="e.g. Normal Intrauterine Pregnancy, 26 Weeks with Stable Vitals..."
              />
            </div>
            <div className="form-group">
              <label>Clinical Notes & Follow-up Instructions</label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="e.g. Recommended routine blood count next week, continue iron supplements..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Prescription Pad with 1-Click Presets */}
      <div className="card-modern">
        <div className="card-modern-header">
          <h2><Pill size={18} color="var(--rose-500)" /> Digital Prescription Pad</h2>
          <button className="btn-secondary btn-sm" onClick={addRx}>+ Add Custom Medicine</button>
        </div>
        <div className="card-modern-body">
          <div style={{ marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--slate-500)', display: 'block', marginBottom: '0.5rem' }}>
              1-Click Antenatal Medication Presets:
            </span>
            <div className="preset-chips-container">
              {presets.map((p, idx) => (
                <button key={idx} type="button" className="preset-chip" onClick={() => applyPreset(p)}>
                  <Plus size={13} /> {p.name} ({p.dosage})
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {form.prescriptions.map((rx, i) => (
              <div
                key={i}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1.2fr 2fr 1.5fr auto',
                  gap: '0.75rem',
                  alignItems: 'center',
                  padding: '0.75rem',
                  background: 'var(--slate-50)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div>
                  <label style={{ fontSize: '0.72rem', color: 'var(--slate-500)' }}>Medicine</label>
                  <input
                    value={rx.medicineName}
                    onChange={(e) => updateRx(i, 'medicineName', e.target.value)}
                    placeholder="Medicine Name"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.72rem', color: 'var(--slate-500)' }}>Dosage</label>
                  <input
                    value={rx.dosage}
                    onChange={(e) => updateRx(i, 'dosage', e.target.value)}
                    placeholder="e.g. 5 mg"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.72rem', color: 'var(--slate-500)' }}>Frequency</label>
                  <input
                    value={rx.frequency}
                    onChange={(e) => updateRx(i, 'frequency', e.target.value)}
                    placeholder="e.g. Daily"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.72rem', color: 'var(--slate-500)' }}>Duration</label>
                  <input
                    value={rx.duration}
                    onChange={(e) => updateRx(i, 'duration', e.target.value)}
                    placeholder="e.g. 30 days"
                  />
                </div>
                <div>
                  <button
                    className="btn-secondary btn-sm"
                    style={{ color: 'var(--rose-600)', marginTop: 16 }}
                    onClick={() => removeRx(i)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '2rem', textAlign: 'right' }}>
            <button className="btn-primary" onClick={save} disabled={saving}>
              <CheckCircle2 size={16} /> {saving ? 'Finalizing Diagnosis...' : 'Save Diagnosis & Complete Appointment'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   CONTENT CMS (Health Articles, Exercises, Nutrition Guides)
   ═══════════════════════════════════════════════════════════════════════════ */
function ContentCMS({ title, icon: Icon, fetchFn, createFn, updateFn, deleteFn, onBack }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  const load = useCallback(() => {
    setLoading(true);
    fetchFn().then((d) => {
      setData(d);
      setLoading(false);
    });
  }, [fetchFn]);

  useEffect(load, [load]);

  const openAdd = () => {
    setForm({});
    setModal('add');
  };
  const openEdit = (item) => {
    setForm({ ...item });
    setModal(item);
  };
  const close = () => setModal(null);

  const save = async () => {
    if (modal === 'add') await createFn(form);
    else await updateFn(modal.articleId || modal.exerciseId || modal.nutritionId, form);
    close();
    load();
  };

  const remove = async (item) => {
    if (window.confirm('Delete this resource item?')) {
      await deleteFn(item.articleId || item.exerciseId || item.nutritionId);
      load();
    }
  };

  const descKey = title === 'Health Articles' ? 'content' : 'description';

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><Icon size={28} color="var(--rose-500)" /> {title} CMS</h1>
          <p>Educational articles, prenatal guides, and health awareness content</p>
        </div>
        <div className="btn-group">
          {onBack && (
            <button className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} /> Back
            </button>
          )}
          <button className="btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add New Entry
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {data.map((item, i) => (
            <div className="card-modern" key={i}>
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                  onError={(e) => (e.target.style.display = 'none')}
                />
              )}
              <div className="card-modern-body">
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--slate-900)' }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  {item[descKey]}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--slate-100)', paddingTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>{item.createdAt}</span>
                  <div className="btn-group">
                    <button className="btn-secondary btn-sm" onClick={() => openEdit(item)}>
                      <Edit3 size={13} />
                    </button>
                    <button className="btn-secondary btn-sm" style={{ color: 'var(--rose-600)' }} onClick={() => remove(item)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal !== null && (
        <Modal
          title={modal === 'add' ? `Add ${title.slice(0, -1)}` : 'Edit Resource'}
          onClose={close}
          footer={
            <>
              <button className="btn-secondary" onClick={close}>Cancel</button>
              <button className="btn-primary" onClick={save}>Publish</button>
            </>
          }
        >
          <div className="form-group">
            <label>Title</label>
            <input
              value={form.title || ''}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>{title === 'Health Articles' ? 'Full Article Content' : 'Guideline Description'}</label>
            <textarea
              rows={4}
              value={form[descKey] || ''}
              onChange={(e) => setForm((p) => ({ ...p, [descKey]: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>Cover Image URL (Optional)</label>
            <input
              value={form.imageUrl || ''}
              onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
              placeholder="https://..."
            />
          </div>
        </Modal>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   NOTIFICATIONS CENTER & BROADCASTS
   ═══════════════════════════════════════════════════════════════════════════ */
function NotificationsCenter({ onBack }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', message: '' });

  const load = () => {
    setLoading(true);
    api.getNotifications().then((d) => {
      setData(d);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const send = async () => {
    await api.sendBroadcastNotification(form);
    setShowModal(false);
    setForm({ title: '', message: '' });
    load();
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><Bell size={28} color="var(--rose-500)" /> Healthcare Notifications Center</h1>
          <p>National broadcasts, clinic reminders, and urgent medical alerts</p>
        </div>
        <div className="btn-group">
          {onBack && (
            <button className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} /> Back
            </button>
          )}
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <Send size={16} /> Broadcast Alert
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-modern">
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Message Content</th>
                  <th>Type</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {data.map((n, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{n.title}</td>
                    <td style={{ maxWidth: 350 }}>{n.message}</td>
                    <td>
                      <span className={`badge-pill ${n.type === 'Urgent Alert' ? 'high-risk' : n.type === 'Broadcast' ? 'completed' : 'active'}`}>
                        {n.type}
                      </span>
                    </td>
                    <td>{n.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <Modal
          title="Send National Broadcast Announcement"
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={send}>Send Broadcast</button>
            </>
          }
        >
          <div className="form-group">
            <label>Announcement Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Free Tetanus Vaccine Booster Drive"
            />
          </div>
          <div className="form-group">
            <label>Message Details</label>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Enter announcement instructions..."
            />
          </div>
        </Modal>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   FEEDBACK REVIEWS
   ═══════════════════════════════════════════════════════════════════════════ */
function FeedbackPage({ onBack }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.getFeedback().then((d) => {
      setData(d);
      setLoading(false);
    });
  };

  useEffect(load, []);

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><Star size={28} color="var(--amber-500)" /> Patient Feedback & Care Reviews</h1>
          <p>Verified mother testimonials and maternal health quality feedback</p>
        </div>
        {onBack && (
          <button className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={16} /> Back
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {data.map((f, i) => (
            <div className="card-modern" key={i}>
              <div className="card-modern-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{f.motherName}</h3>
                  <div style={{ color: 'var(--amber-500)', fontSize: '1.1rem' }}>
                    {'★'.repeat(f.rating || 5)}{'☆'.repeat(5 - (f.rating || 5))}
                  </div>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)', lineHeight: 1.6, marginBottom: '1rem' }}>
                  "{f.message}"
                </p>
                <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)', borderTop: '1px solid var(--slate-100)', paddingTop: '0.5rem' }}>
                  Submitted on {f.createdAt}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   UNIFIED USER PROFILE MODAL (Admin & Doctor Account Management)
   ═══════════════════════════════════════════════════════════════════════════ */
function UserProfileModal({ user, onClose, onUpdateUser }) {
  const isAdmin = user.role === 'admin';
  const [profile, setProfile] = useState({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '0771234567',
    specialization: user.specialization || (isAdmin ? 'System Administrator' : 'Consultant Obstetrician & Gynaecologist'),
    password: '',
  });
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    if (!isAdmin && user.doctor_id) {
      api.getDoctorProfile(user.doctor_id).then((doc) => {
        if (doc) {
          setProfile((p) => ({
            ...p,
            name: doc.name || p.name,
            email: doc.email || p.email,
            phone: doc.phone || p.phone,
            specialization: doc.specialization || p.specialization,
          }));
        }
      });
    }
  }, [isAdmin, user.doctor_id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const updatedUser = {
      ...user,
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      specialization: profile.specialization,
    };

    if (!isAdmin && user.doctor_id) {
      const docPayload = {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        specialization: profile.specialization,
      };
      if (profile.password) {
        docPayload.password = profile.password;
      }
      await api.updateDoctorProfile(user.doctor_id, docPayload);
    }

    if (onUpdateUser) {
      onUpdateUser(updatedUser);
    }

    setSaving(false);
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
      onClose();
    }, 1200);
  };

  const initials = (profile.name || user.name || 'MC')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Modal
      title={isAdmin ? 'Administrator Profile & Account' : 'Doctor Profile & Clinical Credentials'}
      onClose={onClose}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose} type="button">Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving} type="button">
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </>
      }
    >
      {successMsg && (
        <div
          style={{
            background: 'var(--emerald-50)',
            color: 'var(--emerald-600)',
            border: '1px solid var(--emerald-200)',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600,
            fontSize: '0.88rem',
          }}
        >
          <CheckCircle2 size={16} /> Profile credentials updated successfully!
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '1rem',
          background: 'var(--slate-50)',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.25rem',
          border: '1px solid var(--slate-100)',
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 'var(--radius-full)',
            background: 'var(--grad-sunset)',
            color: '#fff',
            fontSize: '1.3rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-rose)',
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--slate-900)', margin: 0 }}>
            {profile.name}
          </h3>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--slate-500)' }}>
            {isAdmin ? 'System Administrator • MotherCare+ HQ' : profile.specialization}
          </p>
          <span className="badge-pill active" style={{ marginTop: '0.35rem', fontSize: '0.7rem' }}>
            {isAdmin ? 'Super Admin Access' : 'Board Certified Specialist'}
          </span>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className="form-group">
          <label>Full Display Name</label>
          <input
            value={profile.name}
            onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
            placeholder="e.g. Dr. Nimal Wickramasinghe"
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Official Email Address</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
              placeholder="e.g. doctor@mothercare.lk"
              required
            />
          </div>
          <div className="form-group">
            <label>Contact Phone Number</label>
            <input
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              placeholder="e.g. 0771234567"
            />
          </div>
        </div>

        {!isAdmin && (
          <div className="form-group">
            <label>Clinical Specialization / Department</label>
            <input
              value={profile.specialization}
              onChange={(e) => setProfile((p) => ({ ...p, specialization: e.target.value }))}
              placeholder="e.g. Consultant Obstetrician & Gynaecologist"
            />
          </div>
        )}

        <div className="form-group">
          <label>Update Password (Optional)</label>
          <input
            type="password"
            value={profile.password}
            onChange={(e) => setProfile((p) => ({ ...p, password: e.target.value }))}
            placeholder="Leave blank to keep existing password"
          />
        </div>

        <div
          style={{
            fontSize: '0.78rem',
            color: 'var(--slate-500)',
            background: 'var(--slate-50)',
            padding: '0.65rem 0.85rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px dashed var(--slate-200)',
            marginTop: '0.5rem',
          }}
        >
          {isAdmin ? (
            <span><strong>Administrator Privilege:</strong> Full administrative rights to manage hospital records, user accounts, and maternal health registries.</span>
          ) : (
            <span><strong>Clinical License:</strong> SLMC #48291 Verified. Changes reflect on digital prescriptions and patient consultation notes.</span>
          )}
        </div>
      </form>
    </Modal>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   DOCTOR DASHBOARD (Clinical Workflow View)
   ═══════════════════════════════════════════════════════════════════════════ */
function DoctorDashboard({ user, setPage, setSelectedMother }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.doctorStats(user.doctor_id).then(setStats);
  }, [user.doctor_id]);

  if (!stats) return <LoadingSpinner />;

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><LayoutDashboard size={28} color="var(--rose-500)" /> Clinical Dashboard</h1>
          <p>Welcome back, {user.name} — here is your daily patient workflow overview</p>
        </div>
        <button className="btn-primary" onClick={() => setPage('appointments')}>
          <Calendar size={16} /> View Appointments
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card-modern">
          <div className="stat-card-top">
            <div className="stat-icon-wrapper sky"><Calendar size={22} /></div>
            <span className="stat-trend-tag positive">Today</span>
          </div>
          <div className="stat-number">{stats.todayAppointmentsCount}</div>
          <div className="stat-label-text">Today's Consultations</div>
        </div>

        <div className="stat-card-modern">
          <div className="stat-card-top">
            <div className="stat-icon-wrapper amber"><Clock size={22} /></div>
            <span className="stat-trend-tag alert">Action Needed</span>
          </div>
          <div className="stat-number" style={{ color: 'var(--amber-600)' }}>{stats.pendingAppointmentsCount}</div>
          <div className="stat-label-text">Pending Approvals</div>
        </div>

        <div className="stat-card-modern">
          <div className="stat-card-top">
            <div className="stat-icon-wrapper rose"><AlertTriangle size={22} /></div>
            <span className="stat-trend-tag alert">Monitor</span>
          </div>
          <div className="stat-number" style={{ color: 'var(--rose-600)' }}>{stats.highRiskPatientsCount}</div>
          <div className="stat-label-text">High-Risk Patients</div>
        </div>

        <div className="stat-card-modern">
          <div className="stat-card-top">
            <div className="stat-icon-wrapper emerald"><CheckCircle2 size={22} /></div>
            <span className="stat-trend-tag positive">Done</span>
          </div>
          <div className="stat-number">{stats.completedAppointmentsCount}</div>
          <div className="stat-label-text">Completed Consultations</div>
        </div>
      </div>

      {/* Dual Tables */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card-modern">
          <div className="card-modern-header">
            <h2><Calendar size={18} color="var(--sky-500)" /> Upcoming Appointments</h2>
            <button className="btn-secondary btn-sm" onClick={() => setPage('appointments')}>View All</button>
          </div>
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(stats.upcomingAppointments || []).map((a) => (
                  <tr key={a.appointmentId}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--rose-600)' }}>{a.motherName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{a.reason}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{a.appointmentDate}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{a.appointmentTime}</div>
                    </td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-modern">
          <div className="card-modern-header">
            <h2><Users size={18} color="var(--rose-500)" /> Assigned Patients</h2>
            <button className="btn-secondary btn-sm" onClick={() => setPage('patients')}>View All</button>
          </div>
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Mother</th>
                  <th>Week</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(stats.assignedPatients || []).map((m) => (
                  <tr
                    key={m.motherId}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedMother(m.motherId);
                      setPage('patient-dossier');
                    }}
                  >
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{m.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{m.phone}</div>
                    </td>
                    <td><span style={{ fontWeight: 600 }}>Week {m.currentWeek || '—'}</span></td>
                    <td><StatusBadge status={m.pregnancyStatus || m.riskLevel} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN APP ORCHESTRATOR
   ═══════════════════════════════════════════════════════════════════════════ */
function AppContent() {
  const toast = useToast();
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mc_user')) || null;
    } catch {
      return null;
    }
  });
  const [authView, setAuthView] = useState('landing'); // 'landing' | 'login'

  const [page, setPage] = useState('dashboard');
  const [pageHistory, setPageHistory] = useState([]);
  const [selectedMother, setSelectedMother] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [newMotherModal, setNewMotherModal] = useState(false);
  const [newMotherForm, setNewMotherForm] = useState({});
  const [createdMotherCreds, setCreatedMotherCreds] = useState(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // High risk, pending & notification counts
  const [highRiskCount, setHighRiskCount] = useState(0);
  const [pendingAppCount, setPendingAppCount] = useState(0);
  const [notificationsCount, setNotificationsCount] = useState(0);

  const refreshCounts = useCallback(() => {
    if (!user) return;
    if (user.role === 'admin') {
      api.adminStats()
        .then((stats) => {
          setHighRiskCount(stats.highRiskPregnancies || 0);
          setPendingAppCount(stats.pendingAppointments || 0);
        })
        .catch(() => {});
    } else {
      api.doctorStats(user?.doctor_id)
        .then((stats) => {
          setHighRiskCount(stats.highRiskPatientsCount || 0);
          setPendingAppCount(stats.pendingAppointmentsCount || 0);
        })
        .catch(() => {});
    }
    api.getNotifications()
      .then((list) => {
        setNotificationsCount(Array.isArray(list) ? list.length : 0);
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    refreshCounts();
  }, [page, refreshCounts]);

  const getPageTitle = (p) => {
    const map = {
      dashboard: 'Dashboard Overview',
      radar: 'High-Risk Mother Radar',
      mothers: 'Registered Mothers',
      patients: 'My Assigned Patients',
      appointments: 'Clinical Appointments',
      doctors: 'Obstetricians & Doctors',
      midwives: 'Public Health Midwives',
      articles: 'Health Articles CMS',
      exercises: 'Exercise & Yoga Plans',
      nutrition: 'Nutrition & Diets',
      notifications: 'Clinical Notifications',
      feedback: 'Mother Feedback & Reviews',
      'patient-dossier': 'Patient Clinical Dossier',
      diagnose: 'Clinical Diagnosis & Rx',
    };
    return map[p] || 'MotherCare+';
  };

  const navigateTo = (targetPage, extra = {}) => {
    if (targetPage !== page) {
      setPageHistory((prev) => [...prev, page]);
      setPage(targetPage);
    }
    if (extra.motherId !== undefined) setSelectedMother(extra.motherId);
    if (extra.appointment !== undefined) setSelectedAppointment(extra.appointment);
  };

  const handleBack = () => {
    if (page === 'patient-dossier') {
      setSelectedMother(null);
    }
    if (page === 'diagnose') {
      setSelectedAppointment(null);
    }
    if (pageHistory.length > 0) {
      const prev = pageHistory[pageHistory.length - 1];
      setPageHistory((p) => p.slice(0, -1));
      setPage(prev);
    } else {
      setPage('dashboard');
    }
  };

  const handleLogin = (u) => {
    setUser(u);
    localStorage.setItem('mc_user', JSON.stringify(u));
    setPageHistory([]);
    setPage('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('mc_user');
    localStorage.removeItem('mc_token');
    setPageHistory([]);
    setPage('dashboard');
    setAuthView('landing');
  };

  const handleCreateMother = async () => {
    if (!newMotherForm.name) {
      toast.warning('Name Required', 'Please enter the mother full name.');
      return;
    }
    try {
      const created = await api.createMother(newMotherForm);
      toast.success('Mother Registered', `${newMotherForm.name} has been added to MotherCare+.`);
      if (created?.tempPassword) {
        setCreatedMotherCreds({
          name: created.name || newMotherForm.name,
          email: created.email || newMotherForm.email,
          tempPassword: created.tempPassword,
        });
      }
      setNewMotherModal(false);
      setNewMotherForm({});
      refreshCounts();
      navigateTo('mothers');
    } catch (err) {
      toast.error('Registration Failed', err.message || 'Could not register mother.');
    }
  };

  if (!user) {
    if (authView === 'login') {
      return <LoginPage onLogin={handleLogin} onBackToHome={() => setAuthView('landing')} />;
    }
    return (
      <LandingPage
        user={user}
        onSignIn={() => setAuthView('login')}
        onEnterWorkspace={() => {}}
      />
    );
  }

  const isAdmin = user.role === 'admin';

  const renderContent = () => {
    if (page === 'patient-dossier' && selectedMother) {
      return (
        <PatientDossier
          motherId={selectedMother}
          onBack={handleBack}
        />
      );
    }

    if (page === 'diagnose' && selectedAppointment) {
      return (
        <DiagnoseForm
          appointment={selectedAppointment}
          user={user}
          onBack={handleBack}
        />
      );
    }

    if (page === 'radar') {
      return (
        <HighRiskRadar
          setPage={navigateTo}
          setSelectedMother={(id) => {
            setSelectedMother(id);
            navigateTo('patient-dossier', { motherId: id });
          }}
          onBack={handleBack}
          isAdmin={isAdmin}
          user={user}
        />
      );
    }

    if (page === 'dashboard') {
      if (isAdmin) {
        return (
          <AdminDashboard
            setPage={navigateTo}
            setSelectedMother={(id) => {
              setSelectedMother(id);
              navigateTo('patient-dossier', { motherId: id });
            }}
          />
        );
      } else {
        return (
          <DoctorDashboard
            user={user}
            setPage={navigateTo}
            setSelectedMother={(id) => {
              setSelectedMother(id);
              navigateTo('patient-dossier', { motherId: id });
            }}
          />
        );
      }
    }

    if (page === 'mothers' || page === 'patients') {
      return (
        <AdminMothers
          setPage={navigateTo}
          setSelectedMother={(id) => {
            setSelectedMother(id);
            navigateTo('patient-dossier', { motherId: id });
          }}
          onOpenNewMother={() => setNewMotherModal(true)}
          onBack={handleBack}
          isAdmin={isAdmin}
          user={user}
        />
      );
    }

    if (page === 'appointments') {
      return (
        <AppointmentsView
          isAdmin={isAdmin}
          user={user}
          setPage={navigateTo}
          setSelectedMother={(id) => {
            setSelectedMother(id);
            navigateTo('patient-dossier', { motherId: id });
          }}
          setSelectedAppointment={(app) => {
            setSelectedAppointment(app);
            navigateTo('diagnose', { appointment: app });
          }}
          onBack={handleBack}
        />
      );
    }

    if (page === 'doctors') {
      return (
        <CrudPage
          title="Doctors"
          icon={Stethoscope}
          fetchFn={api.getDoctors}
          createFn={api.createDoctor}
          updateFn={api.updateDoctor}
          deleteFn={api.deleteDoctor}
          idKey="doctorId"
          onBack={handleBack}
          columns={[
            {
              key: 'name',
              label: 'Doctor Name',
              render: (i) => <strong>{i.name}</strong>,
            },
            { key: 'specialization', label: 'Clinical Specialization' },
            { key: 'email', label: 'Email Address' },
            { key: 'phone', label: 'Contact Phone' },
          ]}
          formFields={[
            { key: 'name', label: 'Doctor Full Name', placeholder: 'e.g. Dr. Kasun Bandara' },
            { key: 'specialization', label: 'Clinical Specialization / Department', placeholder: 'e.g. Consultant Obstetrician & Gynaecologist' },
            { key: 'email', label: 'Official Email Address', type: 'email', placeholder: 'e.g. doctor@mothercare.lk' },
            { key: 'phone', label: 'Contact Phone Number', placeholder: 'e.g. 0771234567' },
            { key: 'password', label: 'Portal Password (Default: doctor123)', type: 'password', placeholder: 'Leave blank to keep default' },
          ]}
        />
      );
    }

    if (page === 'midwives') {
      return (
        <CrudPage
          title="Midwives"
          icon={HeartPulse}
          fetchFn={api.getMidwives}
          createFn={api.createMidwife}
          updateFn={api.updateMidwife}
          deleteFn={api.deleteMidwife}
          idKey="midwifeId"
          onBack={handleBack}
          columns={[
            {
              key: 'name',
              label: 'Midwife Name',
              render: (i) => <strong>{i.name}</strong>,
            },
            { key: 'area', label: 'Public Health Ward / Area' },
            { key: 'email', label: 'Email Address' },
            { key: 'phone', label: 'Contact Phone' },
          ]}
          formFields={[
            { key: 'name', label: 'Midwife Full Name', placeholder: 'e.g. Kumari Perera' },
            { key: 'area', label: 'Assigned Public Health Area / MOH Ward', placeholder: 'e.g. Colombo 07 - Cinnamon Gardens Ward' },
            { key: 'email', label: 'Official Email Address', type: 'email', placeholder: 'e.g. kumari@mothercare.lk' },
            { key: 'phone', label: 'Contact Phone Number', placeholder: 'e.g. 0761122334' },
            { key: 'password', label: 'Portal Password (Default: midwife123)', type: 'password', placeholder: 'Leave blank to keep default' },
          ]}
        />
      );
    }

    if (page === 'articles') {
      return (
        <ContentCMS
          title="Health Articles"
          icon={BookOpen}
          fetchFn={api.getArticles}
          createFn={api.createArticle}
          updateFn={api.updateArticle}
          deleteFn={api.deleteArticle}
          onBack={handleBack}
        />
      );
    }

    if (page === 'exercises') {
      return (
        <ContentCMS
          title="Exercise Plans"
          icon={Activity}
          fetchFn={api.getExercisePlans}
          createFn={api.createExercisePlan}
          updateFn={api.updateExercisePlan}
          deleteFn={api.deleteExercisePlan}
          onBack={handleBack}
        />
      );
    }

    if (page === 'nutrition') {
      return (
        <ContentCMS
          title="Nutrition Guides"
          icon={Apple}
          fetchFn={api.getNutritionGuides}
          createFn={api.createNutritionGuide}
          updateFn={api.updateNutritionGuide}
          deleteFn={api.deleteNutritionGuide}
          onBack={handleBack}
        />
      );
    }

    if (page === 'notifications') {
      return <NotificationsCenter onBack={handleBack} />;
    }

    if (page === 'feedback') {
      return <FeedbackPage onBack={handleBack} />;
    }

    return (
      <AdminDashboard
        setPage={navigateTo}
        setSelectedMother={(id) => {
          setSelectedMother(id);
          navigateTo('patient-dossier', { motherId: id });
        }}
      />
    );
  };

  return (
    <div className="app-layout">
      <Sidebar
        user={user}
        page={page}
        setPage={(p) => {
          navigateTo(p);
          setSelectedMother(null);
          setSelectedAppointment(null);
        }}
        onLogout={handleLogout}
        onOpenProfile={() => setProfileModalOpen(true)}
        highRiskCount={highRiskCount}
        pendingAppCount={pendingAppCount}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        isMobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className={`main-wrapper ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Topbar
          user={user}
          pageTitle={getPageTitle(page)}
          onNewMotherClick={() => setNewMotherModal(true)}
          notificationsCount={notificationsCount}
          onOpenNotifications={() => navigateTo('notifications')}
          canGoBack={page !== 'dashboard'}
          onBack={handleBack}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenMobile={() => setMobileMenuOpen(true)}
          onOpenProfile={() => setProfileModalOpen(true)}
          onRefreshCounts={refreshCounts}
        />

        <main className="page-container">{renderContent()}</main>
      </div>

      {/* Role-Aware Global Search Modal (Ctrl+K) */}
      {searchOpen && (
        <GlobalSearchModal
          user={user}
          onClose={() => setSearchOpen(false)}
          onNavigate={(targetPage, motherId) => {
            if (targetPage === 'patient-dossier' && motherId) {
              setSelectedMother(motherId);
              navigateTo('patient-dossier', { motherId });
            } else {
              navigateTo(targetPage);
            }
          }}
        />
      )}

      {/* User Profile & Account Settings Modal (Admin & Doctor) */}
      {profileModalOpen && (
        <UserProfileModal
          user={user}
          onClose={() => setProfileModalOpen(false)}
          onUpdateUser={(updated) => {
            setUser(updated);
            localStorage.setItem('mc_user', JSON.stringify(updated));
          }}
        />
      )}

      {/* New Mother Registration Modal */}
      {newMotherModal && (
        <Modal
          title="Register Pregnant Mother into System"
          onClose={() => setNewMotherModal(false)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setNewMotherModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleCreateMother}>Save & Register</button>
            </>
          }
        >
          <div className="form-group">
            <label>Mother Full Name</label>
            <input
              value={newMotherForm.name || ''}
              onChange={(e) => setNewMotherForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Kasuni Jayawardena"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={newMotherForm.email || ''}
                onChange={(e) => setNewMotherForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="e.g. kasuni@gmail.com"
              />
            </div>
            <div className="form-group">
              <label>Contact Phone</label>
              <input
                value={newMotherForm.phone || ''}
                onChange={(e) => setNewMotherForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="07xxxxxxxx"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Residential Address</label>
            <input
              value={newMotherForm.address || ''}
              onChange={(e) => setNewMotherForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="No, Street, City"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                value={newMotherForm.dateOfBirth || ''}
                onChange={(e) => setNewMotherForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>NIC Number</label>
              <input
                value={newMotherForm.nic || ''}
                onChange={(e) => setNewMotherForm((p) => ({ ...p, nic: e.target.value }))}
                placeholder="e.g. 199612345678"
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Blood Group</label>
              <select
                value={newMotherForm.bloodGroup || ''}
                onChange={(e) => setNewMotherForm((p) => ({ ...p, bloodGroup: e.target.value }))}
              >
                <option value="">Select blood group...</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
            <div className="form-group">
              <label>Current Gestational Week</label>
              <input
                type="number"
                value={newMotherForm.currentWeek || ''}
                onChange={(e) => setNewMotherForm((p) => ({ ...p, currentWeek: e.target.value }))}
                placeholder="e.g. 24"
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Estimated Due Date</label>
              <input
                type="date"
                value={newMotherForm.dueDate || ''}
                onChange={(e) => setNewMotherForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Risk Classification</label>
              <select
                value={newMotherForm.pregnancyStatus || 'Active'}
                onChange={(e) => setNewMotherForm((p) => ({ ...p, pregnancyStatus: e.target.value }))}
              >
                <option value="Active">Normal / Active</option>
                <option value="High Risk">High Risk (Requires Monitoring)</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* Generated Mother Credentials Modal */}
      {createdMotherCreds && (
        <Modal
          title="Mother Account Created"
          onClose={() => setCreatedMotherCreds(null)}
          footer={
            <>
              <button
                className="btn-secondary"
                onClick={() => {
                  navigator.clipboard?.writeText(createdMotherCreds.tempPassword);
                  toast.success('Copied', 'Temporary password copied to clipboard.');
                }}
              >
                Copy Password
              </button>
              <button className="btn-primary" onClick={() => setCreatedMotherCreds(null)}>
                Done
              </button>
            </>
          }
        >
          <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
            Please share these login credentials with <strong>{createdMotherCreds.name}</strong>. This temporary password is only shown once.
          </p>
          <div className="form-group">
            <label>Email</label>
            <input value={createdMotherCreds.email || ''} readOnly />
          </div>
          <div className="form-group">
            <label>Temporary Password</label>
            <input
              value={createdMotherCreds.tempPassword}
              readOnly
              style={{ fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.05em' }}
            />
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </ErrorBoundary>
  );
}
