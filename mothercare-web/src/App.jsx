import React, { useState, useEffect, useCallback } from 'react';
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
  Eye
} from 'lucide-react';
import { api } from './api';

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
   LOGIN SCREEN
   ═══════════════════════════════════════════════════════════════════════════ */
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(email, password);
      if (res.success) {
        onLogin(res.user);
      } else {
        setError(res.message || 'Login failed');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (e, p) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ textAlign: 'center' }}>
          <div className="login-brand-badge">
            <Sparkles size={14} /> National Maternal Health Suite
          </div>
        </div>

        <div className="login-logo">
          <h1>Mother<span>Care+</span></h1>
          <p>Maternity Healthcare & Clinical Management Portal</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && (
            <div style={{ background: 'var(--rose-50)', color: 'var(--rose-600)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1.25rem', borderLeft: '3px solid var(--rose-500)' }}>
              {error}
            </div>
          )}

          <div className="field">
            <label>Staff Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. admin@mothercare.lk"
              required
            />
          </div>

          <div className="field">
            <label>Portal Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button className="btn-login" type="submit" disabled={loading}>
            {loading ? <RefreshCw size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
            {loading ? 'Authenticating...' : 'Sign In to Portal'}
          </button>
        </form>

        <div className="demo-account-box">
          <p>Instant One-Click Demo Access:</p>
          <div className="demo-chips">
            <button className="demo-chip" type="button" onClick={() => fillDemo('admin@mothercare.lk', 'admin123')}>
              <ShieldCheck size={14} color="var(--rose-500)" /> Administrator
            </button>
            <button className="demo-chip" type="button" onClick={() => fillDemo('doctor@mothercare.lk', 'doctor123')}>
              <Stethoscope size={14} color="var(--indigo-500)" /> Senior Doctor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   TOP NAVIGATION HEADER
   ═══════════════════════════════════════════════════════════════════════════ */
function Topbar({
  searchQuery,
  setSearchQuery,
  onNewMotherClick,
  notificationsCount,
  onOpenNotifications,
  canGoBack,
  onBack,
}) {
  const isOnline = api.isBackendOnline();

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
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
        <div className="topbar-search">
          <Search size={16} className="search-icon-left" />
          <input
            type="text"
            placeholder="Global search (Mothers, Doctors, Appointments)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="search-shortcut-badge">Ctrl + K</span>
        </div>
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

        {/* Notifications Icon Button */}
        <button className="btn-icon-topbar" onClick={onOpenNotifications} title="Notifications">
          <Bell size={18} />
          {notificationsCount > 0 && <span className="topbar-badge-dot" />}
        </button>
      </div>
    </header>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MODERN SIDEBAR NAVIGATION
   ═══════════════════════════════════════════════════════════════════════════ */
function Sidebar({ user, page, setPage, onLogout, highRiskCount, pendingAppCount, onOpenProfile }) {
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

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo-icon">
          <Baby size={24} />
        </div>
        <div className="sidebar-brand-text">
          <h2>Mother<span>Care+</span></h2>
          <p>Maternity Hospital Suite</p>
        </div>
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
                onClick={() => setPage(n.id)}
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
                  onClick={() => setPage(n.id)}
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
function HighRiskRadar({ setPage, setSelectedMother, onBack }) {
  const [mothers, setMothers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertSentId, setAlertSentId] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.getMothers().then((all) => {
      const highRisk = all.filter(
        (m) =>
          m.pregnancyStatus === 'High Risk' ||
          m.riskLevel === 'High Risk' ||
          m.riskLevel === 'Critical'
      );
      setMothers(highRisk);
      setLoading(false);
    });
  }, []);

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
function AdminMothers({ setPage, setSelectedMother, onOpenNewMother, onBack, isAdmin }) {
  const [data, setData] = useState([]);
  const [midwives, setMidwives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignModal, setAssignModal] = useState(null); // mother object
  const [selectedMidwifeId, setSelectedMidwifeId] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.getMothers(), api.getMidwives()]).then(([mList, midList]) => {
      setData(mList);
      setMidwives(midList);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const handleAssignSave = async () => {
    if (!selectedMidwifeId) return;
    await api.assignMidwife(assignModal.motherId, Number(selectedMidwifeId));
    setAssignModal(null);
    load();
  };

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
                {data.map((m) => (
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
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | item
  const [viewItem, setViewItem] = useState(null); // null | item
  const [form, setForm] = useState({});
  const [feedbackMsg, setFeedbackMsg] = useState('');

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
      setFeedbackMsg(`New ${title.slice(0, -1)} added successfully!`);
    } else {
      await updateFn(modal[idKey], form);
      setFeedbackMsg(`${title.slice(0, -1)} profile updated successfully!`);
    }
    close();
    load();
    setTimeout(() => setFeedbackMsg(''), 3500);
  };

  const remove = async (id) => {
    if (window.confirm(`Are you sure you want to remove this ${title.slice(0, -1).toLowerCase()} profile?`)) {
      await deleteFn(id);
      load();
    }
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

      {feedbackMsg && (
        <div style={{ background: 'var(--emerald-50)', color: 'var(--emerald-600)', border: '1px solid var(--emerald-200)', padding: '0.85rem 1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
          <CheckCircle2 size={18} /> {feedbackMsg}
        </div>
      )}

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
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   APPOINTMENTS VIEW (Admin & Doctor shared workflow)
   ═══════════════════════════════════════════════════════════════════════════ */
function AppointmentsView({ isAdmin, user, setPage, setSelectedMother, setSelectedAppointment, onBack }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const fetcher = isAdmin ? api.getAdminAppointments : () => api.doctorAppointments(user.doctor_id);
    fetcher().then((d) => {
      setData(d);
      setLoading(false);
    });
  };

  useEffect(load, [isAdmin, user]);

  const updateStatus = async (id, status) => {
    const updater = isAdmin ? api.updateAdminAppointmentStatus : api.updateAppointmentStatus;
    await updater(id, status);
    load();
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-title">
          <h1><Calendar size={28} color="var(--sky-500)" /> Clinical Appointments Management</h1>
          <p>Approve consultations, manage prenatal examination schedules, and diagnostic reviews</p>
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
        <div className="card-modern">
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
                {data.map((a) => (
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
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PATIENT DOSSIER (With 40-Week Timeline, Fruit Comparison & Clinical Chart)
   ═══════════════════════════════════════════════════════════════════════════ */
function PatientDossier({ motherId, onBack }) {
  const [d, setD] = useState(null);

  useEffect(() => {
    api.patientDossier(motherId).then(setD);
  }, [motherId]);

  if (!d) return <LoadingSpinner />;

  const m = d.mother;
  const currentWeek = d.pregnancy ? d.pregnancy.currentWeek : 24;
  const babySize = getBabySize(currentWeek);
  const progressPercent = Math.min(100, Math.round((currentWeek / 40) * 100));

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
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--rose-700)' }}>120/80</h3>
                <span style={{ fontSize: '0.7rem', color: 'var(--rose-500)' }}>Normal</span>
              </div>
              <div style={{ padding: '0.85rem', background: 'var(--indigo-50)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--indigo-600)', fontWeight: 700 }}>Maternal Weight</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--indigo-700)' }}>68.5 kg</h3>
                <span style={{ fontSize: '0.7rem', color: 'var(--indigo-500)' }}>+4.2 kg overall</span>
              </div>
              <div style={{ padding: '0.85rem', background: 'var(--emerald-50)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--emerald-600)', fontWeight: 700 }}>Blood Glucose</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--emerald-700)' }}>92 mg/dL</h3>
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
                {(d.vaccinations || []).map((v, i) => (
                  <tr key={i}>
                    <td><strong>{v.vaccineName}</strong></td>
                    <td>{v.vaccinationDate}</td>
                    <td>{v.nextDate}</td>
                    <td><StatusBadge status={v.status} /></td>
                  </tr>
                ))}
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
   MAIN APP ORCHESTRATOR
   ═══════════════════════════════════════════════════════════════════════════ */
export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('mc_user')) || {
          user_id: 1,
          name: 'Dr. Nimal Wickramasinghe (Admin)',
          email: 'admin@mothercare.lk',
          role: 'admin',
          phone: '0771234567',
        }
      );
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState('dashboard');
  const [pageHistory, setPageHistory] = useState([]);
  const [selectedMother, setSelectedMother] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newMotherModal, setNewMotherModal] = useState(false);
  const [newMotherForm, setNewMotherForm] = useState({});
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // High risk & pending counts
  const [highRiskCount, setHighRiskCount] = useState(2);
  const [pendingAppCount, setPendingAppCount] = useState(3);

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
    setPageHistory([]);
    setPage('dashboard');
  };

  const handleCreateMother = async () => {
    await api.createMother(newMotherForm);
    setNewMotherModal(false);
    setNewMotherForm({});
    navigateTo('mothers');
  };

  if (!user) return <LoginPage onLogin={handleLogin} />;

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
        />
      );
    }

    if (page === 'dashboard') {
      return (
        <AdminDashboard
          setPage={navigateTo}
          setSelectedMother={(id) => {
            setSelectedMother(id);
            navigateTo('patient-dossier', { motherId: id });
          }}
        />
      );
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
      />

      <div className="main-wrapper">
        <Topbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onNewMotherClick={() => setNewMotherModal(true)}
          notificationsCount={3}
          onOpenNotifications={() => navigateTo('notifications')}
          canGoBack={page !== 'dashboard'}
          onBack={handleBack}
        />

        <main className="page-container">{renderContent()}</main>
      </div>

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
          <div className="form-group">
            <label>Contact Phone</label>
            <input
              value={newMotherForm.phone || ''}
              onChange={(e) => setNewMotherForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="07xxxxxxxx"
            />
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
              <label>Current Gestational Week</label>
              <input
                type="number"
                value={newMotherForm.currentWeek || ''}
                onChange={(e) => setNewMotherForm((p) => ({ ...p, currentWeek: e.target.value }))}
                placeholder="e.g. 24"
              />
            </div>
            <div className="form-group">
              <label>Estimated Due Date</label>
              <input
                type="date"
                value={newMotherForm.dueDate || ''}
                onChange={(e) => setNewMotherForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </div>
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
        </Modal>
      )}
    </div>
  );
}
