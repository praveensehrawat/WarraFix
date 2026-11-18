import React, { useState, useEffect } from 'react';
import { CaseDocument, UserProfile } from './lib/types';
import { fetchCases, createCase, getCurrentUser } from './api/client';
import { db } from './lib/db';
import { Navbar } from './components/Navbar';
import { CaseListPage } from './components/CaseListPage';
import { NewCasePage } from './components/NewCasePage';
import { CaseDetailPage } from './components/CaseDetailPage';
import { AdminPortal } from './components/AdminPortal';
import { AccessDenied } from './components/AccessDenied';

export function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile>(getCurrentUser());
  const [activeView, setActiveView] = useState<'list' | 'new' | 'detail' | 'admin'>(
    currentUser.role === 'ADMIN' ? 'admin' : 'list'
  );
  const [cases, setCases] = useState<CaseDocument[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAllCases();
  }, [currentUser]);

  const loadAllCases = async () => {
    setIsLoading(true);
    try {
      let data = await fetchCases();
      if (!data || data.length === 0) {
        // Seed default demo cases into IndexedDB if empty
        const seed1: CaseDocument = {
          id: 'CASE-DEMO-001',
          caseNumber: 'WR-2024-8841',
          organizationId: 'org-demo',
          technicianName: 'Rajesh Sharma',
          customerName: 'Sunita Menon',
          customerPhone: '+91 98450 12345',
          serviceLocation: 'Flat 402, Green Glen Layout, Bellandur, Bengaluru',
          status: 'OPEN',
          issueSummary: 'Washer will not agitate or spin; grinding noise from lower motor housing.',
          openedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
          device: {
            brand: 'Samsung',
            category: 'washing_machine',
            modelRaw: 'WA65T4262BW/TL',
            modelNormalized: 'WA65T4262BW',
            serialRaw: '07X453ZN800192K',
            failureComponent: 'motor',
            market: 'IN',
            purchaseDate: new Date(Date.now() - 3 * 365 * 86400 * 1000).toISOString()
          }
        };

        const seed2: CaseDocument = {
          id: 'CASE-DEMO-002',
          caseNumber: 'WR-2024-8842',
          organizationId: 'org-demo',
          technicianName: 'Mohammed Farooq',
          customerName: 'Vikram Singhania',
          customerPhone: '+91 98110 56789',
          serviceLocation: 'B-12, Sector 62, Noida',
          status: 'OPEN',
          issueSummary: 'Direct drive motor stator burnt out.',
          openedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
          device: {
            brand: 'LG',
            category: 'washing_machine',
            modelRaw: 'FHM1207ZDL',
            modelNormalized: 'FHM1207ZDL',
            serialRaw: 'LG-IN-2013-X99',
            failureComponent: 'motor',
            market: 'IN',
            purchaseDate: new Date(Date.now() - 11 * 365 * 86400 * 1000).toISOString()
          }
        };

        await db.cases.bulkPut([
          { id: seed1.id, caseNumber: seed1.caseNumber!, brand: 'Samsung', model: 'WA65T4262BW', status: 'OPEN', customerName: 'Sunita Menon', synced: true, lastModified: Date.now(), data: seed1 },
          { id: seed2.id, caseNumber: seed2.caseNumber!, brand: 'LG', model: 'FHM1207ZDL', status: 'OPEN', customerName: 'Vikram Singhania', synced: true, lastModified: Date.now(), data: seed2 }
        ]);

        data = [seed1, seed2];
      }

      // Filter by technician if role is TECHNICIAN
      if (currentUser.role === 'TECHNICIAN') {
        data = data.filter(c => c.technicianName?.toLowerCase() === currentUser.name.toLowerCase());
      }

      setCases(data);
    } catch (e) {
      console.error('Failed to load cases', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserChanged = (newUser: UserProfile) => {
    setCurrentUser(newUser);
    if (newUser.role === 'TECHNICIAN') {
      // Technicians automatically land on their case list; forbidden from staying on admin portal
      setActiveView('list');
    } else {
      setActiveView('admin');
    }
  };

  const handleSelectCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setActiveView('detail');
  };

  const handleCreateCase = async (doc: Partial<CaseDocument>) => {
    const created = await createCase({
      ...doc,
      technicianName: doc.technicianName || currentUser.name
    });
    await loadAllCases();
    setSelectedCaseId(created.id);
    setActiveView('detail');
  };

  const activeCase = cases.find(c => c.id === selectedCaseId);

  return (
    <div className="app-container">
      <Navbar
        activeView={activeView}
        onNewCase={() => setActiveView('new')}
        onHome={() => setActiveView('list')}
        onOpenAdmin={() => setActiveView('admin')}
        onUserChanged={handleUserChanged}
      />

      <main className="main-content">
        {/* Role Banner Indicator */}
        <div style={{
          background: currentUser.role === 'ADMIN' ? '#fef2f2' : '#f0fdf4',
          border: `1px solid ${currentUser.role === 'ADMIN' ? '#fecaca' : '#bbf7d0'}`,
          borderRadius: '0.5rem',
          padding: '0.6rem 1rem',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          fontSize: '0.8rem'
        }}>
          <div>
            <strong>Active Portal:</strong>{' '}
            <span style={{
              fontWeight: 800,
              color: currentUser.role === 'ADMIN' ? '#b91c1c' : '#15803d'
            }}>
              {currentUser.role === 'ADMIN' ? '🛡️ Administrator Workspace' : '🔧 Field Technician Portal'}
            </span>
            {' • '}
            <span>Signed in as <strong>{currentUser.name}</strong> ({currentUser.location})</span>
          </div>

          <div>
            {currentUser.role === 'ADMIN' ? (
              <span style={{ color: '#b91c1c', fontWeight: 600 }}>
                Master Access: Can inspect, override, reassign cases, manage EasyRules & safety notices
              </span>
            ) : (
              <span style={{ color: '#15803d', fontWeight: 600 }}>
                Field Mode: Viewing only cases assigned to {currentUser.name} (Admin portal restricted)
              </span>
            )}
          </div>
        </div>

        {/* VIEW: ADMIN PORTAL */}
        {activeView === 'admin' && (
          currentUser.role === 'ADMIN' ? (
            <AdminPortal
              onInspectCase={handleSelectCase}
              onSwitchToTechView={() => setActiveView('list')}
            />
          ) : (
            <AccessDenied
              technicianName={currentUser.name}
              onReturnToCases={() => setActiveView('list')}
            />
          )
        )}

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
            onCancel={() => setActiveView(currentUser.role === 'ADMIN' ? 'admin' : 'list')}
          />
        )}

        {/* VIEW: CASE DETAIL */}
        {activeView === 'detail' && activeCase && (
          <CaseDetailPage
            caseDoc={activeCase}
            onBack={() => setActiveView(currentUser.role === 'ADMIN' ? 'admin' : 'list')}
            onRefresh={loadAllCases}
          />
        )}
      </main>

      <footer style={{
        textAlign: 'center',
        padding: '1.25rem',
        fontSize: '0.75rem',
        color: '#64748b',
        borderTop: '1px solid #e2e8f0',
        background: '#ffffff',
        marginTop: 'auto'
      }}>
        <strong>WarrantyRadar India</strong> — Evidence-reconciliation layer with Strict RBAC (Admin Master & Field Tech Portals).
        <br />
        Built with React + TypeScript PWA (IndexedDB), Java 21 Spring Boot Monolith (Easy Rules 4.1.0), MongoDB Atlas Local & Python OCR/RAG.
      </footer>
    </div>
  );
}

export default App;
