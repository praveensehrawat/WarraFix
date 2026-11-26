import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Languages,
  MessageCircle,
  Square,
  Volume2,
  X
} from 'lucide-react';
import { AssessmentDocument, CaseDocument } from '../lib/types';

interface VernacularScriptModalProps {
  caseDoc: CaseDocument;
  assessment: AssessmentDocument;
  onClose: () => void;
  onCopied?: () => void;
}

type SupportedLanguage = 'hi' | 'kn' | 'ta' | 'te' | 'en';

interface ScriptContent {
  title: string;
  salutation: string;
  coverageHeading: string;
  coverageBody: string;
  labourHeading: string;
  labourBody: string;
  nextSteps: string;
  legalNotice: string;
  speechText: string;
  langCode: string;
}

export const VernacularScriptModal: React.FC<VernacularScriptModalProps> = ({
  caseDoc,
  assessment,
  onClose,
  onCopied
}) => {
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('hi');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  const brand = caseDoc.device?.brand || 'Samsung';
  const model = caseDoc.device?.modelNormalized || caseDoc.device?.modelRaw || 'WA65T4262BW';
  const component = (caseDoc.device?.failureComponent || 'motor').replace(/_/g, ' ');
  const isCovered = assessment.resultStatus === 'SUPPORTED_BY_EVIDENCE' || assessment.resultStatus === 'POTENTIAL_COVERAGE';
  const termMonths = assessment.assessmentItems?.[0]?.durationMonths || 120;
  const termYears = Math.max(1, Math.round(termMonths / 12));
  const clause = assessment.assessmentItems?.[0]?.clauseRef || 'Official OEM Clause';

  const scripts: Record<SupportedLanguage, ScriptContent> = {
    en: {
      title: 'English (Standard Doorstep Briefing)',
      salutation: `Hello ${caseDoc.customerName || 'Sir/Madam'}, I have completed the technical inspection of your ${brand} appliance (Model: ${model}).`,
      coverageHeading: isCovered ? 'OEM Parts Coverage Supported' : 'Warranty Term Expired / Review Required',
      coverageBody: isCovered
        ? `Under official ${brand} policy (${clause}), your ${component} falls within the ${termYears}-year OEM parts coverage term (${termMonths} months). Eligible spare parts are covered.`
        : `Based on documented purchase chronology and ${clause}, the ${termYears}-year term has elapsed. Standard OEM repair rates apply.`,
      labourHeading: 'Technician Visiting & Labour Fee',
      labourBody: isCovered
        ? `Replacement part cost covered by ${brand} subject to OEM desk sign-off. Standard technician inspection, uninstall/reinstall labour, and local transport remain billable.`
        : `Both OEM replacement components and technician on-site labour charges are billable per standard estimate.`,
      nextSteps: 'Shall I share the official PDF Case Evidence Packet and proceed with the service estimate?',
      legalNotice: 'WarraFix cites manufacturer clauses verbatim for transparent doorstep service without bias.',
      speechText: isCovered
        ? `Hello ${caseDoc.customerName || 'Customer'}. I inspected your ${brand} ${model}. Under official policy, your ${component} is within the ${termYears} year parts warranty. Standard visiting and labour charges apply. Should we proceed?`
        : `Hello ${caseDoc.customerName || 'Customer'}. I inspected your ${brand} ${model}. Based on purchase records, the ${termYears} year coverage term for ${component} has ended. Standard parts and labour charges will apply. Should we proceed?`,
      langCode: 'en-IN'
    },
    hi: {
      title: 'हिंदी (Hindi Vernacular Script)',
      salutation: `नमस्ते ${caseDoc.customerName || 'जी'}, मैंने आपकी ${brand} मशीन (मॉडल: ${model}) की तकनीकी जांच पूरी कर ली है।`,
      coverageHeading: isCovered ? 'कंपनी पार्ट्स वारंटी मान्य (फ्री स्पेयर पार्ट)' : 'वारंटी अवधि समाप्त',
      coverageBody: isCovered
        ? `${brand} की आधिकारिक नीति (${clause}) के तहत आपका ${component} ${termYears}-वर्षीय वारंटी में शामिल है। मुख्य पार्ट कंपनी से बिना पार्ट शुल्क के बदलवाया जा सकता है।`
        : `खरीद की तारीख और आधिकारिक नियम के अनुसार ${component} की मानक वारंटी अवधि समाप्त हो चुकी है। नियमानुसार रिपेयर शुल्क लागू होगा।`,
      labourHeading: 'लेबर एवं सर्विस शुल्क विवरण',
      labourBody: isCovered
        ? `कृपया ध्यान दें: मुख्य पार्ट (${component}) कंपनी नीति के अनुसार कवर्ड है, परंतु तकनीशियन का ऑन-साइट लेबर, डायग्नोस्टिक और विजिटिंग शुल्क लागू रहेगा।`
        : `पार्ट्स और लेबर का कुल अनुमानित खर्च हमारे आधिकारिक एस्टीमेट के अनुसार रहेगा।`,
      nextSteps: 'क्या मैं आपको आधिकारिक केस एविडेंस पैकेट (PDF) भेजकर आगे की प्रक्रिया शुरू करूं?',
      legalNotice: 'वारफिक्स (WarraFix) स्वतंत्र तकनीशियनों के लिए साक्ष्य-आधारित प्रणाली है जो आधिकारिक नियमों को स्पष्ट दर्शाती है।',
      speechText: isCovered
        ? `नमस्ते ${caseDoc.customerName || 'जी'}। आपकी ${brand} मशीन का ${component} आधिकारिक ${termYears} साल की वारंटी में कवर्ड है। केवल लेबर और सर्विस चार्ज लगेगा। क्या हम आगे काम शुरू करें?`
        : `नमस्ते ${caseDoc.customerName || 'जी'}। आपकी ${brand} मशीन के ${component} की मानक वारंटी अवधि समाप्त हो चुकी है। पार्ट और लेबर दोनों शुल्क लागू होंगे। क्या हम काम शुरू करें?`,
      langCode: 'hi-IN'
    },
    kn: {
      title: 'ಕನ್ನಡ (Kannada Karnataka Script)',
      salutation: `ನಮಸ್ಕಾರ ${caseDoc.customerName || 'ಅವರೇ'}, ನಿಮ್ಮ ${brand} ಯಂತ್ರದ (ಮಾದರಿ: ${model}) ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಂಡಿದೆ.`,
      coverageHeading: isCovered ? 'ಕಂಪನಿ ಬಿಡಿಭಾಗ ವಾರಂಟಿ ಅನ್ವಯಿಸುತ್ತದೆ' : 'ವಾರಂಟಿ ಅವಧಿ ಮುಗಿದಿದೆ',
      coverageBody: isCovered
        ? `${brand} ಅಧಿಕೃತ ನೀತಿಯಂತೆ (${clause}), ನಿಮ್ಮ ${component} ${termYears} ವರ್ಷಗಳ ವಾರಂಟಿಯಲ್ಲಿ ಒಳಗೊಂಡಿದೆ.`
        : `ಖರೀದಿ ದಿನಾಂಕದ ಪ್ರಕಾರ ಸಾಮಾನ್ಯ ವಾರಂಟಿ ಅವಧಿ ಮುಗಿದಿದೆ. ಪ್ರಮಾಣಿತ ಸೇವಾ ದರಗಳು ಅನ್ವಯಿಸುತ್ತವೆ.`,
      labourHeading: 'ಸೇವಾ ಶುಲ್ಕ ಮತ್ತು ಲೇಬರ್',
      labourBody: isCovered
        ? `ಗಮನಿಸಿ: ಮುಖ್ಯ ಬಿಡಿಭಾಗ ಕಂಪನಿ ನಿಯಮದಡಿ ಬರುತ್ತದೆ, ಆದರೆ ಸ್ಥಳದಲ್ಲೇ ತಂತ್ರಜ್ಞರ ಲೇಬರ್ ಮತ್ತು ಸರ್ವಿಸ್ ಚಾರ್ಜ್ ಅನ್ವಯಿಸುತ್ತದೆ.`
        : `ಎಲ್ಲಾ ಬಿಡಿಭಾಗಗಳು ಮತ್ತು ಲೇಬರ್ ವೆಚ್ಚಗಳು ಅಂದಾಜು ಪಟ್ಟಿಯಂತೆ ಇರುತ್ತವೆ.`,
      nextSteps: 'ನಾವು ಅಧಿಕೃತ ವರದಿ ಸಿದ್ಧಪಡಿಸಿ ಮುಂದುವರಿಯಬಹುದೇ?',
      legalNotice: 'ವಾರಾಫಿಕ್ಸ್ (WarraFix) ಅಧಿಕೃತ ಮೂಲಗಳ ಆಧಾರದ ಮೇಲೆ ನಿಖರ ಮಾಹಿತಿ ನೀಡುವ ಸ್ವತಂತ್ರ ವ್ಯವಸ್ಥೆಯಾಗಿದೆ.',
      speechText: isCovered
        ? `ನಮಸ್ಕಾರ. ನಿಮ್ಮ ${brand} ಉಪಕರಣದ ${component} ${termYears} ವರ್ಷಗಳ ವಾರಂಟಿಯಲ್ಲಿದೆ. ಲೇಬರ್ ಚಾರ್ಜ್ ಅನ್ವಯಿಸುತ್ತದೆ. ಕೆಲಸ ಮುಂದುವರಿಸೋಣವೇ?`
        : `ನಮಸ್ಕಾರ. ನಿಮ್ಮ ${brand} ಉಪಕರಣದ ವಾರಂಟಿ ಅವಧಿ ಮುಗಿದಿದೆ. ಬಿಡಿಭಾಗ ಮತ್ತು ಲೇಬರ್ ಶುಲ್ಕ ಅನ್ವಯಿಸುತ್ತದೆ. ಕೆಲಸ ಮುಂದುವರಿಸೋಣವೇ?`,
      langCode: 'kn-IN'
    },
    ta: {
      title: 'தமிழ் (Tamil Nadu Script)',
      salutation: `வணக்கம் ${caseDoc.customerName || 'அவர்களே'}, உங்கள் ${brand} இயந்திரத்தை (மாடல்: ${model}) ஆய்வு செய்துள்ளேன்.`,
      coverageHeading: isCovered ? 'உற்பத்தியாளர் பாகங்கள் உத்தரவாதம் உள்ளது' : 'உத்தரவாதக் காலம் முடிந்தது',
      coverageBody: isCovered
        ? `${brand} நிறுவனத்தின் அதிகாரப்பூர்வ விதிமுறைப்படி (${clause}), உங்கள் ${component} ${termYears} ஆண்டு உத்தரவாதத்தின் கீழ் தகுதியுடையது.`
        : `கொள்முதல் தேதியின்படி இலவச உத்தரவாதக் காலம் முடிந்துவிட்டது.`,
      labourHeading: 'பழுதுபார்ப்பு மற்றும் கூலி கட்டணம்',
      labourBody: isCovered
        ? `குறிப்பு: உதிரிபாகம் நிறுவனத்திடம் இருந்து வரும். ஆனால் கள ஆய்வு மற்றும் டெக்னிಷியನ್ கூலி கட்டணம் பொருந்தும்.`
        : `பாகங்கள் மற்றும் கூலி கட்டணங்கள் நடைமுறையில் உள்ள கட்டண விகிதங்களின்படி இருக்கும்.`,
      nextSteps: 'அதிகாரப்பூர்வ ஆதார அறிக்கையுடன் பணியைத் தொடங்கலாமா?',
      legalNotice: 'வாராஃபிக்ஸ் (WarraFix) என்பது அதிகாரப்பூர்வ ஆவணங்களை நேரடியாக ஒப்பிடும் நம்பகமான தளமாகும்.',
      speechText: isCovered
        ? `வணக்கம். உங்கள் ${brand} ${component} ${termYears} வருட உத்தரவாதத்தில் உள்ளது. கூலி கட்டணம் மட்டும் பொருந்தும். பழுதுபார்க்கலாமா?`
        : `வணக்கம். உங்கள் ${brand} ${component} உத்தரவாதக் காலம் முடிந்துவிட்டது. பாகங்கள் மற்றும் கூலி கட்டணம் பொருந்தும். பழுதுபார்க்கலாமா?`,
      langCode: 'ta-IN'
    },
    te: {
      title: 'తెలుగు (Telugu Andhra / Telangana Script)',
      salutation: `నమస్కారం ${caseDoc.customerName || 'గారు'}, మీ ${brand} మెషిన్ (మోడల్: ${model}) సాంకేతిక తనిఖీ పూర్తయింది.`,
      coverageHeading: isCovered ? 'కంపెనీ పార్ట్స్ వారంటీ వర్తిస్తుంది' : 'వారంటీ గడువు ముగిసింది',
      coverageBody: isCovered
        ? `${brand} అధికారిక పాలసీ (${clause}) ప్రకారం, మీ ${component} ${termYears} సంవత్సరాల వారంటీ పరిధిలో ఉంది.`
        : `కొనుగోలు తేదీ ఆధారంగా ప్రామాణిక వారంటీ గడువు ముగిసింది.`,
      labourHeading: 'సర్వీస్ & లేబర్ ఛార్జీలు',
      labourBody: isCovered
        ? `గమనిక: ప్రధాన పార్ట్ కంపెనీ పాలసీలో కవర్ అవుతుంది. అయితే టెక్నీషియన్ ఆన్-సైట్ లేబర్ మరియు సర్వీస్ ఛార్జీలు వర్తిస్తాయి.`
        : `అన్ని స్పేర్ పార్ట్స్ మరియు లేబర్ ఖర్చులు ప్రామాణిక అంచనా ప్రకారం ఉంటాయి.`,
      nextSteps: 'మేము అధికారిక నివేదికను రూపొందించి పనిని ప్రారంభించమంటారా?',
      legalNotice: 'వారాఫిక్స్ (WarraFix) అనేది అధికారిక నియమాలను స్పష్టంగా వివరించే స్వతంత్ర వ్యవస్థ.',
      speechText: isCovered
        ? `నమస్కారం. మీ ${brand} ${component} ${termYears} సంవత్సరాల వారంటీలో ఉంది. లేబర్ ఛార్జ్ వర్తిస్తుంది. పని ప్రారంభించమంటారా?`
        : `నమస్కారం. మీ ${brand} వారంటీ గడువు ముగిసింది. స్పేర్ పార్ట్ మరియు లేబర్ ఛార్జీలు వర్తిస్తాయి. పని ప్రారంభించమంటారా?`,
      langCode: 'te-IN'
    }
  };

  const currentScript = scripts[selectedLang];

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentScript.speechText);
    utterance.lang = currentScript.langCode;
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = () => {
    const fullText = `${currentScript.salutation}\n\n${currentScript.coverageHeading}: ${currentScript.coverageBody}\n\n${currentScript.labourHeading}: ${currentScript.labourBody}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 2200);
  };

  const langOptions: { id: SupportedLanguage; label: string; tag: string }[] = [
    { id: 'hi', label: 'हिंदी (Hindi)', tag: 'HI' },
    { id: 'kn', label: 'ಕನ್ನಡ (Kannada)', tag: 'KN' },
    { id: 'ta', label: 'தமிழ் (Tamil)', tag: 'TA' },
    { id: 'te', label: 'తెలుగు (Telugu)', tag: 'TE' },
    { id: 'en', label: 'English (Legal)', tag: 'EN' }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 700 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {/* Header */}
        <div className="modal-header-light">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div className="icon-box icon-box-purple">
              <Languages size={18} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Regional Customer Explanation Script
                </h3>
                <span className="badge badge-warning" style={{ fontSize: '0.62rem' }}>
                  Bharat Vernacular
                </span>
              </div>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0.1rem 0 0 0' }}>
                Clear doorstep briefing in customer&apos;s native language with speech synthesis
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn-icon" aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {/* Language Tabs */}
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.1rem', flexWrap: 'wrap' }}>
            {langOptions.map((lang) => {
              const active = selectedLang === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => {
                    if (isSpeaking && 'speechSynthesis' in window) window.speechSynthesis.cancel();
                    setIsSpeaking(false);
                    setSelectedLang(lang.id);
                  }}
                  className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                >
                  <span
                    className="mono"
                    style={{
                      fontSize: '0.65rem',
                      opacity: active ? 0.9 : 0.65,
                      fontWeight: 800
                    }}
                  >
                    {lang.tag}
                  </span>
                  {lang.label}
                </button>
              );
            })}
          </div>

          {/* Script Card */}
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid var(--border)',
              borderRadius: '0.75rem',
              padding: '1.15rem'
            }}
          >
            <div style={{ fontStyle: 'italic', color: 'var(--text-secondary)', marginBottom: '0.9rem', fontSize: '0.9rem', lineHeight: 1.55 }}>
              &ldquo;{currentScript.salutation}&rdquo;
            </div>

            <div
              style={{
                background: isCovered ? 'var(--success-bg)' : 'var(--danger-bg)',
                border: `1px solid ${isCovered ? 'var(--success-border)' : 'var(--danger-border)'}`,
                borderRadius: '0.55rem',
                padding: '0.85rem 1rem',
                marginBottom: '0.75rem'
              }}
            >
              <div
                style={{
                  fontWeight: 800,
                  color: isCovered ? 'var(--success-text)' : 'var(--danger-text)',
                  fontSize: '0.84rem',
                  marginBottom: '0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem'
                }}
              >
                {isCovered ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                {currentScript.coverageHeading}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-main)', lineHeight: 1.55 }}>
                {currentScript.coverageBody}
              </div>
            </div>

            <div
              style={{
                background: 'var(--warning-bg)',
                border: '1px solid var(--warning-border)',
                borderRadius: '0.55rem',
                padding: '0.85rem 1rem',
                marginBottom: '0.85rem'
              }}
            >
              <div
                style={{
                  fontWeight: 800,
                  color: 'var(--warning-text)',
                  fontSize: '0.84rem',
                  marginBottom: '0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem'
                }}
              >
                <Info size={15} />
                {currentScript.labourHeading}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-main)', lineHeight: 1.55 }}>
                {currentScript.labourBody}
              </div>
            </div>

            <div
              style={{
                fontSize: '0.84rem',
                fontWeight: 700,
                color: 'var(--primary-hover)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.4rem'
              }}
            >
              <ArrowRight size={15} style={{ marginTop: '0.2rem', flexShrink: 0 }} />
              <span>{currentScript.nextSteps}</span>
            </div>
          </div>

          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.85rem' }}>
            {currentScript.legalNotice}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={handleSpeak}
            className={`btn btn-sm ${isSpeaking ? 'btn-danger' : 'btn-primary'}`}
          >
            {isSpeaking ? <Square size={14} fill="currentColor" /> : <Volume2 size={15} />}
            {isSpeaking ? 'Stop Audio' : 'Read Aloud'}
          </button>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                `*WarraFix Case Summary: ${caseDoc.caseNumber || caseDoc.id}*\nAppliance: ${brand} ${model}\nCustomer: ${caseDoc.customerName || 'Customer'}\n\n${currentScript.salutation}\n\n*Status:* ${currentScript.coverageHeading}\n${currentScript.coverageBody}\n\n*Service Fees:* ${currentScript.labourBody}\n\nSource: WarraFix Verification System`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-whatsapp"
            >
              <MessageCircle size={14} />
              WhatsApp
            </a>

            <button type="button" onClick={handleCopy} className="btn btn-sm btn-secondary">
              {copied ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>

            <button type="button" onClick={onClose} className="btn btn-sm btn-secondary">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
