import React from 'react';

interface AccessDeniedProps {
  onReturnToCases: () => void;
  technicianName: string;
}

export const AccessDenied: React.FC<AccessDeniedProps> = ({ onReturnToCases, technicianName }) => {
  return (
    <div style={{
      maxWidth: 640,
      margin: '4rem auto',
      background: '#ffffff',
      borderRadius: '0.85rem',
      border: '1px solid #fee2e2',
      boxShadow: '0 10px 25px -5px rgba(239, 68, 68, 0.1)',
      padding: '2.5rem',
      textAlign: 'center'
    }}>
      <div style={{
        width: 64,
        height: 64,
        background: '#fef2f2',
        border: '2px solid #fecaca',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 1.5rem auto',
        fontSize: '2rem'
      }}>
        🛡️
      </div>

      <div style={{
        display: 'inline-block',
        background: '#fef2f2',
        color: '#991b1b',
        fontWeight: 800,
        fontSize: '0.75rem',
        letterSpacing: '0.08em',
        padding: '0.25rem 0.75rem',
        borderRadius: 9999,
        marginBottom: '0.75rem',
        border: '1px solid #fecaca'
      }}>
        HTTP 403 — ACCESS RESTRICTED
      </div>

      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
        Admin Portal Clearance Required
      </h2>

      <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
        You are currently signed in as technician <strong>{technicianName}</strong>. 
        Field technicians do not have administrative clearance to access shop oversight, edit master EasyRules policy repositories, ingest BIS recall bulletins, or view other technicians' cases.
      </p>

      <div style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '0.5rem',
        padding: '1rem',
        textAlign: 'left',
        marginBottom: '1.75rem',
        fontSize: '0.825rem',
        color: '#475569'
      }}>
        <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.4rem' }}>
          Restricted Capabilities in Admin Portal:
        </div>
        <ul style={{ paddingLeft: '1.25rem', margin: 0, lineHeight: 1.6 }}>
          <li>Master EasyRules policy rule creation & human approvals</li>
          <li>National BIS & OEM safety recall notices publishing</li>
          <li>Cross-technician case reassignment & admin override</li>
          <li>Shop performance analytics & organization audit logs</li>
        </ul>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
        <button
          onClick={onReturnToCases}
          className="btn btn-primary"
          style={{
            background: '#2563eb',
            padding: '0.65rem 1.5rem',
            fontSize: '0.9rem',
            fontWeight: 700
          }}
        >
          ← Return to My Assigned Cases
        </button>
      </div>
    </div>
  );
};
