import React, { useEffect, useState } from 'react';

interface NavbarProps {
  onNewCase: () => void;
  onHome: () => void;
  activeView: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNewCase, onHome, activeView }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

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

  return (
    <header style={{
      background: '#182b49',
      color: '#ffffff',
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 40
    }}>
      <div style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: '0.85rem 1rem',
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
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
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
            W
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              WarrantyRadar
              <span style={{ fontSize: '0.65rem', background: '#2563eb', padding: '0.15rem 0.45rem', borderRadius: 4, letterSpacing: '0.05em' }}>
                INDIA TECH ED.
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Evidence-First Repair & Warranty Workspace
            </div>
          </div>
        </div>

        {/* Action Controls & Offline Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Network Indicator */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.3rem 0.65rem',
            borderRadius: 9999,
            fontSize: '0.75rem',
            fontWeight: 600,
            background: isOnline ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.2)',
            color: isOnline ? '#4ade80' : '#f87171',
            border: `1px solid ${isOnline ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.4)'}`
          }}>
            <span style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: isOnline ? '#22c55e' : '#ef4444'
            }}></span>
            {isOnline ? 'Online (Atlas Synced)' : 'Basement Mode (IndexedDB)'}
          </div>

          {activeView !== 'new' && (
            <button 
              onClick={onNewCase}
              className="btn btn-primary"
              style={{ background: '#2563eb', padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}
            >
              + New Case
            </button>
          )}

          <div style={{
            fontSize: '0.8rem',
            color: '#cbd5e1',
            borderLeft: '1px solid rgba(255,255,255,0.15)',
            paddingLeft: '0.75rem'
          }}>
            Tech: <strong>Rajesh Sharma</strong>
          </div>
        </div>
      </div>
    </header>
  );
};
