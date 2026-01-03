import React, { useState, useRef, useEffect } from 'react';
import { useTranslation, LanguageCode, languages } from '@/i18n/I18nContext';

// SVG Flag Components
const USFlag = () => (
  <svg viewBox="0 0 32 24" className="w-6 h-4 rounded-sm shadow-sm">
    <rect width="32" height="24" fill="#B22234"/>
    <rect y="1.85" width="32" height="1.85" fill="white"/>
    <rect y="5.54" width="32" height="1.85" fill="white"/>
    <rect y="9.23" width="32" height="1.85" fill="white"/>
    <rect y="12.92" width="32" height="1.85" fill="white"/>
    <rect y="16.62" width="32" height="1.85" fill="white"/>
    <rect y="20.31" width="32" height="1.85" fill="white"/>
    <rect width="12.8" height="12.92" fill="#3C3B6E"/>
    {[...Array(5)].map((_, row) => (
      [...Array(6)].map((_, col) => (
        <circle key={`star1-${row}-${col}`} cx={1.07 + col * 2.13} cy={1.29 + row * 2.58} r="0.6" fill="white"/>
      ))
    ))}
    {[...Array(4)].map((_, row) => (
      [...Array(5)].map((_, col) => (
        <circle key={`star2-${row}-${col}`} cx={2.13 + col * 2.13} cy={2.58 + row * 2.58} r="0.6" fill="white"/>
      ))
    ))}
  </svg>
);

const SpainFlag = () => (
  <svg viewBox="0 0 32 24" className="w-6 h-4 rounded-sm shadow-sm">
    <rect width="32" height="24" fill="#AA151B"/>
    <rect y="6" width="32" height="12" fill="#F1BF00"/>
  </svg>
);

const FranceFlag = () => (
  <svg viewBox="0 0 32 24" className="w-6 h-4 rounded-sm shadow-sm">
    <rect width="10.67" height="24" fill="#002395"/>
    <rect x="10.67" width="10.67" height="24" fill="white"/>
    <rect x="21.33" width="10.67" height="24" fill="#ED2939"/>
  </svg>
);

const GermanyFlag = () => (
  <svg viewBox="0 0 32 24" className="w-6 h-4 rounded-sm shadow-sm">
    <rect width="32" height="8" fill="#000000"/>
    <rect y="8" width="32" height="8" fill="#DD0000"/>
    <rect y="16" width="32" height="8" fill="#FFCC00"/>
  </svg>
);

const JapanFlag = () => (
  <svg viewBox="0 0 32 24" className="w-6 h-4 rounded-sm shadow-sm">
    <rect width="32" height="24" fill="white"/>
    <circle cx="16" cy="12" r="7" fill="#BC002D"/>
  </svg>
);

const PortugalFlag = () => (
  <svg viewBox="0 0 32 24" className="w-6 h-4 rounded-sm shadow-sm">
    <rect width="32" height="24" fill="#FF0000"/>
    <rect width="12" height="24" fill="#006600"/>
    <circle cx="12" cy="12" r="5" fill="#FFCC00"/>
    <circle cx="12" cy="12" r="4" fill="#FF0000"/>
    <circle cx="12" cy="12" r="3" fill="#FFFFFF"/>
  </svg>
);

const flagComponents: Record<LanguageCode, React.FC> = {
  en: USFlag,
  es: SpainFlag,
  fr: FranceFlag,
  de: GermanyFlag,
  ja: JapanFlag,
  pt: PortugalFlag,
};


interface LanguageSelectorProps {
  isScrolled?: boolean;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ isScrolled = false }) => {
  const { language, setLanguage, t, isTransitioning } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLanguageChange = (langCode: LanguageCode) => {
    if (langCode === language) {
      setIsOpen(false);
      return;
    }
    setLanguage(langCode);
    setIsOpen(false);
  };

  const currentLang = languages.find(l => l.code === language) || languages[0];
  const CurrentFlag = flagComponents[language];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-300 ${
          isScrolled 
            ? 'hover:bg-gray-100 text-gray-700' 
            : 'hover:bg-white/10 text-white'
        } ${isTransitioning ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}
        aria-label={t('common.selectLanguage')}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className={`transition-transform duration-300 ${isTransitioning ? 'scale-0' : 'scale-100'}`}>
          <CurrentFlag />
        </span>
        <svg 
          className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      <div
        className={`absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden transition-all duration-300 origin-top-right z-50 ${
          isOpen 
            ? 'opacity-100 scale-100 translate-y-0' 
            : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
        }`}
        role="listbox"
        aria-label={t('common.selectLanguage')}
      >
        <div className="py-2">
          <div className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            {t('common.selectLanguage')}
          </div>
          {languages.map((lang, index) => {
            const FlagComponent = flagComponents[lang.code];
            return (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`w-full flex items-center space-x-3 px-4 py-3 transition-all duration-200 ${
                  language === lang.code 
                    ? 'bg-blue-50 text-blue-700' 
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
                style={{ 
                  transitionDelay: isOpen ? `${index * 30}ms` : '0ms',
                  transform: isOpen ? 'translateX(0)' : 'translateX(-10px)',
                  opacity: isOpen ? 1 : 0
                }}
                role="option"
                aria-selected={language === lang.code}
              >
                <span className="flex-shrink-0 transition-transform duration-200 hover:scale-110">
                  <FlagComponent />
                </span>
                <div className="flex-1 text-left">
                  <div className="font-medium">{lang.name}</div>
                  <div className="text-xs text-gray-500">{lang.nativeName}</div>
                </div>
                {language === lang.code && (
                  <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
        
        {/* Footer note */}
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
          <p className="text-xs text-gray-500 flex items-center">
            <svg className="w-4 h-4 mr-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t('common.preferenceSaved')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LanguageSelector;
