import React, { useState } from 'react';
import { CaseDocument } from '../lib/types';

interface CaseListPageProps {
  cases: CaseDocument[];
  onSelectCase: (caseId: string) => void;
  onNewCase: () => void;
  isLoading: boolean;
}

export const CaseListPage: React.FC<CaseListPageProps> = ({
  cases,
  onSelectCase,
  onNewCase,
  isLoading
}) => {
  const [search, setSearch] = useState('');
  const [filterBrand, setFilterBrand] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const filteredCases = cases.filter(c => {
    const term = search.toLowerCase();
    const model = (c.device?.modelNormalized || c.device?.modelRaw || '').toLowerCase();
    const customer = (c.customerName || '').toLowerCase();
    const brand = (c.device?.brand || '').toLowerCase();
    const caseNum = (c.caseNumber || c.id || '').toLowerCase();
    const location = (c.serviceLocation || '').toLowerCase();

    const matchesSearch = model.includes(term) || customer.includes(term) || brand.includes(term) || caseNum.includes(term) || location.includes(term);
    const matchesBrand = filterBrand === 'ALL' || (c.device?.brand && c.device.brand.toUpperCase() === filterBrand.toUpperCase());
    const matchesStatus = filterStatus === 'ALL' || c.status === filterStatus;

    return matchesSearch && matchesBrand && matchesStatus;
  });

  // Calculate live stats
  const totalCount = cases.length;
  const waitingEvidenceCount = cases.filter(c => c.status === 'WAITING_EVIDENCE' || c.status === 'OPEN').length;
  const assessedCount = cases.filter(c => c.status === 'ASSESSED' || c.status === 'OVERRIDDEN').length;
  const highRiskCount = cases.filter(c => (c.device?.brand || '').toLowerCase() === 'samsung').length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ASSESSED':
        return (
          <span className="badge badge-success">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Assessed
          </span>
        );
      case 'OVERRIDDEN':
        return (
          <span className="badge badge-purple">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
            Admin Overridden
          </span>
        );
      case 'WAITING_EVIDENCE':
        return (
          <span className="badge badge-warning">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            Pending OCR Evidence
          </span>
        );
      case 'CLOSED':
        return <span className="badge badge-neutral">Closed Packet</span>;
      default:
        return (
          <span className="badge badge-brand">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            In Progress
          </span>
        );
    }
  };

  return (
    <div>
      {/* 4-Stat Metric Strip */}
      <div className="grid-stats-4">
        <div className="stat-tile">
          <div className="stat-tile-label">Total Assigned Cases</div>
          <div className="stat-tile-value">{totalCount}</div>
          <div className="stat-tile-subtext">Active repair dossiers in territory</div>
        </div>

        <div className="stat-tile" style={{ borderLeft: '3px solid #f59e0b' }}>
          <div className="stat-tile-label" style={{ color: '#d97706' }}>Pending Rating Plate OCR</div>
          <div className="stat-tile-value" style={{ color: '#d97706' }}>{waitingEvidenceCount}</div>
          <div className="stat-tile-subtext">Require rating plate photo or invoice check</div>
        </div>

        <div className="stat-tile" style={{ borderLeft: '3px solid #16a34a' }}>
          <div className="stat-tile-label" style={{ color: '#16a34a' }}>Assessed & Deterministic</div>
          <div className="stat-tile-value" style={{ color: '#16a34a' }}>{assessedCount}</div>
          <div className="stat-tile-subtext">Backed by verified policy clauses</div>
        </div>

        <div className="stat-tile" style={{ borderLeft: '3px solid #ef4444' }}>
          <div className="stat-tile-label" style={{ color: '#dc2626' }}>Safety Notice Watch</div>
          <div className="stat-tile-value" style={{ color: '#dc2626' }}>{highRiskCount}</div>
          <div className="stat-tile-subtext">Active BIS or OEM advisory bulletins</div>
        </div>
      </div>

      {/* Action Header & Search Bar */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', margin: 0 }}>
              Doorstep Repair & Warranty Cases
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.25rem 0 0 0' }}>
              On-site appliance identity capture, deterministic coverage rules, and auditable Case Evidence Packets.
            </p>
          </div>

          <button onClick={onNewCase} className="btn btn-primary" style={{ padding: '0.55rem 1.2rem' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Create Doorstep Case
          </button>
        </div>

        {/* Filter Toolbar */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search box with SVG icon */}
          <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
            <div style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </div>
            <input
              type="text"
              className="form-input"
              placeholder="Search by Model (e.g. WA65T4262BW), Customer, Case #, or Locality..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.25rem' }}
            />
          </div>

          {/* Brand Filter */}
          <select
            className="form-select"
            value={filterBrand}
            onChange={(e) => setFilterBrand(e.target.value)}
            style={{ width: 'auto', minWidth: '130px' }}
          >
            <option value="ALL">All Brands</option>
            <option value="SAMSUNG">Samsung</option>
            <option value="LG">LG</option>
            <option value="WHIRLPOOL">Whirlpool</option>
            <option value="IFB">IFB</option>
          </select>

          {/* Status Filter */}
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ width: 'auto', minWidth: '150px' }}
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open Investigation</option>
            <option value="WAITING_EVIDENCE">Pending OCR</option>
            <option value="ASSESSED">Assessed</option>
            <option value="OVERRIDDEN">Admin Overridden</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
      </div>

      {/* Case Dossiers Stream */}
      {isLoading ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
          <div style={{ display: 'inline-block', width: '32px', height: '32px', border: '3px solid #cbd5e1', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <div style={{ marginTop: '0.75rem', fontWeight: 600 }}>Syncing cases with Atlas Local repository...</div>
        </div>
      ) : filteredCases.length === 0 ? (
        <div className="card" style={{ padding: '3.5rem 1.5rem', textAlign: 'center' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: '#eff6ff',
            color: '#2563eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem auto'
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>No Matching Repair Cases</h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: '380px', margin: '0.35rem auto 1.25rem auto' }}>
            No doorstep repair cases matched your active search query or brand filter.
          </p>
          <button onClick={onNewCase} className="btn btn-primary">
            + Create New Case
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filteredCases.map((c) => {
            const brand = c.device?.brand || 'Appliance';
            const model = c.device?.modelNormalized || c.device?.modelRaw || 'Unidentified Model';
            const fault = c.device?.failureComponent;

            return (
              <div
                key={c.id}
                className="card"
                onClick={() => onSelectCase(c.id)}
                style={{
                  padding: '1.15rem 1.25rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  borderLeft: `4px solid ${
                    c.status === 'ASSESSED' ? '#16a34a' :
                    c.status === 'OVERRIDDEN' ? '#9333ea' :
                    c.status === 'WAITING_EVIDENCE' ? '#f59e0b' : '#3b82f6'
                  }`
                }}
              >
                {/* Left: Case Identity & Hardware */}
                <div style={{ flex: 1, minWidth: '260px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                    <span className="mono" style={{ fontWeight: 800, fontSize: '0.92rem', color: '#1e3a8a' }}>
                      {c.caseNumber || c.id}
                    </span>
                    {getStatusBadge(c.status)}
                    <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12 6 12 12 16 14"/>
                      </svg>
                      {c.openedAt ? new Date(c.openedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Today'}
                    </span>
                  </div>

                  <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span>{brand} {model}</span>
                    {fault && (
                      <span className="badge badge-warning" style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem' }}>
                        Fault: {fault}
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.8rem', color: '#475569', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                      </svg>
                      <strong>{c.customerName || 'Customer'}</strong>
                    </span>

                    {c.customerPhone && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#2563eb' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                        </svg>
                        {c.customerPhone}
                      </span>
                    )}

                    {c.serviceLocation && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#64748b' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                          <circle cx="12" cy="10" r="3"/>
                        </svg>
                        {c.serviceLocation}
                      </span>
                    )}

                    {c.technicianName && (
                      <span style={{ fontSize: '0.72rem', background: '#f1f5f9', padding: '0.1rem 0.4rem', borderRadius: '0.25rem', color: '#334155' }}>
                        Tech: {c.technicianName}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Action Button */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    className="btn btn-secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCase(c.id);
                    }}
                    style={{ fontSize: '0.8rem', padding: '0.45rem 0.9rem', gap: '0.35rem' }}
                  >
                    Open Workspace
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6"/>
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
