import { createContext, useContext, useState, type ReactNode } from 'react';

type Language = 'en' | 'hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    dashboard_title: "Agri Data Portal",
    welcome: "Welcome back, SKIT Farmer",
    online: "LIVE",
    offline: "OFFLINE MODE",
    soil_moisture: "Soil Moisture",
    avg_temp: "Avg Temp",
    crop_health: "Crop Health",
    humidity: "Humidity",
    visual_map: "Visual Health Map",
    quick_actions: "Quick Actions",
    new_entry: "New Field Entry",
    check_mandi: "Check Mandi Prices",
    download_report: "Download Weekly Report",
    mandi_insights: "Mandi Insights (Jaipur)",
    category: "Category",
    soil_data: "Soil Data",
    crop_observations: "Crop Observations",
    weather_note: "Local Weather Note",
    details: "Details / Value",
    save_entry: "Save Entry",
    healthy: "Healthy",
    low: "Low",
    normal: "Normal"
  },
  hi: {
    dashboard_title: "कृषि डेटा पोर्टल",
    welcome: "स्वागत है, SKIT किसान",
    online: "लाइव",
    offline: "ऑफ़लाइन मोड",
    soil_moisture: "मिट्टी की नमी",
    avg_temp: "औसत तापमान",
    crop_health: "फसल स्वास्थ्य",
    humidity: "नमी",
    visual_map: "दृश्य स्वास्थ्य मानचित्र",
    quick_actions: "त्वरित कार्रवाई",
    new_entry: "नई प्रविष्टि",
    check_mandi: "मंडी भाव देखें",
    download_report: "साप्ताहिक रिपोर्ट डाउनलोड करें",
    mandi_insights: "मंडी जानकारी (जयपुर)",
    category: "श्रेणी",
    soil_data: "मिट्टी का डेटा",
    crop_observations: "फसल अवलोकन",
    weather_note: "स्थानीय मौसम नोट",
    details: "विवरण / मान",
    save_entry: "प्रविष्टि सहेजें",
    healthy: "स्वस्थ",
    low: "कम",
    normal: "सामान्य"
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string) => translations[language][key] || key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
