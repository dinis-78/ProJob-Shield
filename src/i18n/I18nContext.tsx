import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

// Import all translation files
import enTranslations from './translations/en.json';
import esTranslations from './translations/es.json';
import frTranslations from './translations/fr.json';
import deTranslations from './translations/de.json';
import jaTranslations from './translations/ja.json';
import ptTranslations from './translations/pt.json';

export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'pt';

// Type for nested translation objects
type TranslationValue = string | { [key: string]: TranslationValue };
type Translations = { [key: string]: TranslationValue };

// All translations mapped by language code
const translations: Record<LanguageCode, Translations> = {
  en: enTranslations,
  es: esTranslations,
  fr: frTranslations,
  de: deTranslations,
  ja: jaTranslations,
  pt: ptTranslations,
};

// Language metadata
export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
}

export const languages: LanguageInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English', direction: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', direction: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', direction: 'ltr' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', direction: 'ltr' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', direction: 'ltr' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', direction: 'ltr' },
];

// Country to language mapping for geolocation
const countryToLanguage: Record<string, LanguageCode> = {
  // English-speaking countries
  'US': 'en', 'GB': 'en', 'AU': 'en', 'CA': 'en', 'NZ': 'en', 'IE': 'en',
  // Spanish-speaking countries
  'ES': 'es', 'MX': 'es', 'AR': 'es', 'CO': 'es', 'PE': 'es', 'VE': 'es', 
  'CL': 'es', 'EC': 'es', 'GT': 'es', 'CU': 'es', 'BO': 'es', 'DO': 'es',
  'HN': 'es', 'PY': 'es', 'SV': 'es', 'NI': 'es', 'CR': 'es', 'PA': 'es', 'UY': 'es',
  // French-speaking countries
  'FR': 'fr', 'BE': 'fr', 'CH': 'fr', 'LU': 'fr', 'MC': 'fr', 'SN': 'fr', 'CI': 'fr',
  // German-speaking countries
  'DE': 'de', 'AT': 'de', 'LI': 'de',
  // Japanese
  'JP': 'ja',
  // Portuguese-speaking countries
  'PT': 'pt', 'BR': 'pt', 'AO': 'pt', 'MZ': 'pt',
};

// Storage keys
const STORAGE_KEYS = {
  PREFERRED_LANGUAGE: 'preferredLanguage',
  LANGUAGE_PROMPT_DISMISSED: 'languagePromptDismissed',
  DETECTED_LANGUAGE: 'detectedLanguage',
};

interface I18nContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  isTransitioning: boolean;
  languageInfo: LanguageInfo;
  // Language detection
  detectedLanguage: LanguageCode | null;
  showLanguagePrompt: boolean;
  acceptDetectedLanguage: () => void;
  dismissLanguagePrompt: () => void;
  rememberLanguageChoice: (remember: boolean) => void;
  detectionSource: 'browser' | 'geolocation' | null;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

interface I18nProviderProps {
  children: ReactNode;
}

