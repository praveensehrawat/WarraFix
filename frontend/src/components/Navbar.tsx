import React, { useEffect, useState } from 'react';
import { UserProfile } from '../lib/types';
import { PRESET_USERS, getCurrentUser, setCurrentUser } from '../api/client';

interface NavbarProps {
  onNewCase: () => void;
  onHome: () => void;
  onOpenAdmin: () => void;
  onUserChanged: (user: UserProfile) => void;
  activeView: string;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onNewCase, 
  onHome, 
  onOpenAdmin, 
  onUserChanged,
  activeView 
}) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [user, setUser] = useState<UserProfile>(getCurrentUser());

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

  const handleSelectUser = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = PRESET_USERS.find(u => u.id === e.target.value);
    if (selected) {
      setUser(selected);
      setCurrentUser(selected);
      onUserChanged(selected);
    }
  };

  const isAdmin = user.role === 'ADMIN';

  return (
    <header style={{
      background: isAdmin 
        ? 'linear-gradient(180deg, #090d16 0%, #0f172a 100%)' 
        : 'linear-gradient(180deg, #0b1528 0%, #111e38 100%)',
      color: '#ffffff',
      borderBottom: `2px solid ${isAdmin ? '#ef4444' : '#2563eb'}`,
      position: 'sticky',
      top: 0,
      zIndex: 50,
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      transition: 'all 0.2s ease'
    }}>
      <div style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '0.65rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.85rem'
      }}>
        {/* Brand & Logo */}
        <div 
          onClick={onHome}
          style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', cursor: 'pointer', userSelect: 'none' }}
        >
          {/* High-IQ Radar Shield SVG Logo */}
          <div style={{
            background: isAdmin 
              ? 'linear-gradient(135deg, #ef4444 0%, #991b1b 100%)' 
              : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            width: 40,
            height: 40,
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: isAdmin ? '0 2px 8px rgba(239, 68, 68, 0.4)' : '0 2px 8px rgba(59, 130, 246, 0.4)',
            flexShrink: 0
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>
              <path d="M12 12h.01"/>
            </svg>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', lineHeight: 1.2 }}>
              <span style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em', color: '#ffffff' }}>
                WarraFix
              </span>
              <span style={{ 
                fontSize: '0.65rem', 
                fontWeight: 800,
                background: isAdmin ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)', 
                color: isAdmin ? '#fca5a5' : '#93c5fd',
                border: `1px solid ${isAdmin ? '#ef4444' : '#3b82f6'}`,
                padding: '0.15rem 0.45rem', 
                borderRadius: 4, 
                letterSpacing: '0.06em' 
              }}>
                {isAdmin ? 'ADMIN COMMAND' : 'FIELD TECH 2.0'}
              </span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.15rem' }}>
              {isAdmin ? 'Supervisory Oversight & Authoritative Rules Engine' : 'Doorstep Evidence & Deterministic Coverage System'}
            </div>
          </div>
        </div>

        {/* Portal & Workspace Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {isAdmin ? (
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.06)', padding: '0.2rem', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
              <button
                onClick={onOpenAdmin}
                className="btn"
                style={{
                  background: activeView === 'admin' ? '#ef4444' : 'transparent',
                  color: '#ffffff',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  padding: '0.35rem 0.75rem',
                  borderRadius: '0.4rem'
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <rect x="3" y="3" width="7" height="7"/>
                  <rect x="14" y="3" width="7" height="7"/>
                  <rect x="14" y="14" width="7" height="7"/>
                  <rect x="3" y="14" width="7" height="7"/>
                </svg>
                Admin Command
              </button>
              <button
                onClick={onHome}
                className="btn"
                style={{
                  background: activeView === 'list' ? 'rgba(255,255,255,0.15)' : 'transparent',
                  color: '#cbd5e1',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  padding: '0.35rem 0.75rem',
                  borderRadius: '0.4rem'
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                All Tech Cases
              </button>
            </div>
          ) : (
            <button
              onClick={onHome}
              className="btn"
              style={{
                background: activeView === 'list' ? '#2563eb' : 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                fontSize: '0.8rem',
                fontWeight: 700,
                padding: '0.4rem 0.85rem'
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              My Cases ({user.location || user.territory || 'Assigned'})
            </button>
          )}

          {activeView !== 'new' && (
            <button 
              onClick={onNewCase}
              className="btn"
              style={{ 
                background: isAdmin 
                  ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                  : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', 
                color: '#ffffff',
                padding: '0.4rem 0.9rem', 
                fontSize: '0.8rem',
                fontWeight: 700,
                boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              New Case
            </button>
          )}
        </div>

        {/* Network & Role Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {/* Online/Offline Status Pill */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.25rem 0.6rem',
            borderRadius: 9999,
            fontSize: '0.72rem',
            fontWeight: 700,
            background: isOnline ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.15)',
            color: isOnline ? '#4ade80' : '#f87171',
            border: `1px solid ${isOnline ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.4)'}`
          }}>
            <span style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: isOnline ? '#22c55e' : '#ef4444',
              boxShadow: isOnline ? '0 0 6px #22c55e' : 'none'
            }} />
            {isOnline ? 'Atlas Connected' : 'Basement Offline'}
          </div>

          {/* User Selector with Avatar Tag */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: '0.5rem',
            padding: '0.2rem 0.45rem',
            gap: '0.4rem'
          }}>
            <div style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: isAdmin ? '#ef4444' : '#3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 800,
              color: '#ffffff'
            }}>
              {user.name.charAt(0)}
            </div>

            <select
              value={user.id}
              onChange={handleSelectUser}
              style={{
                background: 'transparent',
                color: '#ffffff',
                border: 'none',
                padding: '0.2rem 0.25rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {PRESET_USERS.map(u => (
                <option key={u.id} value={u.id} style={{ background: '#0f172a', color: '#ffffff' }}>
                  {u.name} — {u.role === 'ADMIN' ? '🛡️ Admin' : '🔧 Tech'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};
