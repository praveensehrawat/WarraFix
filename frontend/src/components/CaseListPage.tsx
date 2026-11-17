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

  const filteredCases = cases.filter(c => {
    const term = search.toLowerCase();
    const model = (c.device?.modelNormalized || c.device?.modelRaw || '').toLowerCase();
    const customer = (c.customerName || '').toLowerCase();
    const brand = (c.device?.brand || '').toLowerCase();
    const caseNum = (c.caseNumber || c.id || '').toLowerCase();

    const matchesSearch = model.includes(term) || customer.includes(term) || brand.includes(term) || caseNum.includes(term);
    const matchesBrand = filterBrand === 'ALL' || (c.device?.brand && c.device.brand.toUpperCase() === filterBrand);

    return matchesSearch && matchesBrand;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ASSESSED':
        return <span className="badge badge-success">Assessed</span>;
      case 'WAITING_EVIDENCE':
        return <span className="badge badge-warning">Awaiting OCR Check</span>;
      case 'CLOSED':
        return <span className="badge badge-neutral">Closed</span>;
      default:
        return <span className="badge badge-brand">Open Investigation</span>;
    }
  };

  return (
    <div>
      {/* Top Banner & Quick Stats */}
      <div style={{
        background: '#ffffff',
        padding: '1.25rem',
        borderRadius: '0.75rem',
        border: '1px solid #e2e8f0',
        marginBottom: '1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
            Doorstep Repair & Warranty Cases
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Deterministic coverage checks, recall screening, and auditable Case Evidence Packets.
          </p>
        </div>
        <button onClick={onNewCase} className="btn btn-primary" style={{ padding: '0.6rem 1.25rem' }}>
          + New Doorstep Case
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div style={{
        display: 'flex',
        gap: '0.75rem',
        marginBottom: '1rem',
        flexWrap: 'wrap'
      }}>
        <input
          type="text"
          className="form-input"
          placeholder="Search by Model (e.g. WA65T4262BW), Customer, or Case #..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 260 }}
        />
        <select
          className="form-select"
          value={filterBrand}
          onChange={(e) => setFilterBrand(e.target.value)}
          style={{ width: 'auto', minWidth: 140 }}
        >
          <option value="ALL">All Brands</option>
          <option value="SAMSUNG">Samsung</option>
          <option value="LG">LG</option>
          <option value="WHIRLPOOL">Whirlpool</option>
          <option value="IFB">IFB</option>
        </select>
      </div>

      {/* Cases List */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
          Loading local cases and Atlas sync...
        </div>
      ) : filteredCases.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#334155' }}>No Cases Found</h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
            No repair cases match your search or filter.
          </p>
          <button onClick={onNewCase} className="btn btn-primary">
            Create First Case
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filteredCases.map((c) => (
            <div
              key={c.id}
              className="card"
              onClick={() => onSelectCase(c.id)}
              style={{
                padding: '1.1rem 1.25rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
                borderLeft: '4px solid #2563eb'
              }}
            >
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.25rem' }}>
                  <span className="mono" style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e40af' }}>
                    {c.caseNumber || c.id}
                  </span>
                  {getStatusBadge(c.status)}
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {c.openedAt ? new Date(c.openedAt).toLocaleDateString('en-IN') : 'Today'}
                  </span>
                </div>

                <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a' }}>
                  {c.device?.brand || 'Appliance'} — {c.device?.modelNormalized || c.device?.modelRaw || 'Unidentified Model'}
                  {c.device?.failureComponent && (
                    <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#d97706', marginLeft: '0.5rem' }}>
                      ({c.device.failureComponent} issue)
                    </span>
                  )}
                </div>

                <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.2rem' }}>
                  Customer: <strong>{c.customerName || 'Direct Customer'}</strong>
                  {c.customerPhone && <span> • {c.customerPhone}</span>}
                  {c.serviceLocation && <span> • {c.serviceLocation}</span>}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  className="btn btn-secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectCase(c.id);
                  }}
                  style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
                >
                  Open Workspace →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
