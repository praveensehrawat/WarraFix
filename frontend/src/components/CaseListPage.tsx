import React, { useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  ScanLine,
  Search,
  ShieldCheck,
  User,
  Wrench,
  Zap
} from 'lucide-react';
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

  const filteredCases = cases.filter((c) => {
    const term = search.trim().toLowerCase();
    const model = (c.device?.modelNormalized || c.device?.modelRaw || '').toLowerCase();
    const customer = (c.customerName || '').toLowerCase();
    const brand = (c.device?.brand || '').toLowerCase();
    const caseNum = (c.caseNumber || c.id || '').toLowerCase();
    const location = (c.serviceLocation || '').toLowerCase();

    const matchesSearch =
      !term ||
      model.includes(term) ||
      customer.includes(term) ||
      brand.includes(term) ||
      caseNum.includes(term) ||
      location.includes(term);
    const matchesBrand =
      filterBrand === 'ALL' || (c.device?.brand && c.device.brand.toUpperCase() === filterBrand.toUpperCase());
    const matchesStatus = filterStatus === 'ALL' || c.status === filterStatus;

    return matchesSearch && matchesBrand && matchesStatus;
  });

  const totalCount = cases.length;
  const waitingEvidenceCount = cases.filter((c) => c.status === 'WAITING_EVIDENCE' || c.status === 'OPEN').length;
  const assessedCount = cases.filter((c) => c.status === 'ASSESSED' || c.status === 'OVERRIDDEN').length;
  const advisoryCount = cases.filter((c) => {
    const b = (c.device?.brand || '').toLowerCase();
    return b === 'samsung' || b === 'whirlpool';
  }).length;

  const hasActiveFilters = search !== '' || filterBrand !== 'ALL' || filterStatus !== 'ALL';

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ASSESSED':
        return (
          <span className="badge badge-success">
            <CheckCircle2 size={12} strokeWidth={2.5} />
            Assessed
          </span>
        );
      case 'OVERRIDDEN':
        return (
          <span className="badge badge-purple">
            <Zap size={12} strokeWidth={2.5} />
            Admin Overridden
          </span>
        );
      case 'WAITING_EVIDENCE':
        return (
          <span className="badge badge-warning">
            <ScanLine size={12} strokeWidth={2.5} />
            Pending OCR Evidence
          </span>
        );
      case 'CLOSED':
        return <span className="badge badge-neutral">Closed Packet</span>;
      default:
        return (
          <span className="badge badge-brand">
            <Clock size={12} strokeWidth={2.5} />
            In Progress
          </span>
        );
    }
  };

  return (
    <div>
      {/* 4-Stat Metric Strip */}
      <div className="grid-stats-4">
        <div
          className="stat-tile card-interactive"
          onClick={() => {
            setFilterBrand('ALL');
            setFilterStatus('ALL');
          }}
          title="Show all cases"
        >
          <div className="stat-tile-top">
            <span className="stat-tile-label">Assigned Cases</span>
            <div className="icon-box icon-box-sm icon-box-brand">
              <Briefcase size={15} />
            </div>
          </div>
          <div className="stat-tile-value">{totalCount}</div>
          <div className="stat-tile-subtext">Active repair dossiers in scope</div>
        </div>

        <div
          className="stat-tile card-interactive"
          style={{ borderLeft: '3px solid #f59e0b' }}
          onClick={() => setFilterStatus(filterStatus === 'WAITING_EVIDENCE' ? 'ALL' : 'WAITING_EVIDENCE')}
          title="Filter pending evidence cases"
        >
          <div className="stat-tile-top">
            <span className="stat-tile-label" style={{ color: '#b45309' }}>
              Pending Plate OCR
            </span>
            <div className="icon-box icon-box-sm icon-box-warning">
              <ScanLine size={15} />
            </div>
          </div>
          <div className="stat-tile-value" style={{ color: '#b45309' }}>
            {waitingEvidenceCount}
          </div>
          <div className="stat-tile-subtext">Awaiting nameplate or invoice capture</div>
        </div>

        <div
          className="stat-tile card-interactive"
          style={{ borderLeft: '3px solid #16a34a' }}
          onClick={() => setFilterStatus(filterStatus === 'ASSESSED' ? 'ALL' : 'ASSESSED')}
          title="Filter assessed cases"
        >
          <div className="stat-tile-top">
            <span className="stat-tile-label" style={{ color: '#15803d' }}>
              Assessed &amp; Grounded
            </span>
            <div className="icon-box icon-box-sm icon-box-success">
              <ShieldCheck size={15} />
            </div>
          </div>
          <div className="stat-tile-value" style={{ color: '#15803d' }}>
            {assessedCount}
          </div>
          <div className="stat-tile-subtext">Bound to verified policy clauses</div>
        </div>

        <div className="stat-tile" style={{ borderLeft: '3px solid #dc2626' }}>
          <div className="stat-tile-top">
            <span className="stat-tile-label" style={{ color: '#dc2626' }}>
              Safety Bulletin Watch
            </span>
            <div className="icon-box icon-box-sm icon-box-danger">
              <AlertTriangle size={15} />
            </div>
          </div>
          <div className="stat-tile-value" style={{ color: '#dc2626' }}>
            {advisoryCount}
          </div>
          <div className="stat-tile-subtext">Units with active BIS / OEM advisories</div>
        </div>
      </div>

      {/* Workspace Header & Filter Toolbar */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '1.15rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.85rem',
            marginBottom: '1rem'
          }}
        >
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
              Doorstep Repair &amp; Warranty Dossiers
            </h1>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>
              On-site rating plate verification, deterministic EasyRules assessment &amp; sealed customer evidence packets.
            </p>
          </div>

          <button type="button" onClick={onNewCase} className="btn btn-primary">
            <Plus size={16} strokeWidth={2.6} />
            Create Doorstep Case
          </button>
        </div>

        {/* Filter Bar */}
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '0.8rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-light)'
              }}
            />
            <input
              type="text"
              className="form-input"
              placeholder="Search Model (e.g. WA65T4262BW), Customer, Case #, or Locality..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.35rem' }}
            />
          </div>

          <select
            className="form-select"
            value={filterBrand}
            onChange={(e) => setFilterBrand(e.target.value)}
            style={{ width: 'auto', minWidth: '140px', flex: '0 1 auto' }}
            aria-label="Filter by appliance brand"
          >
            <option value="ALL">All Brands</option>
            <option value="SAMSUNG">Samsung</option>
            <option value="LG">LG</option>
            <option value="WHIRLPOOL">Whirlpool</option>
            <option value="IFB">IFB</option>
            <option value="BOSCH">Bosch</option>
            <option value="GODREJ">Godrej</option>
          </select>

          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ width: 'auto', minWidth: '165px', flex: '0 1 auto' }}
            aria-label="Filter by case status"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">In Progress / Open</option>
            <option value="WAITING_EVIDENCE">Pending OCR Evidence</option>
            <option value="ASSESSED">Assessed</option>
            <option value="OVERRIDDEN">Admin Overridden</option>
            <option value="CLOSED">Closed</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilterBrand('ALL');
                setFilterStatus('ALL');
              }}
              className="btn btn-secondary btn-sm"
            >
              <RotateCcw size={13} />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Cases Stream */}
      {isLoading ? (
        <div className="card" style={{ padding: '3.25rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <div
            style={{
              display: 'inline-block',
              width: 34,
              height: 34,
              border: '3px solid #cbd5e1',
              borderTopColor: 'var(--primary)',
              borderRadius: '50%',
              animation: 'spin 0.85s linear infinite'
            }}
          />
          <div style={{ marginTop: '0.8rem', fontWeight: 600, fontSize: '0.9rem' }}>
            Syncing repair dossiers with WarraFix vault...
          </div>
        </div>
      ) : filteredCases.length === 0 ? (
        <div className="card" style={{ padding: '3.25rem 1.5rem', textAlign: 'center' }}>
          <div
            className="icon-box icon-box-brand"
            style={{ width: 54, height: 54, borderRadius: '50%', margin: '0 auto 1rem auto' }}
          >
            <FileText size={25} />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
            No Matching Repair Cases
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', maxWidth: 400, margin: '0.35rem auto 1.25rem auto' }}>
            No doorstep repair dossiers matched your search query or active filters.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilterBrand('ALL');
                  setFilterStatus('ALL');
                }}
                className="btn btn-secondary"
              >
                <RotateCcw size={15} />
                Clear Filters
              </button>
            )}
            <button type="button" onClick={onNewCase} className="btn btn-primary">
              <Plus size={15} />
              Create New Case
            </button>
          </div>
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
                className="card card-interactive"
                onClick={() => onSelectCase(c.id)}
                style={{
                  padding: '1.1rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  borderLeft: `4px solid ${
                    c.status === 'ASSESSED'
                      ? '#16a34a'
                      : c.status === 'OVERRIDDEN'
                        ? '#7c3aed'
                        : c.status === 'WAITING_EVIDENCE'
                          ? '#f59e0b'
                          : '#2563eb'
                  }`
                }}
              >
                {/* Left Identity Column */}
                <div style={{ flex: '1 1 300px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.38rem', flexWrap: 'wrap' }}>
                    <span className="mono" style={{ fontWeight: 800, fontSize: '0.9rem', color: '#1e3a8a' }}>
                      {c.caseNumber || c.id}
                    </span>
                    {getStatusBadge(c.status)}
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Clock size={12} />
                      {c.openedAt
                        ? new Date(c.openedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                        : 'Today'}
                    </span>
                  </div>

                  <div style={{ fontWeight: 800, fontSize: '1.08rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                    <span>
                      {brand} {model}
                    </span>
                    {fault && (
                      <span className="badge badge-warning" style={{ fontSize: '0.66rem' }}>
                        Fault: {fault.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}>
                      <User size={13} style={{ color: 'var(--text-muted)' }} />
                      <strong>{c.customerName || 'Customer'}</strong>
                    </span>

                    {c.customerPhone && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--primary)' }}>
                        <Phone size={13} />
                        {c.customerPhone}
                      </span>
                    )}

                    {c.serviceLocation && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)' }}>
                        <MapPin size={13} />
                        {c.serviceLocation}
                      </span>
                    )}

                    {c.technicianName && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.28rem',
                          fontSize: '0.73rem',
                          fontWeight: 600,
                          background: '#f1f5f9',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '0.35rem',
                          color: 'var(--text-secondary)'
                        }}
                      >
                        <Wrench size={11} />
                        {c.technicianName}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right Action Button */}
                <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCase(c.id);
                    }}
                  >
                    Open Workspace
                    <ChevronRight size={15} />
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
