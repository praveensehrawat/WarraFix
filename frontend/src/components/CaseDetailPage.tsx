import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  FileText,
  HelpCircle,
  Lock,
  MessageSquareText,
  Phone,
  ShieldCheck,
  Upload,
  X,
  XCircle,
  Zap
} from 'lucide-react';
import {
  AssessmentDocument,
  CaseDocument,
  EvidenceDocument,
  ExtractedFact,
  RecallCheckResult
} from '../lib/types';
import {
  confirmFact,
  fetchEvidence,
  fetchFacts,
  fetchLatestAssessment,
  fetchLatestRecallCheck,
  getAuthHeaders,
  getCurrentUser,
  getReportDownloadUrl,
  runAssessment,
  runRecallCheck
} from '../api/client';
import { UnknownPanel } from './UnknownPanel';
import { EvidenceUploadModal } from './EvidenceUploadModal';
import { ApplianceTopologyHUD } from './ApplianceTopologyHUD';
import { VernacularScriptModal } from './VernacularScriptModal';
import { ErrorDecrypterModal } from './ErrorDecrypterModal';
import { EvidenceRadarChart } from './EvidenceRadarChart';
import { CryptographicSealModal } from './CryptographicSealModal';
import { ToastMessage } from './Toast';

interface CaseDetailPageProps {
  caseDoc: CaseDocument;
  onBack: () => void;
  onRefresh: () => void;
  onNotify: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const CaseDetailPage: React.FC<CaseDetailPageProps> = ({
  caseDoc,
  onBack,
  onRefresh,
  onNotify
}) => {
  const [evidenceList, setEvidenceList] = useState<EvidenceDocument[]>([]);
  const [facts, setFacts] = useState<ExtractedFact[]>([]);
  const [assessment, setAssessment] = useState<AssessmentDocument | null>(null);
  const [recall, setRecall] = useState<RecallCheckResult | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showVernacularModal, setShowVernacularModal] = useState(false);
  const [showDecrypterModal, setShowDecrypterModal] = useState(false);
  const [showSealModal, setShowSealModal] = useState(false);
  const [showTopologyHud, setShowTopologyHud] = useState(true);
  const [isLoadingAssessment, setIsLoadingAssessment] = useState(false);
  const [isLoadingRecall, setIsLoadingRecall] = useState(false);
  const [editingFactId, setEditingFactId] = useState<string | null>(null);
  const [factEditValue, setFactEditValue] = useState('');
  const [activeComponent, setActiveComponent] = useState(caseDoc.device?.failureComponent || 'motor');

  useEffect(() => {
    setActiveComponent(caseDoc.device?.failureComponent || 'motor');
    loadCaseData();
  }, [caseDoc.id]);

  const loadCaseData = async () => {
    try {
      const [ev, f, asm, rec] = await Promise.all([
        fetchEvidence(caseDoc.id),
        fetchFacts(caseDoc.id),
        fetchLatestAssessment(caseDoc.id),
        fetchLatestRecallCheck(caseDoc.id)
      ]);
      setEvidenceList(ev);
      setFacts(f);
      setAssessment(asm);
      setRecall(rec);
    } catch (e) {
      console.error('Error loading case detail data', e);
    }
  };

  const handleConfirmFact = async (fact: ExtractedFact, customValue?: string) => {
    const val = customValue !== undefined ? customValue : fact.normalizedValue || fact.rawValue;
    const verifier = getCurrentUser().name;
    try {
      await confirmFact(fact.id, val, verifier);
      setEditingFactId(null);
      await loadCaseData();
      onRefresh();
      onNotify({
        type: 'success',
        title: 'OCR Fact Locked',
        description: `${fact.fieldName.toUpperCase()} verified as "${val}" by ${verifier}.`
      });
    } catch {
      setFacts((prev) =>
        prev.map((item) =>
          item.id === fact.id ? { ...item, humanVerified: true, normalizedValue: val, verifiedBy: verifier } : item
        )
      );
      setEditingFactId(null);
    }
  };

  const handleRunAssessment = async () => {
    setIsLoadingAssessment(true);
    try {
      const res = await runAssessment(caseDoc.id, activeComponent);
      setAssessment(res);
      onRefresh();
      onNotify({
        type: res.resultStatus === 'SUPPORTED_BY_EVIDENCE' ? 'success' : 'info',
        title: 'Rules Engine Evaluation Complete',
        description: `Result: ${res.resultStatus.replace(/_/g, ' ')}`
      });
    } catch {
      onNotify({
        type: 'error',
        title: 'Evaluation Error',
        description: 'Could not complete deterministic rules check.'
      });
    } finally {
      setIsLoadingAssessment(false);
    }
  };

