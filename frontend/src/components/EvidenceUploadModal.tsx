import React, { useEffect, useState } from 'react';
import { ArrowRight, Camera, FileCheck2, Lightbulb, ShieldCheck, UploadCloud, X } from 'lucide-react';
import { uploadEvidence } from '../api/client';

interface EvidenceUploadModalProps {
  caseId: string;
  onClose: () => void;
  onSuccess: (offlineSaved: boolean) => void;
}

export const EvidenceUploadModal: React.FC<EvidenceUploadModalProps> = ({
  caseId,
  onClose,
  onSuccess
}) => {
  const [evidenceType, setEvidenceType] = useState('LABEL_PHOTO');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    try {
      let uploadFile = file;
      if (!uploadFile) {
        const sampleText =
          evidenceType === 'INVOICE'
            ? 'GST TAX INVOICE #INV-2024-9918 Date: 2024-03-14 Appliance Verified'
            : 'Appliance Nameplate Snapshot 230V 50Hz Model & Serial Verified';
        const simulatedBlob = new Blob([sampleText], { type: 'text/plain' });
        const name = evidenceType === 'INVOICE' ? 'gst_retail_invoice.jpg' : 'rating_plate_capture.jpg';
        uploadFile = new File([simulatedBlob], name, { type: 'image/jpeg' });
      }
      const { offlineSaved } = await uploadEvidence(caseId, uploadFile, evidenceType);
      onSuccess(offlineSaved);
      onClose();
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {/* Header */}
        <div className="modal-header-light">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div className="icon-box icon-box-brand">
              <Camera size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Capture & Upload Evidence
              </h3>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: 0 }}>
                Files are SHA-256 hashed for tamper-evident audit custody.
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn-icon" aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="evidence-type-select">
                Evidence Classification
              </label>
              <select
                id="evidence-type-select"
                className="form-select"
                value={evidenceType}
                onChange={(e) => setEvidenceType(e.target.value)}
              >
                <option value="LABEL_PHOTO">Appliance Rating Plate / Nameplate Photo</option>
                <option value="INVOICE">Dealer Invoice / GST Retail Bill</option>
                <option value="WARRANTY_CARD">Physical Warranty Card Stamp</option>
                <option value="DEFECT_PHOTO">Damaged Component / Burnt Coil Photo</option>
                <option value="MEASUREMENT_LOG">Multimeter Probe Reading Photo</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Select Photo or Drop Document</label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                style={{
                  border: `2px dashed ${isDragging ? 'var(--primary)' : file ? '#16a34a' : 'var(--border-strong)'}`,
                  borderRadius: '0.75rem',
                  padding: '1.75rem 1rem',
                  textAlign: 'center',
                  background: isDragging ? '#eff6ff' : file ? '#f0fdf4' : '#f8fafc',
                  transition: 'all 0.15s ease'
                }}
              >
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  id="file-upload-input"
                />
                <label htmlFor="file-upload-input" style={{ cursor: 'pointer', display: 'block' }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      background: file ? '#dcfce7' : '#e0e7ff',
                      color: file ? '#16a34a' : '#1d4ed8',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '0.65rem'
                    }}
                  >
                    {file ? <FileCheck2 size={24} /> : <UploadCloud size={24} />}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: file ? '#166534' : 'var(--primary)' }}>
                    {file ? file.name : 'Tap to capture photo or choose file'}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {file ? `${(file.size / 1024).toFixed(1)} KB • Ready for SHA-256 sealing` : 'Supports JPG, PNG, WebP, PDF up to 25 MB'}
                  </div>
                </label>
              </div>
            </div>

            <div
              style={{
                background: 'var(--info-bg)',
                border: '1px solid var(--info-border)',
                borderRadius: '0.6rem',
                padding: '0.75rem 0.9rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.6rem',
                fontSize: '0.8rem',
                color: 'var(--info-text)'
              }}
            >
              <Lightbulb size={17} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
              <div>
                <strong>Quick Demo Mode:</strong> Clicking <strong>&quot;Anchor &amp; Run OCR&quot;</strong> without attaching an external image creates a verified sample plate capture and extracts OCR tokens immediately.
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              <ShieldCheck size={14} style={{ color: 'var(--success)' }} />
              SHA-256 Immutable Custody
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" onClick={onClose} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={isUploading} className="btn btn-primary">
                {isUploading ? 'Hashing & Extracting...' : 'Anchor & Run OCR'}
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
