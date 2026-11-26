import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ShieldCheck, Wrench } from 'lucide-react';
import { CaseDocument, UserProfile } from './lib/types';
import { createCase, fetchCases, getCurrentUser } from './api/client';
import { Navbar } from './components/Navbar';
import { CaseListPage } from './components/CaseListPage';
import { NewCasePage } from './components/NewCasePage';
import { CaseDetailPage } from './components/CaseDetailPage';
import { AdminPortal } from './components/AdminPortal';
import { AccessDenied } from './components/AccessDenied';
import { ToastContainer, ToastMessage } from './components/Toast';

export function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile>(getCurrentUser());
  const [activeView, setActiveView] = useState<'list' | 'new' | 'detail' | 'admin'>(
    currentUser.role === 'ADMIN' ? 'admin' : 'list'
  );
  const [cases, setCases] = useState<CaseDocument[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [queueRefreshTrigger, setQueueRefreshTrigger] = useState(0);

  const notify = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadAllCases = useCallback(async () => {
    setIsLoading(true);
    try {
      let data = await fetchCases();
      if (currentUser.role === 'TECHNICIAN') {
        data = data.filter((c) => c.technicianName?.toLowerCase() === currentUser.name.toLowerCase());
      }
      setCases(data);
      setQueueRefreshTrigger((n) => n + 1);
    } catch (e) {
      console.error('Failed to load cases', e);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    loadAllCases();
  }, [loadAllCases]);

  const handleUserChanged = (newUser: UserProfile) => {
    setCurrentUser(newUser);
    if (newUser.role === 'TECHNICIAN') {
      setActiveView('list');
      notify({
        type: 'info',
        title: `Switched to Field Technician Portal`,
        description: `Viewing assigned territory cases for ${newUser.name}.`
      });
    } else {
      setActiveView('admin');
      notify({
        type: 'info',
        title: `Switched to Admin Command`,
        description: `Signed in as ${newUser.name} (${newUser.title}).`
      });
    }
  };

  const handleSelectCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setActiveView('detail');
  };

  const handleCreateCase = async (doc: Partial<CaseDocument>) => {
    const created = await createCase({
      ...doc,
      technicianName: doc.technicianName || (currentUser.role === 'TECHNICIAN' ? currentUser.name : 'Rajesh Sharma')
    });
    await loadAllCases();
    setSelectedCaseId(created.id);
    setActiveView('detail');
    notify({
      type: 'success',
      title: 'Doorstep Case Created',
      description: `Dossier ${created.caseNumber || created.id} initialized and anchored.`
    });
  };

  const activeCase = cases.find((c) => c.id === selectedCaseId);
  const isAdmin = currentUser.role === 'ADMIN';

  return (
    <div className="app-container">
      <Navbar
        activeView={activeView}
        onNewCase={() => setActiveView('new')}
        onHome={() => setActiveView('list')}
        onOpenAdmin={() => setActiveView('admin')}
        onUserChanged={handleUserChanged}
        queueRefreshTrigger={queueRefreshTrigger}
      />

      <main className="main-content">
        {/* RBAC Role Telemetry Bar */}
        <div
          style={{
            background: isAdmin ? 'var(--danger-bg)' : 'var(--success-bg)',
            border: `1px solid ${isAdmin ? 'var(--danger-border)' : 'var(--success-border)'}`,
            borderRadius: '0.6rem',
            padding: '0.62rem 1rem',
            marginBottom: '1.15rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
            fontSize: '0.8rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontWeight: 800,
                color: isAdmin ? 'var(--danger-text)' : 'var(--success-text)'
              }}
            >
              {isAdmin ? <ShieldCheck size={15} /> : <Wrench size={14} />}
              {isAdmin ? 'Administrator Workspace' : 'Field Technician Portal'}
            </span>
            <span style={{ color: 'var(--text-light)' }}>•</span>
            <span style={{ color: 'var(--text-secondary)' }}>
              Signed in as <strong style={{ color: 'var(--text-main)' }}>{currentUser.name}</strong> ({currentUser.territory || currentUser.location})
            </span>
          </div>

          <div
            style={{
              fontWeight: 600,
              fontSize: '0.76rem',
              color: isAdmin ? 'var(--danger-text)' : 'var(--success-text)'
            }}
          >
            {isAdmin
              ? 'Master RBAC: Inspect, override, reassign & manage authoritative rules'
              : `Field Isolation: Viewing cases assigned to ${currentUser.name} only`}
          </div>
        </div>

        {/* VIEW: ADMIN PORTAL */}
        {activeView === 'admin' &&
          (isAdmin ? (
            <AdminPortal
              onInspectCase={handleSelectCase}
              onSwitchToTechView={() => setActiveView('list')}
              onNotify={notify}
            />
          ) : (
            <AccessDenied
              technicianName={currentUser.name}
              onReturnToCases={() => setActiveView('list')}
            />
          ))}

        {/* VIEW: CASE LIST */}
        {activeView === 'list' && (
          <CaseListPage
            cases={cases}
            onSelectCase={handleSelectCase}
            onNewCase={() => setActiveView('new')}
            isLoading={isLoading}
          />
        )}

        {/* VIEW: NEW CASE */}
        {activeView === 'new' && (
          <NewCasePage
            onSave={handleCreateCase}
            onCancel={() => setActiveView(isAdmin ? 'admin' : 'list')}
          />
        )}

        {/* VIEW: CASE DETAIL */}
        {activeView === 'detail' &&
          (activeCase ? (
            <CaseDetailPage
              caseDoc={activeCase}
              onBack={() => setActiveView(isAdmin ? 'admin' : 'list')}
              onRefresh={loadAllCases}
              onNotify={notify}
            />
          ) : (
            <div className="card" style={{ padding: '2.5rem 1.5rem', textAlign: 'center', maxWidth: 520, margin: '2rem auto' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
                Case Not Found in Active View
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.4rem 0 1.25rem 0' }}>
                This dossier may belong to another territory or has not finished syncing.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setActiveView(isAdmin ? 'admin' : 'list')}
              >
                <ArrowLeft size={15} />
                Return to Portal
              </button>
            </div>
          ))}
      </main>

      <footer
        style={{
          textAlign: 'center',
          padding: '1.2rem 1rem',
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          borderTop: '1px solid var(--border)',
          background: '#ffffff',
          marginTop: 'auto'
        }}
      >
        <strong style={{ color: 'var(--text-secondary)' }}>WarraFix</strong> — Evidence-First Warranty Reconciliation &amp; Field Diagnostics Platform
        <div style={{ marginTop: '0.2rem', color: 'var(--text-light)' }}>
          React + TypeScript PWA (IndexedDB) • Java 21 Spring Boot (Easy Rules 4.1.0) • MongoDB Atlas &amp; Python OCR/RAG
        </div>
        <div style={{ marginTop: '0.35rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          WarraFix © {new Date().getFullYear()}{' '}
          <a
            href="https://github.com/praveensehrawat"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 700 }}
          >
            Praveen Sehrawat
          </a>
        </div>
      </footer>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
