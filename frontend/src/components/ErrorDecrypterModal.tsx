import React, { useState } from 'react';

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
  // Samsung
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
    warrantyClause: 'External filter cleaning is consumer maintenance. Solenoid failure covered within standard 1-year comprehensive term.'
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
    code: '3C / 3E',
    brand: 'Samsung',
    category: 'Washing Machine',
    component: 'Digital Inverter Motor',
    symptom: 'Drum does not rotate; motor overload or hall sensor pulse missing',
    probableCause: 'Defective Digital Inverter Motor stator winding, damaged rotor magnet, or Hall sensor failure',
    multimeterTest: 'Stator 3-phase winding check (U-V, V-W, W-U): Expect exactly 12Ω – 15Ω balanced across all 3 phases. Hall sensor requires 5V DC pulse test.',
    indiaRiskFactor: 'Frequent voltage brownouts (drop below 160V) causing IPM driver module over-current trip.',
    warrantyStatus: 'SUPPORTED_BY_EVIDENCE',
    warrantyClause: 'Samsung 10-Year / 20-Year Limited Warranty for Digital Inverter Motor (Parts Only, Clause 3.1.b).'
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
    probableCause: 'Faulty communication wire harness, corroded RJ-style PCB pins, or blown UART chip',
    multimeterTest: 'Check 5V and 12V DC rails on main PCB test points. Check continuity on RX/TX harness lines.',
    indiaRiskFactor: 'Monsoon humidity causing galvanic corrosion on unsealed signal jumper pins.',
    warrantyStatus: 'POTENTIAL_COVERAGE',
    warrantyClause: 'Covered if within 12-month comprehensive warranty without physical rodent damage.'
  },

  // LG
  {
    code: 'OE',
    brand: 'LG',
    category: 'Washing Machine',
    component: 'Drain Pump',
    symptom: 'Drain error: Tub water level fails to drop below reset level within 10 minutes',
    probableCause: 'Foreign material in coin trap, kinked drain pipe, drain pump motor open circuit',
    multimeterTest: 'Pump motor resistance: 160Ω ± 10%. Verify 220-240V AC delivery from PCB terminal BL1/BL2.',
    indiaRiskFactor: 'Coins (₹1/₹2 coins), bobby pins, sari threads commonly trapped in impeller chamber.',
    warrantyStatus: 'NOT_SUPPORTED_BY_KNOWN_RULE',
    warrantyClause: 'Routine debris filter blockage considered maintenance. Pump coil burnout covered within 2-year general warranty.'
  },
  {
    code: 'LE',
    brand: 'LG',
    category: 'Washing Machine',
    component: 'Direct Drive Motor / Hall Sensor',
    symptom: 'Motor lock error: Drum attempts to turn, jerks, then stops with buzzer',
    probableCause: 'RPS (Rotor Position Sensor / Hall Sensor) failure, tub overloaded, or stator terminal burnt',
    multimeterTest: 'Hall sensor probe: Pins 1-5 and 2-5 should toggle between 0V and 5V DC as drum is hand-rotated. Stator phases: 8Ω – 11Ω.',
    indiaRiskFactor: 'Overloading with heavy wet blankets (Rajai) exceeding kg capacity.',
    warrantyStatus: 'SUPPORTED_BY_EVIDENCE',
    warrantyClause: 'LG 10-Year Direct Drive (DD) Motor Warranty (Clause DD-01: Stator and Rotor Covered).'
  },
  {
    code: 'PE',
    brand: 'LG',
    category: 'Washing Machine',
    component: 'Pressure Sensor (Hydrostat)',
    symptom: 'Water level sensing error: Water overfills or pump runs continuously without water',
    probableCause: 'Pressure transducer diaphragm punctured, pressure tube kinked or choked with soap scum, sensor PCB faulty',
    multimeterTest: 'Measure output frequency on yellow/brown pins: Baseline empty tub should read 25.5 kHz – 26.5 kHz. High water level drops to 21.0 kHz.',
    indiaRiskFactor: 'Excessive high-foaming washing powder usage causing soapy scum buildup inside the 6mm air pipe.',
    warrantyStatus: 'POTENTIAL_COVERAGE',
    warrantyClause: 'Sensor covered within standard 2-year warranty; air tube cleaning is billable technician service.'
  },
  {
    code: 'tE',
    brand: 'LG',
    category: 'Washing Machine',
    component: 'Heating Element / Thermistor',
    symptom: 'Water temperature sensor error during warm wash cycle',
    probableCause: 'NTC thermistor defective or open circuit, heater element shorted to chassis ground',
    multimeterTest: 'Thermistor resistance: ~40kΩ – 50kΩ at 25°C room temperature. Heater element: 25Ω – 35Ω. Insulation resistance > 10MΩ.',
    indiaRiskFactor: 'Hard borewell water calcium crust forming on heater sheath, causing heat buildup and thermistor damage.',
    warrantyStatus: 'POTENTIAL_COVERAGE',
    warrantyClause: 'Heater covered for 2 years unless calcification / scale-related burnout is formally documented by OEM.'
  },

  // Whirlpool
  {
    code: 'F02',
    brand: 'Whirlpool',
    category: 'Washing Machine',
    component: 'Drain Pump',
    symptom: 'Long drain error: System takes longer than 8 minutes to evacuate water',
    probableCause: 'Drain hose extension restricted, blocked pump, or weak pump motor torque',
    multimeterTest: 'Measure drain pump coil resistance: 165Ω. Check 230V AC arrival during test cycle.',
    indiaRiskFactor: 'High installation of drain pipe without air gap causing siphon back-flow.',
    warrantyStatus: 'NOT_SUPPORTED_BY_KNOWN_RULE',
    warrantyClause: 'Installation defect or blockage is not an OEM manufacturing defect.'
  },
  {
    code: 'F06',
    brand: 'Whirlpool',
    category: 'Washing Machine',
    component: 'Drive Motor / Tachometer',
    symptom: 'Drive motor tachometer error: Motor spins at erratic high speed for 3 seconds then shuts off',
    probableCause: 'Tachometer coil detached from motor shaft, wiring harness disconnected, or tach coil open',
    multimeterTest: 'Tachometer coil resistance: 110Ω – 130Ω. As motor shaft spins by hand, expect small AC millivoltage (1V – 3V AC).',
    indiaRiskFactor: 'Rats chewing thin tachometer wires behind machine back cover.',
    warrantyStatus: 'POTENTIAL_COVERAGE',
    warrantyClause: '10-Year ProWash Motor Warranty applies to motor assembly if rodent bite is not present.'
  },

  // IFB
  {
    code: 'Err 01 / E1',
    brand: 'IFB',
    category: 'Washing Machine',
    component: 'Door Lock Assembly',
    symptom: 'Door not closed or microswitch contact resistance high',
    probableCause: 'PTC lock carbonized, door catch bent, wiring connector loose',
    multimeterTest: 'Resistance between pin 1 and 3 of door lock: 800Ω – 1.1kΩ. Pin 2 to 3 should show 0Ω when locked.',
    indiaRiskFactor: 'Voltage surge sparking across bimetal contact points.',
    warrantyStatus: 'NOT_SUPPORTED_BY_KNOWN_RULE',
    warrantyClause: 'Covered within 4-year IFB Comprehensive Warranty; excluded if latch physically forced.'
  },
  {
    code: 'Err 02 / E2',
    brand: 'IFB',
    category: 'Washing Machine',
    component: 'Water Inlet Valve',
    symptom: 'Water level not reached within 6 minutes',
    probableCause: 'Inlet filter choked, water tank overhead pressure insufficient (< 0.3 bar), inlet valve coil open',
    multimeterTest: 'Valve coil resistance: 3.8kΩ – 4.2kΩ. Confirm 230V AC driving voltage from controller.',
    indiaRiskFactor: 'Low overhead gravity tank pressure in 1st/2nd floor independent houses.',
    warrantyStatus: 'NOT_SUPPORTED_BY_KNOWN_RULE',
    warrantyClause: 'Requires technician to verify inlet water pressure requirement (0.3 - 10 bar).'
  }
];

