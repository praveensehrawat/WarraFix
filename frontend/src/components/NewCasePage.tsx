import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Cpu, Sparkles, User } from 'lucide-react';
import { CaseDocument } from '../lib/types';
import { getCurrentUser } from '../api/client';

interface NewCasePageProps {
  onSave: (doc: Partial<CaseDocument>) => void;
  onCancel: () => void;
}

export const NewCasePage: React.FC<NewCasePageProps> = ({ onSave, onCancel }) => {
  const user = getCurrentUser();
  const isAdmin = user.role === 'ADMIN';

  const [brand, setBrand] = useState('Samsung');
  const [category, setCategory] = useState('washing_machine');
  const [modelRaw, setModelRaw] = useState('');
  const [serialRaw, setSerialRaw] = useState('');
  const [failureComponent, setFailureComponent] = useState('motor');
  const [technicianName, setTechnicianName] = useState(
    user.role === 'TECHNICIAN' ? user.name : 'Rajesh Sharma'
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [serviceLocation, setServiceLocation] = useState('');
  const [issueSummary, setIssueSummary] = useState('');
  const [estimatedAgeMonths, setEstimatedAgeMonths] = useState(36);
  const [activePreset, setActivePreset] = useState<number | null>(null);

  const loadPreset = (preset: number) => {
    setActivePreset(preset);
    if (preset === 1) {
      setBrand('Samsung');
      setCategory('washing_machine');
      setModelRaw('WA65T4262BW/TL');
      setSerialRaw('07X453ZN800192K');
      setFailureComponent('motor');
      setCustomerName('Sunita Menon');
      setCustomerPhone('+91 98450 12345');
      setServiceLocation('Bellandur, Bengaluru');
      setIssueSummary('Motor grinding sound; won’t spin. Control board area warm to touch.');
      setEstimatedAgeMonths(36);
    } else if (preset === 2) {
      setBrand('LG');
      setCategory('washing_machine');
      setModelRaw('FHM1207ZDL');
      setSerialRaw('LG-IN-2015-X99');
      setFailureComponent('motor');
      setCustomerName('Vikram Singhania');
      setCustomerPhone('+91 98110 56789');
      setServiceLocation('Sector 62, Noida');
      setIssueSummary('Direct drive motor stator burnt out after 11 years of operation.');
      setEstimatedAgeMonths(132);
    } else if (preset === 3) {
      setBrand('Whirlpool');
      setCategory('washing_machine');
      setModelRaw('WH-ROYAL-75');
      setSerialRaw('WH-2025-PUMP-01');
      setFailureComponent('drain_pump');
      setCustomerName('Ramesh Patel');
      setCustomerPhone('+91 99220 44332');
      setServiceLocation('Kalyani Nagar, Pune');
      setIssueSummary('Water fails to drain after rinse cycle; F02 code displayed.');
      setEstimatedAgeMonths(18);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const purchaseDate = new Date();
    purchaseDate.setMonth(purchaseDate.getMonth() - estimatedAgeMonths);

    const doc: Partial<CaseDocument> = {
      technicianName,
      customerName: customerName || 'Walk-in Customer',
      customerPhone,
      serviceLocation,
      issueSummary: issueSummary || 'General diagnostic inspection required.',
      device: {
        brand,
        category,
        modelRaw: modelRaw || 'UNSPECIFIED-MODEL',
        modelNormalized: modelRaw
          ? modelRaw.replace(/\/.*$/, '').replace(/[^A-Z0-9-]/gi, '').toUpperCase()
          : '',
        serialRaw,
        failureComponent,
        market: 'IN',
        purchaseDate: purchaseDate.toISOString()
      }
    };

    onSave(doc);
  };

  const presets = [
    {
      id: 1,
      badge: 'Samsung',
      title: 'Inverter Washer',
      subtitle: 'Covered + Active Recall Notice'
    },
    {
      id: 2,
      badge: 'LG',
      title: '11-Yr Direct Drive',
      subtitle: 'Out-of-Warranty Stator Case'
    },
    {
      id: 3,
      badge: 'Whirlpool',
      title: 'Drain Pump F02',
      subtitle: 'Under 2-Yr Functional Warranty'
    }
  ];

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.15rem' }}>
        <button type="button" onClick={onCancel} className="btn btn-ghost btn-sm" style={{ marginBottom: '0.4rem' }}>
          <ArrowLeft size={15} />
          Back to Workspace
        </button>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
          Create New Doorstep Case
        </h1>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          Capture appliance nameplate details and customer information. Attach rating plate images immediately inside the workspace.
        </p>
      </div>

      {/* Quick Demo Scenario Presets */}
      <div
        className="card"
        style={{
          background: '#f8fafc',
          padding: '1rem 1.15rem',
          marginBottom: '1.25rem'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.75rem',
            fontWeight: 800,
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: '0.65rem'
          }}
        >
          <Sparkles size={14} style={{ color: 'var(--primary)' }} />
          Quick Field Test Scenarios (1-Click Auto-Fill)
        </div>

        <div className="grid-form-3" style={{ gap: '0.65rem' }}>
          {presets.map((p) => {
            const isSelected = activePreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => loadPreset(p.id)}
                style={{
                  textAlign: 'left',
                  padding: '0.75rem 0.9rem',
                  borderRadius: '0.55rem',
                  border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-strong)'}`,
                  background: isSelected ? '#eff6ff' : '#ffffff',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'all 0.14s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.22rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-brand" style={{ fontSize: '0.62rem' }}>
                    {p.badge}
                  </span>
                  {isSelected && <CheckCircle2 size={14} style={{ color: 'var(--primary)' }} />}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-main)', marginTop: '0.15rem' }}>
                  {p.title}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{p.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="card" style={{ padding: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.98rem',
            fontWeight: 800,
            color: 'var(--text-main)',
            marginBottom: '1rem',
            borderBottom: '1px solid #f1f5f9',
            paddingBottom: '0.55rem'
          }}
        >
          <Cpu size={17} style={{ color: 'var(--primary)' }} />
          1. Appliance Identity &amp; Suspected Subsystem
        </div>

        <div className="grid-form-3">
          <div className="form-group">
            <label className="form-label" htmlFor="case-brand">
              Brand
            </label>
            <select id="case-brand" className="form-select" value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="Samsung">Samsung</option>
              <option value="LG">LG</option>
              <option value="Whirlpool">Whirlpool</option>
              <option value="IFB">IFB</option>
              <option value="Bosch">Bosch</option>
              <option value="Godrej">Godrej</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="case-category">
              Product Category
            </label>
            <select id="case-category" className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="washing_machine">Washing Machine</option>
              <option value="refrigerator">Refrigerator</option>
              <option value="microwave">Microwave Oven</option>
              <option value="air_conditioner">Air Conditioner</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="case-component">
              Reported Fault Component
            </label>
            <select
              id="case-component"
              className="form-select"
              value={failureComponent}
              onChange={(e) => setFailureComponent(e.target.value)}
            >
              <option value="motor">Motor / Stator / Digital Inverter</option>
              <option value="drum">Drum / Tub Bearing / Spider</option>
              <option value="drain_pump">Drain Pump / Drain Valve</option>
              <option value="pcb">Main PCB / Control Board</option>
              <option value="water_valve">Water Inlet Solenoid Valve</option>
              <option value="door_lock">Safety Door Latch / Interlock</option>
            </select>
          </div>
        </div>

        <div className="grid-form-3">
          <div className="form-group">
            <label className="form-label" htmlFor="case-model">
              Model Number (Nameplate)
            </label>
            <input
              id="case-model"
              type="text"
              className="form-input mono"
              placeholder="e.g. WA65T4262BW/TL"
              value={modelRaw}
              onChange={(e) => setModelRaw(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="case-serial">
              Serial Number (Optional)
            </label>
            <input
              id="case-serial"
              type="text"
              className="form-input mono"
              placeholder="e.g. 07X453ZN800192K"
              value={serialRaw}
              onChange={(e) => setSerialRaw(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="case-age">
              Estimated Age (Months)
            </label>
            <input
              id="case-age"
              type="number"
              className="form-input tabular-nums"
              value={estimatedAgeMonths}
              onChange={(e) => setEstimatedAgeMonths(parseInt(e.target.value, 10) || 0)}
              min={1}
              max={240}
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.98rem',
            fontWeight: 800,
            color: 'var(--text-main)',
            marginTop: '0.75rem',
            marginBottom: '1rem',
            borderBottom: '1px solid #f1f5f9',
            paddingBottom: '0.55rem'
          }}
        >
          <User size={17} style={{ color: 'var(--primary)' }} />
          2. Customer, Location &amp; Assignment
        </div>

        <div className="grid-form-3">
          <div className="form-group">
            <label className="form-label" htmlFor="case-customer">
              Customer Name
            </label>
            <input
              id="case-customer"
              type="text"
              className="form-input"
              placeholder="e.g. Sunita Menon"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="case-phone">
              Customer Mobile
            </label>
            <input
              id="case-phone"
              type="text"
              className="form-input"
              placeholder="e.g. +91 98450 12345"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="case-location">
              Service Address / Locality
            </label>
            <input
              id="case-location"
              type="text"
              className="form-input"
              placeholder="e.g. Bellandur, Bengaluru"
              value={serviceLocation}
              onChange={(e) => setServiceLocation(e.target.value)}
            />
          </div>
        </div>

        {isAdmin && (
          <div className="form-group">
            <label className="form-label" htmlFor="case-tech">
              Assign Field Technician
            </label>
            <select
              id="case-tech"
              className="form-select"
              value={technicianName}
              onChange={(e) => setTechnicianName(e.target.value)}
            >
              <option value="Rajesh Sharma">Rajesh Sharma (Bengaluru South)</option>
              <option value="Mohammed Farooq">Mohammed Farooq (Noida / NCR)</option>
            </select>
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="case-summary">
            Diagnostic Notes &amp; Customer Complaint
          </label>
          <textarea
            id="case-summary"
            className="form-textarea"
            rows={3}
            placeholder="Describe error codes flashing, noise symptoms, voltage conditions, or visual defects..."
            value={issueSummary}
            onChange={(e) => setIssueSummary(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary btn-lg">
            Create Case &amp; Open Workspace
            <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};
