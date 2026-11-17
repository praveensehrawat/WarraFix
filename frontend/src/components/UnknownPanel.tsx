import React from 'react';

interface UnknownPanelProps {
  whatWeKnow?: string[];
  whatWeDontKnow?: string[];
  whatToAskNext?: string[];
}

export const UnknownPanel: React.FC<UnknownPanelProps> = ({
  whatWeKnow = [],
  whatWeDontKnow = [],
  whatToAskNext = []
}) => {
  return (
    <div style={{
      marginTop: '1.25rem',
      borderRadius: '0.75rem',
      overflow: 'hidden',
      border: '1px solid #e2e8f0',
      background: '#ffffff',
      boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
    }}>
      <div style={{
        background: '#f8fafc',
        padding: '0.75rem 1rem',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: '#2563eb' }}>🔍</span>
          Investigation Panel — Facts & Missing Critical Inputs
        </div>
        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
          Signature Decision Engine
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1px',
        background: '#e2e8f0'
      }}>
        {/* 1. What We Know */}
        <div style={{ background: '#ffffff', padding: '1rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: '#166534',
            fontWeight: 700,
            fontSize: '0.8rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '0.65rem'
          }}>
            <span style={{
              background: '#dcfce7',
              color: '#15803d',
              width: 18,
              height: 18,
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.7rem'
            }}>✓</span>
            What We Know (Verified Facts)
          </div>
          {whatWeKnow.length === 0 ? (
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic' }}>
              No facts verified yet. Upload label photo to extract.
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {whatWeKnow.map((item, idx) => (
                <li key={idx} style={{
                  fontSize: '0.85rem',
                  color: '#334155',
                  padding: '0.35rem 0',
                  borderBottom: '1px dashed #f1f5f9',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.5rem'
                }}>
                  <span style={{ color: '#22c55e', marginTop: '0.1rem' }}>•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 2. What We Don't Know */}
        <div style={{ background: '#ffffff', padding: '1rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: '#991b1b',
            fontWeight: 700,
            fontSize: '0.8rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '0.65rem'
          }}>
            <span style={{
              background: '#fee2e2',
              color: '#b91c1c',
              width: 18,
              height: 18,
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.7rem'
            }}>✕</span>
            What We Don't Know (Missing Info)
          </div>
          {whatWeDontKnow.length === 0 ? (
            <div style={{ fontSize: '0.85rem', color: '#166534', fontStyle: 'italic' }}>
              All essential inputs resolved.
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {whatWeDontKnow.map((item, idx) => (
                <li key={idx} style={{
                  fontSize: '0.85rem',
                  color: '#475569',
                  padding: '0.35rem 0',
                  borderBottom: '1px dashed #f1f5f9',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.5rem'
                }}>
                  <span style={{ color: '#ef4444', marginTop: '0.1rem' }}>•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 3. What To Ask Next */}
        <div style={{ background: '#ffffff', padding: '1rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: '#1d4ed8',
            fontWeight: 700,
            fontSize: '0.8rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '0.65rem'
          }}>
            <span style={{
              background: '#dbeafe',
              color: '#2563eb',
              width: 18,
              height: 18,
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem'
            }}>→</span>
            What To Ask Next (On-Site Steps)
          </div>
          {whatToAskNext.length === 0 ? (
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic' }}>
              No pending technician steps.
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {whatToAskNext.map((item, idx) => (
                <li key={idx} style={{
                  fontSize: '0.85rem',
                  color: '#1e293b',
                  fontWeight: 500,
                  padding: '0.35rem 0',
                  borderBottom: '1px dashed #f1f5f9',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.5rem'
                }}>
                  <span style={{ color: '#3b82f6', marginTop: '0.1rem' }}>→</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
