import React, { useEffect, useState } from 'react';
import { Activity, Check, MapPin, Scale, Search, X, Zap } from 'lucide-react';

interface ErrorDecrypterModalProps {
  brand?: string;
  onClose: () => void;
  onApplyDiagnostic?: (code: string, component: string, diagnosis: string) => void;
}

interface ErrorCodeEntry {
  code: string;
  brand: string;
  category: string;
  component: string;
  symptom: string;
  probableCause: string;
  multimeterTest: string;
  indiaRiskFactor: string;
  warrantyStatus: 'SUPPORTED_BY_EVIDENCE' | 'NOT_SUPPORTED_BY_KNOWN_RULE' | 'POTENTIAL_COVERAGE';
  warrantyClause: string;
}

const ERROR_DATABASE: ErrorCodeEntry[] = [
  {
    code: '3C / 3E',
    brand: 'Samsung',
    category: 'Washing Machine',
    component: 'Digital Inverter Motor',
    symptom: 'Drum does not rotate; motor overload or Hall sensor pulse missing',
    probableCause: 'Defective Digital Inverter Motor stator winding, damaged rotor magnet, or Hall sensor failure',
    multimeterTest: 'Stator 3-phase winding check (U-V, V-W, W-U): Expect exactly 12Ω – 15Ω balanced across all 3 phases. Hall sensor requires 5V DC pulse test.',
    indiaRiskFactor: 'Frequent voltage brownouts (drop below 160V) causing IPM driver module over-current trip.',
    warrantyStatus: 'SUPPORTED_BY_EVIDENCE',
    warrantyClause: 'Samsung 10-Year / 20-Year Limited Warranty for Digital Inverter Motor (Parts Only, Clause 3.1.b).'
  },
  {
    code: '5C / 5E',
    brand: 'Samsung',
    category: 'Washing Machine',
    component: 'Drain Pump',
    symptom: 'Water does not drain out within designated cycle window (3 mins)',
    probableCause: 'Coins, hairpins, or lint jamming pump impeller; pump motor coil open; main PCB triac fail',
    multimeterTest: 'Check pump coil resistance: Expect 150Ω – 180Ω. Verify 230V AC supply arriving at pump connector during drain cycle.',
    indiaRiskFactor: 'Active BIS Safety Bulletin 2024-0881 applies to unsealed harness connectors causing localized heating.',
    warrantyStatus: 'POTENTIAL_COVERAGE',
    warrantyClause: 'Covered under free safety campaign if connector unsealed. Otherwise standard 24-month pump subsystem clause.'
  },
  {
    code: '4C / 4E',
    brand: 'Samsung',
    category: 'Washing Machine',
    component: 'Water Inlet Valve',
    symptom: 'Water not filling or filling too slowly (timeout after 15 mins)',
    probableCause: 'Blocked inlet mesh filter, low inlet water pressure, defective dual-solenoid valve coil',
    multimeterTest: 'Measure solenoid coil resistance: Normal is 3.5kΩ – 4.5kΩ across terminals. If open loop (OL) or 0Ω, coil is burnt.',
    indiaRiskFactor: 'Borewell high-TDS hard water calcium scaling blocking the 0.8mm mesh filter inside inlet hose.',
    warrantyStatus: 'NOT_SUPPORTED_BY_KNOWN_RULE',
    warrantyClause: 'External filter cleaning is consumer maintenance. Solenoid failure covered within standard 24-month comprehensive term.'
  },
  {
    code: 'dE / dC',
    brand: 'Samsung',
    category: 'Washing Machine',
    component: 'Door Lock Switch',
    symptom: 'Door open error; cycle refuses to start even when door is firmly shut',
    probableCause: 'Damaged door latch claw, worn PTC bi-metal door lock mechanism, or misaligned hinge',
    multimeterTest: 'PTC lock resistance: 800Ω – 1.2kΩ. Check microswitch continuity when latch plunger is engaged manually.',
    indiaRiskFactor: 'Rough door handling or slamming causing plastic latch pin fracture.',
    warrantyStatus: 'NOT_SUPPORTED_BY_KNOWN_RULE',
    warrantyClause: 'Physical damage to latch or glass frame excluded under standard warranty terms.'
  },
  {
    code: 'AC6 / AC',
    brand: 'Samsung',
    category: 'Washing Machine',
    component: 'Inverter Main Control Board',
    symptom: 'Communication failure between Main Inverter Sub-PCB and Display Panel',
    probableCause: 'Faulty communication wire harness, corroded PCB pins, or blown UART chip',
    multimeterTest: 'Check 5V and 12V DC rails on main PCB test points. Check continuity on RX/TX harness lines.',
    indiaRiskFactor: 'Monsoon humidity causing galvanic corrosion on unsealed signal jumper pins.',
    warrantyStatus: 'POTENTIAL_COVERAGE',
    warrantyClause: 'Covered if within comprehensive warranty term without physical rodent damage.'
  },
  {
    code: 'LE',
    brand: 'LG',
    category: 'Washing Machine',
    component: 'Direct Drive Motor / Hall Sensor',
    symptom: 'Motor lock error: Drum attempts to turn, jerks, then stops with buzzer',
    probableCause: 'RPS (Rotor Position Sensor / Hall Sensor) failure, tub overloaded, or stator terminal burnt',
    multimeterTest: 'Hall sensor probe: Pins 1-5 and 2-5 should toggle between 0V and 5V DC as drum rotates. Stator phases: 8Ω – 11Ω.',
    indiaRiskFactor: 'Overloading with heavy wet blankets exceeding kg drum capacity.',
    warrantyStatus: 'SUPPORTED_BY_EVIDENCE',
    warrantyClause: 'LG 10-Year Direct Drive (DD) Motor Warranty (Clause DD-01: Stator and Rotor Covered).'
  },
  {
    code: 'OE',
    brand: 'LG',
    category: 'Washing Machine',
    component: 'Drain Pump',
    symptom: 'Drain error: Tub water level fails to drop below reset level within 10 minutes',
    probableCause: 'Foreign material in coin trap, kinked drain pipe, drain pump motor open circuit',
    multimeterTest: 'Pump motor resistance: 160Ω ± 10%. Verify 220-240V AC delivery from PCB terminal BL1/BL2.',
    indiaRiskFactor: 'Coins, hairpins, and sari threads commonly trapped inside the impeller chamber.',
    warrantyStatus: 'NOT_SUPPORTED_BY_KNOWN_RULE',
    warrantyClause: 'Routine debris filter blockage considered maintenance. Pump coil burnout covered within 2-year warranty.'
  },
  {
    code: 'PE',
    brand: 'LG',
    category: 'Washing Machine',
    component: 'Pressure Sensor (Hydrostat)',
    symptom: 'Water level sensing error: Water overfills or pump runs continuously',
    probableCause: 'Pressure transducer diaphragm punctured or air tube choked with soap scum',
    multimeterTest: 'Measure frequency on output pins: Empty tub 25.5 kHz – 26.5 kHz; full drops toward 21.0 kHz.',
    indiaRiskFactor: 'High-foaming detergent soap scum accumulation inside the 6mm pressure air trap.',
    warrantyStatus: 'POTENTIAL_COVERAGE',
    warrantyClause: 'Sensor covered within standard 2-year warranty; air tube cleaning is billable technician service.'
  },
  {
    code: 'F02',
    brand: 'Whirlpool',
    category: 'Washing Machine',
    component: 'Drain Pump',
    symptom: 'Long drain error: System takes longer than 8 minutes to evacuate water',
    probableCause: 'Drain hose extension restricted, blocked pump, or weak pump motor torque',
    multimeterTest: 'Measure drain pump coil resistance: 165Ω. Check 230V AC arrival during test cycle.',
    indiaRiskFactor: 'Drain pipe routed without air-gap bend causing siphon back-flow.',
    warrantyStatus: 'POTENTIAL_COVERAGE',
    warrantyClause: '2-Year Functional Parts Term covers defective pump coil; installation kinks excluded.'
  },
  {
    code: 'F06',
    brand: 'Whirlpool',
    category: 'Washing Machine',
    component: 'Drive Motor / Tachometer',
    symptom: 'Drive motor spins erratically for 3 seconds then shuts off',
    probableCause: 'Tachometer coil detached, harness cut, or tach coil open',
    multimeterTest: 'Tachometer coil resistance: 110Ω – 130Ω. Hand spinning shaft yields 1V – 3V AC output.',
    indiaRiskFactor: 'Rodents chewing thin tachometer leads behind rear service panel.',
    warrantyStatus: 'POTENTIAL_COVERAGE',
    warrantyClause: '10-Year ProWash Motor Warranty applies to motor assembly when external physical damage is absent.'
  },
  {
    code: 'Err 01 / E1',
    brand: 'IFB',
    category: 'Washing Machine',
    component: 'Door Lock Assembly',
    symptom: 'Door not closed or microswitch contact resistance high',
    probableCause: 'PTC lock carbonized, door catch bent, or wiring connector loose',
    multimeterTest: 'Resistance between pin 1 and 3 of lock: 800Ω – 1.1kΩ. Pin 2 to 3 shows 0Ω when latched.',
    indiaRiskFactor: 'Voltage surge sparking across bimetal switch contact points.',
    warrantyStatus: 'NOT_SUPPORTED_BY_KNOWN_RULE',
    warrantyClause: 'Covered within 4-year IFB Comprehensive Warranty; excluded if latch physically forced.'
  }
];

