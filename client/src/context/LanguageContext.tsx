import React, { createContext, useContext, useState } from 'react';

export type AppLanguage = 'en' | 'hi' | 'mr';

interface TranslationDict {
  [key: string]: {
    en: string;
    hi: string;
    mr: string;
  };
}

const TRANSLATIONS: TranslationDict = {
  'nav.home': { en: 'Home', hi: 'होम', mr: 'मुख्यपृष्ठ' },
  'nav.checker': { en: 'Symptom Checker', hi: 'लक्षण जांच', mr: 'लक्षण तपासणी' },
  'nav.library': { en: 'Health Library', hi: 'स्वास्थ्य पुस्तकालय', mr: 'आरोग्य ग्रंथालय' },
  'nav.care': { en: 'Medicines & First Aid', hi: 'दवाएं व प्राथमिक उपचार', mr: 'औषधे व प्रथमोपचार' },
  'nav.facilities': { en: 'Find Healthcare', hi: 'अस्पताल खोजें', mr: 'आरोग्य सेवा शोधा' },
  'nav.about': { en: 'About', hi: 'परिचय', mr: 'माहिती' },
  'nav.signin': { en: 'Sign In', hi: 'लॉग इन', mr: 'लॉगिन करा' },
  'nav.getStarted': { en: 'Get Started', hi: 'शुरू करें', mr: 'सुरुवात करा' },
  'nav.dashboard': { en: 'My Health Dashboard', hi: 'मेरा स्वास्थ्य डैशबोर्ड', mr: 'माझे आरोग्य डॅशबोर्ड' },
  'nav.admin': { en: 'Admin Control Panel', hi: 'एडमिन पैनल', mr: 'प्रशासन पॅनेल' },
  'nav.signout': { en: 'Sign Out', hi: 'लॉग आउट', mr: 'लॉगआउट' },
  'emergency.banner': {
    en: 'Medical Emergency Hotline (India):',
    hi: 'आपातकालीन चिकित्सा हेल्पलाइन (भारत):',
    mr: 'वैद्यकीय आणीबाणी हेल्पलाइन (भारत):',
  },
  'emergency.dial': {
    en: 'Dial 112 / Ambulance: 108',
    hi: '112 / एम्बुलेंस: 108 पर कॉल करें',
    mr: '112 / रुग्णवाहिका: 108 वर कॉल करा',
  },
  'hero.badge': {
    en: 'MoHFW • NCDC • ICMR • WHO Grounded Clinical Triage',
    hi: 'MoHFW • NCDC • ICMR • WHO प्रमाणित स्वास्थ्य मार्गदर्शन',
    mr: 'MoHFW • NCDC • ICMR • WHO प्रमाणित आरोग्य मार्गदर्शन',
  },
  'hero.title1': {
    en: 'Smart Health Triage &',
    hi: 'स्मार्ट लक्षण मार्गदर्शन और',
    mr: 'स्मार्ट लक्षण मार्गदर्शन आणि',
  },
  'hero.title2': {
    en: 'Live Facility Discovery',
    hi: 'नज़दीकी अस्पताल खोज',
    mr: 'जवळच्या आरोग्य सेवा शोधा',
  },
  'hero.subtitle': {
    en: 'Preliminary non-diagnostic symptom assessment powered by Government of India public-health rules, active medication safety checks, and live OpenStreetMap hospital & pharmacy discovery.',
    hi: 'भारत सरकार के स्वास्थ्य दिशानिर्देशों पर आधारित प्रारंभिक लक्षण मूल्यांकन, दवा सुरक्षा चेतावनी, और नज़दीकी अस्पतालों व मेडिकल स्टोर की लाइव खोज।',
    mr: 'भारत सरकारच्या आरोग्य मार्गदर्शक तत्त्वांवर आधारित प्राथमिक लक्षण तपासणी, औषध सुरक्षितता सूचना आणि जवळच्या रुग्णालये व औषधालयांचा थेट शोध.',
  },
  'cta.checkSymptoms': {
    en: 'Check Your Symptoms',
    hi: 'लक्षणों की जांच करें',
    mr: 'लक्षणे तपासा',
  },
  'cta.findHealthcare': {
    en: 'Find Nearby Healthcare',
    hi: 'नज़दीकी अस्पताल खोजें',
    mr: 'जवळचे रुग्णालय शोधा',
  },
  'checker.title': {
    en: 'Guided Clinical Symptom Assessment',
    hi: 'लक्षण आधारित स्वास्थ्य मूल्यांकन',
    mr: 'लक्षण आधारित आरोग्य मूल्यांकन',
  },
  'checker.disclaimer': {
    en: 'This assessment is informational and non-diagnostic. For severe chest pain, sudden breathlessness, or stroke signs, call 112 / 108 immediately.',
    hi: 'यह मूल्यांकन केवल जानकारी के लिए है, चिकित्सा निदान नहीं। सीने में तेज दर्द, सांस लेने में तकलीफ या स्ट्रोक के लक्षण होने पर तुरंत 112 / 108 पर कॉल करें।',
    mr: 'हे मूल्यांकन केवळ माहितीसाठी आहे, वैद्यकीय निदान नाही. छातीत तीव्र दुखणे, श्वास घेण्यास त्रास किंवा पक्षाघाताची लक्षणे दिसल्यास त्वरित 112 / 108 वर कॉल करा.',
  },
  'facilities.title': {
    en: 'Live Healthcare Facility & Doctor Finder',
    hi: 'नज़दीकी अस्पताल, क्लिनिक व डॉक्टर खोजें',
    mr: 'जवळची रुग्णालये, क्लिनिक व डॉक्टर शोधा',
  },
  'facilities.gps': {
    en: 'Use My GPS Location',
    hi: 'मेरा GPS स्थान उपयोग करें',
    mr: 'माझे GPS स्थान वापरा',
  },
  'facilities.searchCity': {
    en: 'Search City / Area / PIN',
    hi: 'शहर / क्षेत्र / पिन कोड खोजें',
    mr: 'शहर / परिसर / पिनकोड शोधा',
  },
};

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem('careconnect_lang');
    return saved === 'hi' || saved === 'mr' ? saved : 'en';
  });

  const setLanguage = (lang: AppLanguage) => {
    localStorage.setItem('careconnect_lang', lang);
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    const entry = TRANSLATIONS[key];
    if (!entry) return key;
    return entry[language] || entry.en;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};
