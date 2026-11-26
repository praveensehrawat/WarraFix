import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  FolderKanban,
  Plus,
  Scale,
  ScrollText,
  ShieldCheck,
  Trash2,
  X
} from 'lucide-react';
import {
  AdminKpis,
  AuditEvent,
  CaseDocument,
  RecallNotice,
  RuleDocument
} from '../lib/types';
import {
  adminOverrideCase,
  createAdminRecall,
  createAdminRule,
  deleteAdminRecall,
  deleteAdminRule,
  fetchAdminAudit,
  fetchAdminCases,
  fetchAdminKpis,
  fetchAdminRecalls,
  fetchAdminRules,
  getCurrentUser
} from '../api/client';
import { ConfirmDialog, ToastMessage } from './Toast';

interface AdminPortalProps {
  onInspectCase: (caseId: string) => void;
  onSwitchToTechView: () => void;
  onNotify: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  onInspectCase,
  onSwitchToTechView,
  onNotify
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'cases' | 'rules' | 'recalls' | 'audit'>('overview');
  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [cases, setCases] = useState<CaseDocument[]>([]);
  const [rules, setRules] = useState<RuleDocument[]>([]);
  const [recalls, setRecalls] = useState<RecallNotice[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>([]);
  const [techFilter, setTechFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  // Confirm Dialog state
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  }>({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    onConfirm: async () => {}
  });

  // Override Modal state
  const [overrideModalCase, setOverrideModalCase] = useState<CaseDocument | null>(null);
  const [overrideTech, setOverrideTech] = useState('');
  const [overrideStatus, setOverrideStatus] = useState('');
  const [overrideCustomer, setOverrideCustomer] = useState('');
  const [overridePhone, setOverridePhone] = useState('');
  const [overrideLocation, setOverrideLocation] = useState('');
  const [overrideReason, setOverrideReason] = useState('');

  // New Rule Form state
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [newRuleBrand, setNewRuleBrand] = useState('Samsung');
  const [newRuleCategory, setNewRuleCategory] = useState('washing_machine');
  const [newRuleComponent, setNewRuleComponent] = useState('compressor');
  const [newRuleCoverage, setNewRuleCoverage] = useState('parts_only');
  const [newRuleMonths, setNewRuleMonths] = useState(120);
  const [newRuleClause, setNewRuleClause] = useState('Clause 4.2 (Inverter Compressor Special Limited Term)');
  const [newRuleUrl, setNewRuleUrl] = useState('https://www.samsung.com/in/support/warranty/');

  // New Recall Form state
  const [showRecallModal, setShowRecallModal] = useState(false);
  const [newRecallId, setNewRecallId] = useState('');
  const [newRecallBrand, setNewRecallBrand] = useState('Whirlpool');
  const [newRecallTitle, setNewRecallTitle] = useState('');
  const [newRecallSeverity, setNewRecallSeverity] = useState('HIGH_RISK_FIRE_OR_SMOKE');
  const [newRecallModels, setNewRecallModels] = useState('');
  const [newRecallPrefix, setNewRecallPrefix] = useState('');
  const [newRecallDesc, setNewRecallDesc] = useState('');
  const [newRecallAction, setNewRecallAction] = useState('');
  const [newRecallUrl, setNewRecallUrl] = useState('https://bis.gov.in/alerts/');
  const [newRecallSource, setNewRecallSource] = useState('BIS Safety Directorate');

  const adminUser = getCurrentUser();

  useEffect(() => {
    loadAllData();
  }, [techFilter]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOverrideModalCase(null);
        setShowRuleModal(false);
        setShowRecallModal(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [kpiData, caseData, ruleData, recallData, auditData] = await Promise.all([
        fetchAdminKpis().catch(() => null),
        fetchAdminCases(techFilter).catch(() => []),
        fetchAdminRules().catch(() => []),
        fetchAdminRecalls().catch(() => []),
        fetchAdminAudit().catch(() => [])
      ]);
      if (kpiData) setKpis(kpiData);
      setCases(caseData);
      setRules(ruleData);
      setRecalls(recallData);
      setAuditLogs(auditData);
    } finally {
      setLoading(false);
    }
  };

  const openOverrideModal = (c: CaseDocument) => {
    setOverrideModalCase(c);
    setOverrideTech(c.technicianName || 'Rajesh Sharma');
    setOverrideStatus(c.status || 'OPEN');
    setOverrideCustomer(c.customerName || '');
    setOverridePhone(c.customerPhone || '');
    setOverrideLocation(c.serviceLocation || '');
    setOverrideReason('Management re-evaluation of case facts');
  };

  const handleSaveOverride = async () => {
    if (!overrideModalCase) return;
    try {
      await adminOverrideCase(
        overrideModalCase.id,
        {
          technicianName: overrideTech,
          status: overrideStatus as CaseDocument['status'],
          customerName: overrideCustomer,
          customerPhone: overridePhone,
          serviceLocation: overrideLocation
        },
        overrideReason || 'Administrative reassignment and fact revision'
      );
      setOverrideModalCase(null);
      await loadAllData();
      onNotify({
        type: 'success',
        title: 'Admin Override Committed',
        description: `Case ${overrideModalCase.caseNumber || overrideModalCase.id} updated and logged to audit feed.`
      });
    } catch (e: any) {
      onNotify({
        type: 'error',
        title: 'Override Failed',
        description: e?.message || 'Unable to save case override.'
      });
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createAdminRule({
        brand: newRuleBrand,
        productCategory: newRuleCategory,
        component: newRuleComponent,
        coverageType: newRuleCoverage,
        durationMonths: Number(newRuleMonths),
        clauseRef: newRuleClause,
        sourceUrl: newRuleUrl,
        approvalStatus: 'human_approved'
      });
      setShowRuleModal(false);
      await loadAllData();
      onNotify({
        type: 'success',
        title: 'Warranty Rule Approved',
        description: `Published deterministic rule for ${newRuleBrand} ${newRuleComponent}.`
      });
    } catch (e: any) {
      onNotify({
        type: 'error',
        title: 'Failed to Create Rule',
        description: e?.message || 'Check form values and retry.'
      });
    }
  };

  const requestDeleteRule = (rule: RuleDocument) => {
    setConfirmState({
      open: true,
      title: 'Deactivate Official Warranty Rule',
      message: `Are you sure you want to remove "${rule.brand} — ${rule.component}" (${rule.ruleId || rule.id}) from the active EasyRules policy engine?`,
      confirmLabel: 'Remove Rule',
      onConfirm: async () => {
        await deleteAdminRule(rule.id);
        setConfirmState((prev) => ({ ...prev, open: false }));
        await loadAllData();
        onNotify({
          type: 'info',
          title: 'Rule Removed',
          description: `Deactivated clause ${rule.ruleId || rule.id}.`
        });
      }
    });
  };

  const handleCreateRecall = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const modelList = newRecallModels.split(',').map((m) => m.trim()).filter(Boolean);
      await createAdminRecall({
        noticeId: newRecallId || `REC-IN-${Date.now()}`,
        brand: newRecallBrand,
        title: newRecallTitle,
        severity: newRecallSeverity,
        affectedModels: modelList,
        modelFamilyPrefix: newRecallPrefix,
        description: newRecallDesc,
        recommendedAction: newRecallAction,
        officialSourceUrl: newRecallUrl,
        sourceName: newRecallSource,
        publishedAt: new Date().toISOString()
      });
      setShowRecallModal(false);
      setNewRecallId('');
      setNewRecallTitle('');
      setNewRecallModels('');
      setNewRecallDesc('');
      setNewRecallAction('');
      await loadAllData();
      onNotify({
        type: 'warning',
        title: 'Safety Bulletin Published',
        description: `Broadcast to all active field devices for ${newRecallBrand}.`
      });
    } catch (e: any) {
      onNotify({
        type: 'error',
        title: 'Failed to Publish Bulletin',
        description: e?.message || 'Could not save bulletin.'
      });
    }
  };

  const requestDeleteRecall = (notice: RecallNotice) => {
    setConfirmState({
      open: true,
      title: 'Archive Safety Recall Bulletin',
      message: `Archive safety bulletin ${notice.noticeId} ("${notice.title}")? Technicians will no longer receive alerts for these models.`,
      confirmLabel: 'Archive Bulletin',
      onConfirm: async () => {
        await deleteAdminRecall(notice.noticeId);
        setConfirmState((prev) => ({ ...prev, open: false }));
        await loadAllData();
        onNotify({
          type: 'info',
          title: 'Bulletin Archived',
          description: `Removed ${notice.noticeId} from active safety corpus.`
        });
      }
    });
  };

  const knownTechnicians = Array.from(
    new Set(['Rajesh Sharma', 'Mohammed Farooq', ...(kpis?.activeTechnicians || [])])
  );

  const componentEntries = Object.entries(kpis?.failingComponents || {});
  const maxDefectCount = Math.max(1, ...componentEntries.map(([, cnt]) => cnt));

  const tabs: { id: typeof activeTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Executive KPIs', icon: <BarChart3 size={15} /> },
    { id: 'cases', label: `All Technician Cases (${cases.length})`, icon: <FolderKanban size={15} /> },
    { id: 'rules', label: `EasyRules Clauses (${rules.length})`, icon: <Scale size={15} /> },
    { id: 'recalls', label: `Safety Bulletins (${recalls.length})`, icon: <AlertTriangle size={15} /> },
    { id: 'audit', label: `Audit Feed (${auditLogs.length})`, icon: <ScrollText size={15} /> }
  ];

  return (
    <div>
      {/* Executive Dark Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #090e1c 0%, #17233b 100%)',
          color: '#ffffff',
          borderRadius: '0.85rem',
          padding: '1.35rem 1.5rem',
          marginBottom: '1.25rem',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.16)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
            <span
              style={{
                background: '#dc2626',
                color: '#ffffff',
                fontSize: '0.64rem',
                fontWeight: 800,
                padding: '0.18rem 0.55rem',
                borderRadius: 4,
                letterSpacing: '0.07em'
              }}
            >
              MASTER ADMIN
            </span>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Org Tenant: <strong style={{ color: '#e2e8f0' }}>org-demo</strong>
            </span>
          </div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>
            Executive Command Center &amp; Case Oversight
          </h1>
          <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '0.25rem' }}>
            Signed in as <strong>{adminUser.name}</strong> ({adminUser.title}) — Full governance over clauses, safety alerts &amp; technician assignments.
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchToTechView}
          className="btn btn-sm"
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            color: '#ffffff',
            border: '1px solid rgba(255, 255, 255, 0.22)'
          }}
        >
          <Eye size={15} />
          Preview Field Tech Portal
        </button>
      </div>

      {/* Responsive Tab Strip */}
      <div
        className="hide-scrollbar"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          borderBottom: '2px solid var(--border)',
          marginBottom: '1.35rem',
          gap: '0.25rem'
        }}
        role="tablist"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.7rem 1.05rem',
                border: 'none',
                background: active ? 'rgba(37, 99, 235, 0.06)' : 'transparent',
                borderRadius: '0.45rem 0.45rem 0 0',
                fontWeight: active ? 800 : 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
                borderBottom: active ? '3px solid var(--primary)' : '3px solid transparent',
                color: active ? 'var(--primary)' : 'var(--text-muted)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                fontFamily: 'inherit',
                transition: 'background-color 0.15s ease, color 0.15s ease'
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <div
            style={{
              display: 'inline-block',
              width: 30,
              height: 30,
              border: '3px solid #cbd5e1',
              borderTopColor: 'var(--primary)',
              borderRadius: '50%',
              animation: 'spin 0.85s linear infinite'
            }}
          />
          <div style={{ marginTop: '0.75rem', fontWeight: 600 }}>Loading Command Center telemetry...</div>
        </div>
      )}

      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {!loading && activeTab === 'overview' && (
        <div>
          <div className="grid-stats-4">
            <div className="stat-tile">
              <div className="stat-tile-top">
                <span className="stat-tile-label">Organization Cases</span>
                <div className="icon-box icon-box-sm icon-box-brand">
                  <FolderKanban size={15} />
                </div>
              </div>
              <div className="stat-tile-value">{kpis?.totalCases ?? cases.length}</div>
              <div className="stat-tile-subtext" style={{ color: 'var(--success-text)' }}>
                Active across all field technicians
              </div>
            </div>

            <div className="stat-tile" style={{ borderLeft: '3px solid #2563eb' }}>
              <div className="stat-tile-top">
                <span className="stat-tile-label" style={{ color: '#1d4ed8' }}>
                  Open / Pending Visits
                </span>
                <div className="icon-box icon-box-sm icon-box-brand">
                  <BarChart3 size={15} />
                </div>
              </div>
              <div className="stat-tile-value" style={{ color: '#1d4ed8' }}>
                {kpis?.openCases ?? 0}
              </div>
              <div className="stat-tile-subtext">Awaiting final verification</div>
            </div>

            <div className="stat-tile" style={{ borderLeft: '3px solid #dc2626' }}>
              <div className="stat-tile-top">
                <span className="stat-tile-label" style={{ color: '#dc2626' }}>
                  Active Recall Bulletins
                </span>
                <div className="icon-box icon-box-sm icon-box-danger">
                  <AlertTriangle size={15} />
                </div>
              </div>
              <div className="stat-tile-value" style={{ color: '#dc2626' }}>
                {kpis?.activeRecallsCount ?? recalls.length}
              </div>
              <div className="stat-tile-subtext">BIS &amp; OEM Safety Campaigns</div>
            </div>

            <div className="stat-tile" style={{ borderLeft: '3px solid #16a34a' }}>
              <div className="stat-tile-top">
                <span className="stat-tile-label" style={{ color: '#16a34a' }}>
                  EasyRules Clauses
                </span>
                <div className="icon-box icon-box-sm icon-box-success">
                  <ShieldCheck size={15} />
                </div>
              </div>
              <div className="stat-tile-value" style={{ color: '#16a34a' }}>
                {kpis?.activeRulesCount ?? rules.length}
              </div>
              <div className="stat-tile-subtext">100% human-approved policy bindings</div>
            </div>
          </div>

          <div className="grid-2col-split">
            {/* Field Technicians Roster Card */}
            <div className="card" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.9rem' }}>
                Field Technicians &amp; Territory Workload
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {knownTechnicians.map((tech) => {
                  const techCases = cases.filter((c) => c.technicianName === tech);
                  return (
                    <div
                      key={tech}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                        padding: '0.85rem 1rem',
                        background: '#f8fafc',
                        borderRadius: '0.6rem',
                        border: '1px solid var(--border)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: '50%',
                            background: 'var(--primary-light)',
                            border: '1px solid var(--primary-border)',
                            color: 'var(--primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '0.85rem',
                            flexShrink: 0
                          }}
                        >
                          {tech.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.9rem' }}>{tech}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                            Territory:{' '}
                            {tech.includes('Rajesh')
                              ? 'Bengaluru South'
                              : tech.includes('Farooq')
                                ? 'Noida / NCR'
                                : 'Regional Field Unit'}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        <span className="badge badge-brand tabular-nums">
                          {techCases.length} {techCases.length === 1 ? 'Case' : 'Cases'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setTechFilter(tech);
                            setActiveTab('cases');
                          }}
                          className="btn btn-secondary btn-sm"
                        >
                          Filter Cases
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Component Defect Distribution with Visual Bars */}
            <div className="card" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.9rem' }}>
                Reported Subsystem Defect Breakdown
              </h3>
              {componentEntries.length === 0 ? (
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', padding: '1.5rem 0', textAlign: 'center' }}>
                  No subsystem defect statistics recorded yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {componentEntries.map(([comp, count]) => {
                    const widthPct = Math.round((count / maxDefectCount) * 100);
                    return (
                      <div
                        key={comp}
                        style={{
                          padding: '0.65rem 0.85rem',
                          background: '#f8fafc',
                          borderRadius: '0.5rem',
                          border: '1px solid var(--border)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-main)', textTransform: 'capitalize' }}>
                            {comp.replace(/_/g, ' ')}
                          </span>
                          <span className="mono tabular-nums" style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--primary)' }}>
                            {count} {count === 1 ? 'case' : 'cases'}
                          </span>
                        </div>
                        <div style={{ height: 6, background: '#e2e8f0', borderRadius: 9999, overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${widthPct}%`,
                              height: '100%',
                              borderRadius: 9999,
                              background: 'linear-gradient(90deg, #3b82f6, #1d4ed8)',
                              transition: 'width 0.35s ease'
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALL CASES & LIVE OVERRIDE */}
      {!loading && activeTab === 'cases' && (
        <div>
          <div
            className="card"
            style={{
              padding: '0.95rem 1.15rem',
              marginBottom: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
              <label htmlFor="admin-tech-filter" style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                Technician Scope:
              </label>
              <select
                id="admin-tech-filter"
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                className="form-select"
                style={{ width: 'auto', minWidth: '230px', minHeight: '36px' }}
              >
                <option value="ALL">All Technicians (Master Feed)</option>
                {knownTechnicians.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Showing <strong>{cases.length}</strong> dossiers • Admin override rights active
            </div>
          </div>

          <div className="table-card">
            <div className="table-responsive">
              <table className="wf-table">
                <thead>
                  <tr>
                    <th>Case #</th>
                    <th>Technician</th>
                    <th>Customer &amp; Site</th>
                    <th>Appliance &amp; Fault</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Admin Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cases.map((c) => (
                    <tr key={c.id}>
                      <td className="mono" style={{ fontWeight: 800, color: '#1e3a8a', whiteSpace: 'nowrap' }}>
                        {c.caseNumber || c.id}
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                        {c.technicianName || 'Unassigned'}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{c.customerName || 'N/A'}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{c.serviceLocation || 'No address'}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                          {c.device?.brand} {c.device?.modelNormalized || c.device?.modelRaw}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                          Fault: {(c.device?.failureComponent || 'unspecified').replace(/_/g, ' ')}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            c.status === 'ASSESSED'
                              ? 'badge-success'
                              : c.status === 'OVERRIDDEN'
                                ? 'badge-purple'
                                : c.status === 'WAITING_EVIDENCE'
                                  ? 'badge-warning'
                                  : 'badge-brand'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: '0.45rem' }}>
                          <button
                            type="button"
                            onClick={() => openOverrideModal(c)}
                            className="btn btn-sm btn-brand-soft"
                          >
                            <Edit3 size={13} />
                            Override
                          </button>
                          <button
                            type="button"
                            onClick={() => onInspectCase(c.id)}
                            className="btn btn-sm btn-secondary"
                          >
                            Inspect
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WARRANTY RULES ENGINE */}
      {!loading && activeTab === 'rules' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.18rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Deterministic EasyRules Policy Clauses
              </h2>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                Human-approved clauses evaluated deterministically by the Java engine. Read-only for field technicians.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRuleModal(true)}
              className="btn btn-success btn-sm"
            >
              <Plus size={15} />
              Add Warranty Rule
            </button>
          </div>

          <div className="table-card">
            <div className="table-responsive">
              <table className="wf-table">
                <thead>
                  <tr>
                    <th>Rule ID</th>
                    <th>Brand &amp; Category</th>
                    <th>Component</th>
                    <th>Coverage</th>
                    <th>Term</th>
                    <th>Clause Reference</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((r) => (
                    <tr key={r.id}>
                      <td className="mono" style={{ fontWeight: 700, color: '#1e3a8a', whiteSpace: 'nowrap' }}>
                        {r.ruleId || r.id}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{r.brand}</div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                          {r.productCategory.replace(/_/g, ' ')}
                        </div>
                      </td>
                      <td style={{ textTransform: 'capitalize', fontWeight: 600 }}>
                        {r.component?.replace(/_/g, ' ')}
                      </td>
                      <td>
                        <span className="badge badge-success" style={{ fontSize: '0.66rem' }}>
                          {r.coverageType.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="tabular-nums" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {r.durationMonths} mos ({Math.round(r.durationMonths / 12)} yrs)
                      </td>
                      <td>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{r.clauseRef}</div>
                        {r.sourceUrl && (
                          <a
                            href={r.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{ fontSize: '0.72rem', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', marginTop: '0.15rem', textDecoration: 'none', fontWeight: 600 }}
                          >
                            OEM Policy Source <ExternalLink size={11} />
                          </a>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => requestDeleteRule(r)}
                          className="btn btn-sm btn-danger-soft"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SAFETY RECALLS HUB */}
      {!loading && activeTab === 'recalls' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.18rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Official Safety Recalls &amp; Bulletins
              </h2>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                Centralized BIS announcements &amp; OEM technical safety advisories synced to field tablets.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRecallModal(true)}
              className="btn btn-danger btn-sm"
            >
              <Plus size={15} />
              Publish Safety Bulletin
            </button>
          </div>

          <div className="table-card">
            <div className="table-responsive">
              <table className="wf-table">
                <thead>
                  <tr>
                    <th>Notice ID</th>
                    <th>Brand &amp; Severity</th>
                    <th>Bulletin Title</th>
                    <th>Affected Models</th>
                    <th>Mandatory Action</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recalls.map((n) => (
                    <tr key={n.noticeId}>
                      <td className="mono" style={{ fontWeight: 700, whiteSpace: 'nowrap', color: '#991b1b' }}>
                        {n.noticeId}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{n.brand}</div>
                        <span className="badge badge-danger" style={{ fontSize: '0.62rem' }}>
                          {n.severity.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--text-main)' }}>{n.title}</td>
                      <td className="mono" style={{ fontSize: '0.76rem' }}>
                        {n.affectedModels?.join(', ') || 'N/A'}
                      </td>
                      <td>
                        <div style={{ color: '#b91c1c', fontWeight: 600, fontSize: '0.8rem' }}>{n.recommendedAction}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                          Source: {n.sourceName}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => requestDeleteRecall(n)}
                          className="btn btn-sm btn-danger-soft"
                        >
                          <Archive size={13} />
                          Archive
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MASTER AUDIT TRAIL */}
      {!loading && activeTab === 'audit' && (
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.18rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
              Organization Immutable Audit Feed
            </h2>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              Cryptographically timestamped log covering OCR verifications, rule runs, report exports &amp; admin overrides.
            </div>
          </div>

          <div className="card" style={{ padding: '1.15rem' }}>
            {auditLogs.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                No audit events logged yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {auditLogs.map((a, idx) => (
                  <div
                    key={a.id || idx}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.65rem',
                      padding: '0.8rem 1rem',
                      background: a.eventType === 'ADMIN_OVERRIDE' ? 'var(--danger-bg)' : '#f8fafc',
                      borderRadius: '0.55rem',
                      border: `1px solid ${a.eventType === 'ADMIN_OVERRIDE' ? 'var(--danger-border)' : 'var(--border)'}`
                    }}
                  >
                    <div style={{ flex: '1 1 320px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span
                          className={`badge ${
                            a.eventType === 'ADMIN_OVERRIDE'
                              ? 'badge-danger'
                              : a.eventType === 'RULE_EVALUATED' || a.eventType === 'RULE_CREATED'
                                ? 'badge-success'
                                : 'badge-brand'
                          }`}
                          style={{ fontSize: '0.64rem' }}
                        >
                          {a.eventType}
                        </span>
                        <span style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.86rem' }}>{a.description}</span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.28rem' }}>
                        Actor: <strong style={{ color: 'var(--text-secondary)' }}>{a.actor}</strong> • Case Scope:{' '}
                        <span className="mono">{a.caseId}</span>
                      </div>
                    </div>

                    <div className="mono" style={{ fontSize: '0.73rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(a.timestamp).toLocaleTimeString('en-IN')} • {new Date(a.timestamp).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* OVERRIDE MODAL */}
      {overrideModalCase && (
        <div className="modal-overlay" onClick={() => setOverrideModalCase(null)}>
          <div className="modal-content" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header-light">
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Admin Override: {overrideModalCase.caseNumber || overrideModalCase.id}
                </h3>
                <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0.12rem 0 0 0' }}>
                  {overrideModalCase.device?.brand} {overrideModalCase.device?.modelNormalized} • Logged to immutable audit feed
                </p>
              </div>
              <button type="button" onClick={() => setOverrideModalCase(null)} className="btn-icon" aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              <div className="grid-form-2">
                <div className="form-group">
                  <label className="form-label">Reassign Field Technician</label>
                  <select className="form-select" value={overrideTech} onChange={(e) => setOverrideTech(e.target.value)}>
                    <option value="Rajesh Sharma">Rajesh Sharma (Bengaluru South)</option>
                    <option value="Mohammed Farooq">Mohammed Farooq (Noida / NCR)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Case Status</label>
                  <select className="form-select" value={overrideStatus} onChange={(e) => setOverrideStatus(e.target.value)}>
                    <option value="OPEN">OPEN</option>
                    <option value="WAITING_EVIDENCE">WAITING_EVIDENCE</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="ASSESSED">ASSESSED</option>
                    <option value="OVERRIDDEN">OVERRIDDEN</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </div>

              <div className="grid-form-2">
                <div className="form-group">
                  <label className="form-label">Customer Name</label>
                  <input className="form-input" type="text" value={overrideCustomer} onChange={(e) => setOverrideCustomer(e.target.value)} />
                </div>

                <div className="form-group">
                  <label className="form-label">Customer Mobile</label>
                  <input className="form-input" type="text" value={overridePhone} onChange={(e) => setOverridePhone(e.target.value)} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Service Address</label>
                <input className="form-input" type="text" value={overrideLocation} onChange={(e) => setOverrideLocation(e.target.value)} />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ color: 'var(--danger)' }}>
                  Audit Justification for Override
                </label>
                <input
                  className="form-input"
                  type="text"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  style={{ borderColor: '#fca5a5', background: '#fff5f5' }}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" onClick={() => setOverrideModalCase(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleSaveOverride} className="btn btn-danger">
                Save Override Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD RULE MODAL */}
      {showRuleModal && (
        <div className="modal-overlay" onClick={() => setShowRuleModal(false)}>
          <div className="modal-content" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header-light">
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Add Authoritative Warranty Policy Rule
                </h3>
                <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0.12rem 0 0 0' }}>
                  Only human-approved OEM policy clauses execute inside EasyRules.
                </p>
              </div>
              <button type="button" onClick={() => setShowRuleModal(false)} className="btn-icon" aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateRule} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="modal-body">
                <div className="grid-form-2">
                  <div className="form-group">
                    <label className="form-label">Brand</label>
                    <input className="form-input" type="text" value={newRuleBrand} onChange={(e) => setNewRuleBrand(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Product Category</label>
                    <select className="form-select" value={newRuleCategory} onChange={(e) => setNewRuleCategory(e.target.value)}>
                      <option value="washing_machine">Washing Machine</option>
                      <option value="refrigerator">Refrigerator</option>
                      <option value="air_conditioner">Air Conditioner</option>
                      <option value="microwave">Microwave Oven</option>
                    </select>
                  </div>
                </div>

                <div className="grid-form-3">
                  <div className="form-group">
                    <label className="form-label">Component</label>
                    <input className="form-input" type="text" value={newRuleComponent} onChange={(e) => setNewRuleComponent(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Coverage Type</label>
                    <select className="form-select" value={newRuleCoverage} onChange={(e) => setNewRuleCoverage(e.target.value)}>
                      <option value="parts_only">Parts Only</option>
                      <option value="parts_and_labour">Parts &amp; Labour</option>
                      <option value="labour">Labour Only</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Duration (Months)</label>
                    <input className="form-input tabular-nums" type="number" value={newRuleMonths} onChange={(e) => setNewRuleMonths(Number(e.target.value))} required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Official Clause Reference</label>
                  <input className="form-input" type="text" value={newRuleClause} onChange={(e) => setNewRuleClause(e.target.value)} required />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Official Manufacturer Source URL</label>
                  <input className="form-input" type="url" value={newRuleUrl} onChange={(e) => setNewRuleUrl(e.target.value)} required />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setShowRuleModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-success">
                  <CheckCircle2 size={15} />
                  Approve &amp; Save Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD RECALL MODAL */}
      {showRecallModal && (
        <div className="modal-overlay" onClick={() => setShowRecallModal(false)}>
          <div className="modal-content" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header-light">
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Publish Official Safety Recall Bulletin
                </h3>
                <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0.12rem 0 0 0' }}>
                  Broadcast safety notices from BIS or OEM technical service bulletins.
                </p>
              </div>
              <button type="button" onClick={() => setShowRecallModal(false)} className="btn-icon" aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateRecall} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="modal-body">
                <div className="grid-form-2">
                  <div className="form-group">
                    <label className="form-label">Notice ID</label>
                    <input className="form-input mono" type="text" value={newRecallId} onChange={(e) => setNewRecallId(e.target.value)} placeholder="e.g. REC-IN-2026-WHP-0912" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Brand</label>
                    <input className="form-input" type="text" value={newRecallBrand} onChange={(e) => setNewRecallBrand(e.target.value)} required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Bulletin Title</label>
                  <input className="form-input" type="text" value={newRecallTitle} onChange={(e) => setNewRecallTitle(e.target.value)} placeholder="e.g. Top-Load Heating Element Moisture Intrusion" required />
                </div>

                <div className="grid-form-2">
                  <div className="form-group">
                    <label className="form-label">Severity</label>
                    <select className="form-select" value={newRecallSeverity} onChange={(e) => setNewRecallSeverity(e.target.value)}>
                      <option value="HIGH_RISK_FIRE_OR_SMOKE">HIGH_RISK_FIRE_OR_SMOKE</option>
                      <option value="ELECTRICAL_SHOCK_HAZARD">ELECTRICAL_SHOCK_HAZARD</option>
                      <option value="MECHANICAL_FAILURE">MECHANICAL_FAILURE</option>
                      <option value="SAFETY_CAMPAIGN">SAFETY_CAMPAIGN</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Model Family Prefix</label>
                    <input className="form-input mono" type="text" value={newRecallPrefix} onChange={(e) => setNewRecallPrefix(e.target.value)} placeholder="e.g. WH75T" />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Affected Models (Comma-Separated)</label>
                  <input className="form-input mono" type="text" value={newRecallModels} onChange={(e) => setNewRecallModels(e.target.value)} placeholder="e.g. WH75T4262, WH80T4262" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Hazard Description</label>
                  <textarea className="form-textarea" value={newRecallDesc} onChange={(e) => setNewRecallDesc(e.target.value)} rows={2} required />
                </div>

                <div className="form-group">
                  <label className="form-label">Recommended Field Action</label>
                  <input className="form-input" type="text" value={newRecallAction} onChange={(e) => setNewRecallAction(e.target.value)} placeholder="e.g. Inspect wire harness and fit flame-retardant heat sleeve" required />
                </div>

                <div className="grid-form-2">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Official Source URL</label>
                    <input className="form-input" type="url" value={newRecallUrl} onChange={(e) => setNewRecallUrl(e.target.value)} required />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Source Directorate</label>
                    <input className="form-input" type="text" value={newRecallSource} onChange={(e) => setNewRecallSource(e.target.value)} required />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setShowRecallModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger">
                  Publish Safety Bulletin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        danger
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};
