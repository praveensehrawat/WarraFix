import React from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, ScanSearch, XCircle } from 'lucide-react';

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
    <div
      style={{
        marginTop: '1.15rem',
        borderRadius: '0.75rem',
        overflow: 'hidden',
        border: '1px solid var(--border)',
        background: '#ffffff',
        boxShadow: 'var(--shadow-xs)'
      }}
    >
      <div
        style={{
          background: '#f8fafc',
          padding: '0.75rem 1rem',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem'
        }}
      >
        <div
          style={{
            fontWeight: 800,
            fontSize: '0.86rem',
            color: 'var(--text-main)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem'
          }}
        >
          <ScanSearch size={16} style={{ color: 'var(--primary)' }} />
          Investigation Panel — Facts & Missing Critical Inputs
        </div>
        <span className="badge badge-neutral" style={{ fontSize: '0.66rem' }}>
          Decision Matrix
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))',
          gap: '1px',
          background: 'var(--border)'
        }}
      >
        {/* 1. What We Know */}
        <div style={{ background: '#ffffff', padding: '0.95rem 1rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: 'var(--success-text)',
              fontWeight: 800,
              fontSize: '0.74rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '0.6rem'
            }}
          >
            <CheckCircle2 size={15} style={{ color: 'var(--success)', flexShrink: 0 }} />
            What We Know
          </div>

          {whatWeKnow.length === 0 ? (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-light)', fontStyle: 'italic' }}>
              No facts verified yet. Upload rating plate photo to extract.
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {whatWeKnow.map((item, idx) => (
                <li
                  key={idx}
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    padding: '0.32rem 0',
                    borderBottom: idx < whatWeKnow.length - 1 ? '1px dashed #f1f5f9' : 'none',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.45rem'
                  }}
                >
                  <span style={{ color: '#22c55e', fontWeight: 800, lineHeight: 1.4 }}>•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 2. What We Don't Know */}
        <div style={{ background: '#ffffff', padding: '0.95rem 1rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: 'var(--danger-text)',
              fontWeight: 800,
              fontSize: '0.74rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '0.6rem'
            }}
          >
            <XCircle size={15} style={{ color: 'var(--danger)', flexShrink: 0 }} />
            What We Don&apos;t Know
          </div>

          {whatWeDontKnow.length === 0 ? (
            <div style={{ fontSize: '0.82rem', color: 'var(--success-text)', fontWeight: 600 }}>
              All essential deterministic inputs resolved.
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {whatWeDontKnow.map((item, idx) => (
                <li
                  key={idx}
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    padding: '0.32rem 0',
                    borderBottom: idx < whatWeDontKnow.length - 1 ? '1px dashed #f1f5f9' : 'none',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.45rem'
                  }}
                >
                  <span style={{ color: '#ef4444', fontWeight: 800, lineHeight: 1.4 }}>•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 3. What To Ask Next (Spans full panel width neatly below) */}
        <div style={{ background: '#f8fafc', padding: '0.95rem 1rem', gridColumn: '1 / -1' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: 'var(--primary)',
              fontWeight: 800,
              fontSize: '0.74rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '0.55rem'
            }}
          >
            <HelpCircle size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            Recommended Next On-Site Steps
          </div>

          {whatToAskNext.length === 0 ? (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-light)', fontStyle: 'italic' }}>
              No pending technician verification steps.
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.32rem' }}>
              {whatToAskNext.map((item, idx) => (
                <li
                  key={idx}
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-main)',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.45rem'
                  }}
                >
                  <ArrowRight size={14} style={{ color: 'var(--primary)', marginTop: '0.18rem', flexShrink: 0 }} />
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
