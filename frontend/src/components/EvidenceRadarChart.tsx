import React from 'react';
import { AssessmentDocument, CaseDocument, EvidenceDocument, ExtractedFact } from '../lib/types';

interface EvidenceRadarChartProps {
  caseDoc: CaseDocument;
  evidenceList: EvidenceDocument[];
  facts: ExtractedFact[];
  assessment: AssessmentDocument | null;
}

interface AxisScore {
  name: string;
  key: string;
  score: number; // 0 - 100
  weight: number;
  description: string;
  gapAdvice: string;
}

export const EvidenceRadarChart: React.FC<EvidenceRadarChartProps> = ({
  caseDoc,
  evidenceList,
  facts,
  assessment
}) => {
  // Compute 5-Axis Scores dynamically from actual case data
  const hasLabel = evidenceList.some(e => e.evidenceType === 'LABEL_PHOTO');
  const labelVerified = facts.some(f => f.fieldName === 'model' && f.humanVerified);
  const labelScore = labelVerified ? 100 : hasLabel ? 75 : facts.length > 0 ? 60 : 30;

  const hasPhysicalPhoto = evidenceList.some(e => e.evidenceType === 'DEFECT_PHOTO' || e.evidenceType === 'MEASUREMENT_LOG');
  const physicalScore = hasPhysicalPhoto ? 95 : evidenceList.length > 1 ? 70 : 40;

  const hasInvoice = evidenceList.some(e => e.evidenceType === 'INVOICE');
  const invoiceVerified = facts.some(f => f.fieldName === 'purchaseDate' && f.humanVerified);
  const chronologyScore = invoiceVerified ? 100 : hasInvoice ? 85 : caseDoc.device?.modelNormalized ? 55 : 35;

  // Environmental stress defense (power surge / water / rodent)
  const envScore = assessment?.resultStatus === 'SUPPORTED_BY_EVIDENCE' ? 90 : 65;

  // OEM Policy Clause grounding
  const policyScore = assessment && assessment.assessmentItems.length > 0 ? 95 : 45;

  const axes: AxisScore[] = [
    {
      name: 'Label & OCR Verification',
      key: 'label',
      score: labelScore,
      weight: 0.25,
      description: 'Model & Serial Rating Plate scan quality and technician lock',
      gapAdvice: labelVerified ? 'Verified by technician.' : 'Confirm normalized model on rating plate.'
    },
    {
      name: 'Physical Defect Proof',
      key: 'defect',
      score: physicalScore,
      weight: 0.20,
      description: 'Photographic evidence of burnt coil, leakage, or multimeter log',
      gapAdvice: hasPhysicalPhoto ? 'Component photograph attached.' : 'Upload multimeter resistance photo or coil inspection image.'
    },
    {
      name: 'Invoice Chronology Chain',
      key: 'invoice',
      score: chronologyScore,
      weight: 0.25,
      description: 'Customer purchase invoice, dealer stamp, or serial manufacture date',
      gapAdvice: invoiceVerified ? 'Retail invoice chain verified.' : 'Request customer invoice or upload warranty registration card.'
    },
    {
      name: 'Grid & Surge Defense',
      key: 'surge',
      score: envScore,
      weight: 0.15,
      description: 'Exclusion mitigation against grid voltage fluctuation and hard water scale',
      gapAdvice: 'Verify voltage stabilizer presence to counter OEM surge disclaimer.'
    },
    {
      name: 'OEM Policy Grounding',
      key: 'policy',
      score: policyScore,
      weight: 0.15,
      description: 'Deterministic clause citation in official OEM warranty terms',
      gapAdvice: assessment ? 'Clause cited in official OEM terms.' : 'Run coverage rules engine to bind clause.'
    }
  ];

  // Overall Claim Adjudication Probability
  const overallProbability = Math.round(
    axes.reduce((acc, curr) => acc + curr.score * curr.weight, 0)
  );

  // SVG Radar Geometry Calculations
  const size = 320;
  const center = size / 2;
  const radius = size * 0.38;
  const numAxes = axes.length;

  const getCoordinates = (angle: number, value: number) => {
    const r = (value / 100) * radius;
    const x = center + r * Math.sin(angle);
    const y = center - r * Math.cos(angle);
    return { x, y };
  };

  const points = axes.map((axis, i) => {
    const angle = (i * 2 * Math.PI) / numAxes;
    return getCoordinates(angle, axis.score);
  });

  const polygonPath = points.map(p => `${p.x},${p.y}`).join(' ');

  // Ring levels
  const levels = [25, 50, 75, 100];

  return (
    <div className="card" style={{ padding: '1.25rem', marginBottom: '1.25rem', background: '#ffffff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: '#eff6ff',
              color: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #bfdbfe'
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
                <path d="M2 12h20"/>
              </svg>
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.01em' }}>
                AI Claim Adjudication & Confidence Spider HUD
              </h3>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.1rem' }}>
                Multi-axis evidence sufficiency & OEM service desk approval probability
              </div>
            </div>
          </div>
        </div>

        {/* Probability Gauge */}
        <div style={{
          textAlign: 'right',
          background: overallProbability >= 80 ? '#f0fdf4' : overallProbability >= 60 ? '#fffbeb' : '#fef2f2',
          border: `1px solid ${overallProbability >= 80 ? '#bbf7d0' : overallProbability >= 60 ? '#fde68a' : '#fecaca'}`,
          padding: '0.45rem 0.9rem',
          borderRadius: '0.6rem'
        }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            Approval Probability
          </div>
          <div style={{
            fontSize: '1.35rem',
            fontWeight: 900,
            color: overallProbability >= 80 ? '#16a34a' : overallProbability >= 60 ? '#d97706' : '#dc2626'
          }}>
            {overallProbability}%
          </div>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.5rem',
        alignItems: 'center'
      }}>
        {/* SVG Radar Visualizer */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
            {/* Concentric Polygons */}
            {levels.map((lvl) => {
              const ringPoints = axes.map((_, i) => {
                const angle = (i * 2 * Math.PI) / numAxes;
                const { x, y } = getCoordinates(angle, lvl);
                return `${x},${y}`;
              }).join(' ');

              return (
                <polygon
                  key={lvl}
                  points={ringPoints}
                  fill={lvl === 100 ? '#f8fafc' : 'none'}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                  strokeDasharray={lvl < 100 ? '2,2' : undefined}
                />
              );
            })}

            {/* Axis Lines & Labels */}
            {axes.map((axis, i) => {
              const angle = (i * 2 * Math.PI) / numAxes;
              const { x, y } = getCoordinates(angle, 100);
              const labelPos = getCoordinates(angle, 118);

              return (
                <g key={axis.key}>
                  <line
                    x1={center}
                    y1={center}
                    x2={x}
                    y2={y}
                    stroke="#cbd5e1"
                    strokeWidth="1"
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill="#475569"
                  >
                    {axis.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}

            {/* Filled Evidence Polygon */}
            <polygon
              points={polygonPath}
              fill="rgba(59, 130, 246, 0.25)"
              stroke="#2563eb"
              strokeWidth="2.5"
            />

            {/* Corner Markers */}
            {points.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r="4.5"
                fill="#1e40af"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>

        {/* Axis Breakdown & Actionable Guidance */}
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            5-Axis Evidence Sufficiency Audit:
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {axes.map(axis => (
              <div
                key={axis.key}
                style={{
                  padding: '0.5rem 0.75rem',
                  background: '#f8fafc',
                  borderRadius: '0.4rem',
                  border: '1px solid #e2e8f0'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>
                    {axis.name}
                  </span>
                  <span className="mono" style={{
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    color: axis.score >= 80 ? '#16a34a' : axis.score >= 50 ? '#d97706' : '#dc2626'
                  }}>
                    {axis.score}/100
                  </span>
                </div>
                {/* Progress bar */}
                <div style={{
                  height: '4px',
                  background: '#e2e8f0',
                  borderRadius: '2px',
                  margin: '0.3rem 0',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${axis.score}%`,
                    height: '100%',
                    background: axis.score >= 80 ? '#22c55e' : axis.score >= 50 ? '#f59e0b' : '#ef4444',
                    transition: 'width 0.4s ease'
                  }} />
                </div>
                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                  {axis.gapAdvice}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
