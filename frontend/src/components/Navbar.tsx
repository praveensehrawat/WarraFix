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
      background: isAdmin ? '#0f172a' : '#182b49',
      color: '#ffffff',
      borderBottom: `2px solid ${isAdmin ? '#ef4444' : '#2563eb'}`,
      position: 'sticky',
      top: 0,
      zIndex: 40,
      transition: 'background 0.2s ease'
    }}>
      <div style={{
        maxWidth: 1240,
        margin: '0 auto',
        padding: '0.75rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem'
      }}>
        {/* Brand */}
        <div 
          onClick={onHome}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
        >
          <div style={{
            background: isAdmin 
              ? 'linear-gradient(135deg, #ef4444, #b91c1c)' 
              : 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            width: 38,
            height: 38,
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1.2rem',
            color: '#fff',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}>
            {isAdmin ? '🛡️' : 'W'}
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              WarrantyRadar
              <span style={{ 
                fontSize: '0.65rem', 
                background: isAdmin ? '#b91c1c' : '#2563eb', 
                padding: '0.15rem 0.45rem', 
                borderRadius: 4, 
                letterSpacing: '0.05em' 
              }}>
                {isAdmin ? 'ADMIN COMMAND' : 'FIELD TECH ED.'}
              </span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
              {isAdmin ? 'Master Shop Oversight & Rules Repository' : 'Evidence-First Repair & Warranty Workspace'}
            </div>
          </div>
        </div>

        {/* Center / Portal Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {isAdmin ? (
            <>
              <button
                onClick={onOpenAdmin}
                className="btn"
                style={{
                  background: activeView === 'admin' ? '#ef4444' : 'rgba(255,255,255,0.1)',
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  padding: '0.4rem 0.8rem'
                }}
              >
                🛡️ Master Admin Portal
              </button>
              <button
                onClick={onHome}
                className="btn"
                style={{
                  background: activeView === 'list' ? 'rgba(255,255,255,0.2)' : 'transparent',
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  padding: '0.4rem 0.8rem'
                }}
              >
                📋 Technician Cases View
              </button>
            </>
          ) : (
            <button
              onClick={onHome}
              className="btn"
              style={{
                background: activeView === 'list' ? '#2563eb' : 'rgba(255,255,255,0.1)',
                color: '#ffffff',
                fontSize: '0.8rem',
                fontWeight: 700,
                padding: '0.4rem 0.8rem'
              }}
            >
              📋 My Assigned Cases
            </button>
          )}

          {activeView !== 'new' && (
            <button 
              onClick={onNewCase}
              className="btn btn-primary"
              style={{ 
                background: isAdmin ? '#10b981' : '#2563eb', 
                padding: '0.4rem 0.85rem', 
                fontSize: '0.8rem',
                fontWeight: 700
              }}
            >
              + New Case
            </button>
          )}
        </div>

        {/* User / Role Switcher & Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          {/* Network Indicator */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            padding: '0.25rem 0.55rem',
            borderRadius: 9999,
            fontSize: '0.72rem',
            fontWeight: 600,
            background: isOnline ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.2)',
            color: isOnline ? '#4ade80' : '#f87171',
            border: `1px solid ${isOnline ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.4)'}`
          }}>
            <span style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: isOnline ? '#22c55e' : '#ef4444'
            }}></span>
            {isOnline ? 'Online (Atlas)' : 'Basement Mode'}
          </div>

          {/* User Profile Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>User:</span>
            <select
              value={user.id}
              onChange={handleSelectUser}
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.25)',
                padding: '0.35rem 0.6rem',
                borderRadius: '0.4rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {PRESET_USERS.map(u => (
                <option key={u.id} value={u.id} style={{ background: '#0f172a', color: '#ffffff' }}>
                  {u.role === 'ADMIN' ? '🛡️' : '🔧'} {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};
