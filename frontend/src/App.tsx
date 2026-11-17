import React, { useState, useEffect } from 'react';
import { CaseDocument } from './lib/types';
import { fetchCases, createCase } from './api/client';
import { db } from './lib/db';
import { Navbar } from './components/Navbar';
import { CaseListPage } from './components/CaseListPage';
import { NewCasePage } from './components/NewCasePage';
import { CaseDetailPage } from './components/CaseDetailPage';

export function App() {
  const [activeView, setActiveView] = useState<'list' | 'new' | 'detail'>('list');
  const [cases, setCases] = useState<CaseDocument[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAllCases();
  }, []);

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
      setCases(data);
    } catch (e) {
      console.error('Failed to load cases', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setActiveView('detail');
  };

  const handleCreateCase = async (doc: Partial<CaseDocument>) => {
    const created = await createCase(doc);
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
      />

      <main className="main-content">
        {activeView === 'list' && (
          <CaseListPage
            cases={cases}
            onSelectCase={handleSelectCase}
            onNewCase={() => setActiveView('new')}
            isLoading={isLoading}
          />
        )}

        {activeView === 'new' && (
          <NewCasePage
            onSave={handleCreateCase}
            onCancel={() => setActiveView('list')}
          />
        )}

        {activeView === 'detail' && activeCase && (
          <CaseDetailPage
            caseDoc={activeCase}
            onBack={() => setActiveView('list')}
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
        <strong>WarrantyRadar India</strong> — Evidence-reconciliation layer for independent appliance technicians.
        <br />
        Built with React + TypeScript PWA (IndexedDB), Java 21 Spring Boot Monolith (Easy Rules 4.1.0), MongoDB Atlas Local & Python OCR/RAG.
      </footer>
    </div>
  );
}

export default App;