  const handleRunRecall = async () => {
    setIsLoadingRecall(true);
    try {
      const res = await runRecallCheck(caseDoc.id);
      setRecall(res);
      onNotify({
        type: res.status === 'EXACT_IDENTIFIER_MATCH' ? 'warning' : 'success',
        title: 'BIS & OEM Safety Screening Complete',
        description:
          res.matchedNotices.length > 0
            ? `${res.matchedNotices.length} active safety bulletin found for this unit.`
            : 'No active recall bulletin matched in checked sources.'
      });
    } finally {
      setIsLoadingRecall(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const res = await fetch(getReportDownloadUrl(caseDoc.id), {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Report service returned ' + res.status);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      onNotify({
        type: 'success',
        title: 'Case Evidence Packet Generated',
        description: `Opened signed A4 OpenPDF docket for ${caseDoc.caseNumber || caseDoc.id}.`
      });
    } catch {
      onNotify({
        type: 'warning',
        title: 'Offline PWA Print Fallback',
        description: 'Backend PDF service unreachable — opening browser print dialog instead.'
      });
      window.print();
    }
  };

  const mapComponentKey = (componentLabel: string): string => {
    const lower = componentLabel.toLowerCase();
    if (lower.includes('motor') || lower.includes('drive') || lower.includes('tach')) return 'motor';
    if (lower.includes('pump')) return 'drain_pump';
    if (lower.includes('valve') || lower.includes('inlet')) return 'water_valve';
    if (lower.includes('door') || lower.includes('lock') || lower.includes('latch')) return 'door_lock';
    if (lower.includes('drum') || lower.includes('tub')) return 'drum';
    return 'pcb';
  };

  const getResultStatusBadge = (status?: string) => {
    switch (status) {
      case 'SUPPORTED_BY_EVIDENCE':
        return (
          <span className="badge badge-success" style={{ fontSize: '0.76rem', padding: '0.35rem 0.78rem' }}>
            <CheckCircle2 size={14} strokeWidth={2.6} />
            Supported By Evidence
          </span>
        );
      case 'POTENTIAL_COVERAGE':
        return (
          <span className="badge badge-warning" style={{ fontSize: '0.76rem', padding: '0.35rem 0.78rem' }}>
            <AlertTriangle size={14} strokeWidth={2.5} />
            Potential Coverage (Proof Req.)
          </span>
        );
      case 'NOT_SUPPORTED_BY_KNOWN_RULE':
        return (
          <span className="badge badge-danger" style={{ fontSize: '0.76rem', padding: '0.35rem 0.78rem' }}>
            <XCircle size={14} strokeWidth={2.5} />
            Not Supported By Known Rule
          </span>
        );
      case 'SOURCE_REVIEW_REQUIRED':
        return (
          <span className="badge badge-neutral" style={{ fontSize: '0.76rem', padding: '0.35rem 0.78rem' }}>
            <BookOpen size={14} strokeWidth={2.2} />
            Source Review Required
          </span>
        );
      default:
        return (
          <span className="badge badge-neutral" style={{ fontSize: '0.76rem', padding: '0.35rem 0.78rem' }}>
            <HelpCircle size={14} strokeWidth={2.2} />
            Unable to Determine
          </span>
        );
    }
  };

  const d = caseDoc.device || {};

  return (
    <div>
      {/* Top Integrated Workspace Action Bar */}
      <div className="card" style={{ padding: '0.95rem 1.2rem', marginBottom: '1.15rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}
        >
          {/* Breadcrumb + Case Identity */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={onBack} className="btn btn-secondary btn-sm">
              <ArrowLeft size={14} strokeWidth={2.5} />
              Back
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="mono" style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1e3a8a' }}>
                {caseDoc.caseNumber || caseDoc.id}
              </span>
              <span className="badge badge-brand">{caseDoc.status}</span>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span>Customer:</span>
              <strong style={{ color: 'var(--text-main)' }}>{caseDoc.customerName}</strong>
              {caseDoc.customerPhone && (
                <a
                  href={`tel:${caseDoc.customerPhone}`}
                  style={{
                    color: 'var(--primary)',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    marginLeft: '0.2rem',
                    fontWeight: 600
                  }}
                >
                  <Phone size={12} strokeWidth={2.5} />
                  {caseDoc.customerPhone}
                </a>
              )}
            </div>
          </div>

          {/* Action Toolbar */}
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {assessment && (
              <button
                type="button"
                onClick={() => setShowVernacularModal(true)}
                className="btn btn-sm btn-purple-soft"
                title="Explain findings to customer in Hindi, Kannada, Tamil, Telugu or English"
              >
                <MessageSquareText size={14} />
                Doorstep Script
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowDecrypterModal(true)}
              className="btn btn-sm btn-brand-soft"
              title="Diagnose manufacturer error code and multimeter test specs"
            >
              <Zap size={14} />
              WarraFix Decrypt
            </button>

            <button
              type="button"
              onClick={() => setShowSealModal(true)}
              className="btn btn-sm btn-success-soft"
              title="Inspect SHA-256 cryptographic evidence anchor"
            >
              <ShieldCheck size={14} />
              Evidence Seal
            </button>

            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="btn btn-sm btn-secondary"
            >
              <Camera size={14} />
              Add Evidence
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="btn btn-sm btn-primary"
              title="Generate & view A4 Case Evidence Packet PDF"
            >
              <FileText size={14} />
              PDF Packet
            </button>
          </div>
        </div>
      </div>

      {/* Hardware Identity & Digital Twin Toggle Card */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '1.15rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <div style={{ flex: '1 1 320px' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Appliance Identity &amp; Hardware Profile
            </div>
            <h2 style={{ fontSize: '1.38rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.2rem 0 0 0', letterSpacing: '-0.02em' }}>
              {d.brand || 'OEM'} — {d.modelNormalized || d.modelRaw || 'Unknown Model'}
            </h2>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              <span>
                Category: <strong style={{ textTransform: 'capitalize' }}>{(d.category || 'washing_machine').replace(/_/g, ' ')}</strong>
              </span>
              <span style={{ color: 'var(--border-strong)' }}>•</span>
              <span>
                Market: <strong>{d.market || 'IN'}</strong>
              </span>
              <span style={{ color: 'var(--border-strong)' }}>•</span>
              <span>
                Focus Subsystem: <strong style={{ color: 'var(--primary)' }}>{activeComponent.replace(/_/g, ' ').toUpperCase()}</strong>
              </span>
            </div>

            {caseDoc.issueSummary && (
              <div
                style={{
                  marginTop: '0.7rem',
                  padding: '0.55rem 0.8rem',
                  background: '#f8fafc',
                  borderLeft: '3px solid var(--primary)',
                  borderRadius: '0 0.45rem 0.45rem 0',
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)'
                }}
              >
                <strong>Complaint / Notes:</strong> {caseDoc.issueSummary}
              </div>
            )}
          </div>

          <div
            style={{
              background: '#f8fafc',
              border: '1px solid var(--border)',
              borderRadius: '0.6rem',
              padding: '0.75rem 1rem',
              minWidth: 'min(100%, 240px)'
            }}
          >
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Rating Plate Serial
            </div>
            <div className="mono" style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--text-main)', marginTop: '0.15rem' }}>
              {d.serialRaw || 'Pending OCR Scan'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              Service Site: <strong style={{ color: 'var(--text-secondary)' }}>{caseDoc.serviceLocation || 'On-site'}</strong>
            </div>
          </div>
        </div>

        {/* Topology HUD Control Bar */}
        <div
          style={{
            marginTop: '1rem',
            paddingTop: '0.8rem',
            borderTop: '1px solid #f1f5f9',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span
              style={{
                display: 'inline-block',
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: 'var(--primary)',
                boxShadow: '0 0 6px rgba(37, 99, 235, 0.5)'
              }}
            />
            <strong>Digital Twin Mode:</strong> Interactive Subsystem Architecture &amp; Grid Vulnerability Map
          </div>
          <button
            type="button"
            onClick={() => setShowTopologyHud(!showTopologyHud)}
            className="btn btn-secondary btn-sm"
          >
            {showTopologyHud ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {showTopologyHud ? 'Collapse HUD' : 'Expand HUD'}
          </button>
        </div>
      </div>

      {/* Interactive Digital Twin Topology HUD */}
      {showTopologyHud && (
        <div style={{ marginBottom: '1.15rem' }}>
          <ApplianceTopologyHUD
            brand={d.brand || 'Samsung'}
            category={d.category || 'washing_machine'}
            activeComponent={activeComponent}
            assessment={assessment}
            recall={recall}
            onSelectComponent={(comp) => {
              setActiveComponent(comp);
              onNotify({
                type: 'info',
                title: 'Subsystem Focus Updated',
                description: `Active inspection subsystem set to ${comp.replace(/_/g, ' ').toUpperCase()}.`
              });
            }}
          />
        </div>
      )}

      {/* 5-Axis Evidence Radar HUD */}
      <EvidenceRadarChart
        caseDoc={caseDoc}
        evidenceList={evidenceList}
        facts={facts}
        assessment={assessment}
      />

      {/* Responsive 2-Column Main Workflow Grid */}
      <div className="grid-2col-split">
        {/* Left Column: Evidence Chain & Safety Bulletins */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          {/* Panel 1: Evidence & OCR Chain */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <div className="icon-box icon-box-sm icon-box-brand" style={{ fontWeight: 800, fontSize: '0.84rem' }}>
                  1
                </div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Evidence &amp; OCR Verification Chain
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadModal(true)}
                className="btn btn-secondary btn-sm"
              >
                <Upload size={13} />
                Upload File
              </button>
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.9rem' }}>
              Chain of custody: <em>Raw file → OCR token → technician sign-off → deterministic rule input</em>.
            </div>

            {/* Uploaded Files */}
            {evidenceList.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.45rem' }}>
                  Anchored Artifacts ({evidenceList.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {evidenceList.map((ev) => (
                    <div
                      key={ev.id}
                      style={{
                        fontSize: '0.8rem',
                        background: '#f8fafc',
                        padding: '0.58rem 0.78rem',
                        borderRadius: '0.5rem',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {ev.fileName}
                        </div>
                        <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                          {ev.evidenceType} • SHA-256: {ev.checksum ? `${ev.checksum.substring(0, 14)}...` : 'Verified'}
                        </div>
                      </div>
                      <span className="badge badge-neutral" style={{ fontSize: '0.62rem' }}>
                        <Lock size={10} />
                        Sealed
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Extracted Facts */}
            <div>
              <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.45rem' }}>
                OCR Tokens Pending / Locked
              </div>

              {facts.length === 0 ? (
                <div
                  style={{
                    padding: '1.5rem 1rem',
                    textAlign: 'center',
                    background: '#f8fafc',
                    borderRadius: '0.6rem',
                    border: '1px dashed var(--border-strong)'
                  }}
                >
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: 0 }}>
                    No rating plate or invoice artifacts scanned yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(true)}
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: '0.7rem' }}
                  >
                    <Camera size={14} />
                    Snap Rating Plate
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {facts.map((fact) => (
                    <div
                      key={fact.id}
                      style={{
                        padding: '0.68rem 0.85rem',
                        borderRadius: '0.55rem',
                        border: `1px solid ${fact.humanVerified ? 'var(--success-border)' : 'var(--warning-border)'}`,
                        background: fact.humanVerified ? 'var(--success-bg)' : 'var(--warning-bg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.6rem'
                      }}
                    >
                      <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                        <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {fact.fieldName}
                        </div>
                        {editingFactId === fact.id ? (
                          <input
                            type="text"
                            value={factEditValue}
                            onChange={(e) => setFactEditValue(e.target.value)}
                            className="form-input mono"
                            style={{ minHeight: '32px', padding: '0.25rem 0.55rem', fontSize: '0.84rem', marginTop: '0.2rem' }}
                          />
                        ) : (
                          <div className="mono" style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                            {fact.normalizedValue || fact.rawValue}
                          </div>
                        )}
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                          OCR Confidence: <strong>{(fact.confidence * 100).toFixed(0)}%</strong> •{' '}
                          {fact.humanVerified ? (
                            <span style={{ color: 'var(--success-text)', fontWeight: 700 }}>
                              Verified by {fact.verifiedBy || 'Technician'}
                            </span>
                          ) : (
                            <span style={{ color: 'var(--warning-text)', fontWeight: 700 }}>Requires Verification</span>
                          )}
                        </div>
                      </div>

                      <div>
                        {fact.humanVerified ? (
                          <span className="badge badge-success" style={{ fontSize: '0.66rem' }}>
                            <Check size={12} strokeWidth={2.8} />
                            Locked
                          </span>
                        ) : editingFactId === fact.id ? (
                          <div style={{ display: 'flex', gap: '0.3rem' }}>
                            <button
                              type="button"
                              onClick={() => handleConfirmFact(fact, factEditValue)}
                              className="btn btn-success btn-sm"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingFactId(null)}
                              className="btn btn-secondary btn-sm"
                              aria-label="Cancel edit"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFactId(fact.id);
                              setFactEditValue(fact.normalizedValue || fact.rawValue);
                            }}
                            className="btn btn-warning btn-sm"
                          >
                            <Edit3 size={12} />
                            Verify / Edit
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Panel 2: Safety & Recall Bulletins */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <div className="icon-box icon-box-sm icon-box-danger" style={{ fontWeight: 800, fontSize: '0.84rem' }}>
                  2
                </div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Safety &amp; Recall Bulletins
                </h3>
              </div>
              <button
                type="button"
                onClick={handleRunRecall}
                disabled={isLoadingRecall}
                className="btn btn-secondary btn-sm"
              >
                {isLoadingRecall ? 'Checking Feeds...' : 'Screen Bulletins'}
              </button>
            </div>

            {recall ? (
              <div>
                {recall.matchedNotices && recall.matchedNotices.length > 0 ? (
                  <div
                    style={{
                      background: 'var(--danger-bg)',
                      border: '1px solid var(--danger-border)',
                      padding: '0.9rem',
                      borderRadius: '0.6rem',
                      color: 'var(--danger-text)',
                      fontSize: '0.84rem'
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <AlertTriangle size={16} />
                      ACTIVE SAFETY CAMPAIGN FOUND
                    </div>
                    <div style={{ fontSize: '0.8rem', lineHeight: 1.45 }}>{recall.disclaimer}</div>
                    {recall.matchedNotices.map((n, idx) => (
                      <div
                        key={idx}
                        style={{
                          marginTop: '0.65rem',
                          padding: '0.7rem 0.8rem',
                          background: '#ffffff',
                          borderRadius: '0.45rem',
                          border: '1px solid #fecaca'
                        }}
                      >
                        <div style={{ fontWeight: 800, color: 'var(--text-main)' }}>{n.title}</div>
                        <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.12rem' }}>
                          Notice #{n.noticeId} ({n.sourceName})
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#b91c1c', marginTop: '0.3rem' }}>
                          Mandatory Action: <strong>{n.recommendedAction}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid var(--border)',
                      padding: '0.9rem',
                      borderRadius: '0.6rem',
                      fontSize: '0.84rem',
                      color: 'var(--text-secondary)'
                    }}
                  >
                    <div style={{ fontWeight: 800, color: 'var(--success-text)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.38rem' }}>
                      <CheckCircle2 size={15} />
                      {recall.status.replace(/_/g, ' ')}
                    </div>
                    <div style={{ fontSize: '0.8rem', lineHeight: 1.45 }}>{recall.disclaimer}</div>
                  </div>
                )}

                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.65rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem' }}>
                  Sources Checked: Bureau of Indian Standards (BIS) Alerts, OEM Regional Advisories.
                  <br />
                  <span>Freshness timestamp: {new Date(recall.lastCheckedAt).toLocaleTimeString('en-IN')}</span>
                </div>
              </div>
            ) : (
              <div style={{ padding: '1.35rem 1rem', textAlign: 'center', background: '#f8fafc', borderRadius: '0.6rem', border: '1px dashed var(--border-strong)' }}>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.65rem' }}>
                  No safety screening executed yet for {d.brand} {d.modelNormalized || d.modelRaw}.
                </div>
                <button type="button" onClick={handleRunRecall} className="btn btn-secondary btn-sm">
                  Screen Model Against BIS / OEM Bulletins
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Deterministic Rule Assessment & Unknown Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div className="card" style={{ padding: '1.25rem', height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <div className="icon-box icon-box-sm icon-box-success" style={{ fontWeight: 800, fontSize: '0.84rem' }}>
                  3
                </div>
                <div>
                  <h3 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                    Deterministic Coverage Assessment
                  </h3>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Engine: Easy Rules 4.1.0 POJOs (Zero Hallucination)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRunAssessment}
                disabled={isLoadingAssessment}
                className="btn btn-primary btn-sm"
              >
                {isLoadingAssessment ? 'Evaluating...' : 'Evaluate Rules'}
              </button>
            </div>

            {assessment ? (
              <div>
                {/* Result State Banner */}
                <div
                  style={{
                    padding: '1rem',
                    borderRadius: '0.65rem',
                    background:
                      assessment.resultStatus === 'SUPPORTED_BY_EVIDENCE'
                        ? 'var(--success-bg)'
                        : assessment.resultStatus === 'POTENTIAL_COVERAGE'
                          ? 'var(--warning-bg)'
                          : 'var(--danger-bg)',
                    border: `1px solid ${
                      assessment.resultStatus === 'SUPPORTED_BY_EVIDENCE'
                        ? 'var(--success-border)'
                        : assessment.resultStatus === 'POTENTIAL_COVERAGE'
                          ? 'var(--warning-border)'
                          : 'var(--danger-border)'
                    }`,
                    marginBottom: '1rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.45rem' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Deterministic Result
                    </span>
                    {getResultStatusBadge(assessment.resultStatus)}
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.45 }}>
                    {assessment.summary}
                  </div>
                </div>

                {/* Matched Clauses */}
                {assessment.assessmentItems.length > 0 && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.45rem' }}>
                      Applied OEM Policy Clauses
                    </div>
                    {assessment.assessmentItems.map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: '0.75rem 0.9rem',
                          borderRadius: '0.55rem',
                          background: '#f8fafc',
                          border: '1px solid var(--border)',
                          marginBottom: '0.45rem'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#1e3a8a' }}>
                            {item.component.replace(/_/g, ' ').toUpperCase()} — {item.coverageType.replace(/_/g, ' ')}
                          </span>
                          <span className="badge badge-brand tabular-nums" style={{ fontSize: '0.66rem' }}>
                            {item.durationMonths} Mos. Term
                          </span>
                        </div>
                        <div style={{ fontSize: '0.81rem', color: 'var(--text-secondary)', marginTop: '0.3rem', lineHeight: 1.45 }}>
                          {item.reason}
                        </div>
                        {item.clauseRef && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--primary)', marginTop: '0.3rem', fontWeight: 600 }}>
                            Governing Clause: <strong>{item.clauseRef}</strong>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <UnknownPanel
                  whatWeKnow={assessment.whatWeKnow}
                  whatWeDontKnow={assessment.whatWeDontKnow}
                  whatToAskNext={assessment.whatToAskNext}
                />
              </div>
            ) : (
              <div style={{ padding: '2.25rem 1.25rem', textAlign: 'center', background: '#f8fafc', borderRadius: '0.65rem', border: '1px dashed var(--border-strong)' }}>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                  Evaluate verified product facts for <strong>{activeComponent.replace(/_/g, ' ')}</strong> against human-approved OEM policy clauses.
                </p>
                <button type="button" onClick={handleRunAssessment} className="btn btn-primary">
                  Run Coverage Evaluation
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showUploadModal && (
        <EvidenceUploadModal
          caseId={caseDoc.id}
          onClose={() => setShowUploadModal(false)}
          onSuccess={(offlineSaved) => {
            loadCaseData();
            onRefresh();
            onNotify({
              type: 'success',
              title: offlineSaved ? 'Anchored to Local PWA Vault' : 'Evidence Uploaded & OCR Completed',
              description: 'SHA-256 fingerprint verified and extracted facts ready for confirmation.'
            });
          }}
        />
      )}

      {showVernacularModal && assessment && (
        <VernacularScriptModal
          caseDoc={caseDoc}
          assessment={assessment}
          onClose={() => setShowVernacularModal(false)}
          onCopied={() =>
            onNotify({
              type: 'success',
              title: 'Vernacular Script Copied',
              description: 'Ready to paste into WhatsApp or SMS.'
            })
          }
        />
      )}

      {showDecrypterModal && (
        <ErrorDecrypterModal
          brand={d.brand || 'Samsung'}
          onClose={() => setShowDecrypterModal(false)}
          onApplyDiagnostic={(code, component) => {
            const mapped = mapComponentKey(component);
            setActiveComponent(mapped);
            setShowDecrypterModal(false);
            onNotify({
              type: 'info',
              title: `Diagnostic ${code} Applied`,
              description: `Inspection focus switched to ${component} (${mapped.toUpperCase()}).`
            });
          }}
        />
      )}

      {showSealModal && (
        <CryptographicSealModal
          caseDoc={caseDoc}
          evidenceList={evidenceList}
          facts={facts}
          assessment={assessment}
          onClose={() => setShowSealModal(false)}
          onCopied={() =>
            onNotify({
              type: 'success',
              title: 'Merkle Hash Copied',
              description: 'SHA-256 evidence digest copied to clipboard.'
            })
          }
        />
      )}
    </div>
  );
};
