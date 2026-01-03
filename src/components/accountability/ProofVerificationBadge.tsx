import React from 'react';
import { ProofEntry } from '@/types';
import { 
  MapPin, 
  Clock, 
  Shield, 
  CheckCircle2, 
  Camera, 
  Video, 
  FileText,
  User,
  Fingerprint,
  Lock,
  Award,
  Verified,
  AlertCircle
} from 'lucide-react';

interface ProofVerificationBadgeProps {
  proof: ProofEntry;
  size?: 'sm' | 'md' | 'lg';
  showAll?: boolean;
  variant?: 'inline' | 'stacked' | 'compact';
}

interface BadgeConfig {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
}

const ProofVerificationBadge: React.FC<ProofVerificationBadgeProps> = ({ 
  proof, 
  size = 'md',
  showAll = false,
  variant = 'inline'
}) => {
  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5 gap-1',
    md: 'text-xs px-2 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4'
  };

  const badges: BadgeConfig[] = [];

  // GPS Verification Badge
  if (proof.gps_latitude && proof.gps_longitude) {
    badges.push({
      id: 'gps',
      label: 'GPS Verified',
      shortLabel: 'GPS',
      icon: <MapPin className={iconSizes[size]} />,
      color: 'text-emerald-700',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      description: `Location: ${proof.gps_latitude.toFixed(4)}, ${proof.gps_longitude.toFixed(4)}`
    });
  }

  // Timestamp Verification Badge
  if (proof.timestamp) {
    badges.push({
      id: 'timestamp',
      label: 'Timestamp Verified',
      shortLabel: 'Time',
      icon: <Clock className={iconSizes[size]} />,
      color: 'text-blue-700',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      description: `Captured: ${new Date(proof.timestamp).toLocaleString()}`
    });
  }

  // Blockchain Hash Badge
  if (proof.blockchain_hash) {
    badges.push({
      id: 'blockchain',
      label: 'Blockchain Verified',
      shortLabel: 'Chain',
      icon: <Lock className={iconSizes[size]} />,
      color: 'text-purple-700',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      description: `Hash: ${proof.blockchain_hash.substring(0, 12)}...`
    });
  }

  // Proof Type Badge
  const typeConfig = {
    photo: { icon: <Camera className={iconSizes[size]} />, color: 'text-cyan-700', bg: 'bg-cyan-50', border: 'border-cyan-200' },
    video: { icon: <Video className={iconSizes[size]} />, color: 'text-pink-700', bg: 'bg-pink-50', border: 'border-pink-200' },
    document: { icon: <FileText className={iconSizes[size]} />, color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200' },
    signature: { icon: <Fingerprint className={iconSizes[size]} />, color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200' },
    note: { icon: <FileText className={iconSizes[size]} />, color: 'text-gray-700', bg: 'bg-gray-50', border: 'border-gray-200' },
  };

  const proofType = typeConfig[proof.entry_type as keyof typeof typeConfig] || typeConfig.note;
  badges.push({
    id: 'type',
    label: proof.entry_type.charAt(0).toUpperCase() + proof.entry_type.slice(1),
    shortLabel: proof.entry_type.charAt(0).toUpperCase() + proof.entry_type.slice(1),
    icon: proofType.icon,
    color: proofType.color,
    bgColor: proofType.bg,
    borderColor: proofType.border,
    description: `${proof.entry_type} evidence`
  });

  // Status Badge
  if (proof.status) {
    const statusConfig = {
      pending: { icon: <AlertCircle className={iconSizes[size]} />, color: 'text-yellow-700', bg: 'bg-yellow-50', border: 'border-yellow-200', label: 'Pending Review' },
      accepted: { icon: <CheckCircle2 className={iconSizes[size]} />, color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200', label: 'Accepted' },
      rejected: { icon: <AlertCircle className={iconSizes[size]} />, color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', label: 'Rejected' },
    };
    const status = statusConfig[proof.status as keyof typeof statusConfig];
    if (status) {
      badges.push({
        id: 'status',
        label: status.label,
        shortLabel: status.label,
        icon: status.icon,
        color: status.color,
        bgColor: status.bg,
        borderColor: status.border,
        description: proof.rejection_reason || `Status: ${proof.status}`
      });
    }
  }

  // Calculate verification score
  const verificationScore = calculateVerificationScore(proof);

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-1">
        {badges.slice(0, 3).map(badge => (
          <div
            key={badge.id}
            className={`${badge.bgColor} ${badge.color} ${badge.borderColor} border rounded-full p-1`}
            title={badge.description}
          >
            {badge.icon}
          </div>
        ))}
        {badges.length > 3 && (
          <span className="text-xs text-gray-500">+{badges.length - 3}</span>
        )}
      </div>
    );
  }

  if (variant === 'stacked') {
    return (
      <div className="space-y-2">
        {/* Verification Score */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex-1">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="font-medium text-gray-700">Verification Score</span>
              <span className={`font-bold ${
                verificationScore >= 80 ? 'text-emerald-600' :
                verificationScore >= 50 ? 'text-yellow-600' :
                'text-red-600'
              }`}>{verificationScore}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all ${
                  verificationScore >= 80 ? 'bg-emerald-500' :
                  verificationScore >= 50 ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}
                style={{ width: `${verificationScore}%` }}
              />
            </div>
          </div>
          {verificationScore >= 80 && (
            <div className="p-2 bg-emerald-100 rounded-lg">
              <Award className="w-5 h-5 text-emerald-600" />
            </div>
          )}
        </div>

        {/* Badge List */}
        <div className="space-y-2">
          {badges.map(badge => (
            <div
              key={badge.id}
              className={`flex items-center gap-3 p-2 rounded-lg border ${badge.bgColor} ${badge.borderColor}`}
            >
              <div className={`${badge.color}`}>{badge.icon}</div>
              <div className="flex-1">
                <div className={`font-medium text-sm ${badge.color}`}>{badge.label}</div>
                <div className="text-xs text-gray-500">{badge.description}</div>
              </div>
              <CheckCircle2 className={`w-4 h-4 ${badge.color}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default inline variant
  const displayBadges = showAll ? badges : badges.slice(0, 3);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {displayBadges.map(badge => (
        <span
          key={badge.id}
          className={`inline-flex items-center ${sizeClasses[size]} ${badge.bgColor} ${badge.color} ${badge.borderColor} border rounded-full font-medium`}
          title={badge.description}
        >
          {badge.icon}
          <span>{size === 'sm' ? badge.shortLabel : badge.label}</span>
        </span>
      ))}
      {!showAll && badges.length > 3 && (
        <span className="text-xs text-gray-500 ml-1">+{badges.length - 3} more</span>
      )}
    </div>
  );
};

// Verification Score Calculator
const calculateVerificationScore = (proof: ProofEntry): number => {
  let score = 0;
  const maxScore = 100;
  
  // Base score for having proof
  score += 20;
  
  // GPS verification (+30)
  if (proof.gps_latitude && proof.gps_longitude) {
    score += 30;
  }
  
  // Timestamp (+20)
  if (proof.timestamp) {
    score += 20;
  }
  
  // Blockchain hash (+20)
  if (proof.blockchain_hash) {
    score += 20;
  }
  
  // File attached (+10)
  if (proof.file_url) {
    score += 10;
  }
  
  return Math.min(score, maxScore);
};

// Standalone Verification Score Component
export const VerificationScoreCard: React.FC<{ proof: ProofEntry }> = ({ proof }) => {
  const score = calculateVerificationScore(proof);
  
  const getScoreLabel = (score: number) => {
    if (score >= 90) return { label: 'Excellent', color: 'text-emerald-600', bg: 'bg-emerald-100' };
    if (score >= 70) return { label: 'Good', color: 'text-green-600', bg: 'bg-green-100' };
    if (score >= 50) return { label: 'Fair', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { label: 'Needs Improvement', color: 'text-red-600', bg: 'bg-red-100' };
  };

  const scoreInfo = getScoreLabel(score);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-gray-900">Verification Score</h4>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${scoreInfo.bg} ${scoreInfo.color}`}>
          {scoreInfo.label}
        </span>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="relative w-20 h-20">
          <svg className="w-20 h-20 transform -rotate-90">
            <circle
              cx="40"
              cy="40"
              r="35"
              stroke="#e5e7eb"
              strokeWidth="6"
              fill="none"
            />
            <circle
              cx="40"
              cy="40"
              r="35"
              stroke={score >= 70 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444'}
              strokeWidth="6"
              fill="none"
              strokeDasharray={`${(score / 100) * 220} 220`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold text-gray-900">{score}</span>
          </div>
        </div>
        
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className={`w-4 h-4 ${proof.gps_latitude ? 'text-emerald-500' : 'text-gray-300'}`} />
            <span className={proof.gps_latitude ? 'text-gray-700' : 'text-gray-400'}>GPS Location</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className={`w-4 h-4 ${proof.timestamp ? 'text-emerald-500' : 'text-gray-300'}`} />
            <span className={proof.timestamp ? 'text-gray-700' : 'text-gray-400'}>Timestamp</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Lock className={`w-4 h-4 ${proof.blockchain_hash ? 'text-emerald-500' : 'text-gray-300'}`} />
            <span className={proof.blockchain_hash ? 'text-gray-700' : 'text-gray-400'}>Blockchain</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Trust Badge for Job/User
export const TrustBadge: React.FC<{ 
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  size?: 'sm' | 'md' | 'lg';
}> = ({ level, size = 'md' }) => {
  const config = {
    bronze: { label: 'Bronze', color: 'text-amber-700', bg: 'bg-amber-100', border: 'border-amber-300', icon: '🥉' },
    silver: { label: 'Silver', color: 'text-gray-600', bg: 'bg-gray-100', border: 'border-gray-300', icon: '🥈' },
    gold: { label: 'Gold', color: 'text-yellow-700', bg: 'bg-yellow-100', border: 'border-yellow-300', icon: '🥇' },
    platinum: { label: 'Platinum', color: 'text-purple-700', bg: 'bg-purple-100', border: 'border-purple-300', icon: '💎' },
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5'
  };

  const c = config[level];

  return (
    <span className={`inline-flex items-center gap-1.5 ${sizeClasses[size]} ${c.bg} ${c.color} ${c.border} border rounded-full font-semibold`}>
      <span>{c.icon}</span>
      <span>{c.label} Trust</span>
    </span>
  );
};

export default ProofVerificationBadge;
