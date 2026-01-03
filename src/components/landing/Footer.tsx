import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheckIcon, MailIcon, PhoneIcon, LocationIcon } from '@/components/icons/Icons';
import { useTranslation } from '@/i18n/I18nContext';

interface FooterProps {
  onNavigate: (section: string) => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  const handleLinkClick = (section: string, path?: string) => {
    if (path) {
      navigate(path);
    } else if (section) {
      onNavigate(section);
    }
  };

  const footerLinks = {
    product: {
      title: t('footer.product.title'),
      links: [
        { label: t('footer.product.features'), section: 'features', path: '' },
        { label: t('footer.product.pricing'), section: 'pricing', path: '' },
        { label: t('footer.product.howItWorks'), section: 'how-it-works', path: '' },
        { label: t('footer.product.testimonials'), section: 'testimonials', path: '' },
        { label: t('footer.product.api'), section: '', path: '' },
      ]
    },
    company: {
      title: t('footer.company.title'),
      links: [
        { label: t('footer.company.about'), section: '', path: '' },
        { label: t('footer.company.careers'), section: '', path: '' },
        { label: t('footer.company.blog'), section: '', path: '' },
        { label: t('footer.company.press'), section: '', path: '' },
        { label: t('footer.company.contact'), section: '', path: '' },
      ]
    },
    resources: {
      title: t('footer.resources.title'),
      links: [
        { label: t('footer.resources.helpCenter'), section: '', path: '/help' },
        { label: t('footer.resources.community'), section: '', path: '' },
        { label: t('footer.resources.webinars'), section: '', path: '' },
        { label: t('footer.resources.caseStudies'), section: '', path: '' },
        { label: t('footer.resources.partners'), section: '', path: '' },
      ]
    },
    legal: {
      title: t('footer.legal.title'),
      links: [
        { label: t('footer.legal.privacy'), section: '', path: '/privacy' },
        { label: t('footer.legal.terms'), section: '', path: '/terms' },
        { label: t('footer.legal.disclaimer'), section: '', path: '/disclaimer' },
        { label: t('footer.legal.cookies'), section: '', path: '/privacy#cookies' },
        { label: t('footer.legal.security'), section: '', path: '' },
      ]
    }
  };

  return (
    <footer className="bg-slate-900 text-white">
      {/* Newsletter Section */}
      <div className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-2">{t('footer.newsletter.title')}</h3>
              <p className="text-gray-400">
                {t('footer.newsletter.subtitle')}
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('footer.newsletter.placeholder')}
                className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                {subscribed ? t('common.subscribed') : t('common.subscribe')}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Brand Column */}
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheckIcon className="w-8 h-8 text-blue-500" />
              <span className="text-xl font-bold">ProJob Shield</span>
            </div>
            <p className="text-gray-400 mb-6 max-w-xs">
              {t('footer.description')}
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-gray-400">
                <MailIcon className="w-5 h-5" />
                <span>{t('footer.contact.email')}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-400">
                <PhoneIcon className="w-5 h-5" />
                <span>{t('footer.contact.phone')}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-400">
                <LocationIcon className="w-5 h-5" />
                <span>{t('footer.contact.location')}</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex gap-4 mt-6">
              {['twitter', 'facebook', 'linkedin', 'instagram'].map((social) => (
                <button
                  key={social}
                  className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-slate-700 transition-colors"
                  aria-label={`Follow us on ${social}`}
                >
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.477 2 2 6.477 2 12c0 5.523 4.477 10 10 10s10-4.477 10-10c0-5.523-4.477-10-10-10z" />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([key, category]) => (
            <div key={key}>
              <h4 className="font-bold text-white mb-4">{category.title}</h4>
              <ul className="space-y-3">
                {category.links.map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={() => handleLinkClick(link.section, link.path)}
                      className="text-gray-400 hover:text-white transition-colors text-left"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              {t('footer.copyright', { year: new Date().getFullYear() })}
            </p>
            <div className="flex items-center gap-6">
              <span className="text-gray-400 text-sm">{t('footer.availableIn')}</span>
              <div className="flex gap-2">
                {/* USA Flag */}
                <div className="w-7 h-5 rounded overflow-hidden shadow-sm" title="USA">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect fill="#B22234" width="32" height="24"/>
                    <rect fill="#fff" y="1.85" width="32" height="1.85"/>
                    <rect fill="#fff" y="5.54" width="32" height="1.85"/>
                    <rect fill="#fff" y="9.23" width="32" height="1.85"/>
                    <rect fill="#fff" y="12.92" width="32" height="1.85"/>
                    <rect fill="#fff" y="16.62" width="32" height="1.85"/>
                    <rect fill="#fff" y="20.31" width="32" height="1.85"/>
                    <rect fill="#3C3B6E" width="12.8" height="12.92"/>
                  </svg>
                </div>
                {/* Spain Flag */}
                <div className="w-7 h-5 rounded overflow-hidden shadow-sm" title="Spain">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect fill="#AA151B" width="32" height="6"/>
                    <rect fill="#F1BF00" y="6" width="32" height="12"/>
                    <rect fill="#AA151B" y="18" width="32" height="6"/>
                  </svg>
                </div>
                {/* France Flag */}
                <div className="w-7 h-5 rounded overflow-hidden shadow-sm" title="France">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect fill="#002654" width="10.67" height="24"/>
                    <rect fill="#fff" x="10.67" width="10.67" height="24"/>
                    <rect fill="#CE1126" x="21.33" width="10.67" height="24"/>
                  </svg>
                </div>
                {/* Germany Flag */}
                <div className="w-7 h-5 rounded overflow-hidden shadow-sm" title="Germany">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect fill="#000000" width="32" height="8"/>
                    <rect fill="#DD0000" y="8" width="32" height="8"/>
                    <rect fill="#FFCC00" y="16" width="32" height="8"/>
                  </svg>
                </div>
                {/* Japan Flag */}
                <div className="w-7 h-5 rounded overflow-hidden shadow-sm" title="Japan">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect fill="#FFFFFF" width="32" height="24"/>
                    <circle cx="16" cy="12" r="7" fill="#BC002D"/>
                  </svg>
                </div>
                {/* Portugal Flag */}
                <div className="w-7 h-5 rounded overflow-hidden shadow-sm" title="Portugal">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect width="32" height="24" fill="#FF0000"/>
                    <rect width="12" height="24" fill="#006600"/>
                    <circle cx="12" cy="12" r="5" fill="#FFCC00"/>
                    <circle cx="12" cy="12" r="4" fill="#FF0000"/>
                    <circle cx="12" cy="12" r="3" fill="#FFFFFF"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>



      {/* Legal Disclaimer Banner */}
      <div className="bg-slate-950 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-gray-500 text-xs text-center">
            {t('footer.legalDisclaimer')}{' '}
            <button onClick={() => navigate('/terms')} className="text-gray-400 hover:text-white underline">
              {t('footer.legal.terms')}
            </button>
            ,{' '}
            <button onClick={() => navigate('/privacy')} className="text-gray-400 hover:text-white underline">
              {t('footer.legal.privacy')}
            </button>
            , and{' '}
            <button onClick={() => navigate('/disclaimer')} className="text-gray-400 hover:text-white underline">
              {t('footer.legal.disclaimer')}
            </button>
            .
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
