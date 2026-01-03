import React, { useState } from 'react';
import { Job } from '@/types';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  Calendar, 
  CheckCircle, 
  Clock, 
  X,
  ChevronDown,
  ChevronUp,
  Edit2,
  Trash2,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  BarChart3,
  Target,
  Wallet,
  CreditCard,
  Building2,
  Wrench,
  Users,
  Package,
  Shield,
  Percent
} from 'lucide-react';

interface BudgetTrackingSectionProps {
  userId: string;
  jobs: Job[];
}

interface BudgetCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  budgeted: number;
  actual: number;
  committed: number;
  color: string;
}

interface CostEntry {
  id: string;
  date: string;
  category: string;
  description: string;
  vendor: string;
  invoiceNumber: string;
  amount: number;
  status: 'pending' | 'approved' | 'paid';
  projectId: string;
}

interface ChangeOrder {
  id: string;
  number: string;
  title: string;
  description: string;
  requestedBy: string;
  date: string;
  costImpact: number;
  scheduleImpact: number; // days
  status: 'pending' | 'approved' | 'rejected';
  projectId: string;
}

interface PaymentMilestone {
  id: string;
  name: string;
  description: string;
  amount: number;
  dueDate: string;
  status: 'upcoming' | 'invoiced' | 'paid' | 'overdue';
  projectId: string;
  percentComplete: number;
}

