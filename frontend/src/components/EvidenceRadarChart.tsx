import React from 'react';
import { Radar } from 'lucide-react';
import { AssessmentDocument, CaseDocument, EvidenceDocument, ExtractedFact } from '../lib/types';

interface EvidenceRadarChartProps {
  caseDoc: CaseDocument;
  evidenceList: EvidenceDocument[];
  facts: ExtractedFact[];
  assessment: AssessmentDocument | null;
}

interface AxisScore {
  name: string;
  shortLabel: string;
  key: string;
  score: number;
  weight: number;
  gapAdvice: string;
}

export const EvidenceRadarChart: React.FC<EvidenceRadarChartProps> = ({
  caseDoc,
  evidenceList,
  facts,
  assessment
}) => {
  const hasLabel = evidenceList.some((e) => e.evidenceType === 'LABEL_PHOTO');
  const labelVerified = facts.some((f) => f.fieldName === 'model' && f.humanVerified);
  const labelScore = labelVerified ? 100 : hasLabel ? 78 : facts.length > 0 ? 60 : 35;

  const hasPhysicalPhoto = evidenceList.some(
    (e) => e.evidenceType === 'DEFECT_PHOTO' || e.evidenceType === 'MEASUREMENT_LOG' || e.evidenceType === 'DAMAGE_PHOTO'
  );
  const physicalScore = hasPhysicalPhoto ? 95 : evidenceList.length > 0 ? 65 : 40;

  const hasInvoice = evidenceList.some((e) => e.evidenceType === 'INVOICE' || e.evidenceType === 'WARRANTY_CARD');
  const invoiceVerified = facts.some((f) => f.fieldName === 'purchaseDate' && f.humanVerified);
  const chronologyScore = invoiceVerified ? 100 : hasInvoice ? 85 : caseDoc.device?.purchaseDate ? 60 : 35;

  const envScore =
    assessment?.resultStatus === 'SUPPORTED_BY_EVIDENCE'
      ? 92
      : assessment?.resultStatus === 'NOT_SUPPORTED_BY_KNOWN_RULE'
        ? 75
        : 60;

  const policyScore = assessment && assessment.assessmentItems.length > 0 ? 96 : 45;

  const axes: AxisScore[] = [
    {
      name: 'Label & OCR Verification',
      shortLabel: 'Label OCR',
      key: 'label',
      score: labelScore,
      weight: 0.25,
      gapAdvice: labelVerified ? 'Model & serial locked by technician.' : 'Snap rating plate photo and confirm model token.'
    },
    {
      name: 'Physical Defect Proof',
      shortLabel: 'Defect Proof',
      key: 'defect',
      score: physicalScore,
      weight: 0.20,
      gapAdvice: hasPhysicalPhoto ? 'Defect or multimeter evidence attached.' : 'Attach burnt coil photo or multimeter reading.'
    },
    {
      name: 'Invoice Chronology Chain',
      shortLabel: 'Invoice Chain',
      key: 'invoice',
      score: chronologyScore,
      weight: 0.25,
      gapAdvice: invoiceVerified ? 'GST retail invoice chronology verified.' : 'Upload GST invoice or confirm purchase date.'
    },
    {
      name: 'Grid & Surge Defense',
      shortLabel: 'Surge Defense',
      key: 'surge',
      score: envScore,
      weight: 0.15,
      gapAdvice: 'Verify voltage stabilizer & earth continuity to counter OEM disclaimers.'
    },
    {
      name: 'OEM Policy Grounding',
      shortLabel: 'Policy Clause',
      key: 'policy',
      score: policyScore,
      weight: 0.15,
      gapAdvice: assessment ? 'Bound to official deterministic clause.' : 'Evaluate EasyRules coverage to bind OEM clause.'
    }
  ];

  const overallProbability = Math.round(axes.reduce((acc, curr) => acc + curr.score * curr.weight, 0));

  // Mathematically Safe ViewBox so NO outer label ever clips
  const vbWidth = 420;
  const vbHeight = 326;
  const cx = 210;
  const cy = 172;
  const radius = 94;
  const numAxes = axes.length;

  const getCoordinates = (angle: number, valuePercent: number) => {
    const r = (valuePercent / 100) * radius;
    return {
      x: cx + r * Math.sin(angle),
      y: cy - r * Math.cos(angle)
    };
  };

  const points = axes.map((axis, i) => {
    const angle = (i * 2 * Math.PI) / numAxes;
    return getCoordinates(angle, axis.score);
  });

  const polygonPath = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const levels = [25, 50, 75, 100];

  const statusTone =
    overallProbability >= 80
      ? { bg: 'var(--success-bg)', border: 'var(--success-border)', text: 'var(--success-text)' }
      : overallProbability >= 60
        ? { bg: 'var(--warning-bg)', border: 'var(--warning-border)', text: 'var(--warning-text)' }
        : { bg: 'var(--danger-bg)', border: 'var(--danger-border)', text: 'var(--danger-text)' };

  return (
    <div className="card" style={{ padding: '1.25rem', marginBottom: '1.25rem' }}>
      {/* Card Header */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div className="icon-box icon-box-brand">
            <Radar size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, letterSpacing: '-0.015em' }}>
              Evidence Sufficiency &amp; Adjudication Radar
            </h3>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
              5-Axis OEM claim audit confidence &amp; missing-proof triage
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: statusTone.bg,
            border: `1px solid ${statusTone.border}`,
            padding: '0.45rem 0.9rem',
            borderRadius: '0.6rem'
          }}
        >
          <div style={{ fontSize: '0.68rem', fontWeight: 800, color: statusTone.text, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Claim Readiness
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 900, color: statusTone.text, lineHeight: 1 }}>
            {overallProbability}%
          </div>
        </div>
      </div>

      {/* Responsive Split: SVG Chart + 5-Axis Bars */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '1.25rem',
          alignItems: 'center'
        }}
      >
        {/* Radar SVG Graphic */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: '#f8fafc',
            borderRadius: '0.75rem',
            border: '1px solid var(--border)',
            padding: '0.5rem'
          }}
        >
          <svg
            viewBox={`0 0 ${vbWidth} ${vbHeight}`}
            style={{ width: '100%', maxWidth: '390px', height: 'auto', display: 'block' }}
            role="img"
            aria-label="5-Axis Evidence Radar Chart"
          >
            <defs>
              <radialGradient id="wf-radar-poly" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(59, 130, 246, 0.14)" />
                <stop offset="100%" stopColor="rgba(29, 78, 216, 0.34)" />
              </radialGradient>
            </defs>

            {/* Concentric Rings */}
            {levels.map((lvl) => {
              const ringPoints = axes
                .map((_, i) => {
                  const angle = (i * 2 * Math.PI) / numAxes;
                  const pt = getCoordinates(angle, lvl);
                  return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                })
                .join(' ');

              return (
                <polygon
                  key={lvl}
                  points={ringPoints}
                  fill={lvl === 100 ? '#ffffff' : 'none'}
                  stroke={lvl === 100 ? '#cbd5e1' : '#e2e8f0'}
                  strokeWidth={lvl === 100 ? '1.3' : '1'}
                  strokeDasharray={lvl < 100 ? '3,3' : undefined}
                />
              );
            })}

            {/* Axis Spokes & Mathematically Bounded Labels */}
            {axes.map((axis, i) => {
              const angle = (i * 2 * Math.PI) / numAxes;
              const end = getCoordinates(angle, 100);
              const labelPt = getCoordinates(angle, 118);

              let anchor: 'middle' | 'start' | 'end' = 'middle';
              let dy = 0;
              if (i === 0) {
                anchor = 'middle';
                dy = -10;
              } else if (i === 1) {
                anchor = 'start';
                dy = -2;
              } else if (i === 2) {
                anchor = 'start';
                dy = 6;
              } else if (i === 3) {
                anchor = 'end';
                dy = 6;
              } else {
                anchor = 'end';
                dy = -2;
              }

              return (
                <g key={axis.key}>
                  <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="#cbd5e1" strokeWidth="1" />
                  <text
                    x={labelPt.x}
                    y={labelPt.y + dy}
                    textAnchor={anchor}
                    fontSize="10.5"
                    fontWeight="700"
                    fill="#334155"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {axis.shortLabel}
                  </text>
                  <text
                    x={labelPt.x}
                    y={labelPt.y + dy + 13}
                    textAnchor={anchor}
                    fontSize="9.5"
                    fontWeight="800"
                    fill={axis.score >= 80 ? '#16a34a' : axis.score >= 55 ? '#d97706' : '#dc2626'}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {axis.score}%
                  </text>
                </g>
              );
            })}

            {/* Data Polygon */}
            <polygon points={polygonPath} fill="url(#wf-radar-poly)" stroke="#1d4ed8" strokeWidth="2.4" strokeLinejoin="round" />

            {/* Vertex Dots */}
            {points.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r="4.5"
                fill="#1d4ed8"
                stroke="#ffffff"
                strokeWidth="1.8"
              />
            ))}
          </svg>
        </div>

        {/* Right: 5-Axis Audit Bars */}
        <div>
          <div
            style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '0.55rem'
            }}
          >
            5-Axis Sufficiency Breakdown
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {axes.map((axis) => (
              <div
                key={axis.key}
                style={{
                  padding: '0.58rem 0.8rem',
                  background: '#f8fafc',
                  borderRadius: '0.5rem',
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {axis.name}
                  </span>
                  <span
                    className="mono tabular-nums"
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      color: axis.score >= 80 ? 'var(--success)' : axis.score >= 55 ? 'var(--warning)' : 'var(--danger)'
                    }}
                  >
                    {axis.score}/100
                  </span>
                </div>
                <div
                  style={{
                    height: 5,
                    background: '#e2e8f0',
                    borderRadius: 9999,
                    margin: '0.35rem 0',
                    overflow: 'hidden'
                  }}
                >
                  <div
                    style={{
                      width: `${axis.score}%`,
                      height: '100%',
                      borderRadius: 9999,
                      background:
                        axis.score >= 80
                          ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                          : axis.score >= 55
                            ? 'linear-gradient(90deg, #fbbf24, #d97706)'
                            : 'linear-gradient(90deg, #f87171, #dc2626)',
                      transition: 'width 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)'
                    }}
                  />
                </div>
                <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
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
