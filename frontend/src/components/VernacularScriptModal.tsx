import React, { useState } from 'react';
import { AssessmentDocument, CaseDocument } from '../lib/types';

interface VernacularScriptModalProps {
  caseDoc: CaseDocument;
  assessment: AssessmentDocument;
  onClose: () => void;
}

type SupportedLanguage = 'en' | 'hi' | 'kn' | 'ta' | 'te';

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
  onClose
}) => {
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('hi');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const brand = caseDoc.device?.brand || 'Samsung';
  const model = caseDoc.device?.modelNormalized || caseDoc.device?.modelRaw || 'WA65T4262BW';
  const component = caseDoc.device?.failureComponent || 'motor';
  const isCovered = assessment.resultStatus === 'SUPPORTED_BY_EVIDENCE';

  const scripts: Record<SupportedLanguage, ScriptContent> = {
    en: {
      title: 'English (Standard Doorstep Briefing)',
      salutation: `Hello ${caseDoc.customerName || 'Sir/Madam'}, I have inspected your ${brand} appliance (Model: ${model}).`,
      coverageHeading: isCovered ? 'OEM Parts Coverage Confirmed' : 'Out-of-Warranty / Review Required',
      coverageBody: isCovered
        ? `According to official ${brand} warranty policy (Clause 3.1.b), your ${component} qualifies for free manufacturer replacement under the 10-Year Digital Inverter Special Warranty.`
        : `Based on verified date and policy rules, the comprehensive warranty term has expired. Standard OEM repair rates apply.`,
      labourHeading: 'Labour & Visiting Charges',
      labourBody: isCovered
        ? `Please note: The physical replacement ${component} is free from ${brand}. However, technician on-site labour, diagnostic service fee (₹499), and local transport remain billable under standard service terms.`
        : `All required replacement parts and technical service fees are billable as per our standardized repair estimate.`,
      nextSteps: 'Would you like me to issue the official Case Evidence Packet and proceed with ordering the OEM replacement unit?',
      legalNotice: 'WarraFix is an independent reconciliation workspace. We cite official clauses directly without manufacturer bias.',
      speechText: `Hello ${caseDoc.customerName || 'Customer'}. I have checked your ${brand} ${model}. Under official policy, your ${component} is covered under the ten year warranty for free parts. Visiting and labour charges will apply. Should we proceed?`,
      langCode: 'en-IN'
    },
    hi: {
      title: 'हिंदी (Hindi Vernacular Script)',
      salutation: `नमस्ते ${caseDoc.customerName || 'जी'}, मैंने आपकी ${brand} वाशिंग मशीन (मॉडल: ${model}) की तकनीकी जांच पूरी कर ली है।`,
      coverageHeading: isCovered ? 'सैमसंग पार्ट्स वारंटी मान्य (मुफ्त पार्ट)' : 'वारंटी अवधि समाप्त',
      coverageBody: isCovered
        ? `${brand} की आधिकारिक नीति (क्लॉज 3.1.बी) के तहत, आपका ${component} 10-वर्षीय डिजिटल इन्वर्टर वारंटी में शामिल है। इसका नया पार्ट कंपनी से मुफ्त में मिलेगा।`
        : `खरीद की तारीख के अनुसार मानक वारंटी अवधि समाप्त हो चुकी है। नियमानुसार रिपेयरिंग शुल्क लागू होगा।`,
      labourHeading: 'लेबर एवं सर्विस शुल्क विवरण',
      labourBody: isCovered
        ? `कृपया ध्यान दें: मुख्य पार्ट (${component}) कंपनी की तरफ से फ्री रहेगा। लेकिन हमारे तकनीशियन का ऑन-साइट लेबर, सर्विस और डायग्नोस्टिक शुल्क लागू रहेगा।`
        : `पार्ट्स और लेबर का कुल अनुमानित खर्च हमारे आधिकारिक एस्टीमेट के अनुसार रहेगा।`,
      nextSteps: 'क्या आप आधिकारिक केस एविडेंस पैकेट (पीडीएफ) प्राप्त करके ओरिजिनल पार्ट ऑर्डर करने की अनुमति देते हैं?',
      legalNotice: 'वारफिक्स (WarraFix) स्वतंत्र तकनीशियनों के लिए साक्ष्य-आधारित प्रणाली है जो आधिकारिक नियमों को स्पष्ट दर्शाती है।',
      speechText: `नमस्ते ${caseDoc.customerName || 'जी'}। आपकी ${brand} मशीन का ${component} आधिकारिक दस साल की वारंटी में कवर्ड है। पार्ट कंपनी से मुफ्त मिलेगा, केवल लेबर और सर्विस चार्ज लगेगा। क्या हम आगे काम शुरू करें?`,
      langCode: 'hi-IN'
    },
    kn: {
      title: 'ಕನ್ನಡ (Kannada Karnataka Script)',
      salutation: `ನಮಸ್ಕಾರ ${caseDoc.customerName || 'ಅವರೇ'}, ನಿಮ್ಮ ${brand} ಯಂತ್ರದ (ಮಾದರಿ: ${model}) ಪರಿಶೀಲನೆ ಮಾಡಲಾಗಿದೆ.`,
      coverageHeading: isCovered ? 'ಕಂಪನಿ ಬಿಡಿಭಾಗ ವಾರಂಟಿ ಅನ್ವಯಿಸುತ್ತದೆ (ಉಚಿತ ಪಾರ್ಟ್)' : 'ವಾರಂಟಿ ಅವಧಿ ಮುಗಿದಿದೆ',
      coverageBody: isCovered
        ? `${brand} ಅಧಿಕೃತ ನೀತಿಯಂತೆ (ಕ್ಲಾಸ್ 3.1.ಬಿ), ನಿಮ್ಮ ${component} 10 ವರ್ಷಗಳ ಡಿಜಿಟಲ್ ಇನ್ವರ್ಟರ್ ವಾರಂಟಿಯಲ್ಲಿ ಒಳಗೊಂಡಿದೆ. ಹೊಸ ಬಿಡಿಭಾಗ ಉಚಿತವಾಗಿ ದೊರೆಯುತ್ತದೆ.`
        : `ಖರೀದಿ ದಿನಾಂಕದ ಪ್ರಕಾರ ಸಾಮಾನ್ಯ ವಾರಂಟಿ ಅವಧಿ ಮುಗಿದಿದೆ.`,
      labourHeading: 'ಸೇವಾ ಶುಲ್ಕ ಮತ್ತು ಲೇಬರ್',
      labourBody: isCovered
        ? `ಗಮನಿಸಿ: ಮುಖ್ಯ ಬಿಡಿಭಾಗ ಉಚಿತವಾಗಿದೆ, ಆದರೆ ಸ್ಥಳದಲ್ಲೇ ರಿಪೇರಿ ಮಾಡುವ ತಂತ್ರಜ್ಞರ ಲೇಬರ್ ಮತ್ತು ಸರ್ವಿಸ್ ಚಾರ್ಜ್ ಅನ್ವಯಿಸುತ್ತದೆ.`
        : `ಎಲ್ಲಾ ಬಿಡಿಭಾಗಗಳು ಮತ್ತು ಲೇಬರ್ ವೆಚ್ಚಗಳು ಅಂದಾಜು ಪಟ್ಟಿಯಂತೆ ಇರುತ್ತವೆ.`,
      nextSteps: 'ನಾವು ಅಧಿಕೃತ ವರದಿ ಸಿದ್ಧಪಡಿಸಿ ಮೂಲ ಬಿಡಿಭಾಗವನ್ನು ತರಿಸಲು ಮುಂದುವರಿಯಬಹುದೇ?',
      legalNotice: 'ವಾರಾಫಿಕ್ಸ್ (WarraFix) ಅಧಿಕೃತ ಮೂಲಗಳ ಆಧಾರದ ಮೇಲೆ ನಿಖರ ಮಾಹಿತಿ ನೀಡುವ ಸ್ವತಂತ್ರ ವ್ಯವಸ್ಥೆಯಾಗಿದೆ.',
      speechText: `ನಮಸ್ಕಾರ. ನಿಮ್ಮ ${brand} ಉಪಕರಣದ ${component} ಹತ್ತು ವರ್ಷಗಳ ಉಚಿತ ವಾರಂಟಿಯಲ್ಲಿದೆ. ಪಾರ್ಟ್ ಉಚಿತ, ಲೇಬರ್ ಚಾರ್ಜ್ ಅನ್ವಯಿಸುತ್ತದೆ. ಕೆಲಸ ಮುಂದುವರಿಸೋಣವೇ?`,
      langCode: 'kn-IN'
    },
    ta: {
      title: 'தமிழ் (Tamil Nadu Script)',
      salutation: `வணக்கம் ${caseDoc.customerName || 'அவர்களே'}, உங்கள் ${brand} இயந்திரத்தை (மாடல்: ${model}) ஆய்வு செய்துள்ளேன்.`,
      coverageHeading: isCovered ? 'உற்பத்தியாளர் பாகங்கள் உத்தரவாதம் உள்ளது' : 'உத்தரவாதக் காலம் முடிந்தது',
      coverageBody: isCovered
        ? `${brand} நிறுவனத்தின் அதிகாரப்பூர்வ விதிமுறைப்படி, உங்கள் ${component} 10 ஆண்டு உத்தரவாதத்தின் கீழ் இலவசமாக மாற்றப்பட தகுதியுடையது.`
        : `கொள்முதல் தேதியின்படி இலவச உத்தரவாதக் காலம் முடிந்துவிட்டது.`,
      labourHeading: 'பழுதுபார்ப்பு மற்றும் கூலி கட்டணம்',
      labourBody: isCovered
        ? `குறிப்பு: உதிரிபாகம் நிறுவனத்திடம் இருந்து இலவசமாக வரும். ஆனால் கள ஆய்வு மற்றும் டெಕ್ನಿಷಿಯನ್ கூலி கட்டணம் பொருந்தும்.`
        : `பாகங்கள் மற்றும் கூலி கட்டணங்கள் நடைமுறையில் உள்ள கட்டண விகிதங்களின்படி இருக்கும்.`,
      nextSteps: 'அதிகாரப்பூர்வ ஆதார அறிக்கையுடன் அசல் பாகத்தை ஆர்டர் செய்யலாமா?',
      legalNotice: 'வாராஃபிக்ஸ் (WarraFix) என்பது அதிகாரப்பூர்வ ஆவணங்களை நேரடியாக ஒப்பிடும் நம்பகமான தளமாகும்.',
      speechText: `வணக்கம். உங்கள் ${brand} ${component} பத்து வருட இலவச உத்தரவாதத்தில் உள்ளது. உதிரிபாகம் இலவசம், கூலி கட்டணம் மட்டும் பொருந்தும். பழுதுபார்க்கலாமா?`,
      langCode: 'ta-IN'
    },
    te: {
      title: 'తెలుగు (Telugu Andhra / Telangana Script)',
      salutation: `నమస్కారం ${caseDoc.customerName || 'గారు'}, మీ ${brand} మెషిన్ (మోడల్: ${model}) సాంకేతిక తనిఖీ పూర్తయింది.`,
      coverageHeading: isCovered ? 'కంపెనీ పార్ట్స్ వారంటీ వర్తిస్తుంది (ఉచిత స్పేర్ పార్ట్)' : 'వారంటీ గడువు ముగిసింది',
      coverageBody: isCovered
        ? `${brand} అధికారిక పాలసీ ప్రకారం, మీ ${component} 10 సంవత్సరాల డిజిటల్ ఇన్వర్టర్ వారంటీ పరిధిలో ఉచిత మార్పిడికి అర్హత కలిగి ఉంది.`
        : `కొనుగోలు తేదీ ఆధారంగా ప్రామాణిక వారంటీ గడువు ముగిసింది.`,
      labourHeading: 'సర్వీస్ & లేబర్ ఛార్జీలు',
      labourBody: isCovered
        ? `గమనిక: ప్రధాన పార్ట్ కంపెనీ నుండి ఉచితం. అయితే టెక్నీషియన్ ఆన్-సైట్ లేబర్ మరియు సర్వీస్ ఛార్జీలు వర్తిస్తాయి.`
        : `అన్ని స్పేర్ పార్ట్స్ మరియు లేబర్ ఖర్చులు ప్రామాణిక అంచనా ప్రకారం ఉంటాయి.`,
      nextSteps: 'మేము అధికారిక నివేదికను రూపొందించి కంపెనీ పార్ట్‌ను ఆర్డర్ చేయమంటారా?',
      legalNotice: 'వారాఫిక్స్ (WarraFix) అనేది అధికారిక నియమాలను స్పష్టంగా వివరించే స్వతంత్ర వ్యవస్థ.',
      speechText: `నమస్కారం. మీ ${brand} ${component} పది సంవత్సరాల ఉచిత వారంటీలో ఉంది. పార్ట్ ఉచితం, లేబర్ ఛార్జ్ ఉంటుంది. పని ప్రారంభించమంటారా?`,
      langCode: 'te-IN'
    }
  };

  const currentScript = scripts[selectedLang];

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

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

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem'
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '0.85rem',
        maxWidth: 680,
        width: '100%',
        padding: '1.75rem',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <span style={{
                background: '#fef3c7',
                border: '1px solid #fde68a',
                color: '#b45309',
                fontSize: '0.68rem',
                fontWeight: 800,
                padding: '0.15rem 0.5rem',
                borderRadius: 4
              }}>
                BHARAT REPAIR INTELLIGENCE
              </span>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Doorstep Vernacular Briefing Engine
              </span>
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Regional Customer Explanation Script
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: '#64748b' }}
          >
            ×
          </button>
        </div>

        {/* Language Tabs */}
        <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          {[
            { id: 'hi', label: '🇮🇳 हिंदी (Hindi)' },
            { id: 'kn', label: '🇮🇳 ಕನ್ನಡ (Kannada)' },
            { id: 'ta', label: '🇮🇳 தமிழ் (Tamil)' },
            { id: 'te', label: '🇮🇳 తెలుగు (Telugu)' },
            { id: 'en', label: '🇬🇧 English (Legal)' }
          ].map(lang => (
            <button
              key={lang.id}
              onClick={() => {
                if (isSpeaking) window.speechSynthesis.cancel();
                setIsSpeaking(false);
                setSelectedLang(lang.id as SupportedLanguage);
              }}
              className="btn"
              style={{
                fontSize: '0.8rem',
                padding: '0.4rem 0.75rem',
                background: selectedLang === lang.id ? '#1e3a8a' : '#f1f5f9',
                color: selectedLang === lang.id ? '#ffffff' : '#334155',
                fontWeight: selectedLang === lang.id ? 700 : 500,
                border: '1px solid #cbd5e1'
              }}
            >
              {lang.label}
            </button>
          ))}
        </div>

        {/* Script Content Card */}
        <div style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '0.65rem',
          padding: '1.25rem',
          marginBottom: '1.25rem'
        }}>
          <div style={{ fontStyle: 'italic', color: '#475569', marginBottom: '1rem', fontSize: '0.9rem', lineHeight: 1.6 }}>
            "{currentScript.salutation}"
          </div>

          {/* Part Coverage Clause */}
          <div style={{
            background: isCovered ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${isCovered ? '#bbf7d0' : '#fecaca'}`,
            borderRadius: '0.5rem',
            padding: '0.85rem',
            marginBottom: '0.75rem'
          }}>
            <div style={{ fontWeight: 700, color: isCovered ? '#15803d' : '#991b1b', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
              ✓ {currentScript.coverageHeading}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#1e293b', lineHeight: 1.5 }}>
              {currentScript.coverageBody}
            </div>
          </div>

          {/* Labour Fee Clarification */}
          <div style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '0.5rem',
            padding: '0.85rem',
            marginBottom: '0.75rem'
          }}>
            <div style={{ fontWeight: 700, color: '#b45309', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
              ℹ️ {currentScript.labourHeading}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#1e293b', lineHeight: 1.5 }}>
              {currentScript.labourBody}
            </div>
          </div>

          {/* Next Steps */}
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e3a8a', marginTop: '0.75rem' }}>
            👉 {currentScript.nextSteps}
          </div>
        </div>

        {/* Actions & Speech Synthesizer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button
            onClick={handleSpeak}
            className="btn"
            style={{
              background: isSpeaking ? '#dc2626' : '#2563eb',
              color: '#ffffff',
              fontSize: '0.85rem',
              fontWeight: 700,
              padding: '0.5rem 1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            {isSpeaking ? '⏹️ Stop Reading' : '🔊 Read Aloud to Customer (बोलकर सुनाएं)'}
          </button>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                `*WarraFix Case Summary: ${caseDoc.caseNumber || caseDoc.id}*\nAppliance: ${brand} ${model}\nCustomer: ${caseDoc.customerName || 'Customer'}\n\n${currentScript.salutation}\n\n*Status:* ${currentScript.coverageHeading}\n${currentScript.coverageBody}\n\n*Service Fees:* ${currentScript.labourBody}\n\nOfficial Source: WarraFix Adjudication System`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              style={{
                background: '#25D366',
                color: '#ffffff',
                fontSize: '0.85rem',
                fontWeight: 700,
                textDecoration: 'none'
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
              </svg>
              WhatsApp Estimate
            </a>

            <button
              onClick={() => {
                navigator.clipboard.writeText(currentScript.speechText);
                alert('Copied vernacular script to clipboard!');
              }}
              className="btn btn-secondary"
              style={{ fontSize: '0.85rem' }}
            >
              📋 Copy Script
            </button>
            <button
              onClick={onClose}
              className="btn"
              style={{ background: '#e2e8f0', color: '#1e293b', fontSize: '0.85rem' }}
            >
              Close
            </button>
          </div>
        </div>

        {/* Disclaimer */}
        <div style={{ fontSize: '0.7rem', color: '#94a3b8', textAlign: 'center', marginTop: '1rem' }}>
          {currentScript.legalNotice}
        </div>
      </div>
    </div>
  );
};
