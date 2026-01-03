import React from 'react';
import { CheckCircleIcon, XIcon } from '@/components/icons/Icons';

const CompetitorComparisonSection: React.FC = () => {
  const features = [
    { feature: 'GPS-Verified Timestamps', projob: true, buildertrend: false, procore: false, coconstruct: false },
    { feature: 'Tamper-Proof Documentation', projob: true, buildertrend: false, procore: false, coconstruct: false },
    { feature: 'Legal-Ready PDF Reports', projob: true, buildertrend: false, procore: true, coconstruct: false },
    { feature: 'Dispute Resolution Tools', projob: true, buildertrend: false, procore: false, coconstruct: false },
    { feature: 'Subcontractor Integration', projob: true, buildertrend: true, procore: true, coconstruct: true },
    { feature: 'Client Portal', projob: true, buildertrend: true, procore: true, coconstruct: true },
    { feature: 'Offline Mode (PWA)', projob: true, buildertrend: false, procore: false, coconstruct: false },
    { feature: 'Weather Documentation', projob: true, buildertrend: false, procore: false, coconstruct: false },
    { feature: 'Free Tier Available', projob: true, buildertrend: false, procore: false, coconstruct: false },
    { feature: 'Mobile-First Design', projob: true, buildertrend: true, procore: false, coconstruct: true },
    { feature: 'AI-Powered Insights', projob: true, buildertrend: false, procore: true, coconstruct: false },
    { feature: 'Real-Time Notifications', projob: true, buildertrend: true, procore: true, coconstruct: true },
  ];

  const competitors = [
    { name: 'ProJob Shield', highlight: true },
    { name: 'Buildertrend', highlight: false },
    { name: 'Procore', highlight: false },
    { name: 'CoConstruct', highlight: false },
  ];

  const pricing = [
    { name: 'ProJob Shield', price: '$29/mo', note: 'Free tier available' },
    { name: 'Buildertrend', price: '$99+/mo', note: 'No free tier' },
    { name: 'Procore', price: '$375+/mo', note: 'Enterprise pricing' },
    { name: 'CoConstruct', price: '$99+/mo', note: 'No free tier' },
  ];

  return (
    <section id="comparison" className="py-20 lg:py-32 bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 bg-purple-100 text-purple-700 font-semibold text-sm rounded-full mb-4">
            COMPARISON
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            See How We
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600"> Stack Up</span>
          </h2>
          <p className="text-lg text-gray-600">
            ProJob Shield offers features that other construction management tools simply don't have—at a fraction of the price.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-5 bg-gradient-to-r from-slate-800 to-slate-900">
            <div className="p-6 text-white font-semibold">Features</div>
            {competitors.map((comp) => (
              <div
                key={comp.name}
                className={`p-6 text-center font-semibold ${
                  comp.highlight
                    ? 'bg-gradient-to-b from-blue-600 to-blue-700 text-white'
                    : 'text-gray-300'
                }`}
              >
                {comp.name}
                {comp.highlight && (
                  <span className="block text-xs text-blue-200 mt-1">RECOMMENDED</span>
                )}
              </div>
            ))}
          </div>

          {/* Table Body */}
          {features.map((row, index) => (
            <div
              key={row.feature}
              className={`grid grid-cols-5 ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}
            >
              <div className="p-4 text-gray-700 font-medium border-r border-gray-100">
                {row.feature}
              </div>
              <div className={`p-4 flex justify-center items-center border-r ${
                row.projob ? 'bg-blue-50/50' : ''
              }`}>
                {row.projob ? (
                  <CheckCircleIcon className="w-6 h-6 text-green-500" />
                ) : (
                  <XIcon className="w-6 h-6 text-gray-300" />
                )}
              </div>
              <div className="p-4 flex justify-center items-center border-r border-gray-100">
                {row.buildertrend ? (
                  <CheckCircleIcon className="w-6 h-6 text-green-500" />
                ) : (
                  <XIcon className="w-6 h-6 text-gray-300" />
                )}
              </div>
              <div className="p-4 flex justify-center items-center border-r border-gray-100">
                {row.procore ? (
                  <CheckCircleIcon className="w-6 h-6 text-green-500" />
                ) : (
                  <XIcon className="w-6 h-6 text-gray-300" />
                )}
              </div>
              <div className="p-4 flex justify-center items-center">
                {row.coconstruct ? (
                  <CheckCircleIcon className="w-6 h-6 text-green-500" />
                ) : (
                  <XIcon className="w-6 h-6 text-gray-300" />
                )}
              </div>
            </div>
          ))}

          {/* Pricing Row */}
          <div className="grid grid-cols-5 bg-gradient-to-r from-slate-100 to-slate-200 border-t-2 border-slate-300">
            <div className="p-6 font-bold text-gray-900">Starting Price</div>
            {pricing.map((p, idx) => (
              <div
                key={p.name}
                className={`p-6 text-center ${
                  idx === 0 ? 'bg-gradient-to-b from-blue-600 to-blue-700' : ''
                }`}
              >
                <div className={`text-2xl font-bold ${idx === 0 ? 'text-white' : 'text-gray-900'}`}>
                  {p.price}
                </div>
                <div className={`text-sm ${idx === 0 ? 'text-blue-200' : 'text-gray-500'}`}>
                  {p.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Comparison Cards */}
        <div className="lg:hidden mt-8 space-y-4">
          {features.slice(0, 6).map((row) => (
            <div key={row.feature} className="bg-white rounded-xl p-4 shadow-md border border-gray-100">
              <div className="font-semibold text-gray-900 mb-3">{row.feature}</div>
              <div className="grid grid-cols-2 gap-2">
                <div className={`flex items-center gap-2 p-2 rounded-lg ${row.projob ? 'bg-green-50' : 'bg-gray-50'}`}>
                  {row.projob ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  ) : (
                    <XIcon className="w-5 h-5 text-gray-300" />
                  )}
                  <span className="text-sm font-medium">ProJob Shield</span>
                </div>
                <div className={`flex items-center gap-2 p-2 rounded-lg ${row.buildertrend ? 'bg-green-50' : 'bg-gray-50'}`}>
                  {row.buildertrend ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  ) : (
                    <XIcon className="w-5 h-5 text-gray-300" />
                  )}
                  <span className="text-sm">Others</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Stats */}
        <div className="mt-16 grid sm:grid-cols-3 gap-8">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-8 text-white text-center">
            <div className="text-4xl font-bold mb-2">70%</div>
            <div className="text-green-100">Lower Cost Than Competitors</div>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-8 text-white text-center">
            <div className="text-4xl font-bold mb-2">5x</div>
            <div className="text-blue-100">More Dispute Protection Features</div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-8 text-white text-center">
            <div className="text-4xl font-bold mb-2">100%</div>
            <div className="text-purple-100">Mobile-First Experience</div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">Ready to switch to a better solution?</p>
          <button className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg hover:shadow-blue-500/25">
            Start Your Free Trial
          </button>
        </div>
      </div>
    </section>
  );
};

export default CompetitorComparisonSection;
