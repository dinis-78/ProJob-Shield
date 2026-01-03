import React, { useState } from 'react';
import { useCases, subcontractorImages, contractorImages } from '@/data/sampleData';
import { CheckCircleIcon, ChevronRightIcon } from '@/components/icons/Icons';

interface UseCasesSectionProps {
  onGetStarted: () => void;
}

const UseCasesSection: React.FC<UseCasesSectionProps> = ({ onGetStarted }) => {
  const [activeTab, setActiveTab] = useState(0);

  const tabIcons = [
    <svg key="contractor" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
    <svg key="subcontractor" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
    <svg key="homeowner" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
    <svg key="project" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>,
    <svg key="architect" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" /></svg>,
    <svg key="developer" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  ];

  return (
    <section className="py-20 lg:py-32 bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block px-4 py-1.5 bg-purple-100 text-purple-700 font-semibold text-sm rounded-full mb-4">
            FOR EVERYONE IN CONSTRUCTION
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Built for
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600"> Every Role</span>
          </h2>
          <p className="text-lg text-gray-600">
            Whether you're a general contractor, subcontractor, homeowner, or project owner, ProJob Shield connects everyone with verified documentation.
          </p>
        </div>

        {/* Subcontractor Highlight Banner */}
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-6 lg:p-8 mb-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/10" />
          <div className="relative flex flex-col lg:flex-row items-center gap-6">
            <div className="flex -space-x-3">
              {subcontractorImages.slice(0, 5).map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`Subcontractor ${i + 1}`}
                  className="w-14 h-14 rounded-full border-3 border-white object-cover shadow-lg"
                />
              ))}
            </div>
            <div className="text-center lg:text-left flex-1">
              <h3 className="text-xl lg:text-2xl font-bold text-white mb-2">
                Subcontractors: Get Paid Faster with Verified Proof
              </h3>
              <p className="text-orange-100">
                Document your work, prove completion, and eliminate payment disputes. Join 8,000+ subs who trust ProJob Shield.
              </p>
            </div>
            <button
              onClick={onGetStarted}
              className="px-6 py-3 bg-white text-orange-600 font-bold rounded-xl hover:bg-orange-50 transition-colors shadow-lg whitespace-nowrap"
            >
              Start Free Trial
            </button>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-12">
          {useCases.map((useCase, index) => (
            <button
              key={useCase.title}
              onClick={() => setActiveTab(index)}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-semibold transition-all text-sm ${
                activeTab === index
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {tabIcons[index]}
              <span className="hidden sm:inline">{useCase.title}</span>
              <span className="sm:hidden">{useCase.title.split(' ')[1]}</span>
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img
                src={useCases[activeTab].image}
                alt={useCases[activeTab].title}
                className="w-full h-[400px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    {tabIcons[activeTab]}
                  </div>
                  <div>
                    <p className="text-white font-bold text-lg">{useCases[activeTab].title}</p>
                    <p className="text-white/80 text-sm">Verified documentation for every project</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating badge */}
            <div className="absolute -top-4 -right-4 bg-green-500 text-white px-4 py-2 rounded-xl shadow-lg font-bold text-sm">
              98% Win Rate
            </div>
          </div>
          
          <div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">{useCases[activeTab].title}</h3>
            <p className="text-lg text-gray-600 mb-8">{useCases[activeTab].description}</p>
            <div className="space-y-4 mb-8">
              {useCases[activeTab].benefits.map((benefit) => (
                <div key={benefit} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <CheckCircleIcon className="w-5 h-5 text-green-600" />
                  </div>
                  <span className="text-gray-700 font-medium">{benefit}</span>
                </div>
              ))}
            </div>
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg hover:shadow-blue-500/25"
            >
              Get Started Free
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stats with user images */}
        <div className="mt-20">
          <h3 className="text-center text-2xl font-bold text-gray-900 mb-8">Trusted by Construction Professionals Worldwide</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 text-center">
              <div className="flex justify-center mb-3">
                <div className="flex -space-x-2">
                  {contractorImages.slice(0, 3).map((img, i) => (
                    <img key={i} src={img} alt="" className="w-8 h-8 rounded-full border-2 border-white object-cover" />
                  ))}
                </div>
              </div>
              <div className="text-3xl font-bold text-blue-600 mb-1">12K+</div>
              <div className="text-gray-600 text-sm">Contractors</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 text-center">
              <div className="flex justify-center mb-3">
                <div className="flex -space-x-2">
                  {subcontractorImages.slice(0, 3).map((img, i) => (
                    <img key={i} src={img} alt="" className="w-8 h-8 rounded-full border-2 border-white object-cover" />
                  ))}
                </div>
              </div>
              <div className="text-3xl font-bold text-orange-600 mb-1">8K+</div>
              <div className="text-gray-600 text-sm">Subcontractors</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">25K+</div>
              <div className="text-gray-600 text-sm">Homeowners</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 text-center">
              <div className="text-3xl font-bold text-purple-600 mb-1">3K+</div>
              <div className="text-gray-600 text-sm">Architects</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 text-center">
              <div className="text-3xl font-bold text-cyan-600 mb-1">1K+</div>
              <div className="text-gray-600 text-sm">Developers</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 text-center">
              <div className="text-3xl font-bold text-pink-600 mb-1">500+</div>
              <div className="text-gray-600 text-sm">Project Owners</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UseCasesSection;
