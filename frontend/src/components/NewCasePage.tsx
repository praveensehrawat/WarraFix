import React, { useState } from 'react';
import { CaseDocument } from '../lib/types';

interface NewCasePageProps {
  onSave: (doc: Partial<CaseDocument>) => void;
  onCancel: () => void;
}

export const NewCasePage: React.FC<NewCasePageProps> = ({ onSave, onCancel }) => {
  const [brand, setBrand] = useState('Samsung');
  const [category, setCategory] = useState('washing_machine');
  const [modelRaw, setModelRaw] = useState('');
  const [serialRaw, setSerialRaw] = useState('');
  const [failureComponent, setFailureComponent] = useState('motor');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [serviceLocation, setServiceLocation] = useState('');
  const [issueSummary, setIssueSummary] = useState('');
  const [estimatedAgeMonths, setEstimatedAgeMonths] = useState(36);

  const loadPreset = (preset: number) => {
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
      setSerialRaw('LG-IN-2013-X99');
      setFailureComponent('motor');
      setCustomerName('Vikram Singhania');
      setCustomerPhone('+91 98110 56789');
      setServiceLocation('Sector 62, Noida');
      setIssueSummary('Direct drive motor stator burnt out after 11 years of use.');
      setEstimatedAgeMonths(132);
    } else if (preset === 3) {
      setBrand('Whirlpool');
      setCategory('washing_machine');
      setModelRaw('WH-ROYAL-75');
      setSerialRaw('WH-2023-PUMP-01');
      setFailureComponent('drain_pump');
      setCustomerName('Ramesh Patel');
      setCustomerPhone('+91 99220 44332');
      setServiceLocation('Kalyani Nagar, Pune');
      setIssueSummary('Water not draining after rinse cycle.');
      setEstimatedAgeMonths(18);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const purchaseDate = new Date();
    purchaseDate.setMonth(purchaseDate.getMonth() - estimatedAgeMonths);

    const doc: Partial<CaseDocument> = {
      technicianName: 'Rajesh Sharma',
      customerName: customerName || 'Walk-in Customer',
      customerPhone,
      serviceLocation,
      issueSummary: issueSummary || 'General diagnostic inspection required.',
      device: {
        brand,
        category,
        modelRaw: modelRaw || 'UNSPECIFIED-MODEL',
        modelNormalized: modelRaw ? modelRaw.replace(/\/.*$/, '').replace(/[^A-Z0-9-]/gi, '').toUpperCase() : '',
        serialRaw,
        failureComponent,
        market: 'IN',
        purchaseDate: purchaseDate.toISOString()
      }
    };

    onSave(doc);
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.25rem' }}>
        <button
          onClick={onCancel}
          style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem', marginBottom: '0.5rem' }}
        >
          ← Back to Cases
        </button>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
          Create New Doorstep Case
        </h2>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Capture initial appliance identity and customer details. You can attach rating plate photos immediately after.
        </p>
      </div>

      {/* Quick Demo Presets */}
      <div style={{
        background: '#f1f5f9',
        border: '1px solid #cbd5e1',
        borderRadius: '0.75rem',
        padding: '0.85rem 1rem',
        marginBottom: '1.25rem'
      }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.45rem' }}>
          ⚡ QUICK DEMO PRESETS (Select to pre-fill test scenarios):
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => loadPreset(1)}
            className="btn btn-secondary"
            style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
          >
            1. Samsung Inverter Washer (Covered + Active Recall)
          </button>
          <button
            type="button"
            onClick={() => loadPreset(2)}
            className="btn btn-secondary"
            style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
          >
            2. LG Washer 11-Yr Old (Coverage Expired)
          </button>
          <button
            type="button"
            onClick={() => loadPreset(3)}
            className="btn btn-secondary"
            style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
          >
            3. Whirlpool Drain Pump (Under 2-Yr Warranty)
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', marginBottom: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
          1. Appliance Identity & Component Under Investigation
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Brand</label>
            <select className="form-select" value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="Samsung">Samsung</option>
              <option value="LG">LG</option>
              <option value="Whirlpool">Whirlpool</option>
              <option value="IFB">IFB</option>
              <option value="Bosch">Bosch</option>
              <option value="Godrej">Godrej</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Product Category</label>
            <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="washing_machine">Washing Machine</option>
              <option value="refrigerator">Refrigerator</option>
              <option value="microwave">Microwave Oven</option>
              <option value="air_conditioner">Air Conditioner</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Reported Fault Component</label>
            <select className="form-select" value={failureComponent} onChange={(e) => setFailureComponent(e.target.value)}>
              <option value="motor">Motor / Stator / Digital Inverter</option>
              <option value="drum">Drum / Tub Bearing / Spider</option>
              <option value="drain_pump">Drain Pump / Drain Valve</option>
              <option value="compressor">Compressor (Cooling)</option>
              <option value="pcb">Main PCB / Control Board</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Model Number (Printed on Label)</label>
            <input
              type="text"
              className="form-input mono"
              placeholder="e.g. WA65T4262BW/TL"
              value={modelRaw}
              onChange={(e) => setModelRaw(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Serial Number (Optional)</label>
            <input
              type="text"
              className="form-input mono"
              placeholder="e.g. 07X453ZN800192K"
              value={serialRaw}
              onChange={(e) => setSerialRaw(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Estimated Age (Months)</label>
            <input
              type="number"
              className="form-input"
              value={estimatedAgeMonths}
              onChange={(e) => setEstimatedAgeMonths(parseInt(e.target.value) || 0)}
              min={1}
              max={240}
            />
          </div>
        </div>

        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', marginTop: '1.25rem', marginBottom: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
          2. Customer & Issue Details
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Customer Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Sunita Menon"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Customer Mobile</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. +91 98450 12345"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Service Address / Location</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Bellandur, Bengaluru"
              value={serviceLocation}
              onChange={(e) => setServiceLocation(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Technician Diagnostic Notes / Customer Complaint</label>
          <textarea
            className="form-textarea"
            rows={3}
            placeholder="Describe what the customer observed, error codes, noise symptoms..."
            value={issueSummary}
            onChange={(e) => setIssueSummary(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem' }}>
            Create Case & Launch Workspace →
          </button>
        </div>
      </form>
    </div>
  );
};