export const I18nProvider: React.FC<I18nProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>('en');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [detectedLanguage, setDetectedLanguage] = useState<LanguageCode | null>(null);
  const [showLanguagePrompt, setShowLanguagePrompt] = useState(false);
  const [detectionSource, setDetectionSource] = useState<'browser' | 'geolocation' | null>(null);

  // Detect language from browser settings
  const detectBrowserLanguage = useCallback((): LanguageCode | null => {
    // Check navigator.languages first (ordered by preference)
    const browserLanguages = navigator.languages || [navigator.language];
    
    for (const lang of browserLanguages) {
      const langCode = lang.split('-')[0].toLowerCase() as LanguageCode;
      if (translations[langCode]) {
        return langCode;
      }
    }
    return null;
  }, []);

  // Detect language from geolocation using IP-based service
  const detectGeolocationLanguage = useCallback(async (): Promise<LanguageCode | null> => {
    try {
      // Use a free IP geolocation API
      const response = await fetch('https://ipapi.co/json/', {
        signal: AbortSignal.timeout(5000) // 5 second timeout
      });
      
      if (!response.ok) throw new Error('Geolocation API failed');
      
      const data = await response.json();
      const countryCode = data.country_code?.toUpperCase();
      
      if (countryCode && countryToLanguage[countryCode]) {
        return countryToLanguage[countryCode];
      }
      
      return null;
    } catch (error) {
      console.log('Geolocation detection failed, using browser language');
      return null;
    }
  }, []);

  // Main language detection logic
  useEffect(() => {
    const initializeLanguage = async () => {
      // Check if user has already set a preference
      const savedLanguage = localStorage.getItem(STORAGE_KEYS.PREFERRED_LANGUAGE) as LanguageCode;
      const promptDismissed = localStorage.getItem(STORAGE_KEYS.LANGUAGE_PROMPT_DISMISSED) === 'true';
      
      if (savedLanguage && translations[savedLanguage]) {
        // User has a saved preference, use it
        setLanguageState(savedLanguage);
        return;
      }

      // Detect browser language first (instant)
      const browserLang = detectBrowserLanguage();
      
      // Set browser language as initial if available
      if (browserLang) {
        setLanguageState(browserLang);
      }

      // If prompt was dismissed, don't show it again
      if (promptDismissed) {
        return;
      }

      // Try geolocation detection (async)
      const geoLang = await detectGeolocationLanguage();
      
      // Determine the best detected language
      let finalDetectedLang: LanguageCode | null = null;
      let source: 'browser' | 'geolocation' | null = null;

      if (geoLang && geoLang !== language) {
        finalDetectedLang = geoLang;
        source = 'geolocation';
      } else if (browserLang && browserLang !== language) {
        finalDetectedLang = browserLang;
        source = 'browser';
      }

      // Show prompt if we detected a different language
      if (finalDetectedLang && finalDetectedLang !== language) {
        setDetectedLanguage(finalDetectedLang);
        setDetectionSource(source);
        localStorage.setItem(STORAGE_KEYS.DETECTED_LANGUAGE, finalDetectedLang);
        
        // Small delay to let the page render first
        setTimeout(() => {
          setShowLanguagePrompt(true);
        }, 1500);
      }
    };

    initializeLanguage();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Listen for language change events from LanguageSelector
  useEffect(() => {
    const handleLanguageChange = (event: CustomEvent<{ language: LanguageCode }>) => {
      const newLang = event.detail.language;
      if (translations[newLang]) {
        setIsTransitioning(true);
        setTimeout(() => {
          setLanguageState(newLang);
          setIsTransitioning(false);
        }, 150);
      }
    };

    window.addEventListener('languageChange', handleLanguageChange as EventListener);
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange as EventListener);
    };
  }, []);

  // Set language with transition effect
  const setLanguage = useCallback((lang: LanguageCode) => {
    if (lang === language || !translations[lang]) return;

    setIsTransitioning(true);
    
    setTimeout(() => {
      setLanguageState(lang);
      localStorage.setItem(STORAGE_KEYS.PREFERRED_LANGUAGE, lang);
      setIsTransitioning(false);
      
      // Hide the prompt if it's showing
      setShowLanguagePrompt(false);
      
      // Dispatch event for other components
      window.dispatchEvent(new CustomEvent('languageChange', { detail: { language: lang } }));
    }, 150);
  }, [language]);

  // Accept the detected language
  const acceptDetectedLanguage = useCallback(() => {
    if (detectedLanguage) {
      setLanguage(detectedLanguage);
      setShowLanguagePrompt(false);
    }
  }, [detectedLanguage, setLanguage]);

  // Dismiss the language prompt
  const dismissLanguagePrompt = useCallback(() => {
    setShowLanguagePrompt(false);
  }, []);

  // Remember the user's choice (don't ask again)
  const rememberLanguageChoice = useCallback((remember: boolean) => {
    if (remember) {
      localStorage.setItem(STORAGE_KEYS.LANGUAGE_PROMPT_DISMISSED, 'true');
      // Also save current language as preference
      localStorage.setItem(STORAGE_KEYS.PREFERRED_LANGUAGE, language);
    }
  }, [language]);

  // Translation function with nested key support and parameter interpolation
  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let value: TranslationValue = translations[language];

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Fallback to English if key not found
        let fallbackValue: TranslationValue = translations['en'];
        for (const fk of keys) {
          if (fallbackValue && typeof fallbackValue === 'object' && fk in fallbackValue) {
            fallbackValue = fallbackValue[fk];
          } else {
            console.warn(`Translation key not found: ${key}`);
            return key;
          }
        }
        value = fallbackValue;
        break;
      }
    }

    if (typeof value !== 'string') {
      console.warn(`Translation key "${key}" does not resolve to a string`);
      return key;
    }

    // Replace parameters like {year}, {name}, etc.
    if (params) {
      return Object.entries(params).reduce((str, [param, val]) => {
        return str.replace(new RegExp(`\\{${param}\\}`, 'g'), String(val));
      }, value);
    }

    return value;
  }, [language]);

  // Get current language info
  const languageInfo = languages.find(l => l.code === language) || languages[0];

  return (
    <I18nContext.Provider value={{ 
      language, 
      setLanguage, 
      t, 
      isTransitioning, 
      languageInfo,
      detectedLanguage,
      showLanguagePrompt,
      acceptDetectedLanguage,
      dismissLanguagePrompt,
      rememberLanguageChoice,
      detectionSource
    }}>
      <div 
        className={`transition-opacity duration-300 ${isTransitioning ? 'opacity-50' : 'opacity-100'}`}
        dir={languageInfo.direction}
      >
        {children}
      </div>
    </I18nContext.Provider>
  );
};

// Custom hook for using translations
export const useTranslation = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
};

// Export a simple t function for use outside of React components
export const getTranslation = (language: LanguageCode, key: string, params?: Record<string, string | number>): string => {
  const keys = key.split('.');
  let value: TranslationValue = translations[language] || translations['en'];

  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return key;
    }
  }

  if (typeof value !== 'string') return key;

  if (params) {
    return Object.entries(params).reduce((str, [param, val]) => {
      return str.replace(new RegExp(`\\{${param}\\}`, 'g'), String(val));
    }, value);
  }

  return value;
};

export default I18nContext;
