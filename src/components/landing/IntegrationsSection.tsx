import React, { useState } from 'react';
import { Code, Book, Zap, Shield, Globe, Terminal, Copy, Check, ExternalLink, Key, Webhook, Database, Clock, FileJson, Braces } from 'lucide-react';

const IntegrationsSection: React.FC = () => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeLanguage, setActiveLanguage] = useState<'curl' | 'javascript' | 'python' | 'php'>('javascript');

  const copyToClipboard = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const integrations = [
    {
      name: 'QuickBooks',
      description: 'Sync invoices and payments',
      logo: (
        <svg viewBox="0 0 24 24" className="w-10 h-10" fill="#2CA01C">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 22C6.486 22 2 17.514 2 12S6.486 2 12 2s10 4.486 10 10-4.486 10-10 10zm-1-15H9v6H7V7H5v8h6v-2h2v2h2V7h-4v6h-2V7z"/>
        </svg>
      ),
      status: 'available',
    },
    {
      name: 'Xero',
      description: 'Accounting integration',
      logo: (
        <svg viewBox="0 0 24 24" className="w-10 h-10" fill="#13B5EA">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.5 13.5l-3 3-2.5-2.5-2.5 2.5-3-3 3-3 2.5 2.5 2.5-2.5 3 3z"/>
        </svg>
      ),
      status: 'available',
    },
    {
      name: 'Google Drive',
      description: 'Cloud storage backup',
      logo: (
        <svg viewBox="0 0 24 24" className="w-10 h-10">
          <path fill="#4285F4" d="M12 11L5 22h14l-7-11z"/>
          <path fill="#FBBC04" d="M5 22l7-11-4-7H1l4 7-4 7 4 4z"/>
          <path fill="#34A853" d="M19 22l-7-11 4-7h7l-4 7 4 7-4 4z"/>
        </svg>
      ),
      status: 'available',
    },
    {
      name: 'Dropbox',
      description: 'File synchronization',
      logo: (
        <svg viewBox="0 0 24 24" className="w-10 h-10" fill="#0061FF">
          <path d="M6 2l6 4-6 4 6 4-6 4-6-4 6-4-6-4 6-4zm12 0l6 4-6 4 6 4-6 4-6-4 6-4-6-4 6-4zm-6 8l6 4-6 4-6-4 6-4z"/>
        </svg>
      ),
      status: 'available',
    },
    {
      name: 'Slack',
      description: 'Team notifications',
      logo: (
        <svg viewBox="0 0 24 24" className="w-10 h-10">
          <path fill="#E01E5A" d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52z"/>
          <path fill="#36C5F0" d="M6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z"/>
          <path fill="#2EB67D" d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834z"/>
          <path fill="#ECB22E" d="M8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z"/>
          <path fill="#E01E5A" d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834z"/>
          <path fill="#36C5F0" d="M17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312z"/>
          <path fill="#2EB67D" d="M15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52z"/>
          <path fill="#ECB22E" d="M15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z"/>
        </svg>
      ),
      status: 'available',
    },
    {
      name: 'Microsoft Teams',
      description: 'Team collaboration',
      logo: (
        <svg viewBox="0 0 24 24" className="w-10 h-10" fill="#6264A7">
          <path d="M20.625 8.5h-6.25a.625.625 0 0 0-.625.625v6.25c0 .345.28.625.625.625h6.25c.345 0 .625-.28.625-.625v-6.25a.625.625 0 0 0-.625-.625zM17.5 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zm-5 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 1.5c-2.485 0-7.5 1.258-7.5 3.75V15h15v-2.75c0-2.492-5.015-3.75-7.5-3.75z"/>
        </svg>
      ),
      status: 'available',
    },
    {
      name: 'Zapier',
      description: '5000+ app connections',
      logo: (
        <svg viewBox="0 0 24 24" className="w-10 h-10" fill="#FF4A00">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 18a6 6 0 1 1 0-12 6 6 0 0 1 0 12z"/>
        </svg>
      ),
      status: 'available',
    },
    {
      name: 'Stripe',
      description: 'Payment processing',
      logo: (
        <svg viewBox="0 0 24 24" className="w-10 h-10" fill="#635BFF">
          <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z"/>
        </svg>
      ),
      status: 'available',
    },
    {
      name: 'PlanGrid',
      description: 'Blueprint management',
      logo: (
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-lg">PG</span>
        </div>
      ),
      status: 'coming',
    },
    {
      name: 'Bluebeam',
      description: 'PDF markup & review',
      logo: (
        <div className="w-10 h-10 bg-blue-800 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-lg">BB</span>
        </div>
      ),
      status: 'coming',
    },
    {
      name: 'AutoCAD',
      description: 'Drawing integration',
      logo: (
        <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-sm">CAD</span>
        </div>
      ),
      status: 'coming',
    },
    {
      name: 'Sage',
      description: 'Construction accounting',
      logo: (
        <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-lg">S</span>
        </div>
      ),
      status: 'coming',
    },
  ];

  const codeExamples = {
    curl: `curl -X GET "https://api.projobshield.com/v1/jobs" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`,
    javascript: `const response = await fetch('https://api.projobshield.com/v1/jobs', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  }
});

const jobs = await response.json();
console.log(jobs);`,
    python: `import requests

headers = {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
}

response = requests.get(
    'https://api.projobshield.com/v1/jobs',
    headers=headers
)

jobs = response.json()
print(jobs)`,
    php: `<?php
$curl = curl_init();

curl_setopt_array($curl, [
    CURLOPT_URL => "https://api.projobshield.com/v1/jobs",
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        "Authorization: Bearer YOUR_API_KEY",
        "Content-Type: application/json"
    ],
]);

$response = curl_exec($curl);
$jobs = json_decode($response, true);
curl_close($curl);`
  };

  const apiEndpoints = [
    { method: 'GET', path: '/v1/jobs', description: 'List all jobs' },
    { method: 'POST', path: '/v1/jobs', description: 'Create a new job' },
    { method: 'GET', path: '/v1/jobs/{id}', description: 'Get job details' },
    { method: 'PUT', path: '/v1/jobs/{id}', description: 'Update a job' },
    { method: 'GET', path: '/v1/jobs/{id}/proofs', description: 'List job proofs' },
    { method: 'POST', path: '/v1/proofs', description: 'Upload proof of work' },
    { method: 'GET', path: '/v1/subcontractors', description: 'List subcontractors' },
    { method: 'GET', path: '/v1/compliance/status', description: 'Check compliance status' },
  ];

  const webhookEvents = [
    { event: 'job.created', description: 'Fired when a new job is created' },
    { event: 'job.updated', description: 'Fired when job details change' },
    { event: 'proof.uploaded', description: 'Fired when proof is submitted' },
    { event: 'proof.verified', description: 'Fired when proof is verified' },
    { event: 'compliance.alert', description: 'Fired on compliance issues' },
    { event: 'payment.released', description: 'Fired when payment is released' },
  ];

  const sdks = [
    { name: 'JavaScript/Node.js', icon: <Braces className="w-5 h-5" />, version: 'v2.1.0', downloads: '45K+' },
    { name: 'Python', icon: <Terminal className="w-5 h-5" />, version: 'v2.0.3', downloads: '32K+' },
    { name: 'PHP', icon: <Code className="w-5 h-5" />, version: 'v1.8.2', downloads: '18K+' },
    { name: 'Ruby', icon: <Database className="w-5 h-5" />, version: 'v1.5.0', downloads: '8K+' },
  ];

  return (
    <section id="integrations" className="py-20 lg:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 bg-indigo-100 text-indigo-700 font-semibold text-sm rounded-full mb-4">
            INTEGRATIONS
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Works With Your
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600"> Favorite Tools</span>
          </h2>
          <p className="text-lg text-gray-600">
            Connect ProJob Shield with the tools you already use. Seamless integrations for accounting, storage, and team collaboration.
          </p>
        </div>

        {/* Integrations Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {integrations.map((integration) => (
            <div
              key={integration.name}
              className={`relative bg-white rounded-2xl p-6 border-2 transition-all hover:shadow-lg hover:-translate-y-1 ${
                integration.status === 'available'
                  ? 'border-gray-100 hover:border-indigo-200'
                  : 'border-dashed border-gray-200'
              }`}
            >
              {integration.status === 'coming' && (
                <span className="absolute top-3 right-3 px-2 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">
                  COMING SOON
                </span>
              )}
              <div className="flex items-center gap-4 mb-3">
                <div className="flex-shrink-0">{integration.logo}</div>
                <div>
                  <h3 className="font-bold text-gray-900">{integration.name}</h3>
                  <p className="text-sm text-gray-500">{integration.description}</p>
                </div>
              </div>
              {integration.status === 'available' && (
                <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Available Now
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Developer API Section */}
        <div className="mt-24">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-block px-4 py-1.5 bg-purple-100 text-purple-700 font-semibold text-sm rounded-full mb-4">
              DEVELOPER API
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Build Custom Integrations
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600"> With Our API</span>
            </h2>
            <p className="text-lg text-gray-600">
              Full RESTful API access for enterprise customers. Build powerful custom integrations with comprehensive documentation and dedicated support.
            </p>
          </div>

          {/* API Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
              <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">OAuth 2.0</h3>
              <p className="text-sm text-gray-600">Industry-standard authentication with secure token-based access control.</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100">
              <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center mb-4">
                <Webhook className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Webhooks</h3>
              <p className="text-sm text-gray-600">Real-time event notifications for job updates, proofs, and compliance alerts.</p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Rate Limiting</h3>
              <p className="text-sm text-gray-600">Generous rate limits with 10,000 requests/hour for enterprise plans.</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
              <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center mb-4">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">99.9% Uptime</h3>
              <p className="text-sm text-gray-600">Enterprise SLA with guaranteed availability and global CDN distribution.</p>
            </div>
          </div>

          {/* Code Examples Section */}
          <div className="bg-slate-900 rounded-3xl overflow-hidden">
            <div className="grid lg:grid-cols-2">
              {/* Left Side - Code */}
              <div className="p-6 lg:p-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-bold text-lg">Quick Start</h3>
                  <div className="flex gap-1 bg-slate-800 rounded-lg p-1">
                    {(['curl', 'javascript', 'python', 'php'] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setActiveLanguage(lang)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                          activeLanguage === lang
                            ? 'bg-indigo-600 text-white'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        {lang.charAt(0).toUpperCase() + lang.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative">
                  <pre className="bg-slate-800 rounded-xl p-4 overflow-x-auto text-sm">
                    <code className="text-gray-300 font-mono whitespace-pre-wrap break-all">
                      {codeExamples[activeLanguage]}
                    </code>
                  </pre>
                  <button
                    onClick={() => copyToClipboard(codeExamples[activeLanguage], activeLanguage)}
                    className="absolute top-3 right-3 p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                  >
                    {copiedCode === activeLanguage ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                </div>

                {/* Response Example */}
                <div className="mt-6">
                  <h4 className="text-gray-400 text-sm mb-3">Example Response</h4>
                  <pre className="bg-slate-800 rounded-xl p-4 overflow-x-auto text-sm">
                    <code className="text-yellow-300 font-mono">
{`{
  "data": [
    {
      "id": "job_abc123",
      "title": "Downtown Office Renovation",
      "status": "in_progress",
      "client": "Acme Corp",
      "proofs_count": 24,
      "compliance_score": 98,
      "created_at": "2025-12-01T10:00:00Z"
    }
  ],
  "meta": {
    "total": 156,
    "page": 1,
    "per_page": 20
  }
}`}
                    </code>
                  </pre>
                </div>
              </div>

              {/* Right Side - Endpoints */}
              <div className="bg-slate-800 p-6 lg:p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-white font-bold text-lg">API Endpoints</h3>
                  <a href="#" className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 text-sm font-medium">
                    View Full Docs <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <div className="space-y-3">
                  {apiEndpoints.map((endpoint, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer">
                      <span className={`px-2 py-1 text-xs font-bold rounded ${
                        endpoint.method === 'GET' ? 'bg-green-500/20 text-green-400' :
                        endpoint.method === 'POST' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {endpoint.method}
                      </span>
                      <code className="text-gray-300 text-sm font-mono flex-1">{endpoint.path}</code>
                      <span className="text-gray-500 text-xs hidden sm:block">{endpoint.description}</span>
                    </div>
                  ))}
                </div>

                {/* Authentication Info */}
                <div className="mt-6 p-4 bg-indigo-600/20 border border-indigo-500/30 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Key className="w-4 h-4 text-indigo-400" />
                    <span className="text-indigo-300 font-semibold text-sm">Authentication</span>
                  </div>
                  <p className="text-gray-400 text-sm">
                    All API requests require a Bearer token in the Authorization header. Generate API keys from your dashboard settings.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Webhooks Section */}
          <div className="mt-12 grid lg:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-3xl p-8 text-white">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Webhook className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Webhook Events</h3>
                  <p className="text-purple-200 text-sm">Real-time notifications</p>
                </div>
              </div>
              <div className="space-y-3">
                {webhookEvents.map((webhook, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-white/10 rounded-lg">
                    <code className="text-purple-200 text-sm font-mono">{webhook.event}</code>
                    <span className="text-purple-300 text-xs">{webhook.description}</span>
                  </div>
                ))}
              </div>
              <button className="mt-6 w-full py-3 bg-white text-indigo-700 font-bold rounded-xl hover:bg-purple-50 transition-colors">
                Configure Webhooks
              </button>
            </div>

            {/* SDKs Section */}
            <div className="bg-white rounded-3xl p-8 border-2 border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                  <FileJson className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Official SDKs</h3>
                  <p className="text-gray-500 text-sm">Get started in minutes</p>
                </div>
              </div>
              <div className="space-y-4">
                {sdks.map((sdk, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center text-indigo-600">
                        {sdk.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{sdk.name}</h4>
                        <p className="text-xs text-gray-500">{sdk.downloads} downloads</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded">{sdk.version}</span>
                      <ExternalLink className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
              <a href="#" className="mt-6 flex items-center justify-center gap-2 w-full py-3 border-2 border-indigo-600 text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-colors">
                <Book className="w-5 h-5" />
                View Documentation
              </a>
            </div>
          </div>

          {/* API Stats */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl">
              <div className="text-4xl font-bold text-indigo-600 mb-2">50+</div>
              <div className="text-gray-600 text-sm">API Endpoints</div>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl">
              <div className="text-4xl font-bold text-purple-600 mb-2">99.9%</div>
              <div className="text-gray-600 text-sm">API Uptime</div>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl">
              <div className="text-4xl font-bold text-blue-600 mb-2">&lt;50ms</div>
              <div className="text-gray-600 text-sm">Avg Response Time</div>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl">
              <div className="text-4xl font-bold text-green-600 mb-2">10M+</div>
              <div className="text-gray-600 text-sm">API Calls/Month</div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <p className="text-gray-600 mb-4">Need a custom integration or have questions about our API?</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-indigo-500/25">
              Get API Access
            </button>
            <button className="px-8 py-4 border-2 border-gray-200 text-gray-700 font-bold rounded-xl hover:border-indigo-300 hover:text-indigo-600 transition-all">
              Contact Sales Team
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default IntegrationsSection;
