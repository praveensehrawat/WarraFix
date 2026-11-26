import React from 'react';
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';

interface AccessDeniedProps {
  onReturnToCases: () => void;
  technicianName: string;
}

export const AccessDenied: React.FC<AccessDeniedProps> = ({ onReturnToCases, technicianName }) => {
  return (
    <div
      className="card"
      style={{
        maxWidth: 620,
        margin: '2.5rem auto',
        border: '1px solid #fecaca',
        boxShadow: '0 14px 30px -8px rgba(220, 38, 38, 0.14)',
        padding: '2.25rem 1.75rem',
        textAlign: 'center'
      }}
    >
      <div
        style={{
          width: 68,
          height: 68,
          background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
          border: '2px solid #fca5a5',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem auto',
          color: '#dc2626',
          boxShadow: '0 4px 12px rgba(220, 38, 38, 0.12)'
        }}
      >
        <ShieldAlert size={32} strokeWidth={2.2} />
      </div>

      <div className="badge badge-danger" style={{ marginBottom: '0.85rem', padding: '0.3rem 0.85rem' }}>
        <Lock size={12} strokeWidth={2.5} />
        HTTP 403 — Access Restricted
      </div>

      <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
        Admin Portal Clearance Required
      </h2>

      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
        You are currently signed in as field technician <strong style={{ color: 'var(--text-main)' }}>{technicianName}</strong>.{' '}
        Field technician accounts operate under strict RBAC tenant isolation and cannot access shop oversight or edit master policy rules.
      </p>

      <div
        style={{
          background: '#f8fafc',
          border: '1px solid var(--border)',
          borderRadius: '0.65rem',
          padding: '1rem 1.15rem',
          textAlign: 'left',
          marginBottom: '1.75rem',
          fontSize: '0.84rem',
          color: 'var(--text-secondary)'
        }}
      >
        <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.45rem' }}>
          Restricted Capabilities in Admin Command:
        </div>
        <ul style={{ paddingLeft: '1.25rem', margin: 0, lineHeight: 1.7 }}>
          <li>Master EasyRules policy clause publishing & approvals</li>
          <li>National BIS & OEM safety recall notices management</li>
          <li>Cross-technician case reassignment & administrative override</li>
          <li>Organization KPIs & immutable compliance audit feed</li>
        </ul>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button type="button" onClick={onReturnToCases} className="btn btn-primary btn-lg">
          <ArrowLeft size={16} strokeWidth={2.5} />
          Return to My Assigned Cases
        </button>
      </div>
    </div>
  );
};
