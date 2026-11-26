import React, { useState } from 'react';
import { Check, Cpu, MapPin, Radio, Scale } from 'lucide-react';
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
  shortLabel: string;
  codeTag: string;
  name: string;
  type: string;
  x: number;
  y: number;
  description: string;
  commonFaults: string;
  indiaRisk: string;
  warrantyClause: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  washing_machine: 'Washing Machine Assembly',
  refrigerator: 'Refrigeration Cooling Circuit',
  air_conditioner: 'Split Inverter HVAC Architecture',
  microwave: 'Magnetron & Cavity Subsystem'
};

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
      id: 'pcb',
      shortLabel: 'Main PCB',
      codeTag: 'PCB',
      name: 'Inverter Main Control Board (PCB)',
      type: 'Power & Logic',
      x: 220,
      y: 58,
      description: 'Central microcontroller board with IPM (Intelligent Power Module) inverter drive.',
      commonFaults: 'Blown varistor, blown IPM IGBT, display glitching, communication error.',
      indiaRisk: 'Voltage fluctuations (140V–300V) & monsoon humidity causing unsealed connector arc.',
      warrantyClause: 'Stabilizer-Free Operation Clause (Check surge limits 100V–300V).'
    },
    {
      id: 'water_valve',
      shortLabel: 'Inlet Valve',
      codeTag: 'VLV',
      name: 'Water Inlet Solenoid Valve',
      type: 'Hydraulic Intake',
      x: 95,
      y: 95,
      description: 'Dual solenoid cold/hot water inlet valve with internal fine strainer mesh.',
      commonFaults: 'Slow water intake (4C error), continuous dripping, solenoid coil open.',
      indiaRisk: 'Red silt and borewell sediment clogging input mesh within 6 months.',
      warrantyClause: 'Consumable filter mesh excluded; solenoid coil covered under 24-mo comprehensive.'
    },
    {
      id: 'door_lock',
      shortLabel: 'Door Lock',
      codeTag: 'LCK',
      name: 'Safety Door Latch / Interlock',
      type: 'Safety Interlock',
      x: 345,
      y: 95,
      description: 'PTC thermistor bimetal door lock with microswitch feedback.',
      commonFaults: 'Door refuses to unlock after cycle, dE error, broken plastic latch hook.',
      indiaRisk: 'Forceful door opening during unexpected power cuts snapping latch hook.',
      warrantyClause: 'Physical plastic breakage typically excluded; internal switch covered.'
    },
    {
      id: 'drum',
      shortLabel: 'Spider Drum',
      codeTag: 'DRM',
      name: 'Stainless Drum & Suspension Tub',
      type: 'Mechanical Agitation',
      x: 220,
      y: 152,
      description: 'Stainless steel inner drum with spider flange and outer damper suspension rods.',
      commonFaults: 'Corroded spider bracket, unbalance error (UB), tub knocking during spin.',
      indiaRisk: 'High-TDS borewell water hard-water scaling corroding aluminum spider flange.',
      warrantyClause: 'Clause 2.4 (Drum Structure & Suspension Warranty — 36 Months).'
    },
    {
      id: 'motor',
      shortLabel: 'Drive Motor',
      codeTag: 'MTR',
      name: 'Digital Inverter Motor / Direct Drive',
      type: 'Drive Subsystem',
      x: 220,
      y: 238,
      description: 'Brushless DC motor / stator assembly with electronic commutation and Hall sensor.',
      commonFaults: 'Hall sensor malfunction, grinding bearing noise, stator coil open circuit.',
      indiaRisk: 'Bearing friction under heavy wet-load strain or dust ingress at floor level.',
      warrantyClause: '10-Year OEM Limited Inverter Motor Warranty (Parts Only, Clause 3.1.b).'
    },
    {
      id: 'drain_pump',
      shortLabel: 'Drain Pump',
      codeTag: 'PMP',
      name: 'Drain Pump & Filter Assembly',
      type: 'Hydraulic Discharge',
      x: 345,
      y: 238,
      description: 'Synchronous magnetic drain pump with integrated coin/lint trap chamber.',
      commonFaults: 'Impeller jammed by debris, coil burnout, pump harness overheating.',
      indiaRisk: 'Active BIS Safety Bulletin applies to unsealed harness connector moisture ingress.',
      warrantyClause: 'Standard 24-Month Comprehensive Term + BIS Retrofit Coverage.'
    }
  ];

  const getNodeStatus = (nodeId: string) => {
    if (recall && recall.matchedNotices && recall.matchedNotices.length > 0) {
      if (nodeId === 'drain_pump' || nodeId === 'pcb') {
        return { status: 'RECALL_ACTIVE', color: '#ef4444', label: 'ACTIVE BIS NOTICE' };
      }
    }
    if (assessment && assessment.assessmentItems) {
      const match = assessment.assessmentItems.find((i) => i.component.toLowerCase() === nodeId.toLowerCase());
      if (match) {
        if (match.status === 'SUPPORTED_BY_EVIDENCE') {
          return { status: 'SUPPORTED', color: '#22c55e', label: 'PARTS COVERED' };
        } else if (match.status === 'POTENTIAL_COVERAGE') {
          return { status: 'POTENTIAL', color: '#f59e0b', label: 'POTENTIAL COVERAGE' };
        }
        return { status: 'NOT_SUPPORTED', color: '#94a3b8', label: 'TERM EXPIRED / LABOUR' };
      }
    }
    if (nodeId === activeComponent) {
      return { status: 'ACTIVE_INSPECTION', color: '#3b82f6', label: 'INSPECTION FOCUS' };
    }
    return { status: 'NORMAL', color: '#64748b', label: 'NOMINAL' };
  };

  const selectedNode = components.find((c) => c.id === activeComponent) || components[4];
  const selectedStatus = getNodeStatus(selectedNode.id);

  return (
    <div
      style={{
        background: 'linear-gradient(145deg, #091124 0%, #0f1d38 100%)',
        borderRadius: '0.85rem',
        border: '1px solid rgba(59, 130, 246, 0.3)',
        boxShadow: '0 10px 30px rgba(2, 6, 23, 0.25)',
        color: '#ffffff',
        padding: '1.25rem',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Blueprint Precision Dot Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(96, 165, 250, 0.16) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          pointerEvents: 'none',
          opacity: 0.65
        }}
      />

      {/* HUD Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1rem',
          position: 'relative',
          zIndex: 5
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                background: 'rgba(59, 130, 246, 0.22)',
                border: '1px solid rgba(96, 165, 250, 0.5)',
                color: '#93c5fd',
                fontSize: '0.66rem',
                fontWeight: 800,
                padding: '0.18rem 0.52rem',
                borderRadius: 4,
                letterSpacing: '0.07em'
              }}
            >
              <Radio size={11} />
              DIGITAL TWIN HUD
            </span>
            <span style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
              {brand} • <strong style={{ color: '#e2e8f0' }}>{CATEGORY_LABELS[category] || 'Appliance Architecture'}</strong>
            </span>
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc', marginTop: '0.28rem', margin: 0 }}>
            Interactive Subsystem Topology &amp; Fault Map
          </h3>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            fontSize: '0.73rem',
            fontWeight: 600,
            color: '#bfdbfe',
            background: 'rgba(30, 58, 138, 0.45)',
            padding: '0.32rem 0.72rem',
            borderRadius: 9999,
            border: '1px solid rgba(96, 165, 250, 0.32)',
            whiteSpace: 'nowrap'
          }}
        >
          <Cpu size={13} />
          Select node to inspect clause
        </div>
      </div>

      {/* Main Split: Schematic Diagram + Inspector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '1.15rem',
          position: 'relative',
          zIndex: 5,
          alignItems: 'stretch'
        }}
      >
        {/* Left: Non-Overlapping Schematic SVG */}
        <div
          style={{
            background: 'rgba(9, 15, 30, 0.65)',
            borderRadius: '0.7rem',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            padding: '0.85rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <svg
            viewBox="0 0 440 306"
            style={{ width: '100%', maxWidth: '450px', height: 'auto', display: 'block' }}
            role="img"
            aria-label="Appliance subsystem schematic topology"
          >
            <defs>
              <filter id="wf-node-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Outer Appliance Wireframe */}
            <rect
              x="44"
              y="14"
              width="352"
              height="274"
              rx="14"
              fill="rgba(15, 23, 42, 0.4)"
              stroke="rgba(148, 163, 184, 0.25)"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />

            {/* Top Control Panel & Lower Service Bay Dividers */}
            <line x1="54" y1="80" x2="386" y2="80" stroke="rgba(148, 163, 184, 0.14)" strokeWidth="1" />
            <line x1="54" y1="200" x2="386" y2="200" stroke="rgba(148, 163, 184, 0.14)" strokeWidth="1" />

            {/* Subtle Drum Silhouette Ring Behind Center */}
            <circle
              cx="220"
              cy="152"
              r="46"
              fill="none"
              stroke="rgba(59, 130, 246, 0.12)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />

            {/* Bus Traces */}
            <path d="M 220 58 L 220 152 L 220 238" stroke="rgba(59, 130, 246, 0.45)" strokeWidth="2" strokeDasharray="4 3" />
            <path d="M 220 58 L 95 95" stroke="rgba(59, 130, 246, 0.35)" strokeWidth="1.6" />
            <path d="M 220 58 L 345 95" stroke="rgba(59, 130, 246, 0.35)" strokeWidth="1.6" />
            <path d="M 220 152 L 345 238" stroke="rgba(59, 130, 246, 0.35)" strokeWidth="1.6" />

            {/* Subsystem Nodes */}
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
                  {(isSelected || isHovered) && (
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r="25"
                      fill="none"
                      stroke={info.color}
                      strokeWidth="2"
                      opacity="0.85"
                      filter="url(#wf-node-glow)"
                    />
                  )}

                  <circle
                    cx={c.x}
                    cy={c.y}
                    r="17"
                    fill={isSelected ? info.color : '#16223b'}
                    stroke={info.color}
                    strokeWidth="2.4"
                  />

                  <text
                    x={c.x}
                    y={c.y + 3.5}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="8.8"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {c.codeTag}
                  </text>

                  {/* Crisp Pill Label Background + Text */}
                  <rect
                    x={c.x - 36}
                    y={c.y + 21}
                    width="72"
                    height="15"
                    rx="4"
                    fill={isSelected ? 'rgba(37, 99, 235, 0.35)' : 'rgba(15, 23, 42, 0.85)'}
                    stroke={isSelected ? 'rgba(96, 165, 250, 0.5)' : 'rgba(148, 163, 184, 0.2)'}
                    strokeWidth="0.75"
                  />
                  <text
                    x={c.x}
                    y={c.y + 31.2}
                    textAnchor="middle"
                    fill={isSelected ? '#bfdbfe' : '#e2e8f0'}
                    fontSize="8.5"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {c.shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Compact Legend */}
          <div style={{ display: 'flex', gap: '0.9rem', fontSize: '0.7rem', marginTop: '0.45rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem', color: '#86efac', fontWeight: 600 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} /> Parts Covered
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem', color: '#fca5a5', fontWeight: 600 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} /> Safety Notice
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem', color: '#93c5fd', fontWeight: 600 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6' }} /> Inspection Focus
            </span>
          </div>
        </div>

        {/* Right: Component Clause Inspector */}
        <div
          style={{
            background: 'rgba(12, 20, 38, 0.88)',
            borderRadius: '0.7rem',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            padding: '1.05rem 1.15rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '0.85rem'
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
              <div>
                <div
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: selectedStatus.color,
                    letterSpacing: '0.06em'
                  }}
                >
                  {selectedNode.type}
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff', margin: '0.1rem 0 0 0' }}>
                  {selectedNode.name}
                </h4>
              </div>

              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: `1px solid ${selectedStatus.color}`,
                  color: selectedStatus.color,
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  padding: '0.2rem 0.55rem',
                  borderRadius: 4,
                  whiteSpace: 'nowrap'
                }}
              >
                {selectedStatus.label}
              </span>
            </div>

            <p style={{ fontSize: '0.81rem', color: '#cbd5e1', lineHeight: 1.5, marginBottom: '0.8rem' }}>
              {selectedNode.description}
            </p>

            {/* India Grid Stress Box */}
            <div
              style={{
                background: 'rgba(234, 179, 8, 0.1)',
                borderLeft: '3px solid #eab308',
                padding: '0.6rem 0.8rem',
                borderRadius: '0 0.45rem 0.45rem 0',
                marginBottom: '0.7rem',
                fontSize: '0.76rem',
                color: '#fef08a'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, marginBottom: '0.15rem' }}>
                <MapPin size={13} />
                India Grid &amp; Environmental Risk
              </div>
              <div style={{ color: '#fde68a', lineHeight: 1.45 }}>{selectedNode.indiaRisk}</div>
            </div>

            {/* Policy Clause Callout */}
            <div
              style={{
                background: 'rgba(37, 99, 235, 0.14)',
                border: '1px solid rgba(59, 130, 246, 0.28)',
                padding: '0.6rem 0.8rem',
                borderRadius: '0.45rem',
                fontSize: '0.76rem',
                color: '#dbeafe'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, color: '#93c5fd', marginBottom: '0.15rem' }}>
                <Scale size={13} />
                Governing Policy Clause
              </div>
              <div style={{ lineHeight: 1.45 }}>{selectedNode.warrantyClause}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectComponent(selectedNode.id)}
            className="btn btn-primary btn-sm"
            style={{ width: '100%' }}
          >
            <Check size={14} strokeWidth={2.5} />
            Active Focus: {selectedNode.shortLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
