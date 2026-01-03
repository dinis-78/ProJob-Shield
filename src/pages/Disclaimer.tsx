import React from 'react';
import { ArrowLeft, Shield, AlertTriangle, Scale, FileWarning, Ban, Info, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const Disclaimer: React.FC = () => {
  const navigate = useNavigate();
  const lastUpdated = 'December 13, 2024';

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
            <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-amber-600" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">
              Disclaimer
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Last Updated: {lastUpdated}
            </p>
          </div>

          {/* Critical Notice */}
          <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-800 rounded-xl p-6 mb-8">
            <div className="flex gap-3">
              <AlertTriangle className="w-8 h-8 text-red-600 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-red-800 dark:text-red-200 text-lg mb-2">
                  IMPORTANT: PLEASE READ CAREFULLY
                </h3>
                <p className="text-red-700 dark:text-red-300">
                  By using ProJob Shield, you acknowledge and agree that you have read, understood, and accepted all disclaimers, limitations, and terms outlined on this page. If you do not agree, you must immediately discontinue use of the Service.
                </p>
              </div>
            </div>
          </div>

          {/* Sections */}
          <div className="space-y-8">
            {/* General Disclaimer */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <FileWarning className="w-6 h-6 text-amber-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">General Disclaimer</h2>
              </div>
              <div className="bg-slate-100 dark:bg-slate-900 rounded-lg p-6">
                <p className="text-slate-700 dark:text-slate-300 mb-4">
                  The information, services, and content provided by ProJob Shield are offered on an <strong>"AS IS"</strong> and <strong>"AS AVAILABLE"</strong> basis without any warranties of any kind, either express or implied.
                </p>
                <p className="text-slate-700 dark:text-slate-300">
                  ProJob Shield makes no representations or warranties regarding the accuracy, completeness, reliability, suitability, or availability of the Service or any information, products, services, or related graphics contained within the Service for any purpose.
                </p>
              </div>
            </section>

            {/* No Legal Advice */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Scale className="w-6 h-6 text-amber-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">No Legal Advice</h2>
              </div>
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-6">
                <p className="text-amber-800 dark:text-amber-200 font-semibold mb-4 uppercase text-sm">
                  PROJOB SHIELD IS NOT A LAW FIRM AND DOES NOT PROVIDE LEGAL ADVICE
                </p>
                <ul className="text-slate-700 dark:text-slate-300 space-y-3">
                  <li className="flex gap-2">
                    <span className="text-amber-600">•</span>
                    <span>The Service is a documentation tool only and should not be construed as legal advice or a substitute for professional legal counsel.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-amber-600">•</span>
                    <span>Documentation created using our Service does not guarantee any legal outcome or provide legal protection.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-amber-600">•</span>
                    <span>We do not guarantee that documentation will be admissible as evidence in any legal proceeding.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-amber-600">•</span>
                    <span>Users should consult with qualified legal professionals for legal matters.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-amber-600">•</span>
                    <span>The use of timestamps, GPS data, or other metadata does not constitute legal proof of any fact.</span>
                  </li>
                </ul>
              </div>
            </section>

            {/* User Responsibility */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">User Responsibility</h2>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
                <p className="text-red-800 dark:text-red-200 font-bold mb-4 text-lg">
                  USERS ASSUME ALL RESPONSIBILITY AND LIABILITY FOR:
                </p>
                <ul className="text-slate-700 dark:text-slate-300 space-y-3">
                  <li className="flex gap-2">
                    <span className="text-red-600 font-bold">1.</span>
                    <span><strong>Content Accuracy:</strong> All content uploaded, including photos, videos, notes, and descriptions. ProJob Shield does not verify the accuracy, authenticity, or legality of user content.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-600 font-bold">2.</span>
                    <span><strong>Legal Compliance:</strong> Ensuring all use of the Service complies with applicable local, state, national, and international laws and regulations.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-600 font-bold">3.</span>
                    <span><strong>Permissions & Consent:</strong> Obtaining all necessary permissions and consents before capturing photos, videos, or other content, especially on private property or involving third parties.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-600 font-bold">4.</span>
                    <span><strong>Data Backup:</strong> Maintaining independent backups of important data. ProJob Shield is not responsible for data loss.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-600 font-bold">5.</span>
                    <span><strong>Professional Judgment:</strong> Making all professional and business decisions. The Service does not replace professional expertise.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-600 font-bold">6.</span>
                    <span><strong>Dispute Outcomes:</strong> Any outcomes resulting from disputes, legal proceedings, or claims involving documentation created using the Service.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-600 font-bold">7.</span>
                    <span><strong>Third-Party Interactions:</strong> All interactions with clients, contractors, or other parties facilitated through the Service.</span>
                  </li>
                </ul>
              </div>
            </section>

            {/* Limitation of Liability */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Ban className="w-6 h-6 text-red-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Limitation of Liability</h2>
              </div>
              <div className="bg-slate-900 dark:bg-black rounded-lg p-6 text-white">
                <p className="font-bold mb-4 text-amber-400 uppercase">
                  TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW:
                </p>
                <p className="mb-4">
                  ProJob Shield, its parent company, subsidiaries, affiliates, officers, directors, employees, agents, partners, and licensors shall NOT be liable for any:
                </p>
                <ul className="space-y-2 mb-4">
                  <li>• Direct, indirect, incidental, special, consequential, or punitive damages</li>
                  <li>• Loss of profits, revenue, data, or business opportunities</li>
                  <li>• Personal injury or property damage</li>
                  <li>• Unauthorized access to or alteration of your data</li>
                  <li>• Conduct of any third party on the Service</li>
                  <li>• Any errors, mistakes, or inaccuracies in content</li>
                  <li>• Service interruptions or unavailability</li>
                  <li>• Legal outcomes or disputes involving your documentation</li>
                  <li>• Any other matter relating to the Service</li>
                </ul>
                <p className="text-amber-400 font-bold">
                  IN NO EVENT SHALL OUR TOTAL LIABILITY EXCEED THE GREATER OF: (A) THE AMOUNT YOU PAID US IN THE TWELVE (12) MONTHS PRIOR TO THE CLAIM, OR (B) ONE HUNDRED DOLLARS ($100 USD).
                </p>
              </div>
            </section>

            {/* No Warranties */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Info className="w-6 h-6 text-amber-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">No Warranties</h2>
              </div>
              <div className="bg-slate-100 dark:bg-slate-900 rounded-lg p-6">
                <p className="text-slate-700 dark:text-slate-300 mb-4">
                  ProJob Shield expressly disclaims all warranties of any kind, whether express, implied, or statutory, including but not limited to:
                </p>
                <ul className="text-slate-700 dark:text-slate-300 space-y-2">
                  <li>• Implied warranties of merchantability</li>
                  <li>• Fitness for a particular purpose</li>
                  <li>• Non-infringement</li>
                  <li>• Accuracy or reliability of any content</li>
                  <li>• Uninterrupted, timely, secure, or error-free service</li>
                  <li>• Results obtained from use of the Service</li>
                  <li>• Correction of defects or errors</li>
                  <li>• Freedom from viruses or harmful components</li>
                </ul>
              </div>
            </section>

            {/* Indemnification */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Indemnification</h2>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
                <p className="text-slate-700 dark:text-slate-300 mb-4">
                  You agree to indemnify, defend, and hold harmless ProJob Shield and its officers, directors, employees, agents, and affiliates from and against any and all claims, damages, obligations, losses, liabilities, costs, debt, and expenses (including but not limited to attorney's fees) arising from:
                </p>
                <ul className="text-slate-700 dark:text-slate-300 space-y-2">
                  <li>• Your use of and access to the Service</li>
                  <li>• Your violation of any term of these Disclaimers or Terms of Service</li>
                  <li>• Your violation of any third-party right, including intellectual property, privacy, or publicity rights</li>
                  <li>• Any claim that your content caused damage to a third party</li>
                  <li>• Any legal proceedings or disputes involving your documentation</li>
                  <li>• Your interactions with clients, contractors, or other users</li>
                </ul>
              </div>
            </section>

            {/* Third-Party Services */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Info className="w-6 h-6 text-amber-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Third-Party Services</h2>
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                The Service may contain links to or integrate with third-party websites, services, or content. ProJob Shield does not control, endorse, or assume responsibility for any third-party services. Your use of third-party services is at your own risk and subject to their terms and policies.
              </p>
            </section>

            {/* Jurisdiction */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Scale className="w-6 h-6 text-amber-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Jurisdiction & Severability</h2>
              </div>
              <p className="text-slate-700 dark:text-slate-300 mb-4">
                Some jurisdictions do not allow the exclusion of certain warranties or limitation of liability. In such jurisdictions, our liability shall be limited to the maximum extent permitted by law.
              </p>
              <p className="text-slate-700 dark:text-slate-300">
                If any provision of this Disclaimer is found to be unenforceable, the remaining provisions shall continue in full force and effect.
              </p>
            </section>

            {/* Acknowledgment */}
            <section>
              <div className="bg-slate-900 dark:bg-black rounded-xl p-6 text-center">
                <h3 className="text-white font-bold text-lg mb-4">ACKNOWLEDGMENT</h3>
                <p className="text-slate-300 mb-4">
                  BY USING PROJOB SHIELD, YOU ACKNOWLEDGE THAT YOU HAVE READ THIS DISCLAIMER, UNDERSTAND IT, AND AGREE TO BE BOUND BY ITS TERMS AND CONDITIONS.
                </p>
                <p className="text-slate-300">
                  YOU FURTHER ACKNOWLEDGE THAT THIS DISCLAIMER, TOGETHER WITH THE TERMS OF SERVICE AND PRIVACY POLICY, REPRESENTS THE COMPLETE AND EXCLUSIVE STATEMENT OF THE AGREEMENT BETWEEN YOU AND PROJOB SHIELD.
                </p>
              </div>
            </section>

            {/* Contact */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Mail className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Contact Information</h2>
              </div>
              <p className="text-slate-700 dark:text-slate-300 mb-4">
                If you have questions about this Disclaimer, please contact us:
              </p>
              <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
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
              <Button variant="link" onClick={() => navigate('/terms')}>
                Terms of Service
              </Button>
              <Button variant="link" onClick={() => navigate('/privacy')}>
                Privacy Policy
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

export default Disclaimer;
