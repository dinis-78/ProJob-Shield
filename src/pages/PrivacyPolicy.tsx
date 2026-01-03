import React from 'react';
import { ArrowLeft, Shield, Lock, Eye, Database, Globe, Users, Bell, Trash2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const PrivacyPolicy: React.FC = () => {
  const navigate = useNavigate();
  const lastUpdated = 'December 13, 2024';
  const effectiveDate = 'December 13, 2024';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            <span className="font-bold text-lg">ProJob Shield</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 md:p-12">
          {/* Title */}
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">
              Privacy Policy
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Last Updated: {lastUpdated} | Effective Date: {effectiveDate}
            </p>
          </div>

          {/* Introduction */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 mb-8">
            <p className="text-blue-800 dark:text-blue-200">
              ProJob Shield ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our service.
            </p>
          </div>

          {/* Table of Contents */}
          <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-6 mb-8">
            <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Table of Contents</h2>
            <ol className="list-decimal list-inside space-y-2 text-slate-600 dark:text-slate-400 text-sm">
              <li><a href="#information-collected" className="hover:text-blue-600">Information We Collect</a></li>
              <li><a href="#how-we-use" className="hover:text-blue-600">How We Use Your Information</a></li>
              <li><a href="#sharing" className="hover:text-blue-600">Information Sharing</a></li>
              <li><a href="#data-storage" className="hover:text-blue-600">Data Storage and Security</a></li>
              <li><a href="#your-rights" className="hover:text-blue-600">Your Rights</a></li>
              <li><a href="#cookies" className="hover:text-blue-600">Cookies and Tracking</a></li>
              <li><a href="#third-party" className="hover:text-blue-600">Third-Party Services</a></li>
              <li><a href="#children" className="hover:text-blue-600">Children's Privacy</a></li>
              <li><a href="#international" className="hover:text-blue-600">International Transfers</a></li>
              <li><a href="#retention" className="hover:text-blue-600">Data Retention</a></li>
              <li><a href="#changes" className="hover:text-blue-600">Changes to This Policy</a></li>
              <li><a href="#contact" className="hover:text-blue-600">Contact Us</a></li>
            </ol>
          </div>

          {/* Sections */}
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <section id="information-collected" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Database className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">1. Information We Collect</h2>
              </div>
              
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mt-4">Information You Provide</h3>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li><strong>Account Information:</strong> Name, email address, password, phone number</li>
                <li><strong>Profile Information:</strong> Business name, address, professional details</li>
                <li><strong>Job Content:</strong> Photos, videos, notes, descriptions, timestamps</li>
                <li><strong>Communications:</strong> Messages, support requests, feedback</li>
                <li><strong>Payment Information:</strong> Billing address, payment method details (processed by third-party providers)</li>
              </ul>

              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mt-4">Information Collected Automatically</h3>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li><strong>Device Information:</strong> Device type, operating system, browser type, unique device identifiers</li>
                <li><strong>Usage Data:</strong> Pages visited, features used, time spent, click patterns</li>
                <li><strong>Location Data:</strong> GPS coordinates (with your permission) for proof entries</li>
                <li><strong>Log Data:</strong> IP address, access times, error logs</li>
              </ul>

              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mt-4">Information from Third Parties</h3>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Social login providers (if you sign in with Google, etc.)</li>
                <li>Payment processors for transaction verification</li>
                <li>Analytics providers for aggregated usage data</li>
              </ul>
            </section>

            <section id="how-we-use" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Eye className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">2. How We Use Your Information</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">We use collected information to:</p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Provide, maintain, and improve our Service</li>
                <li>Process transactions and send related information</li>
                <li>Send administrative messages, updates, and security alerts</li>
                <li>Respond to your comments, questions, and support requests</li>
                <li>Monitor and analyze usage patterns and trends</li>
                <li>Detect, prevent, and address technical issues and fraud</li>
                <li>Personalize and improve your experience</li>
                <li>Comply with legal obligations</li>
              </ul>
              
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mt-4">
                <p className="text-green-800 dark:text-green-200 text-sm">
                  <strong>We do NOT:</strong> Sell your personal information to third parties, use your content for advertising purposes, or share your data with unaffiliated companies for their marketing.
                </p>
              </div>
            </section>

            <section id="sharing" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">3. Information Sharing</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">We may share your information in the following circumstances:</p>
              
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mt-4">With Your Consent</h3>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>When you share jobs with clients via the Client Portal</li>
                <li>When you invite team members to collaborate</li>
                <li>When you explicitly authorize sharing</li>
              </ul>

              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mt-4">Service Providers</h3>
              <p className="text-slate-600 dark:text-slate-400">
                We share data with trusted service providers who assist in operating our Service, including:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Cloud hosting providers (data storage)</li>
                <li>Payment processors (transaction processing)</li>
                <li>Email service providers (communications)</li>
                <li>Analytics providers (usage analysis)</li>
              </ul>

              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mt-4">Legal Requirements</h3>
              <p className="text-slate-600 dark:text-slate-400">
                We may disclose information if required by law, court order, or government request, or to protect our rights, property, or safety.
              </p>

              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mt-4">Business Transfers</h3>
              <p className="text-slate-600 dark:text-slate-400">
                In the event of a merger, acquisition, or sale of assets, your information may be transferred to the acquiring entity.
              </p>
            </section>

            <section id="data-storage" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Lock className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">4. Data Storage and Security</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                We implement industry-standard security measures to protect your data:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Encryption in transit (TLS/SSL) and at rest</li>
                <li>Secure cloud infrastructure with regular security audits</li>
                <li>Access controls and authentication requirements</li>
                <li>Regular security assessments and updates</li>
                <li>Employee training on data protection</li>
              </ul>
              
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mt-4">
                <p className="text-amber-800 dark:text-amber-200 text-sm">
                  <strong>Important:</strong> While we strive to protect your data, no method of transmission over the Internet or electronic storage is 100% secure. You are responsible for maintaining the security of your account credentials.
                </p>
              </div>
            </section>
            <section id="your-rights" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">5. Your Rights (GDPR & CCPA)</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Depending on your location, you may have the following rights under GDPR, CCPA, and other privacy laws:
              </p>
              
              <div className="grid md:grid-cols-2 gap-4 mt-4">
                <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Access & Portability</h4>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Request a copy of your personal data in a portable format (JSON or CSV). Use the "Export Data" feature in Account Settings.
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Correction</h4>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Request correction of inaccurate or incomplete data through your account settings.
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Deletion (Right to be Forgotten)</h4>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Request deletion of your personal data. Use the "Delete Account" feature in Account Settings. Deletion is processed within 30 days.
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Opt-Out</h4>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Opt out of marketing communications at any time via email preferences or by contacting us.
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Restriction of Processing</h4>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Request that we limit how we use your data while we address your concerns.
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Object to Processing</h4>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Object to processing of your data for certain purposes including direct marketing.
                  </p>
                </div>
              </div>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mt-4">
                <p className="text-blue-800 dark:text-blue-200 text-sm">
                  <strong>How to Exercise Your Rights:</strong> Log in to your account and navigate to Account & Security settings, or contact us at privacy@projobshield.com. We will respond within 30 days as required by law.
                </p>
              </div>
              
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                <strong>California Residents (CCPA):</strong> You have the right to know what personal information we collect, request deletion, and opt-out of the sale of personal information. We do not sell your personal information.
              </p>
            </section>


            <section id="cookies" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Globe className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">6. Cookies and Tracking</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                We use cookies and similar technologies to:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li><strong>Essential Cookies:</strong> Required for the Service to function</li>
                <li><strong>Analytics Cookies:</strong> Help us understand how you use the Service</li>
                <li><strong>Preference Cookies:</strong> Remember your settings and preferences</li>
              </ul>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                You can control cookies through your browser settings. Disabling certain cookies may affect Service functionality.
              </p>
            </section>

            <section id="third-party" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Globe className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">7. Third-Party Services</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Our Service may contain links to third-party websites or integrate with third-party services. We are not responsible for the privacy practices of these third parties. We encourage you to review their privacy policies.
              </p>
            </section>

            <section id="children" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">8. Children's Privacy</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Our Service is not intended for children under 18. We do not knowingly collect personal information from children. If you believe we have collected information from a child, please contact us immediately.
              </p>
            </section>

            <section id="international" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Globe className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">9. International Data Transfers</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place for international transfers, including:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Standard Contractual Clauses approved by relevant authorities</li>
                <li>Data processing agreements with service providers</li>
                <li>Compliance with applicable data protection laws</li>
              </ul>
            </section>

            <section id="retention" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Trash2 className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">10. Data Retention</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                We retain your information for as long as necessary to:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Provide the Service and maintain your account</li>
                <li>Comply with legal obligations</li>
                <li>Resolve disputes and enforce agreements</li>
              </ul>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                After account deletion, we may retain certain data for up to 90 days for backup purposes, and longer if required by law.
              </p>
            </section>

            <section id="changes" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Bell className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">11. Changes to This Policy</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                We may update this Privacy Policy periodically. We will notify you of material changes by:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Posting the updated policy on our website</li>
                <li>Updating the "Last Updated" date</li>
                <li>Sending email notification for significant changes</li>
              </ul>
            </section>

            <section id="contact" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Mail className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">12. Contact Us</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                For questions about this Privacy Policy or to exercise your rights:
              </p>
              <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4 mt-4">
                <p className="text-slate-700 dark:text-slate-300">
                  <strong>ProJob Shield Privacy Team</strong><br />
                  Email: privacy@projobshield.com<br />
                  Address: 123 Business Center, Suite 100<br />
                  Wilmington, DE 19801, United States
                </p>
              </div>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                <strong>Data Protection Officer:</strong> dpo@projobshield.com
              </p>
            </section>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-200 dark:border-slate-700 pt-8 mt-8 text-center">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              © {new Date().getFullYear()} ProJob Shield. All rights reserved.
            </p>
            <div className="flex justify-center gap-4 mt-4">
              <Button variant="link" onClick={() => navigate('/terms')}>
                Terms of Service
              </Button>
              <Button variant="link" onClick={() => navigate('/disclaimer')}>
                Disclaimer
              </Button>
              <Button variant="link" onClick={() => navigate('/')}>
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PrivacyPolicy;