const BudgetTrackingSection: React.FC<BudgetTrackingSectionProps> = ({ userId, jobs }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'costs' | 'change-orders' | 'milestones'>('overview');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddCostModal, setShowAddCostModal] = useState(false);
  const [showAddChangeOrderModal, setShowAddChangeOrderModal] = useState(false);
  const [showAddMilestoneModal, setShowAddMilestoneModal] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  // Sample budget categories
  const [budgetCategories] = useState<BudgetCategory[]>([
    { id: '1', name: 'Labor', icon: <Users className="w-5 h-5" />, budgeted: 125000, actual: 98500, committed: 15000, color: 'blue' },
    { id: '2', name: 'Materials', icon: <Package className="w-5 h-5" />, budgeted: 85000, actual: 72300, committed: 8500, color: 'green' },
    { id: '3', name: 'Equipment', icon: <Wrench className="w-5 h-5" />, budgeted: 35000, actual: 28750, committed: 4200, color: 'purple' },
    { id: '4', name: 'Subcontractors', icon: <Building2 className="w-5 h-5" />, budgeted: 95000, actual: 67000, committed: 22000, color: 'orange' },
    { id: '5', name: 'Permits & Fees', icon: <Shield className="w-5 h-5" />, budgeted: 15000, actual: 12500, committed: 0, color: 'red' },
    { id: '6', name: 'Overhead', icon: <Percent className="w-5 h-5" />, budgeted: 25000, actual: 18200, committed: 3500, color: 'gray' },
  ]);

  // Sample cost entries
  const [costEntries, setCostEntries] = useState<CostEntry[]>([
    { id: '1', date: '2024-12-14', category: 'Materials', description: 'Lumber delivery - framing', vendor: 'ABC Building Supply', invoiceNumber: 'INV-2024-1234', amount: 8500, status: 'paid', projectId: jobs[0]?.id || '1' },
    { id: '2', date: '2024-12-13', category: 'Labor', description: 'Framing crew - Week 12', vendor: 'Internal', invoiceNumber: 'PAY-2024-048', amount: 12500, status: 'paid', projectId: jobs[0]?.id || '1' },
    { id: '3', date: '2024-12-12', category: 'Equipment', description: 'Excavator rental', vendor: 'United Rentals', invoiceNumber: 'UR-78945', amount: 3200, status: 'approved', projectId: jobs[0]?.id || '1' },
    { id: '4', date: '2024-12-11', category: 'Subcontractors', description: 'Electrical rough-in', vendor: 'Spark Electric Co', invoiceNumber: 'SE-2024-089', amount: 15000, status: 'pending', projectId: jobs[0]?.id || '1' },
    { id: '5', date: '2024-12-10', category: 'Materials', description: 'Plumbing fixtures', vendor: 'Ferguson Supply', invoiceNumber: 'FERG-45678', amount: 6800, status: 'paid', projectId: jobs[1]?.id || '2' },
    { id: '6', date: '2024-12-09', category: 'Permits & Fees', description: 'Building permit fee', vendor: 'City of Austin', invoiceNumber: 'PERMIT-2024-567', amount: 2500, status: 'paid', projectId: jobs[0]?.id || '1' },
  ]);

  // Sample change orders
  const [changeOrders, setChangeOrders] = useState<ChangeOrder[]>([
    { id: '1', number: 'CO-001', title: 'Additional electrical outlets', description: 'Client requested 12 additional outlets in kitchen and living areas', requestedBy: 'Client', date: '2024-12-10', costImpact: 3500, scheduleImpact: 2, status: 'approved', projectId: jobs[0]?.id || '1' },
    { id: '2', number: 'CO-002', title: 'Upgrade to hardwood flooring', description: 'Change from laminate to solid hardwood throughout main floor', requestedBy: 'Client', date: '2024-12-08', costImpact: 12000, scheduleImpact: 5, status: 'pending', projectId: jobs[0]?.id || '1' },
    { id: '3', number: 'CO-003', title: 'Foundation reinforcement', description: 'Additional concrete and rebar due to soil conditions', requestedBy: 'Engineer', date: '2024-12-05', costImpact: 8500, scheduleImpact: 3, status: 'approved', projectId: jobs[1]?.id || '2' },
    { id: '4', number: 'CO-004', title: 'Window size change', description: 'Increase master bedroom window size', requestedBy: 'Client', date: '2024-12-01', costImpact: 2200, scheduleImpact: 1, status: 'rejected', projectId: jobs[0]?.id || '1' },
  ]);

  // Sample payment milestones
  const [paymentMilestones, setPaymentMilestones] = useState<PaymentMilestone[]>([
    { id: '1', name: 'Contract Signing', description: 'Initial deposit upon contract execution', amount: 50000, dueDate: '2024-10-01', status: 'paid', projectId: jobs[0]?.id || '1', percentComplete: 100 },
    { id: '2', name: 'Foundation Complete', description: 'Payment due upon foundation inspection approval', amount: 75000, dueDate: '2024-11-15', status: 'paid', projectId: jobs[0]?.id || '1', percentComplete: 100 },
    { id: '3', name: 'Framing Complete', description: 'Payment due upon framing inspection approval', amount: 85000, dueDate: '2024-12-20', status: 'invoiced', projectId: jobs[0]?.id || '1', percentComplete: 95 },
    { id: '4', name: 'Rough-ins Complete', description: 'Electrical, plumbing, and HVAC rough-ins', amount: 65000, dueDate: '2025-01-15', status: 'upcoming', projectId: jobs[0]?.id || '1', percentComplete: 45 },
    { id: '5', name: 'Drywall Complete', description: 'All drywall installed and finished', amount: 45000, dueDate: '2025-02-01', status: 'upcoming', projectId: jobs[0]?.id || '1', percentComplete: 0 },
    { id: '6', name: 'Final Completion', description: 'Final payment upon certificate of occupancy', amount: 60000, dueDate: '2025-03-15', status: 'upcoming', projectId: jobs[0]?.id || '1', percentComplete: 0 },
  ]);

  // New cost entry form state
  const [newCostEntry, setNewCostEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    category: 'Materials',
    description: '',
    vendor: '',
    invoiceNumber: '',
    amount: '',
    projectId: jobs[0]?.id || ''
  });

  // New change order form state
  const [newChangeOrder, setNewChangeOrder] = useState({
    title: '',
    description: '',
    requestedBy: 'Client',
    costImpact: '',
    scheduleImpact: '',
    projectId: jobs[0]?.id || ''
  });

  // New milestone form state
  const [newMilestone, setNewMilestone] = useState({
    name: '',
    description: '',
    amount: '',
    dueDate: '',
    projectId: jobs[0]?.id || ''
  });

  // Calculate totals
  const totalBudget = budgetCategories.reduce((sum, cat) => sum + cat.budgeted, 0);
  const totalActual = budgetCategories.reduce((sum, cat) => sum + cat.actual, 0);
  const totalCommitted = budgetCategories.reduce((sum, cat) => sum + cat.committed, 0);
  const totalRemaining = totalBudget - totalActual - totalCommitted;
  const budgetVariance = totalBudget - totalActual;
  const burnRate = (totalActual / totalBudget) * 100;

  // Projected final cost calculation
  const approvedChangeOrders = changeOrders.filter(co => co.status === 'approved').reduce((sum, co) => sum + co.costImpact, 0);
  const projectedFinalCost = totalActual + totalCommitted + (totalRemaining * 0.95) + approvedChangeOrders;

  // Filter cost entries
  const filteredCostEntries = costEntries.filter(entry => {
    const matchesProject = selectedProject === 'all' || entry.projectId === selectedProject;
    const matchesSearch = entry.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         entry.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         entry.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProject && matchesSearch;
  });

  // Filter change orders
  const filteredChangeOrders = changeOrders.filter(co => {
    const matchesProject = selectedProject === 'all' || co.projectId === selectedProject;
    const matchesSearch = co.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         co.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProject && matchesSearch;
  });

  // Filter milestones
  const filteredMilestones = paymentMilestones.filter(m => {
    const matchesProject = selectedProject === 'all' || m.projectId === selectedProject;
    return matchesProject;
  });

  const handleAddCostEntry = () => {
    const entry: CostEntry = {
      id: Date.now().toString(),
      date: newCostEntry.date,
      category: newCostEntry.category,
      description: newCostEntry.description,
      vendor: newCostEntry.vendor,
      invoiceNumber: newCostEntry.invoiceNumber,
      amount: parseFloat(newCostEntry.amount) || 0,
      status: 'pending',
      projectId: newCostEntry.projectId
    };
    setCostEntries([entry, ...costEntries]);
    setShowAddCostModal(false);
    setNewCostEntry({
      date: new Date().toISOString().split('T')[0],
      category: 'Materials',
      description: '',
      vendor: '',
      invoiceNumber: '',
      amount: '',
      projectId: jobs[0]?.id || ''
    });
  };

  const handleAddChangeOrder = () => {
    const co: ChangeOrder = {
      id: Date.now().toString(),
      number: `CO-${String(changeOrders.length + 1).padStart(3, '0')}`,
      title: newChangeOrder.title,
      description: newChangeOrder.description,
      requestedBy: newChangeOrder.requestedBy,
      date: new Date().toISOString().split('T')[0],
      costImpact: parseFloat(newChangeOrder.costImpact) || 0,
      scheduleImpact: parseInt(newChangeOrder.scheduleImpact) || 0,
      status: 'pending',
      projectId: newChangeOrder.projectId
    };
    setChangeOrders([co, ...changeOrders]);
    setShowAddChangeOrderModal(false);
    setNewChangeOrder({
      title: '',
      description: '',
      requestedBy: 'Client',
      costImpact: '',
      scheduleImpact: '',
      projectId: jobs[0]?.id || ''
    });
  };

  const handleAddMilestone = () => {
    const milestone: PaymentMilestone = {
      id: Date.now().toString(),
      name: newMilestone.name,
      description: newMilestone.description,
      amount: parseFloat(newMilestone.amount) || 0,
      dueDate: newMilestone.dueDate,
      status: 'upcoming',
      projectId: newMilestone.projectId,
      percentComplete: 0
    };
    setPaymentMilestones([...paymentMilestones, milestone]);
    setShowAddMilestoneModal(false);
    setNewMilestone({
      name: '',
      description: '',
      amount: '',
      dueDate: '',
      projectId: jobs[0]?.id || ''
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-700';
      case 'approved': return 'bg-blue-100 text-blue-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      case 'invoiced': return 'bg-purple-100 text-purple-700';
      case 'upcoming': return 'bg-gray-100 text-gray-700';
      case 'overdue': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getCategoryColor = (color: string) => {
    const colors: Record<string, { bg: string; text: string; bar: string }> = {
      blue: { bg: 'bg-blue-100', text: 'text-blue-600', bar: 'bg-blue-500' },
      green: { bg: 'bg-green-100', text: 'text-green-600', bar: 'bg-green-500' },
      purple: { bg: 'bg-purple-100', text: 'text-purple-600', bar: 'bg-purple-500' },
      orange: { bg: 'bg-orange-100', text: 'text-orange-600', bar: 'bg-orange-500' },
      red: { bg: 'bg-red-100', text: 'text-red-600', bar: 'bg-red-500' },
      gray: { bg: 'bg-gray-100', text: 'text-gray-600', bar: 'bg-gray-500' },
    };
    return colors[color] || colors.gray;
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budget Tracking</h1>
          <p className="text-gray-600">Monitor project costs, change orders, and payment milestones</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Projects</option>
            {jobs.map(job => (
              <option key={job.id} value={job.id}>{job.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { id: 'overview', label: 'Overview', icon: PieChart },
          { id: 'costs', label: 'Cost Entries', icon: Receipt },
          { id: 'change-orders', label: 'Change Orders', icon: FileText },
          { id: 'milestones', label: 'Payment Milestones', icon: Target },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Budget Health Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Total Budget</span>
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900">${totalBudget.toLocaleString()}</div>
              <div className="text-sm text-gray-500 mt-1">Original contract value</div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Spent to Date</span>
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900">${totalActual.toLocaleString()}</div>
              <div className="flex items-center gap-1 mt-1">
                <span className={`text-sm ${burnRate > 80 ? 'text-red-500' : 'text-green-500'}`}>
                  {burnRate.toFixed(1)}% of budget
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Committed</span>
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-orange-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900">${totalCommitted.toLocaleString()}</div>
              <div className="text-sm text-gray-500 mt-1">Pending invoices</div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Remaining</span>
                <div className={`w-10 h-10 ${totalRemaining >= 0 ? 'bg-green-100' : 'bg-red-100'} rounded-lg flex items-center justify-center`}>
                  {totalRemaining >= 0 ? (
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  )}
                </div>
              </div>
              <div className={`text-2xl font-bold ${totalRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${Math.abs(totalRemaining).toLocaleString()}
              </div>
              <div className="text-sm text-gray-500 mt-1">
                {totalRemaining >= 0 ? 'Under budget' : 'Over budget'}
              </div>
            </div>
          </div>

          {/* Projected Final Cost & Burn Rate */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Projected Final Cost</h3>
              <div className="flex items-end gap-4 mb-4">
                <div>
                  <div className="text-3xl font-bold text-gray-900">${projectedFinalCost.toLocaleString()}</div>
                  <div className={`flex items-center gap-1 text-sm ${projectedFinalCost <= totalBudget ? 'text-green-600' : 'text-red-600'}`}>
                    {projectedFinalCost <= totalBudget ? (
                      <>
                        <ArrowDownRight className="w-4 h-4" />
                        ${(totalBudget - projectedFinalCost).toLocaleString()} under budget
                      </>
                    ) : (
                      <>
                        <ArrowUpRight className="w-4 h-4" />
                        ${(projectedFinalCost - totalBudget).toLocaleString()} over budget
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Original Budget</span>
                  <span className="font-medium">${totalBudget.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Approved Change Orders</span>
                  <span className="font-medium text-orange-600">+${approvedChangeOrders.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm border-t pt-2">
                  <span className="text-gray-500">Revised Budget</span>
                  <span className="font-bold">${(totalBudget + approvedChangeOrders).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Budget Burn Rate</h3>
              <div className="relative pt-4">
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-40 h-40">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        stroke="#e5e7eb"
                        strokeWidth="12"
                        fill="none"
                      />
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        stroke={burnRate > 90 ? '#ef4444' : burnRate > 75 ? '#f59e0b' : '#22c55e'}
                        strokeWidth="12"
                        fill="none"
                        strokeDasharray={`${(burnRate / 100) * 440} 440`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-gray-900">{burnRate.toFixed(0)}%</span>
                      <span className="text-sm text-gray-500">Spent</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-sm text-gray-500">Spent</div>
                    <div className="font-semibold text-gray-900">${totalActual.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Committed</div>
                    <div className="font-semibold text-orange-600">${totalCommitted.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Available</div>
                    <div className="font-semibold text-green-600">${totalRemaining.toLocaleString()}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Budget Categories */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Budget by Category</h3>
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                View Details
              </button>
            </div>
            <div className="space-y-4">
              {budgetCategories.map(category => {
                const colors = getCategoryColor(category.color);
                const spentPercent = (category.actual / category.budgeted) * 100;
                const committedPercent = (category.committed / category.budgeted) * 100;
                const isExpanded = expandedCategory === category.id;

                return (
                  <div key={category.id} className="border border-gray-100 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setExpandedCategory(isExpanded ? null : category.id)}
                      className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${colors.bg} rounded-lg flex items-center justify-center ${colors.text}`}>
                          {category.icon}
                        </div>
                        <div className="text-left">
                          <div className="font-medium text-gray-900">{category.name}</div>
                          <div className="text-sm text-gray-500">
                            ${category.actual.toLocaleString()} of ${category.budgeted.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className={`font-medium ${spentPercent > 100 ? 'text-red-600' : 'text-gray-900'}`}>
                            {spentPercent.toFixed(0)}%
                          </div>
                          <div className="text-sm text-gray-500">
                            ${(category.budgeted - category.actual - category.committed).toLocaleString()} left
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </button>
                    
                    {/* Progress bar */}
                    <div className="px-4 pb-4">
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full flex">
                          <div
                            className={`${colors.bar} transition-all`}
                            style={{ width: `${Math.min(spentPercent, 100)}%` }}
                          />
                          <div
                            className={`${colors.bar} opacity-40 transition-all`}
                            style={{ width: `${Math.min(committedPercent, 100 - spentPercent)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="px-4 pb-4 border-t border-gray-100 pt-4 bg-gray-50">
                        <div className="grid grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="text-gray-500">Budgeted</div>
                            <div className="font-semibold">${category.budgeted.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Actual</div>
                            <div className="font-semibold text-blue-600">${category.actual.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Committed</div>
                            <div className="font-semibold text-orange-600">${category.committed.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Variance</div>
                            <div className={`font-semibold ${category.budgeted - category.actual >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              ${(category.budgeted - category.actual).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Cost Entries Tab */}
      {activeTab === 'costs' && (
        <div className="space-y-6">
          {/* Search and Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search costs by description, vendor, or invoice..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button
              onClick={() => setShowAddCostModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Cost Entry
            </button>
          </div>

          {/* Cost Entries Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Vendor</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Invoice #</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredCostEntries.map(entry => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(entry.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                          {entry.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                        {entry.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {entry.vendor}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">
                        {entry.invoiceNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right font-semibold">
                        ${entry.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(entry.status)}`}>
                          {entry.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-gray-400 hover:text-red-600 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredCostEntries.length === 0 && (
              <div className="p-12 text-center">
                <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Cost Entries</h3>
                <p className="text-gray-500">Add your first cost entry to start tracking expenses.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Change Orders Tab */}
      {activeTab === 'change-orders' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="text-sm text-gray-500 mb-1">Total Change Orders</div>
              <div className="text-2xl font-bold text-gray-900">{changeOrders.length}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="text-sm text-gray-500 mb-1">Pending Approval</div>
              <div className="text-2xl font-bold text-yellow-600">
                {changeOrders.filter(co => co.status === 'pending').length}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="text-sm text-gray-500 mb-1">Approved Cost Impact</div>
              <div className="text-2xl font-bold text-green-600">
                +${approvedChangeOrders.toLocaleString()}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="text-sm text-gray-500 mb-1">Schedule Impact</div>
              <div className="text-2xl font-bold text-orange-600">
                +{changeOrders.filter(co => co.status === 'approved').reduce((sum, co) => sum + co.scheduleImpact, 0)} days
              </div>
            </div>
          </div>

          {/* Search and Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search change orders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button
              onClick={() => setShowAddChangeOrderModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              New Change Order
            </button>
          </div>

          {/* Change Orders List */}
          <div className="space-y-4">
            {filteredChangeOrders.map(co => (
              <div key={co.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-mono text-gray-500">{co.number}</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(co.status)}`}>
                        {co.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">{co.title}</h3>
                    <p className="text-gray-600 mt-1">{co.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{new Date(co.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Requested by: {co.requestedBy}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <span className={`font-semibold ${co.costImpact >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {co.costImpact >= 0 ? '+' : ''}${co.costImpact.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-orange-500" />
                    <span className={`font-semibold ${co.scheduleImpact > 0 ? 'text-orange-600' : 'text-gray-600'}`}>
                      {co.scheduleImpact > 0 ? `+${co.scheduleImpact} days` : 'No delay'}
                    </span>
                  </div>
                </div>
                {co.status === 'pending' && (
                  <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                    <button className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
                      Approve
                    </button>
                    <button className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors">
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
            {filteredChangeOrders.length === 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Change Orders</h3>
                <p className="text-gray-500">Create your first change order to track scope changes.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Payment Milestones Tab */}
      {activeTab === 'milestones' && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="text-sm text-gray-500 mb-1">Total Contract</div>
              <div className="text-2xl font-bold text-gray-900">
                ${paymentMilestones.reduce((sum, m) => sum + m.amount, 0).toLocaleString()}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="text-sm text-gray-500 mb-1">Collected</div>
              <div className="text-2xl font-bold text-green-600">
                ${paymentMilestones.filter(m => m.status === 'paid').reduce((sum, m) => sum + m.amount, 0).toLocaleString()}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="text-sm text-gray-500 mb-1">Invoiced</div>
              <div className="text-2xl font-bold text-purple-600">
                ${paymentMilestones.filter(m => m.status === 'invoiced').reduce((sum, m) => sum + m.amount, 0).toLocaleString()}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="text-sm text-gray-500 mb-1">Remaining</div>
              <div className="text-2xl font-bold text-gray-600">
                ${paymentMilestones.filter(m => m.status === 'upcoming').reduce((sum, m) => sum + m.amount, 0).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Add Milestone Button */}
          <div className="flex justify-end">
            <button
              onClick={() => setShowAddMilestoneModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Milestone
            </button>
          </div>

          {/* Milestones Timeline */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Payment Schedule</h3>
            <div className="space-y-6">
              {filteredMilestones.map((milestone, index) => (
                <div key={milestone.id} className="relative flex gap-4">
                  {/* Timeline connector */}
                  {index < filteredMilestones.length - 1 && (
                    <div className="absolute left-5 top-10 w-0.5 h-full bg-gray-200" />
                  )}
                  
                  {/* Status icon */}
                  <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    milestone.status === 'paid' ? 'bg-green-100' :
                    milestone.status === 'invoiced' ? 'bg-purple-100' :
                    milestone.status === 'overdue' ? 'bg-red-100' :
                    'bg-gray-100'
                  }`}>
                    {milestone.status === 'paid' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : milestone.status === 'invoiced' ? (
                      <Receipt className="w-5 h-5 text-purple-600" />
                    ) : milestone.status === 'overdue' ? (
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    ) : (
                      <Clock className="w-5 h-5 text-gray-400" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 pb-6">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900">{milestone.name}</h4>
                          <p className="text-sm text-gray-600">{milestone.description}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(milestone.status)}`}>
                          {milestone.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 mt-3">
                        <div className="flex items-center gap-2 text-sm">
                          <DollarSign className="w-4 h-4 text-gray-400" />
                          <span className="font-semibold text-gray-900">${milestone.amount.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">Due: {new Date(milestone.dueDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Target className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">{milestone.percentComplete}% complete</span>
                        </div>
                      </div>
                      {/* Progress bar */}
                      <div className="mt-3">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              milestone.status === 'paid' ? 'bg-green-500' :
                              milestone.status === 'invoiced' ? 'bg-purple-500' :
                              'bg-blue-500'
                            }`}
                            style={{ width: `${milestone.percentComplete}%` }}
                          />
                        </div>
                      </div>
                      {milestone.status === 'upcoming' && milestone.percentComplete >= 90 && (
                        <button className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
                          Generate Invoice
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Cost Entry Modal */}
      {showAddCostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Add Cost Entry</h2>
              <button onClick={() => setShowAddCostModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={newCostEntry.date}
                    onChange={(e) => setNewCostEntry({ ...newCostEntry, date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={newCostEntry.category}
                    onChange={(e) => setNewCostEntry({ ...newCostEntry, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Labor">Labor</option>
                    <option value="Materials">Materials</option>
                    <option value="Equipment">Equipment</option>
                    <option value="Subcontractors">Subcontractors</option>
                    <option value="Permits & Fees">Permits & Fees</option>
                    <option value="Overhead">Overhead</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  value={newCostEntry.description}
                  onChange={(e) => setNewCostEntry({ ...newCostEntry, description: e.target.value })}
                  placeholder="Enter description"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Vendor</label>
                  <input
                    type="text"
                    value={newCostEntry.vendor}
                    onChange={(e) => setNewCostEntry({ ...newCostEntry, vendor: e.target.value })}
                    placeholder="Vendor name"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Invoice #</label>
                  <input
                    type="text"
                    value={newCostEntry.invoiceNumber}
                    onChange={(e) => setNewCostEntry({ ...newCostEntry, invoiceNumber: e.target.value })}
                    placeholder="INV-XXXX"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      value={newCostEntry.amount}
                      onChange={(e) => setNewCostEntry({ ...newCostEntry, amount: e.target.value })}
                      placeholder="0.00"
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                  <select
                    value={newCostEntry.projectId}
                    onChange={(e) => setNewCostEntry({ ...newCostEntry, projectId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {jobs.map(job => (
                      <option key={job.id} value={job.id}>{job.title}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
              <button
                onClick={() => setShowAddCostModal(false)}
                className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCostEntry}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Entry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Change Order Modal */}
      {showAddChangeOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">New Change Order</h2>
              <button onClick={() => setShowAddChangeOrderModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={newChangeOrder.title}
                  onChange={(e) => setNewChangeOrder({ ...newChangeOrder, title: e.target.value })}
                  placeholder="Change order title"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newChangeOrder.description}
                  onChange={(e) => setNewChangeOrder({ ...newChangeOrder, description: e.target.value })}
                  placeholder="Describe the change..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Requested By</label>
                  <select
                    value={newChangeOrder.requestedBy}
                    onChange={(e) => setNewChangeOrder({ ...newChangeOrder, requestedBy: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Client">Client</option>
                    <option value="Contractor">Contractor</option>
                    <option value="Architect">Architect</option>
                    <option value="Engineer">Engineer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                  <select
                    value={newChangeOrder.projectId}
                    onChange={(e) => setNewChangeOrder({ ...newChangeOrder, projectId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {jobs.map(job => (
                      <option key={job.id} value={job.id}>{job.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cost Impact ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      value={newChangeOrder.costImpact}
                      onChange={(e) => setNewChangeOrder({ ...newChangeOrder, costImpact: e.target.value })}
                      placeholder="0.00"
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Schedule Impact (days)</label>
                  <input
                    type="number"
                    value={newChangeOrder.scheduleImpact}
                    onChange={(e) => setNewChangeOrder({ ...newChangeOrder, scheduleImpact: e.target.value })}
                    placeholder="0"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
              <button
                onClick={() => setShowAddChangeOrderModal(false)}
                className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddChangeOrder}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Change Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Milestone Modal */}
      {showAddMilestoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Add Payment Milestone</h2>
              <button onClick={() => setShowAddMilestoneModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Milestone Name</label>
                <input
                  type="text"
                  value={newMilestone.name}
                  onChange={(e) => setNewMilestone({ ...newMilestone, name: e.target.value })}
                  placeholder="e.g., Foundation Complete"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newMilestone.description}
                  onChange={(e) => setNewMilestone({ ...newMilestone, description: e.target.value })}
                  placeholder="Describe the milestone..."
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      value={newMilestone.amount}
                      onChange={(e) => setNewMilestone({ ...newMilestone, amount: e.target.value })}
                      placeholder="0.00"
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newMilestone.dueDate}
                    onChange={(e) => setNewMilestone({ ...newMilestone, dueDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                <select
                  value={newMilestone.projectId}
                  onChange={(e) => setNewMilestone({ ...newMilestone, projectId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {jobs.map(job => (
                    <option key={job.id} value={job.id}>{job.title}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
              <button
                onClick={() => setShowAddMilestoneModal(false)}
                className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMilestone}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Milestone
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetTrackingSection;
