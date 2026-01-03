import React, { useState, useMemo } from 'react';
import { 
  DollarIcon, 
  ChartIcon, 
  ShieldCheckIcon,
  CheckCircleIcon 
} from '@/components/icons/Icons';

const ROICalculatorSection: React.FC = () => {
  const [jobsPerMonth, setJobsPerMonth] = useState(10);
  const [avgJobValue, setAvgJobValue] = useState(15000);
  const [disputeRate, setDisputeRate] = useState(5);

  const calculations = useMemo(() => {
    // Industry average dispute loss rate is about 60% without documentation
    const disputesPerYear = (jobsPerMonth * 12 * disputeRate) / 100;
    const avgDisputeLoss = avgJobValue * 0.3; // Average 30% of job value lost in disputes
    const annualLossWithoutProtection = disputesPerYear * avgDisputeLoss * 0.6; // 60% loss rate
    const annualLossWithProtection = disputesPerYear * avgDisputeLoss * 0.02; // 2% loss rate with ProJob Shield
    const annualSavings = annualLossWithoutProtection - annualLossWithProtection;
    const proCost = 29 * 12; // Pro plan annual cost
    const roi = ((annualSavings - proCost) / proCost) * 100;
    const timesSaved = Math.round(annualSavings / proCost);

    return {
      disputesPerYear: Math.round(disputesPerYear * 10) / 10,
      annualLossWithoutProtection: Math.round(annualLossWithoutProtection),
      annualLossWithProtection: Math.round(annualLossWithProtection),
      annualSavings: Math.round(annualSavings),
      proCost,
      roi: Math.round(roi),
      timesSaved,
    };
  }, [jobsPerMonth, avgJobValue, disputeRate]);

  return (
    <section id="roi-calculator" className="py-20 lg:py-32 bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 bg-green-500/20 text-green-400 font-semibold text-sm rounded-full mb-4 border border-green-500/30">
            ROI CALCULATOR
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            Calculate Your
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400"> Savings</span>
          </h2>
          <p className="text-lg text-gray-300">
            See how much money ProJob Shield can save your business by preventing dispute losses.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Calculator Inputs */}
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <ChartIcon className="w-6 h-6 text-blue-400" />
              Your Business Details
            </h3>

            {/* Jobs Per Month */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-3">
                <label className="text-white font-medium">Jobs Per Month</label>
                <span className="text-2xl font-bold text-blue-400">{jobsPerMonth}</span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={jobsPerMonth}
                onChange={(e) => setJobsPerMonth(Number(e.target.value))}
                className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer slider-thumb"
                style={{
                  background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(jobsPerMonth / 50) * 100}%, rgba(255,255,255,0.2) ${(jobsPerMonth / 50) * 100}%, rgba(255,255,255,0.2) 100%)`
                }}
              />
              <div className="flex justify-between text-sm text-gray-400 mt-1">
                <span>1</span>
                <span>50</span>
              </div>
            </div>

            {/* Average Job Value */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-3">
                <label className="text-white font-medium">Average Job Value</label>
                <span className="text-2xl font-bold text-green-400">${avgJobValue.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="1000"
                max="100000"
                step="1000"
                value={avgJobValue}
                onChange={(e) => setAvgJobValue(Number(e.target.value))}
                className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #22c55e 0%, #22c55e ${((avgJobValue - 1000) / 99000) * 100}%, rgba(255,255,255,0.2) ${((avgJobValue - 1000) / 99000) * 100}%, rgba(255,255,255,0.2) 100%)`
                }}
              />
              <div className="flex justify-between text-sm text-gray-400 mt-1">
                <span>$1,000</span>
                <span>$100,000</span>
              </div>
            </div>

            {/* Dispute Rate */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-3">
                <label className="text-white font-medium">Dispute Rate (%)</label>
                <span className="text-2xl font-bold text-orange-400">{disputeRate}%</span>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                value={disputeRate}
                onChange={(e) => setDisputeRate(Number(e.target.value))}
                className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #f97316 0%, #f97316 ${((disputeRate - 1) / 19) * 100}%, rgba(255,255,255,0.2) ${((disputeRate - 1) / 19) * 100}%, rgba(255,255,255,0.2) 100%)`
                }}
              />
              <div className="flex justify-between text-sm text-gray-400 mt-1">
                <span>1%</span>
                <span>20%</span>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Industry average: 5-10% of jobs face payment disputes
              </p>
            </div>

            {/* Quick Stats */}
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-2 text-gray-300 text-sm">
                <ShieldCheckIcon className="w-5 h-5 text-blue-400" />
                <span>Based on industry data: 60% dispute loss rate without documentation, 2% with ProJob Shield</span>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-6">
            {/* Main Savings Card */}
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-8 text-white shadow-2xl shadow-green-500/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <DollarIcon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-green-100 text-sm">Your Annual Savings</div>
                  <div className="text-4xl font-bold">${calculations.annualSavings.toLocaleString()}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-white/10 rounded-xl p-4">
                  <div className="text-green-100 text-sm">ROI</div>
                  <div className="text-2xl font-bold">{calculations.roi > 0 ? `${calculations.roi}%` : 'N/A'}</div>
                </div>
                <div className="bg-white/10 rounded-xl p-4">
                  <div className="text-green-100 text-sm">Pays for Itself</div>
                  <div className="text-2xl font-bold">{calculations.timesSaved}x</div>
                </div>
              </div>
            </div>

            {/* Comparison Cards */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-red-500/10 backdrop-blur-sm rounded-2xl p-6 border border-red-500/20">
                <div className="text-red-400 text-sm font-medium mb-2">Without ProJob Shield</div>
                <div className="text-3xl font-bold text-white mb-1">
                  -${calculations.annualLossWithoutProtection.toLocaleString()}
                </div>
                <div className="text-red-300 text-sm">Potential annual loss</div>
              </div>
              <div className="bg-green-500/10 backdrop-blur-sm rounded-2xl p-6 border border-green-500/20">
                <div className="text-green-400 text-sm font-medium mb-2">With ProJob Shield</div>
                <div className="text-3xl font-bold text-white mb-1">
                  -${calculations.annualLossWithProtection.toLocaleString()}
                </div>
                <div className="text-green-300 text-sm">Reduced loss (98% protection)</div>
              </div>
            </div>

            {/* Cost Breakdown */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h4 className="text-white font-semibold mb-4">Investment Breakdown</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">ProJob Shield Pro (Annual)</span>
                  <span className="text-white font-semibold">-${calculations.proCost}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Disputes Protected ({calculations.disputesPerYear}/year)</span>
                  <span className="text-green-400 font-semibold">+${calculations.annualSavings.toLocaleString()}</span>
                </div>
                <div className="border-t border-white/20 pt-3 flex justify-between items-center">
                  <span className="text-white font-semibold">Net Benefit</span>
                  <span className="text-green-400 font-bold text-xl">
                    +${(calculations.annualSavings - calculations.proCost).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Benefits List */}
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <h4 className="text-white font-semibold mb-4">What You Get</h4>
              <div className="space-y-3">
                {[
                  'GPS-verified timestamps on all documentation',
                  'Legal-ready PDF reports for disputes',
                  '98% dispute win rate with our evidence',
                  'Unlimited proof entries',
                  'Client portal for transparency',
                ].map((benefit) => (
                  <div key={benefit} className="flex items-center gap-3">
                    <CheckCircleIcon className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <span className="text-gray-300">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <button className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg hover:shadow-green-500/25">
              Start Saving Today - Free Trial
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ROICalculatorSection;
