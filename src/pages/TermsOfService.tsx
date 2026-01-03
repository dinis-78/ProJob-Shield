import React from 'react';
import { ArrowLeft, Shield, FileText, AlertCircle, Scale, Users, CreditCard, Lock, Globe, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const TermsOfService: React.FC = () => {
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
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">
              Terms of Service
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Last Updated: {lastUpdated} | Effective Date: {effectiveDate}
            </p>
          </div>

          {/* Important Notice */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6 mb-8">
            <div className="flex gap-3">
              <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-800 dark:text-amber-200 mb-1">
                  Important Legal Notice
                </h3>
                <p className="text-amber-700 dark:text-amber-300 text-sm">
                  Please read these Terms of Service carefully before using ProJob Shield. By accessing or using our service, you agree to be bound by these terms. If you disagree with any part of these terms, you may not access the service.
                </p>
              </div>
            </div>
          </div>

          {/* Table of Contents */}
          <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-6 mb-8">
            <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Table of Contents</h2>
            <ol className="list-decimal list-inside space-y-2 text-slate-600 dark:text-slate-400 text-sm">
              <li><a href="#acceptance" className="hover:text-blue-600">Acceptance of Terms</a></li>
              <li><a href="#description" className="hover:text-blue-600">Description of Service</a></li>
              <li><a href="#accounts" className="hover:text-blue-600">User Accounts</a></li>
              <li><a href="#user-responsibilities" className="hover:text-blue-600">User Responsibilities</a></li>
              <li><a href="#content" className="hover:text-blue-600">User Content</a></li>
              <li><a href="#payment" className="hover:text-blue-600">Payment Terms</a></li>
              <li><a href="#intellectual-property" className="hover:text-blue-600">Intellectual Property</a></li>
              <li><a href="#disclaimers" className="hover:text-blue-600">Disclaimers</a></li>
              <li><a href="#limitation" className="hover:text-blue-600">Limitation of Liability</a></li>
              <li><a href="#indemnification" className="hover:text-blue-600">Indemnification</a></li>
              <li><a href="#termination" className="hover:text-blue-600">Termination</a></li>
              <li><a href="#governing-law" className="hover:text-blue-600">Governing Law</a></li>
              <li><a href="#changes" className="hover:text-blue-600">Changes to Terms</a></li>
              <li><a href="#contact" className="hover:text-blue-600">Contact Information</a></li>
            </ol>
          </div>

          {/* Sections */}
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <section id="acceptance" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Scale className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">1. Acceptance of Terms</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                By creating an account, accessing, or using ProJob Shield ("Service"), you acknowledge that you have read, understood, and agree to be bound by these Terms of Service ("Terms"), our Privacy Policy, and all applicable laws and regulations. These Terms constitute a legally binding agreement between you and ProJob Shield.
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                If you are using the Service on behalf of an organization, you represent and warrant that you have the authority to bind that organization to these Terms.
              </p>
            </section>

            <section id="description" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Globe className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">2. Description of Service</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                ProJob Shield provides a platform for contractors, homeowners, and project managers to:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Document and manage job-related information</li>
                <li>Capture and store timestamped proof entries (photos, videos, notes)</li>
                <li>Share project progress with clients</li>
                <li>Collaborate with team members</li>
                <li>Generate reports and documentation</li>
              </ul>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                <strong>The Service is provided as a documentation tool only.</strong> ProJob Shield does not provide legal advice, and documentation created using our Service does not guarantee any legal outcome.
              </p>
            </section>

            <section id="accounts" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">3. User Accounts</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                To use certain features of the Service, you must create an account. You agree to:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Provide accurate, current, and complete information</li>
                <li>Maintain and promptly update your account information</li>
                <li>Maintain the security of your password and account</li>
                <li>Accept responsibility for all activities under your account</li>
                <li>Notify us immediately of any unauthorized access</li>
              </ul>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                You must be at least 18 years old to create an account. We reserve the right to suspend or terminate accounts that violate these Terms.
              </p>
            </section>

            <section id="user-responsibilities" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">4. User Responsibilities</h2>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
                <p className="text-red-800 dark:text-red-200 font-semibold mb-2">
                  USERS ARE SOLELY RESPONSIBLE FOR:
                </p>
                <ul className="text-red-700 dark:text-red-300 list-disc list-inside space-y-1 text-sm">
                  <li>All content uploaded, shared, or created using the Service</li>
                  <li>Ensuring compliance with all applicable local, state, national, and international laws</li>
                  <li>Obtaining necessary permissions and consents for content capture</li>
                  <li>The accuracy and legality of all documentation</li>
                  <li>Proper backup of important data</li>
                  <li>Any consequences arising from the use of documentation in legal proceedings</li>
                </ul>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                You agree NOT to:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Use the Service for any illegal purpose</li>
                <li>Upload content that infringes on intellectual property rights</li>
                <li>Transmit malware, viruses, or harmful code</li>
                <li>Attempt to gain unauthorized access to the Service</li>
                <li>Interfere with or disrupt the Service</li>
                <li>Impersonate others or provide false information</li>
                <li>Use the Service to harass, abuse, or harm others</li>
                <li>Violate any applicable laws or regulations</li>
              </ul>
            </section>

            <section id="content" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">5. User Content</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Ownership:</strong> You retain all rights to content you upload to the Service. By uploading content, you grant ProJob Shield a limited license to store, process, and display your content solely for the purpose of providing the Service.
              </p>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                <strong>Content Standards:</strong> You represent and warrant that your content:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Does not violate any third-party rights</li>
                <li>Is accurate and not misleading</li>
                <li>Complies with all applicable laws</li>
                <li>Does not contain illegal, harmful, or objectionable material</li>
              </ul>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                We reserve the right to remove content that violates these Terms without notice.
              </p>
            </section>

            <section id="payment" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <CreditCard className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">6. Payment Terms</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Certain features require a paid subscription. By subscribing, you agree to:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Pay all fees associated with your subscription plan</li>
                <li>Provide accurate billing information</li>
                <li>Authorize recurring charges unless cancelled</li>
              </ul>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                <strong>Refunds:</strong> Subscription fees are non-refundable except as required by law or at our sole discretion. You may cancel your subscription at any time, but no refunds will be provided for partial billing periods.
              </p>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                <strong>Price Changes:</strong> We reserve the right to modify pricing with 30 days notice. Continued use after price changes constitutes acceptance.
              </p>
            </section>

            <section id="intellectual-property" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Lock className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">7. Intellectual Property</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                The Service, including its original content, features, and functionality, is owned by ProJob Shield and protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.
              </p>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                You may not copy, modify, distribute, sell, or lease any part of our Service without express written permission.
              </p>
            </section>

            <section id="disclaimers" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-red-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">8. Disclaimers</h2>
              </div>
              <div className="bg-slate-100 dark:bg-slate-900 rounded-lg p-4 border-l-4 border-red-500">
                <p className="text-slate-700 dark:text-slate-300 font-semibold uppercase text-sm">
                  THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO:
                </p>
                <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1 mt-2 text-sm">
                  <li>IMPLIED WARRANTIES OF MERCHANTABILITY</li>
                  <li>FITNESS FOR A PARTICULAR PURPOSE</li>
                  <li>NON-INFRINGEMENT</li>
                  <li>ACCURACY OR COMPLETENESS OF CONTENT</li>
                  <li>UNINTERRUPTED OR ERROR-FREE SERVICE</li>
                </ul>
              </div>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                <strong>No Legal Advice:</strong> ProJob Shield does not provide legal advice. Documentation created using our Service should not be considered legal evidence without proper verification. Consult a qualified attorney for legal matters.
              </p>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                <strong>Third-Party Services:</strong> We are not responsible for third-party services, websites, or content linked from our Service.
              </p>
            </section>

            <section id="limitation" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Scale className="w-6 h-6 text-red-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">9. Limitation of Liability</h2>
              </div>
              <div className="bg-slate-100 dark:bg-slate-900 rounded-lg p-4 border-l-4 border-red-500">
                <p className="text-slate-700 dark:text-slate-300 text-sm">
                  TO THE MAXIMUM EXTENT PERMITTED BY LAW, PROJOB SHIELD AND ITS OFFICERS, DIRECTORS, EMPLOYEES, AGENTS, AND AFFILIATES SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO:
                </p>
                <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1 mt-2 text-sm">
                  <li>LOSS OF PROFITS, DATA, OR BUSINESS OPPORTUNITIES</li>
                  <li>PERSONAL INJURY OR PROPERTY DAMAGE</li>
                  <li>UNAUTHORIZED ACCESS TO YOUR DATA</li>
                  <li>INTERRUPTION OF SERVICE</li>
                  <li>ANY BUGS, VIRUSES, OR MALICIOUS CODE</li>
                  <li>ERRORS OR OMISSIONS IN CONTENT</li>
                  <li>ANY LEGAL OUTCOMES RESULTING FROM USE OF DOCUMENTATION</li>
                </ul>
                <p className="text-slate-700 dark:text-slate-300 text-sm mt-4 font-semibold">
                  IN NO EVENT SHALL OUR TOTAL LIABILITY EXCEED THE AMOUNT YOU PAID US IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM, OR $100, WHICHEVER IS GREATER.
                </p>
              </div>
            </section>

            <section id="indemnification" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">10. Indemnification</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                You agree to indemnify, defend, and hold harmless ProJob Shield and its officers, directors, employees, agents, and affiliates from and against any claims, damages, obligations, losses, liabilities, costs, or debt, and expenses (including attorney's fees) arising from:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Your use of the Service</li>
                <li>Your violation of these Terms</li>
                <li>Your violation of any third-party rights</li>
                <li>Your content uploaded to the Service</li>
                <li>Any legal proceedings involving your documentation</li>
              </ul>
            </section>

            <section id="termination" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">11. Termination</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                We may terminate or suspend your account immediately, without prior notice or liability, for any reason, including breach of these Terms. Upon termination:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Your right to use the Service will cease immediately</li>
                <li>You must cease all use of the Service</li>
                <li>We may delete your account and content after a reasonable period</li>
                <li>Provisions that should survive termination will remain in effect</li>
              </ul>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                You may terminate your account at any time by contacting us or using account settings.
              </p>
            </section>

            <section id="governing-law" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Scale className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">12. Governing Law & Dispute Resolution</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                These Terms shall be governed by and construed in accordance with the laws of the State of Delaware, United States, without regard to its conflict of law provisions.
              </p>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                <strong>Arbitration:</strong> Any dispute arising from these Terms shall be resolved through binding arbitration in accordance with the American Arbitration Association rules. The arbitration shall take place in Delaware, and the decision shall be final and binding.
              </p>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                <strong>Class Action Waiver:</strong> You agree to resolve disputes individually and waive any right to participate in class action lawsuits or class-wide arbitration.
              </p>
            </section>

            <section id="changes" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">13. Changes to Terms</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                We reserve the right to modify these Terms at any time. We will provide notice of material changes by:
              </p>
              <ul className="text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1">
                <li>Posting the updated Terms on our website</li>
                <li>Updating the "Last Updated" date</li>
                <li>Sending email notification for significant changes</li>
              </ul>
              <p className="text-slate-600 dark:text-slate-400 mt-4">
                Your continued use of the Service after changes constitutes acceptance of the modified Terms.
              </p>
            </section>

            <section id="contact" className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Mail className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white m-0">14. Contact Information</h2>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                For questions about these Terms, please contact us:
              </p>
              <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4 mt-4">
                <p className="text-slate-700 dark:text-slate-300">
                  <strong>ProJob Shield Legal Department</strong><br />
                  Email: legal@projobshield.com<br />
                  Address: 123 Business Center, Suite 100<br />
                  Wilmington, DE 19801, United States
                </p>
              </div>
            </section>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-200 dark:border-slate-700 pt-8 mt-8 text-center">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              © {new Date().getFullYear()} ProJob Shield. All rights reserved.
            </p>
            <div className="flex justify-center gap-4 mt-4">
              <Button variant="link" onClick={() => navigate('/privacy')}>
                Privacy Policy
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

export default TermsOfService;
