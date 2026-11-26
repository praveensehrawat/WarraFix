import React, { useState } from 'react';
import { AssessmentDocument, RecallCheckResult } from '../lib/types';

interface ApplianceTopologyHUDProps {
  brand?: string;
  category?: string;
  activeComponent?: string;
  assessment?: AssessmentDocument | null;
  recall?: RecallCheckResult | null;
  onSelectComponent: (component: string) => void;
}

interface ComponentNode {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  description: string;
  commonFaults: string;
  indiaRisk: string;
  warrantyClause: string;
}

export const ApplianceTopologyHUD: React.FC<ApplianceTopologyHUDProps> = ({
  brand = 'Samsung',
  category = 'washing_machine',
  activeComponent = 'motor',
  assessment,
  recall,
  onSelectComponent
}) => {
  const [hoveredNode, setHoveredNode] = useState<ComponentNode | null>(null);

  const components: ComponentNode[] = [
    {
      id: 'motor',
      name: 'Digital Inverter Motor / Direct Drive',
      type: 'Drive Subsystem',
      x: 200,
      y: 220,
      description: 'Brushless DC motor / stator assembly with electronic commutation.',
      commonFaults: 'Hall sensor malfunction, grinding bearing noise, stator coil open circuit.',
      indiaRisk: 'Borewell calcium buildup causing bearing friction or excessive rotor drag.',
      warrantyClause: '10-Year to 20-Year OEM Limited Inverter Motor Warranty (Parts Only).'
    },
    {
      id: 'pcb',
      name: 'Inverter Main Control Board (PCB)',
      type: 'Power & Logic',
      x: 200,
      y: 60,
      description: 'Central microcontroller board with IPM (Intelligent Power Module) inverter drive.',
      commonFaults: 'Blown varistor, blown IPM IGBT, display glitching, communication error.',
      indiaRisk: 'Voltage fluctuations (140V-300V) & monsoon humidity causing unsealed connector arc.',
      warrantyClause: 'Stabilizer-Free Operation Clause (Check surge limits 100V-300V).'
    },
    {
      id: 'drain_pump',
      name: 'Drain Pump & Filter Assembly',
      type: 'Hydraulic Discharge',
      x: 320,
      y: 240,
      description: 'Synchronous magnetic drain pump with lint filter trap.',
      commonFaults: 'Impeller jammed by debris, coil burnout, water leakage.',
      indiaRisk: 'Active BIS Safety Campaign Bulletin for unsealed harness connector moisture ingress.',
      warrantyClause: 'Standard 24-Month Comprehensive Subsystem Term.'
    },
    {
      id: 'drum',
      name: 'Diamond Drum & Suspension Tub',
      type: 'Mechanical Agitation',
      x: 200,
      y: 140,
      description: 'Stainless steel inner drum with spider flange and outer suspension rods.',
      commonFaults: 'Broken spider bracket, unbalance error (UB), tub banging during spin.',
      indiaRisk: 'High TDS borewell water hard water scaling corroding aluminum spider flange.',
      warrantyClause: 'Clause 2.4 (Diamond Drum Structure Warranty - 36 Months).'
    },
    {
      id: 'water_valve',
      name: 'Water Inlet Solenoid Valve',
      type: 'Hydraulic Intake',
      x: 80,
      y: 80,
      description: 'Dual solenoid cold/hot water inlet valve with internal mesh filter.',
      commonFaults: 'Slow water intake (4C error), continuous dripping, solenoid coil open.',
      indiaRisk: 'Red silt and borewell sediment clogging input mesh within 6 months.',
      warrantyClause: 'Consumable filter mesh excluded; solenoid coil covered under 24-mo comprehensive.'
    },
    {
      id: 'door_lock',
      name: 'Safety Door Latch / Interlock',
      type: 'Safety Interlock',
      x: 320,
      y: 110,
      description: 'PTC thermistor bimetal door lock with microswitch feedback.',
      commonFaults: 'Door won\'t open after cycle, dE error, broken plastic latch hook.',
      indiaRisk: 'Forceful opening by customer during power cut causing snapped latch.',
      warrantyClause: 'Physical plastic breakage typically excluded; internal switch covered.'
    }
  ];

  const getNodeStatus = (nodeId: string) => {
    // Check if recall matches this component
    if (recall && recall.matchedNotices && recall.matchedNotices.length > 0) {
      if (nodeId === 'drain_pump' || nodeId === 'pcb') {
        return { status: 'RECALL_ACTIVE', color: '#ef4444', label: 'ACTIVE BIS NOTICE' };
      }
    }
    // Check assessment items
    if (assessment && assessment.assessmentItems) {
      const match = assessment.assessmentItems.find(i => i.component.toLowerCase() === nodeId.toLowerCase());
      if (match) {
        if (match.status === 'SUPPORTED_BY_EVIDENCE') {
          return { status: 'SUPPORTED', color: '#22c55e', label: 'PARTS COVERED' };
        } else if (match.status === 'POTENTIAL_COVERAGE') {
          return { status: 'POTENTIAL', color: '#eab308', label: 'POTENTIAL COVERAGE' };
        } else {
          return { status: 'NOT_SUPPORTED', color: '#64748b', label: 'LABOUR ONLY / EXPIRED' };
        }
      }
    }
    if (nodeId === activeComponent) {
      return { status: 'ACTIVE_INSPECTION', color: '#3b82f6', label: 'CURRENT DEFECT' };
    }
    return { status: 'NORMAL', color: '#94a3b8', label: 'OPERATIONAL' };
  };

  const selectedNode = components.find(c => c.id === activeComponent) || components[0];

  return (
    <div style={{
      background: 'linear-gradient(145deg, #0b1329 0%, #111e38 100%)',
      borderRadius: '0.85rem',
      border: '1px solid rgba(59, 130, 246, 0.3)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)',
      color: '#ffffff',
      padding: '1.25rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Cyber Grid Background */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `radial-gradient(rgba(59, 130, 246, 0.15) 1px, transparent 1px)`,
        backgroundSize: '20px 20px',
        pointerEvents: 'none',
        opacity: 0.7
      }} />

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', position: 'relative', zIndex: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{
              background: 'rgba(59, 130, 246, 0.25)',
              border: '1px solid #3b82f6',
              color: '#60a5fa',
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '0.15rem 0.5rem',
              borderRadius: 4,
              letterSpacing: '0.08em'
            }}>
              RADAR LENS • 3D DIGITAL TWIN
            </span>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Topology: <strong>{brand} Top-Load / Inverter System</strong>
            </span>
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc', marginTop: '0.2rem', margin: 0 }}>
            Interactive Appliance Topology HUD
          </h3>
        </div>

        <div style={{ fontSize: '0.75rem', color: '#93c5fd', background: 'rgba(30, 58, 138, 0.5)', padding: '0.3rem 0.7rem', borderRadius: 9999, border: '1px solid rgba(96, 165, 250, 0.3)' }}>
          Click component to isolate policy rules
        </div>
      </div>

      {/* Main Grid: SVG Diagram + Component Inspector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', position: 'relative', zIndex: 10 }}>
        
        {/* Interactive SVG Diagram */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.65)',
          borderRadius: '0.65rem',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <svg viewBox="0 0 400 300" style={{ width: '100%', height: 'auto', maxHeight: 260 }}>
            <defs>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Appliance Outer Chassis Outline */}
            <rect x="50" y="20" width="300" height="260" rx="12" fill="none" stroke="rgba(148, 163, 184, 0.25)" strokeWidth="2" strokeDasharray="4 4" />
            <path d="M 60 50 L 340 50" stroke="rgba(148, 163, 184, 0.15)" strokeWidth="1" />
            <path d="M 60 190 L 340 190" stroke="rgba(148, 163, 184, 0.15)" strokeWidth="1" />

            {/* Connection traces / wiring lines */}
            <path d="M 200 60 L 200 140 L 200 220" stroke="rgba(59, 130, 246, 0.4)" strokeWidth="2" strokeDasharray="3 3" />
            <path d="M 200 60 L 80 80" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1.5" />
            <path d="M 200 60 L 320 110" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1.5" />
            <path d="M 200 140 L 320 240" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1.5" />

            {/* Component Nodes */}
            {components.map((c) => {
              const info = getNodeStatus(c.id);
              const isSelected = c.id === activeComponent;
              const isHovered = hoveredNode?.id === c.id;

              return (
                <g
                  key={c.id}
                  onClick={() => onSelectComponent(c.id)}
                  onMouseEnter={() => setHoveredNode(c)}
                  onMouseLeave={() => setHoveredNode(null)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Outer pulse aura */}
                  {(isSelected || isHovered) && (
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r="26"
                      fill="none"
                      stroke={info.color}
                      strokeWidth="2"
                      opacity="0.8"
                      filter="url(#glow)"
                    />
                  )}

                  {/* Main Node Circle */}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r="18"
                    fill={isSelected ? info.color : '#1e293b'}
                    stroke={info.color}
                    strokeWidth="2.5"
                  />

                  {/* Icon / Abbreviation */}
                  <text
                    x={c.x}
                    y={c.y + 4}
                    textAnchor="middle"
                    fill={isSelected ? '#ffffff' : '#f1f5f9'}
                    fontSize="9"
                    fontWeight="800"
                    fontFamily="monospace"
                  >
                    {c.id.substring(0, 3).toUpperCase()}
                  </text>

                  {/* Component Label Text */}
                  <text
                    x={c.x}
                    y={c.y + 28}
                    textAnchor="middle"
                    fill={isSelected ? '#60a5fa' : '#cbd5e1'}
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    {c.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>

          <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.7rem', marginTop: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#4ade80' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} /> Covered
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#f87171' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} /> Active Safety Bulletin
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#60a5fa' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6' }} /> Selected
            </span>
          </div>
        </div>

        {/* Selected Component Inspector Panel */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.85)',
          borderRadius: '0.65rem',
          border: '1px solid rgba(59, 130, 246, 0.35)',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div>
                <span style={{
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: getNodeStatus(selectedNode.id).color,
                  letterSpacing: '0.05em'
                }}>
                  {selectedNode.type}
                </span>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                  {selectedNode.name}
                </h4>
              </div>
              <span style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: `1px solid ${getNodeStatus(selectedNode.id).color}`,
                color: getNodeStatus(selectedNode.id).color,
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '0.2rem 0.5rem',
                borderRadius: 4
              }}>
                {getNodeStatus(selectedNode.id).label}
              </span>
            </div>

            <p style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.5, marginBottom: '0.75rem' }}>
              {selectedNode.description}
            </p>

            {/* India Risk Callout */}
            <div style={{
              background: 'rgba(234, 179, 8, 0.1)',
              borderLeft: '3px solid #eab308',
              padding: '0.5rem 0.75rem',
              borderRadius: '0 0.35rem 0.35rem 0',
              marginBottom: '0.75rem',
              fontSize: '0.75rem',
              color: '#fef08a'
            }}>
              <strong>🇮🇳 India Grid / Environmental Factor:</strong>
              <div>{selectedNode.indiaRisk}</div>
            </div>

            {/* Warranty Clause Quote */}
            <div style={{
              background: 'rgba(37, 99, 235, 0.12)',
              border: '1px solid rgba(59, 130, 246, 0.25)',
              padding: '0.5rem 0.75rem',
              borderRadius: '0.35rem',
              fontSize: '0.75rem',
              color: '#bfdbfe'
            }}>
              <div style={{ fontWeight: 700, color: '#60a5fa' }}>Governing Policy Clause:</div>
              <div>{selectedNode.warrantyClause}</div>
            </div>
          </div>

          <div style={{ marginTop: '0.85rem', display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => onSelectComponent(selectedNode.id)}
              className="btn btn-primary"
              style={{
                flex: 1,
                fontSize: '0.75rem',
                fontWeight: 700,
                background: '#2563eb',
                padding: '0.45rem',
                border: 'none'
              }}
            >
              ✓ Set Active Inspection Focus
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
