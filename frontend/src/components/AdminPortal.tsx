import React, { useState, useEffect } from 'react';
import { 
  AdminKpis, 
  CaseDocument, 
  RuleDocument, 
  RecallNotice, 
  AuditEvent 
} from '../lib/types';
import { 
  fetchAdminKpis, 
  fetchAdminCases, 
  adminOverrideCase, 
  fetchAdminRules, 
  createAdminRule, 
  deleteAdminRule, 
  fetchAdminRecalls, 
  createAdminRecall, 
  deleteAdminRecall, 
  fetchAdminAudit,
  getCurrentUser
} from '../api/client';

interface AdminPortalProps {
  onInspectCase: (caseId: string) => void;
  onSwitchToTechView: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ onInspectCase, onSwitchToTechView }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'cases' | 'rules' | 'recalls' | 'audit'>('overview');
  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [cases, setCases] = useState<CaseDocument[]>([]);
  const [rules, setRules] = useState<RuleDocument[]>([]);
  const [recalls, setRecalls] = useState<RecallNotice[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>([]);
  const [techFilter, setTechFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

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
    } catch (err) {
      console.error('Error loading admin portal data', err);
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
          status: overrideStatus as any,
          customerName: overrideCustomer,
          customerPhone: overridePhone,
          serviceLocation: overrideLocation
        },
        overrideReason || 'Administrative reassignment and fact revision'
      );
      setOverrideModalCase(null);
      await loadAllData();
    } catch (e) {
      alert('Failed to override case: ' + e);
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
    } catch (e) {
      alert('Failed to create rule: ' + e);
    }
  };

  const handleDeleteRule = async (id: string) => {
    if (!confirm('Are you sure you want to deactivate and delete this official warranty rule?')) return;
    await deleteAdminRule(id);
    await loadAllData();
  };

  const handleCreateRecall = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const modelList = newRecallModels.split(',').map(m => m.trim()).filter(Boolean);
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
      await loadAllData();
    } catch (e) {
      alert('Failed to publish recall notice: ' + e);
    }
  };

  const handleDeleteRecall = async (id: string) => {
    if (!confirm('Are you sure you want to archive this safety recall bulletin?')) return;
    await deleteAdminRecall(id);
    await loadAllData();
  };

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Top Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: '#ffffff',
        borderRadius: '0.85rem',
        padding: '1.5rem 1.75rem',
        marginBottom: '1.5rem',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.15)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <span style={{
              background: '#ef4444',
              color: '#ffffff',
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '0.15rem 0.55rem',
              borderRadius: 4,
              letterSpacing: '0.06em'
            }}>
              MASTER ADMIN
            </span>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
              Organization: <strong>org-demo</strong>
            </span>
          </div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>
            Executive Command Center & Case Oversight
          </h1>
          <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '0.25rem' }}>
            Logged in as <strong>{adminUser.name}</strong> ({adminUser.title}) — Master control over rules, bulletins, and field technicians.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={onSwitchToTechView}
            className="btn"
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              fontWeight: 600,
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            👁️ Preview Field Technician View
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '2px solid #e2e8f0',
        marginBottom: '1.5rem',
        gap: '0.5rem',
        overflowX: 'auto'
      }}>
        <button
          onClick={() => setActiveTab('overview')}
          style={{
            padding: '0.75rem 1.25rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            borderBottom: activeTab === 'overview' ? '3px solid #2563eb' : '3px solid transparent',
            color: activeTab === 'overview' ? '#2563eb' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          📊 Executive KPIs
        </button>

        <button
          onClick={() => setActiveTab('cases')}
          style={{
            padding: '0.75rem 1.25rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            borderBottom: activeTab === 'cases' ? '3px solid #2563eb' : '3px solid transparent',
            color: activeTab === 'cases' ? '#2563eb' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          📁 All Technician Cases ({cases.length})
        </button>

        <button
          onClick={() => setActiveTab('rules')}
          style={{
            padding: '0.75rem 1.25rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            borderBottom: activeTab === 'rules' ? '3px solid #2563eb' : '3px solid transparent',
            color: activeTab === 'rules' ? '#2563eb' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          ⚖️ EasyRules Policy Clauses ({rules.length})
        </button>

        <button
          onClick={() => setActiveTab('recalls')}
          style={{
            padding: '0.75rem 1.25rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            borderBottom: activeTab === 'recalls' ? '3px solid #2563eb' : '3px solid transparent',
            color: activeTab === 'recalls' ? '#2563eb' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          🚨 Official Safety Bulletins ({recalls.length})
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          style={{
            padding: '0.75rem 1.25rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            borderBottom: activeTab === 'audit' ? '3px solid #2563eb' : '3px solid transparent',
            color: activeTab === 'audit' ? '#2563eb' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          📜 Master Audit Trail
        </button>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
          Loading command center data...
        </div>
      )}

      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {!loading && activeTab === 'overview' && (
        <div>
          {/* KPI Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '1.75rem'
          }}>
            <div style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '0.65rem', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Total Organization Cases</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>{kpis?.totalCases || 0}</div>
              <div style={{ fontSize: '0.75rem', color: '#16a34a', marginTop: '0.25rem' }}>Active Across Field Technicians</div>
            </div>

            <div style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '0.65rem', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Open / Active Visits</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#2563eb', marginTop: '0.25rem' }}>{kpis?.openCases || 0}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>Awaiting on-site assessment</div>
            </div>

            <div style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '0.65rem', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Active Recall Bulletins</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#dc2626', marginTop: '0.25rem' }}>{kpis?.activeRecallsCount || 0}</div>
              <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem' }}>BIS & OEM Safety Campaigns</div>
            </div>

            <div style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '0.65rem', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>EasyRules Clauses</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#16a34a', marginTop: '0.25rem' }}>{kpis?.activeRulesCount || 0}</div>
              <div style={{ fontSize: '0.75rem', color: '#16a34a', marginTop: '0.25rem' }}>100% Human-Approved</div>
            </div>
          </div>

          {/* Breakdown sections */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
            {/* Field Technicians Card */}
            <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '0.65rem', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem' }}>
                Field Technicians & Assigned Cases
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {['Rajesh Sharma', 'Mohammed Farooq'].map(tech => {
                  const techCases = cases.filter(c => c.technicianName === tech);
                  return (
                    <div key={tech} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem 1rem',
                      background: '#f8fafc',
                      borderRadius: '0.5rem',
                      border: '1px solid #e2e8f0'
                    }}>
                      <div>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{tech}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          Role: Field Technician • Location: {tech === 'Rajesh Sharma' ? 'Bengaluru South' : 'Noida / NCR'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span className="badge badge-success" style={{ fontSize: '0.8rem' }}>
                          {techCases.length} Cases
                        </span>
                        <button
                          onClick={() => {
                            setTechFilter(tech);
                            setActiveTab('cases');
                          }}
                          className="btn"
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#e2e8f0' }}
                        >
                          View Cases →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Failing Components Distribution */}
            <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '0.65rem', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem' }}>
                Component Defect Distribution
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {Object.entries(kpis?.failingComponents || {}).map(([comp, count]) => (
                  <div key={comp} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: '#f8fafc', borderRadius: '0.4rem' }}>
                    <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{comp.replace('_', ' ')}</span>
                    <span style={{ fontWeight: 700, color: '#2563eb' }}>{count} reported</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALL CASES & LIVE OVERRIDE */}
      {!loading && activeTab === 'cases' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>Filter by Technician:</label>
              <select
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                style={{ padding: '0.45rem 0.75rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1', fontSize: '0.85rem', fontWeight: 600 }}
              >
                <option value="ALL">All Technicians (Master List)</option>
                <option value="Rajesh Sharma">Rajesh Sharma (Bengaluru)</option>
                <option value="Mohammed Farooq">Mohammed Farooq (Noida)</option>
              </select>
            </div>

            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Showing <strong>{cases.length}</strong> cases • Admin can edit, reassign, or force status updates.
            </div>
          </div>

          <div style={{ background: '#ffffff', borderRadius: '0.65rem', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 700 }}>
                <tr>
                  <th style={{ padding: '0.75rem 1rem' }}>Case Number</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Assigned Technician</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Customer & Location</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Appliance Identity</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Admin Actions</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#1e3a8a' }}>
                      {c.caseNumber || c.id}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ fontWeight: 600, color: '#0f172a' }}>{c.technicianName || 'Unassigned'}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <div style={{ fontWeight: 600 }}>{c.customerName || 'N/A'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.serviceLocation || 'No address logged'}</div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <div style={{ fontWeight: 600 }}>{c.device?.brand} {c.device?.modelNormalized || c.device?.modelRaw}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Fault: {c.device?.failureComponent || 'unspecified'}</div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span className={`badge ${
                        c.status === 'ASSESSED' ? 'badge-success' :
                        c.status === 'OVERRIDDEN' ? 'badge-danger' : 'badge-warning'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => openOverrideModal(c)}
                          className="btn"
                          style={{
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            border: '1px solid #bfdbfe',
                            fontSize: '0.75rem',
                            padding: '0.35rem 0.65rem'
                          }}
                        >
                          ✏️ Admin Override
                        </button>
                        <button
                          onClick={() => onInspectCase(c.id)}
                          className="btn"
                          style={{
                            background: '#f8fafc',
                            color: '#0f172a',
                            border: '1px solid #cbd5e1',
                            fontSize: '0.75rem',
                            padding: '0.35rem 0.65rem'
                          }}
                        >
                          Inspect →
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: WARRANTY RULES ENGINE */}
      {!loading && activeTab === 'rules' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Deterministic EasyRules Policy Clauses</h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                All clauses evaluated by the Java monolith. Technicians cannot modify authoritative rules.
              </div>
            </div>
            <button
              onClick={() => setShowRuleModal(true)}
              className="btn btn-primary"
              style={{ background: '#16a34a', fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
            >
              + Add Official Warranty Rule
            </button>
          </div>

          <div style={{ background: '#ffffff', borderRadius: '0.65rem', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 700 }}>
                <tr>
                  <th style={{ padding: '0.75rem 1rem' }}>Rule ID</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Brand & Category</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Component</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Coverage Type</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Term (Mos)</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Official Clause Citation</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 700, fontFamily: 'monospace' }}>
                      {r.id || r.ruleId}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <strong>{r.brand}</strong> ({r.productCategory})
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textTransform: 'capitalize' }}>
                      {r.component?.replace('_', ' ')}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>
                        {r.coverageType}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>
                      {r.durationMonths} mos ({Math.round(r.durationMonths / 12)} yrs)
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <div>{r.clauseRef}</div>
                      {r.sourceUrl && (
                        <a href={r.sourceUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: '#2563eb' }}>
                          View Source Link ↗
                        </a>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      <button
                        onClick={() => handleDeleteRule(r.id)}
                        className="btn"
                        style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SAFETY RECALLS HUB */}
      {!loading && activeTab === 'recalls' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Official Safety Recalls & Bulletins</h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Central repository of BIS announcements & manufacturer service advisories.
              </div>
            </div>
            <button
              onClick={() => setShowRecallModal(true)}
              className="btn btn-primary"
              style={{ background: '#dc2626', fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
            >
              + Publish Safety Bulletin
            </button>
          </div>

          <div style={{ background: '#ffffff', borderRadius: '0.65rem', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 700 }}>
                <tr>
                  <th style={{ padding: '0.75rem 1rem' }}>Notice ID</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Brand & Severity</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Bulletin Title</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Affected Models</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Recommended Field Action</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recalls.map((n) => (
                  <tr key={n.noticeId} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 700, fontFamily: 'monospace' }}>
                      {n.noticeId}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <div><strong>{n.brand}</strong></div>
                      <span className="badge badge-danger" style={{ fontSize: '0.65rem' }}>
                        {n.severity}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>
                      {n.title}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      {n.affectedModels?.join(', ') || 'N/A'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <div style={{ color: '#b91c1c', fontWeight: 600 }}>{n.recommendedAction}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Source: {n.sourceName}</div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      <button
                        onClick={() => handleDeleteRecall(n.noticeId)}
                        className="btn"
                        style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                      >
                        Archive
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: MASTER AUDIT TRAIL */}
      {!loading && activeTab === 'audit' && (
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Organization Immutable Audit Feed</h2>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Full audit trail recording who verified facts, evaluated rules, downloaded packets, or executed admin overrides.
            </div>
          </div>

          <div style={{ background: '#ffffff', borderRadius: '0.65rem', border: '1px solid #e2e8f0', padding: '1.25rem' }}>
            {auditLogs.length === 0 ? (
              <div style={{ color: '#64748b', textAlign: 'center', padding: '2rem' }}>No recent audit events logged.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {auditLogs.map((a, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    background: a.eventType === 'ADMIN_OVERRIDE' ? '#fef2f2' : '#f8fafc',
                    borderRadius: '0.5rem',
                    border: a.eventType === 'ADMIN_OVERRIDE' ? '1px solid #fecaca' : '1px solid #e2e8f0'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className={`badge ${
                          a.eventType === 'ADMIN_OVERRIDE' ? 'badge-danger' :
                          a.eventType === 'RULE_EVALUATED' ? 'badge-success' : 'badge-warning'
                        }`} style={{ fontSize: '0.68rem' }}>
                          {a.eventType}
                        </span>
                        <span style={{ fontWeight: 700, color: '#0f172a' }}>{a.description}</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
                        Actor: <strong>{a.actor}</strong> • Case ID: <span style={{ fontFamily: 'monospace' }}>{a.caseId}</span>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                      {new Date(a.timestamp).toLocaleTimeString()} • {new Date(a.timestamp).toLocaleDateString()}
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
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '0.85rem',
            maxWidth: 580,
            width: '100%',
            padding: '1.75rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.25rem' }}>
              Admin Override: {overrideModalCase.caseNumber || overrideModalCase.id}
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Appliance: <strong>{overrideModalCase.device?.brand} {overrideModalCase.device?.modelNormalized}</strong>. 
              All changes are logged to the immutable audit trail.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>Reassign Field Technician</label>
                <select
                  value={overrideTech}
                  onChange={(e) => setOverrideTech(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                >
                  <option value="Rajesh Sharma">Rajesh Sharma (Senior Field Tech - Bengaluru)</option>
                  <option value="Mohammed Farooq">Mohammed Farooq (Field Tech - Noida)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>Case Status</label>
                <select
                  value={overrideStatus}
                  onChange={(e) => setOverrideStatus(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                >
                  <option value="OPEN">OPEN (Awaiting Technician Action)</option>
                  <option value="IN_PROGRESS">IN_PROGRESS (Under Field Inspection)</option>
                  <option value="ASSESSED">ASSESSED (Rules Evaluated)</option>
                  <option value="OVERRIDDEN">OVERRIDDEN (Admin Management Review)</option>
                  <option value="CLOSED">CLOSED (Completed & Billed)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>Customer Name</label>
                <input
                  type="text"
                  value={overrideCustomer}
                  onChange={(e) => setOverrideCustomer(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>Customer Phone</label>
                <input
                  type="text"
                  value={overridePhone}
                  onChange={(e) => setOverridePhone(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>Service Location</label>
                <input
                  type="text"
                  value={overrideLocation}
                  onChange={(e) => setOverrideLocation(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#dc2626' }}>Reason for Override (Audit Log)</label>
                <input
                  type="text"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="e.g. Reassigned to specialist technician due to inverted motor PCB"
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #fca5a5', fontSize: '0.85rem', background: '#fff5f5' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button
                onClick={() => setOverrideModalCase(null)}
                className="btn"
                style={{ background: '#e2e8f0', color: '#334155' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveOverride}
                className="btn btn-primary"
                style={{ background: '#dc2626', color: '#ffffff', fontWeight: 700 }}
              >
                Save Override Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD RULE MODAL */}
      {showRuleModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '0.85rem',
            maxWidth: 580,
            width: '100%',
            padding: '1.75rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
              Add Authoritative Warranty Policy Rule
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Requires human review. Only human-approved rules enter the deterministic EasyRules evaluation pipeline.
            </p>

            <form onSubmit={handleCreateRule} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Brand</label>
                  <input
                    type="text"
                    value={newRuleBrand}
                    onChange={(e) => setNewRuleBrand(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Product Category</label>
                  <select
                    value={newRuleCategory}
                    onChange={(e) => setNewRuleCategory(e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  >
                    <option value="washing_machine">Washing Machine</option>
                    <option value="refrigerator">Refrigerator</option>
                    <option value="air_conditioner">Air Conditioner</option>
                    <option value="microwave">Microwave Oven</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Component</label>
                  <input
                    type="text"
                    value={newRuleComponent}
                    onChange={(e) => setNewRuleComponent(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Coverage Type</label>
                  <select
                    value={newRuleCoverage}
                    onChange={(e) => setNewRuleCoverage(e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  >
                    <option value="parts_only">Parts Only</option>
                    <option value="parts_and_labour">Parts & Labour</option>
                    <option value="labour">Labour Only</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Duration (Months)</label>
                  <input
                    type="number"
                    value={newRuleMonths}
                    onChange={(e) => setNewRuleMonths(Number(e.target.value))}
                    required
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Official Clause Reference</label>
                <input
                  type="text"
                  value={newRuleClause}
                  onChange={(e) => setNewRuleClause(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Official Manufacturer URL</label>
                <input
                  type="url"
                  value={newRuleUrl}
                  onChange={(e) => setNewRuleUrl(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setShowRuleModal(false)}
                  className="btn"
                  style={{ background: '#e2e8f0' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ background: '#16a34a' }}
                >
                  Approve & Save Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD RECALL MODAL */}
      {showRecallModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '0.85rem',
            maxWidth: 600,
            width: '100%',
            padding: '1.75rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
              Publish Official Safety Recall Bulletin
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Ingest safety announcements from BIS or manufacturer technical bulletins.
            </p>

            <form onSubmit={handleCreateRecall} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Notice ID</label>
                  <input
                    type="text"
                    value={newRecallId}
                    onChange={(e) => setNewRecallId(e.target.value)}
                    placeholder="e.g. REC-IN-2024-WHIRL-0912"
                    required
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Brand</label>
                  <input
                    type="text"
                    value={newRecallBrand}
                    onChange={(e) => setNewRecallBrand(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Bulletin Title</label>
                <input
                  type="text"
                  value={newRecallTitle}
                  onChange={(e) => setNewRecallTitle(e.target.value)}
                  placeholder="e.g. Top-Load Heating Element Moisture Intrusion"
                  required
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Severity</label>
                  <select
                    value={newRecallSeverity}
                    onChange={(e) => setNewRecallSeverity(e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  >
                    <option value="HIGH_RISK_FIRE_OR_SMOKE">HIGH_RISK_FIRE_OR_SMOKE</option>
                    <option value="ELECTRICAL_SHOCK_HAZARD">ELECTRICAL_SHOCK_HAZARD</option>
                    <option value="MECHANICAL_FAILURE">MECHANICAL_FAILURE</option>
                    <option value="SAFETY_CAMPAIGN">SAFETY_CAMPAIGN</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Model Prefix</label>
                  <input
                    type="text"
                    value={newRecallPrefix}
                    onChange={(e) => setNewRecallPrefix(e.target.value)}
                    placeholder="e.g. WH75T"
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Affected Models (Comma-separated)</label>
                <input
                  type="text"
                  value={newRecallModels}
                  onChange={(e) => setNewRecallModels(e.target.value)}
                  placeholder="e.g. WH75T4262, WH80T4262"
                  required
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Hazard Description</label>
                <textarea
                  value={newRecallDesc}
                  onChange={(e) => setNewRecallDesc(e.target.value)}
                  rows={2}
                  required
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Recommended Technician Field Action</label>
                <input
                  type="text"
                  value={newRecallAction}
                  onChange={(e) => setNewRecallAction(e.target.value)}
                  placeholder="e.g. Inspect wire harness and fit flame-retardant heat sleeve free of charge"
                  required
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Official Source URL</label>
                  <input
                    type="url"
                    value={newRecallUrl}
                    onChange={(e) => setNewRecallUrl(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>Source Directorate</label>
                  <input
                    type="text"
                    value={newRecallSource}
                    onChange={(e) => setNewRecallSource(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '0.4rem', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setShowRecallModal(false)}
                  className="btn"
                  style={{ background: '#e2e8f0' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ background: '#dc2626' }}
                >
                  Publish Safety Bulletin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
