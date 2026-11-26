import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Check,
  ChevronDown,
  Cloud,
  LayoutDashboard,
  Plus,
  ShieldCheck,
  Wifi,
  WifiOff,
  Wrench
} from 'lucide-react';
import { UserProfile } from '../lib/types';
import { PRESET_USERS, getCurrentUser, getOfflineQueueCount, setCurrentUser } from '../api/client';

interface NavbarProps {
  onNewCase: () => void;
  onHome: () => void;
  onOpenAdmin: () => void;
  onUserChanged: (user: UserProfile) => void;
  activeView: string;
  queueRefreshTrigger?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNewCase,
  onHome,
  onOpenAdmin,
  onUserChanged,
  activeView,
  queueRefreshTrigger = 0
}) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [user, setUser] = useState<UserProfile>(getCurrentUser());
  const [menuOpen, setMenuOpen] = useState(false);
  const [queuedCount, setQueuedCount] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    getOfflineQueueCount().then(setQueuedCount);
  }, [queueRefreshTrigger, activeView]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handleSelectUser = (selected: UserProfile) => {
    setUser(selected);
    setCurrentUser(selected);
    setMenuOpen(false);
    onUserChanged(selected);
  };

  const isAdmin = user.role === 'ADMIN';

  return (
    <header
      style={{
        background: isAdmin
          ? 'linear-gradient(180deg, #070b14 0%, #0f172a 100%)'
          : 'linear-gradient(180deg, #081226 0%, #0f1d38 100%)',
        color: '#ffffff',
        borderBottom: `2px solid ${isAdmin ? '#ef4444' : '#3b82f6'}`,
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 4px 16px rgba(2, 6, 23, 0.24)',
        transition: 'background 0.2s ease, border-color 0.2s ease'
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          padding: '0.65rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}
      >
        {/* Brand Emblem & Wordmark */}
        <button
          type="button"
          onClick={isAdmin ? onOpenAdmin : onHome}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.8rem',
            cursor: 'pointer',
            userSelect: 'none',
            background: 'none',
            border: 'none',
            padding: 0,
            textAlign: 'left',
            color: 'inherit'
          }}
        >
          {/* Custom Geometric WarraFix Shield-Radar Mark */}
          <div
            style={{
              background: isAdmin
                ? 'linear-gradient(135deg, #ef4444 0%, #991b1b 100%)'
                : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              width: 40,
              height: 40,
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isAdmin
                ? '0 3px 10px rgba(239, 68, 68, 0.35), inset 0 1px 0 rgba(255,255,255,0.25)'
                : '0 3px 10px rgba(59, 130, 246, 0.38), inset 0 1px 0 rgba(255,255,255,0.25)',
              flexShrink: 0
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <circle cx="12" cy="11.5" r="3.2" />
              <path d="M12 11.5l2.3-2.3" />
            </svg>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', lineHeight: 1.15 }}>
              <span
                style={{
                  fontWeight: 800,
                  fontSize: '1.22rem',
                  letterSpacing: '-0.025em',
                  color: '#ffffff'
                }}
              >
                WarraFix
              </span>
              <span
                style={{
                  fontSize: '0.62rem',
                  fontWeight: 800,
                  background: isAdmin ? 'rgba(239, 68, 68, 0.18)' : 'rgba(59, 130, 246, 0.2)',
                  color: isAdmin ? '#fca5a5' : '#93c5fd',
                  border: `1px solid ${isAdmin ? 'rgba(239, 68, 68, 0.55)' : 'rgba(96, 165, 250, 0.55)'}`,
                  padding: '0.16rem 0.45rem',
                  borderRadius: 4,
                  letterSpacing: '0.07em',
                  whiteSpace: 'nowrap'
                }}
              >
                {isAdmin ? 'ADMIN COMMAND' : 'FIELD TECH'}
              </span>
            </div>
            <div style={{ fontSize: '0.71rem', color: '#94a3b8', marginTop: '0.15rem' }}>
              {isAdmin
                ? 'Supervisory Oversight & Authoritative Rules Engine'
                : 'Doorstep Evidence & Deterministic Coverage Workspace'}
            </div>
          </div>
        </button>

        {/* Primary Workspace Controls */}
        <nav aria-label="Primary Workspace Navigation" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {isAdmin ? (
            <div
              style={{
                display: 'flex',
                background: 'rgba(255, 255, 255, 0.06)',
                padding: '0.22rem',
                borderRadius: '0.5rem',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                gap: '0.2rem'
              }}
            >
              <button
                type="button"
                onClick={onOpenAdmin}
                className="btn btn-sm"
                style={{
                  background: activeView === 'admin' ? '#dc2626' : 'transparent',
                  color: activeView === 'admin' ? '#ffffff' : '#cbd5e1',
                  fontWeight: 700,
                  borderRadius: '0.38rem'
                }}
              >
                <LayoutDashboard size={14} strokeWidth={2.3} />
                Admin Command
              </button>
              <button
                type="button"
                onClick={onHome}
                className="btn btn-sm"
                style={{
                  background: activeView === 'list' ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                  color: activeView === 'list' ? '#ffffff' : '#cbd5e1',
                  fontWeight: 600,
                  borderRadius: '0.38rem'
                }}
              >
                <Briefcase size={14} strokeWidth={2.3} />
                All Tech Cases
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onHome}
              className="btn btn-sm"
              style={{
                background: activeView === 'list' ? '#2563eb' : 'rgba(255, 255, 255, 0.09)',
                border: `1px solid ${activeView === 'list' ? '#3b82f6' : 'rgba(255, 255, 255, 0.14)'}`,
                color: '#ffffff',
                fontWeight: 700
              }}
            >
              <Briefcase size={14} strokeWidth={2.3} />
              My Cases ({user.territory || user.location})
            </button>
          )}

          {activeView !== 'new' && (
            <button
              type="button"
              onClick={onNewCase}
              className="btn btn-sm"
              style={{
                background: isAdmin
                  ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                  : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                color: '#ffffff',
                fontWeight: 700,
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)'
              }}
            >
              <Plus size={15} strokeWidth={2.8} />
              New Case
            </button>
          )}
        </nav>

        {/* Right Telemetry & Role Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          {/* Network / Vault Status Pill */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.38rem',
              padding: '0.28rem 0.65rem',
              borderRadius: 9999,
              fontSize: '0.72rem',
              fontWeight: 700,
              background: isOnline ? 'rgba(34, 197, 94, 0.13)' : 'rgba(239, 68, 68, 0.16)',
              color: isOnline ? '#4ade80' : '#fca5a5',
              border: `1px solid ${isOnline ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.4)'}`,
              whiteSpace: 'nowrap'
            }}
            title={
              isOnline
                ? 'PWA IndexedDB synced with WarraFix Atlas engine'
                : 'Operating offline — cases & evidence queued in IndexedDB'
            }
          >
            {isOnline ? <Wifi size={12} strokeWidth={2.5} /> : <WifiOff size={12} strokeWidth={2.5} />}
            <span>{isOnline ? 'Vault Live' : 'Offline Mode'}</span>
            {queuedCount > 0 && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.2rem',
                  marginLeft: '0.2rem',
                  padding: '0.08rem 0.38rem',
                  borderRadius: 9999,
                  background: 'rgba(255,255,255,0.14)',
                  color: '#fde68a',
                  fontSize: '0.65rem'
                }}
              >
                <Cloud size={10} />
                {queuedCount}
              </span>
            )}
          </div>

          {/* Custom Accessible Role Switcher */}
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '0.5rem',
                padding: '0.28rem 0.6rem',
                color: '#ffffff',
                cursor: 'pointer',
                fontFamily: 'inherit',
                minHeight: '36px',
                transition: 'background 0.15s ease, border-color 0.15s ease'
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: isAdmin ? '#ef4444' : '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  color: '#ffffff',
                  flexShrink: 0
                }}
              >
                {user.name.charAt(0)}
              </div>

              <div style={{ textAlign: 'left', lineHeight: 1.15 }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, whiteSpace: 'nowrap' }}>{user.name}</div>
                <div style={{ fontSize: '0.64rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                  {isAdmin ? 'Administrator' : 'Field Tech'}
                </div>
              </div>

              <ChevronDown
                size={14}
                style={{
                  color: '#94a3b8',
                  transform: menuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.15s ease'
                }}
              />
            </button>

            {menuOpen && (
              <div
                role="listbox"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 0.45rem)',
                  right: 0,
                  width: 'min(350px, calc(100vw - 2rem))',
                  background: '#0f172a',
                  border: '1px solid rgba(148, 163, 184, 0.28)',
                  borderRadius: '0.75rem',
                  boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.5)',
                  padding: '0.45rem',
                  zIndex: 200
                }}
              >
                <div
                  style={{
                    fontSize: '0.66rem',
                    fontWeight: 800,
                    color: '#64748b',
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    padding: '0.35rem 0.6rem'
                  }}
                >
                  Switch Portal Identity (RBAC)
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {PRESET_USERS.map((u) => {
                    const selected = u.id === user.id;
                    const uAdmin = u.role === 'ADMIN';
                    return (
                      <button
                        key={u.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => handleSelectUser(u)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.6rem',
                          padding: '0.55rem 0.65rem',
                          borderRadius: '0.5rem',
                          border: selected
                            ? `1px solid ${uAdmin ? 'rgba(239, 68, 68, 0.5)' : 'rgba(59, 130, 246, 0.5)'}`
                            : '1px solid transparent',
                          background: selected
                            ? uAdmin
                              ? 'rgba(239, 68, 68, 0.14)'
                              : 'rgba(59, 130, 246, 0.15)'
                            : 'transparent',
                          color: '#f8fafc',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontFamily: 'inherit',
                          transition: 'background 0.14s ease'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
                          <div
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: '50%',
                              background: uAdmin ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                              color: uAdmin ? '#fca5a5' : '#93c5fd',
                              border: `1px solid ${uAdmin ? '#ef4444' : '#3b82f6'}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            {uAdmin ? <ShieldCheck size={15} /> : <Wrench size={14} />}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.82rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <span>{u.name}</span>
                              <span
                                style={{
                                  fontSize: '0.6rem',
                                  fontWeight: 800,
                                  padding: '0.08rem 0.35rem',
                                  borderRadius: 4,
                                  background: uAdmin ? '#dc2626' : '#2563eb',
                                  color: '#ffffff'
                                }}
                              >
                                {u.role}
                              </span>
                            </div>
                            <div
                              style={{
                                fontSize: '0.7rem',
                                color: '#94a3b8',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}
                            >
                              {u.title} • {u.territory || u.location}
                            </div>
                          </div>
                        </div>

                        {selected && <Check size={15} style={{ color: '#4ade80', flexShrink: 0 }} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
