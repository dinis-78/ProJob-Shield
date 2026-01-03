import React from 'react';
import { X, Globe, Check } from 'lucide-react';
import { LanguageCode, languages } from '../i18n/I18nContext';

interface LanguageDetectionPromptProps {
  detectedLanguage: LanguageCode;
  currentLanguage: LanguageCode;
  onAccept: () => void;
  onDismiss: () => void;
  onRememberChoice: (remember: boolean) => void;
}

// Flag components for each language
const FlagIcon: React.FC<{ code: LanguageCode; className?: string }> = ({ code, className = "w-6 h-4" }) => {
  switch (code) {
    case 'en':
      return (
        <svg className={className} viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg">
          <clipPath id="s"><path d="M0,0 v30 h60 v-30 z"/></clipPath>
          <clipPath id="t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath>
          <g clipPath="url(#s)">
            <path d="M0,0 v30 h60 v-30 z" fill="#012169"/>
            <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6"/>
            <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#t)" stroke="#C8102E" strokeWidth="4"/>
            <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10"/>
            <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6"/>
          </g>
        </svg>
      );
    case 'es':
      return (
        <svg className={className} viewBox="0 0 750 500" xmlns="http://www.w3.org/2000/svg">
          <rect width="750" height="500" fill="#c60b1e"/>
          <rect width="750" height="250" y="125" fill="#ffc400"/>
        </svg>
      );
    case 'fr':
      return (
        <svg className={className} viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
          <rect width="900" height="600" fill="#ED2939"/>
          <rect width="600" height="600" fill="#fff"/>
          <rect width="300" height="600" fill="#002395"/>
        </svg>
      );
    case 'de':
      return (
        <svg className={className} viewBox="0 0 5 3" xmlns="http://www.w3.org/2000/svg">
          <rect width="5" height="3" fill="#FFCC00"/>
          <rect width="5" height="2" fill="#DD0000"/>
          <rect width="5" height="1" fill="#000"/>
        </svg>
      );
    case 'ja':
      return (
        <svg className={className} viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
          <rect fill="#fff" height="600" width="900"/>
          <circle fill="#bc002d" cx="450" cy="300" r="180"/>
        </svg>
      );
    case 'pt':
      return (
        <svg className={className} viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg">
          <rect width="600" height="400" fill="#006600"/>
          <rect width="360" height="400" fill="#FF0000" x="240"/>
          <circle cx="240" cy="200" r="80" fill="#FFCC00"/>
          <circle cx="240" cy="200" r="60" fill="#006600"/>
          <circle cx="240" cy="200" r="50" fill="#FFFFFF"/>
          <path d="M200,200 Q240,160 280,200 Q240,240 200,200" fill="#FF0000"/>
        </svg>
      );
    default:
      return null;
  }
};

// Get native name for language
const getLanguageNativeName = (code: LanguageCode): string => {
  const lang = languages.find(l => l.code === code);
  return lang?.nativeName || code;
};

// Get message in the detected language
const getPromptMessage = (code: LanguageCode): { title: string; message: string; accept: string; dismiss: string; remember: string } => {
  const messages: Record<LanguageCode, { title: string; message: string; accept: string; dismiss: string; remember: string }> = {
    en: {
      title: 'Language Detected',
      message: 'We detected that your preferred language might be English. Would you like to switch?',
      accept: 'Switch to English',
      dismiss: 'Keep current',
      remember: "Don't ask again"
    },
    es: {
      title: 'Idioma Detectado',
      message: 'Detectamos que tu idioma preferido podría ser español. ¿Te gustaría cambiar?',
      accept: 'Cambiar a Español',
      dismiss: 'Mantener actual',
      remember: 'No preguntar de nuevo'
    },
    fr: {
      title: 'Langue Détectée',
      message: 'Nous avons détecté que votre langue préférée pourrait être le français. Voulez-vous changer?',
      accept: 'Passer au Français',
      dismiss: 'Garder actuel',
      remember: 'Ne plus demander'
    },
    de: {
      title: 'Sprache Erkannt',
      message: 'Wir haben erkannt, dass Ihre bevorzugte Sprache Deutsch sein könnte. Möchten Sie wechseln?',
      accept: 'Zu Deutsch wechseln',
      dismiss: 'Aktuell behalten',
      remember: 'Nicht mehr fragen'
    },
    ja: {
      title: '言語を検出しました',
      message: 'お使いの言語が日本語である可能性があります。切り替えますか？',
      accept: '日本語に切り替える',
      dismiss: '現在の言語を維持',
      remember: '今後表示しない'
    },
    pt: {
      title: 'Idioma Detectado',
      message: 'Detectamos que o seu idioma preferido pode ser português. Gostaria de mudar?',
      accept: 'Mudar para Português',
      dismiss: 'Manter atual',
      remember: 'Não perguntar novamente'
    }
  };
  return messages[code];
};

const LanguageDetectionPrompt: React.FC<LanguageDetectionPromptProps> = ({
  detectedLanguage,
  currentLanguage,
  onAccept,
  onDismiss,
  onRememberChoice
}) => {
  const [rememberChoice, setRememberChoice] = React.useState(false);
  const promptContent = getPromptMessage(detectedLanguage);

  const handleAccept = () => {
    if (rememberChoice) {
      onRememberChoice(true);
    }
    onAccept();
  };

  const handleDismiss = () => {
    if (rememberChoice) {
      onRememberChoice(true);
    }
    onDismiss();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-4 fade-in duration-300">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-5 max-w-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {promptContent.title}
            </h3>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Language comparison */}
        <div className="flex items-center justify-center gap-4 mb-4 py-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
          <div className="flex flex-col items-center gap-1">
            <FlagIcon code={currentLanguage} className="w-10 h-7 rounded shadow-sm" />
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {getLanguageNativeName(currentLanguage)}
            </span>
          </div>
          <div className="flex items-center">
            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </div>
          <div className="flex flex-col items-center gap-1">
            <FlagIcon code={detectedLanguage} className="w-10 h-7 rounded shadow-sm ring-2 ring-blue-500 ring-offset-2" />
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {getLanguageNativeName(detectedLanguage)}
            </span>
          </div>
        </div>

        {/* Message */}
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          {promptContent.message}
        </p>

        {/* Remember choice checkbox */}
        <label className="flex items-center gap-2 mb-4 cursor-pointer group">
          <div className="relative">
            <input
              type="checkbox"
              checked={rememberChoice}
              onChange={(e) => setRememberChoice(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-600 rounded peer-checked:border-blue-500 peer-checked:bg-blue-500 transition-colors flex items-center justify-center">
              {rememberChoice && <Check className="w-3 h-3 text-white" />}
            </div>
          </div>
          <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors">
            {promptContent.remember}
          </span>
        </label>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleDismiss}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
          >
            {promptContent.dismiss}
          </button>
          <button
            onClick={handleAccept}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <FlagIcon code={detectedLanguage} className="w-5 h-3.5" />
            {promptContent.accept}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LanguageDetectionPrompt;