export const ErrorDecrypterModal: React.FC<ErrorDecrypterModalProps> = ({
  brand = 'All',
  onClose,
  onApplyDiagnostic
}) => {
  const brandExists = ERROR_DATABASE.some((e) => e.brand.toLowerCase() === brand.toLowerCase());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string>(brandExists ? brand : 'All');

  const filteredEntries = ERROR_DATABASE.filter((item) => {
    const matchesBrand = selectedBrand === 'All' || item.brand.toLowerCase() === selectedBrand.toLowerCase();
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      item.code.toLowerCase().includes(q) ||
      item.component.toLowerCase().includes(q) ||
      item.symptom.toLowerCase().includes(q) ||
      item.probableCause.toLowerCase().includes(q);
    return matchesBrand && matchesSearch;
  });

  const [selectedEntry, setSelectedEntry] = useState<ErrorCodeEntry | null>(() => filteredEntries[0] || ERROR_DATABASE[0]);

  useEffect(() => {
    if (filteredEntries.length > 0 && (!selectedEntry || !filteredEntries.some((e) => e.code === selectedEntry.code && e.brand === selectedEntry.brand))) {
      setSelectedEntry(filteredEntries[0]);
    }
  }, [selectedBrand, searchTerm]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 920 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {/* Header */}
        <div className="modal-header-dark">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 9,
                background: 'rgba(59, 130, 246, 0.22)',
                border: '1px solid rgba(96, 165, 250, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#60a5fa',
                flexShrink: 0
              }}
            >
              <Zap size={19} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.12rem', fontWeight: 800, margin: 0, letterSpacing: '-0.015em', color: '#ffffff' }}>
                WarraFix Decrypt™ — Alphanumeric Error Code Diagnostic
              </h2>
              <p style={{ margin: '0.12rem 0 0 0', fontSize: '0.76rem', color: '#94a3b8' }}>
                Instant OEM fault translation, multimeter probe specs &amp; Indian grid failure triage
              </p>
            </div>
          </div>

          <button type="button" onClick={onClose} className="btn-icon btn-icon-dark" aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        {/* Search & Brand Toolbar */}
        <div
          style={{
            padding: '0.85rem 1.35rem',
            background: '#f8fafc',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'center',
            flexWrap: 'wrap',
            flexShrink: 0
          }}
        >
          <div style={{ position: 'relative', flex: 1, minWidth: 'min(100%, 240px)' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-light)'
              }}
            />
            <input
              type="text"
              placeholder="Search code (e.g. 3C, 5E, LE, OE, PE, F02) or component..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2.2rem', minHeight: '36px' }}
              autoFocus
            />
          </div>

          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {['All', 'Samsung', 'LG', 'Whirlpool', 'IFB'].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBrand(b)}
                className={`btn btn-sm ${selectedBrand === b ? 'btn-primary' : 'btn-secondary'}`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Split Content Pane */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            flex: 1,
            minHeight: 0,
            overflowY: 'auto'
          }}
        >
          {/* Left Pane: Matching Error List */}
          <div
            style={{
              overflowY: 'auto',
              borderRight: '1px solid var(--border)',
              padding: '0.85rem',
              background: '#ffffff',
              maxHeight: '56vh'
            }}
          >
            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.5rem', padding: '0 0.25rem', letterSpacing: '0.05em' }}>
              MATCHING ERROR CODES ({filteredEntries.length})
            </div>

            {filteredEntries.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-light)', fontSize: '0.84rem' }}>
                No error codes found matching &ldquo;{searchTerm}&rdquo;.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {filteredEntries.map((item) => {
                  const isSelected = selectedEntry?.code === item.code && selectedEntry?.brand === item.brand;
                  return (
                    <button
                      key={`${item.brand}-${item.code}`}
                      type="button"
                      onClick={() => setSelectedEntry(item)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '0.7rem 0.85rem',
                        borderRadius: '0.55rem',
                        border: `1px solid ${isSelected ? '#3b82f6' : 'var(--border)'}`,
                        background: isSelected ? '#eff6ff' : '#ffffff',
                        cursor: 'pointer',
                        transition: 'all 0.14s ease',
                        fontFamily: 'inherit'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                        <span className="mono" style={{ fontWeight: 800, fontSize: '0.94rem', color: isSelected ? '#1d4ed8' : '#0f172a' }}>
                          {item.code}
                        </span>
                        <span className="badge badge-neutral" style={{ fontSize: '0.62rem' }}>
                          {item.brand}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {item.component}
                      </div>
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: 'var(--text-muted)',
                          marginTop: '0.15rem',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {item.symptom}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Pane: Deep Diagnostic Inspector */}
          <div style={{ overflowY: 'auto', padding: '1.15rem', background: '#f8fafc', maxHeight: '56vh' }}>
            {selectedEntry ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div
                  style={{
                    background: '#ffffff',
                    padding: '1rem 1.15rem',
                    borderRadius: '0.7rem',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span className="mono" style={{ fontSize: '1.4rem', fontWeight: 900, color: '#1e3a8a' }}>
                          {selectedEntry.code}
                        </span>
                        <span className="badge badge-brand" style={{ fontSize: '0.68rem' }}>
                          {selectedEntry.brand} • {selectedEntry.category}
                        </span>
                      </div>
                      <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.3rem' }}>
                        {selectedEntry.component} Fault
                      </div>
                      <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                        <strong>Symptom:</strong> {selectedEntry.symptom}
                      </div>
                    </div>

                    {onApplyDiagnostic && (
                      <button
                        type="button"
                        onClick={() => onApplyDiagnostic(selectedEntry.code, selectedEntry.component, selectedEntry.probableCause)}
                        className="btn btn-primary btn-sm"
                      >
                        <Check size={14} strokeWidth={2.5} />
                        Focus Subsystem
                      </button>
                    )}
                  </div>
                </div>

                {/* Multimeter Test Spec */}
                <div
                  style={{
                    background: '#ffffff',
                    padding: '0.95rem 1.1rem',
                    borderRadius: '0.7rem',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: 'var(--primary)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: '0.45rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem'
                    }}
                  >
                    <Activity size={14} />
                    Multimeter Bench &amp; Terminal Test
                  </div>
                  <div
                    style={{
                      fontSize: '0.83rem',
                      color: '#1e293b',
                      lineHeight: 1.55,
                      background: '#eff6ff',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '0.5rem',
                      border: '1px solid #bfdbfe'
                    }}
                  >
                    {selectedEntry.multimeterTest}
                  </div>
                </div>

                {/* India Grid & Environmental Factor */}
                <div
                  style={{
                    background: '#ffffff',
                    padding: '0.95rem 1.1rem',
                    borderRadius: '0.7rem',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: 'var(--warning)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: '0.45rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem'
                    }}
                  >
                    <MapPin size={14} />
                    Regional Grid &amp; Environmental Risk Factor
                  </div>
                  <div
                    style={{
                      fontSize: '0.83rem',
                      color: '#78350f',
                      lineHeight: 1.5,
                      background: '#fffbeb',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '0.5rem',
                      border: '1px solid #fde68a'
                    }}
                  >
                    {selectedEntry.indiaRiskFactor}
                  </div>
                </div>

                {/* Warranty Clause */}
                <div
                  style={{
                    background: '#ffffff',
                    padding: '0.95rem 1.1rem',
                    borderRadius: '0.7rem',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: 'var(--success)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: '0.45rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem'
                    }}
                  >
                    <Scale size={14} />
                    OEM Policy Clause Guidance
                  </div>
                  <div
                    style={{
                      padding: '0.75rem 0.9rem',
                      borderRadius: '0.5rem',
                      background:
                        selectedEntry.warrantyStatus === 'SUPPORTED_BY_EVIDENCE'
                          ? 'var(--success-bg)'
                          : selectedEntry.warrantyStatus === 'POTENTIAL_COVERAGE'
                            ? 'var(--warning-bg)'
                            : 'var(--danger-bg)',
                      border: `1px solid ${
                        selectedEntry.warrantyStatus === 'SUPPORTED_BY_EVIDENCE'
                          ? 'var(--success-border)'
                          : selectedEntry.warrantyStatus === 'POTENTIAL_COVERAGE'
                            ? 'var(--warning-border)'
                            : 'var(--danger-border)'
                      }`
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: '0.78rem',
                        marginBottom: '0.2rem',
                        color:
                          selectedEntry.warrantyStatus === 'SUPPORTED_BY_EVIDENCE'
                            ? 'var(--success-text)'
                            : selectedEntry.warrantyStatus === 'POTENTIAL_COVERAGE'
                              ? 'var(--warning-text)'
                              : 'var(--danger-text)'
                      }}
                    >
                      {selectedEntry.warrantyStatus.replace(/_/g, ' ')}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {selectedEntry.warrantyClause}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)', textAlign: 'center', padding: '2rem' }}>
                <Search size={34} style={{ marginBottom: '0.6rem', opacity: 0.6 }} />
                <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  Select an Error Code to Inspect
                </div>
                <p style={{ fontSize: '0.8rem', maxWidth: 280, marginTop: '0.25rem' }}>
                  Pick any OEM error code to inspect terminal resistance specs and warranty eligibility.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