export const ErrorDecrypterModal: React.FC<ErrorDecrypterModalProps> = ({
  brand = 'All',
  onClose,
  onApplyDiagnostic
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string>(brand !== 'All' ? brand : 'All');
  const [selectedEntry, setSelectedEntry] = useState<ErrorCodeEntry | null>(null);

  const filteredEntries = ERROR_DATABASE.filter(item => {
    const matchesBrand = selectedBrand === 'All' || item.brand.toLowerCase() === selectedBrand.toLowerCase();
    const matchesSearch =
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.component.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.symptom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.probableCause.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesBrand && matchesSearch;
  });

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.75)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1100,
      padding: '1rem'
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '1rem',
        maxWidth: '880px',
        width: '100%',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          color: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #334155'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{ fontSize: '1.4rem' }}>⚡</span>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
                WarraFix Decrypt™ — Alphanumeric Error Code Diagnostic
              </h2>
            </div>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>
              Instant OEM fault translation, multimeter test protocols & Indian grid failure analysis
            </p>
          </div>
          <button
            onClick={onClose}
            className="btn btn-secondary"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
          >
            ✕ Close
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div style={{
          padding: '1rem 1.5rem',
          background: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <div style={{ flex: 1, minWidth: '220px' }}>
            <input
              type="text"
              placeholder="Search code (e.g. 4C, 5E, OE, LE, PE, Err 01) or component..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ width: '100%', fontSize: '0.85rem' }}
              autoFocus
            />
          </div>

          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {['All', 'Samsung', 'LG', 'Whirlpool', 'IFB'].map(b => (
              <button
                key={b}
                onClick={() => setSelectedBrand(b)}
                className={`btn ${selectedBrand === b ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.35rem 0.7rem', fontSize: '0.75rem' }}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          flex: 1,
          overflowY: 'auto'
        }}>
          {/* Left Column: Code List */}
          <div style={{
            overflowY: 'auto',
            borderRight: '1px solid #e2e8f0',
            padding: '0.75rem',
            background: '#ffffff'
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.5rem', padding: '0 0.25rem' }}>
              MATCHING ERROR CODES ({filteredEntries.length})
            </div>

            {filteredEntries.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                No error codes found matching "{searchTerm}".
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {filteredEntries.map(item => {
                  const isSelected = selectedEntry?.code === item.code && selectedEntry?.brand === item.brand;
                  return (
                    <div
                      key={`${item.brand}-${item.code}`}
                      onClick={() => setSelectedEntry(item)}
                      style={{
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        border: `1px solid ${isSelected ? '#3b82f6' : '#e2e8f0'}`,
                        background: isSelected ? '#eff6ff' : '#ffffff',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="mono" style={{ fontWeight: 800, fontSize: '0.95rem', color: isSelected ? '#1d4ed8' : '#0f172a' }}>
                          {item.code}
                        </span>
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '0.15rem 0.4rem', borderRadius: '0.25rem' }}>
                          {item.brand}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginTop: '0.25rem' }}>
                        {item.component}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.15rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.symptom}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Deep Diagnostic Inspector */}
          <div style={{
            overflowY: 'auto',
            padding: '1.25rem',
            background: '#f8fafc'
          }}>
            {selectedEntry ? (
              <div>
                {/* Code Header Card */}
                <div style={{
                  background: '#ffffff',
                  padding: '1.25rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <span className="mono" style={{ fontSize: '1.5rem', fontWeight: 900, color: '#1e3a8a' }}>
                          {selectedEntry.code}
                        </span>
                        <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>
                          {selectedEntry.brand} {selectedEntry.category}
                        </span>
                      </div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginTop: '0.35rem' }}>
                        {selectedEntry.component} Fault
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.25rem' }}>
                        <strong>Symptom:</strong> {selectedEntry.symptom}
                      </div>
                    </div>

                    {onApplyDiagnostic && (
                      <button
                        onClick={() => onApplyDiagnostic(selectedEntry.code, selectedEntry.component, selectedEntry.probableCause)}
                        className="btn btn-primary"
                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', whiteSpace: 'nowrap' }}
                      >
                        ✓ Apply to Case
                      </button>
                    )}
                  </div>
                </div>

                {/* Multimeter Test Procedure */}
                <div style={{
                  background: '#ffffff',
                  padding: '1.25rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1rem'
                }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
                    🔬 Multimeter Bench & Terminal Test (Zero-Guess Protocol)
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#1e293b', lineHeight: 1.5, background: '#eff6ff', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #bfdbfe' }}>
                    {selectedEntry.multimeterTest}
                  </div>
                </div>

                {/* India Environmental Stress Factor */}
                <div style={{
                  background: '#ffffff',
                  padding: '1.25rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1rem'
                }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
                    🇮🇳 Bharat Reality & Grid Stress Factor
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#78350f', background: '#fffbeb', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #fde68a' }}>
                    {selectedEntry.indiaRiskFactor}
                  </div>
                </div>

                {/* Warranty Determination */}
                <div style={{
                  background: '#ffffff',
                  padding: '1.25rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #e2e8f0'
                }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
                    ⚖️ Official OEM Warranty Policy Status
                  </div>
                  <div style={{
                    padding: '0.75rem',
                    borderRadius: '0.5rem',
                    background: selectedEntry.warrantyStatus === 'SUPPORTED_BY_EVIDENCE' ? '#f0fdf4' :
                                selectedEntry.warrantyStatus === 'POTENTIAL_COVERAGE' ? '#fffbeb' : '#fef2f2',
                    border: `1px solid ${
                      selectedEntry.warrantyStatus === 'SUPPORTED_BY_EVIDENCE' ? '#bbf7d0' :
                      selectedEntry.warrantyStatus === 'POTENTIAL_COVERAGE' ? '#fde68a' : '#fecaca'
                    }`
                  }}>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.25rem', color: selectedEntry.warrantyStatus === 'SUPPORTED_BY_EVIDENCE' ? '#166534' : selectedEntry.warrantyStatus === 'POTENTIAL_COVERAGE' ? '#92400e' : '#991b1b' }}>
                      Status: {selectedEntry.warrantyStatus.replace(/_/g, ' ')}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#334155' }}>
                      {selectedEntry.warrantyClause}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#94a3b8',
                textAlign: 'center',
                padding: '2rem'
              }}>
                <span style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🔍</span>
                <div style={{ fontSize: '1rem', fontWeight: 600, color: '#475569' }}>
                  Select an Error Code to Inspect
                </div>
                <p style={{ fontSize: '0.8rem', maxWidth: '300px', marginTop: '0.25rem' }}>
                  Choose a diagnostic code from the list to reveal multimeter probe steps, voltage thresholds, and warranty clauses.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
