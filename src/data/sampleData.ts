import { Job, Testimonial, PricingPlan } from '@/types';

export const heroImage = 'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765646233631_1e08bd0d.jpg';

// Professional contractor images
export const contractorImages = [
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785469838_1515a704.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785471189_f1fe49a8.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785465641_1be73ef6.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785469403_97e9c7eb.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785486403_bcd8276f.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785496302_c0b403e2.png',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785496178_55947918.png',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785493664_cfec22f6.png',
];

// Homeowner and property manager images
export const homeownerImages = [
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785548242_286184f7.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785543774_033a128a.png',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785541494_9418dd11.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785544739_22c25b84.png',
];

// Subcontractor/tradesperson images
export const subcontractorImages = [
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785520422_b911ee23.png',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785523755_34646de5.png',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785517315_7f0c7ae7.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785521212_37860690.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785569578_c30a5703.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785570346_4f9d449b.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785587665_fc5ab856.jpg',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765785591294_0290a93e.png',
];

export const projectImages = [
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765646312935_1a63fddc.png',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765646321173_47b2683b.png',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765646321104_2091319d.png',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765646322594_71978e67.png',
  'https://d64gsuwffb70l.cloudfront.net/693d9b4fcf4f04f16d054cca_1765646327186_763d6e4c.png',
];

// Team member data for dashboard
export const teamMemberData = [
  {
    id: '1',
    name: 'Marcus Rodriguez',
    email: 'marcus@projobshield.com',
    role: 'Project Manager',
    image: contractorImages[0],
    status: 'active',
  },
  {
    id: '2',
    name: 'Sarah Chen',
    email: 'sarah@projobshield.com',
    role: 'Site Supervisor',
    image: contractorImages[5],
    status: 'active',
  },
  {
    id: '3',
    name: 'David Thompson',
    email: 'david@projobshield.com',
    role: 'Foreman',
    image: contractorImages[1],
    status: 'active',
  },
  {
    id: '4',
    name: 'Jennifer Martinez',
    email: 'jennifer@projobshield.com',
    role: 'Safety Officer',
    image: contractorImages[6],
    status: 'active',
  },
  {
    id: '5',
    name: 'Michael Brown',
    email: 'michael@projobshield.com',
    role: 'Estimator',
    image: contractorImages[2],
    status: 'pending',
  },
  {
    id: '6',
    name: 'Emily Davis',
    email: 'emily@projobshield.com',
    role: 'Project Coordinator',
    image: contractorImages[7],
    status: 'active',
  },
];

// Subcontractor data with images
export const subcontractorData = [
  {
    id: '1',
    company_name: 'ABC Electric Co.',
    contact_name: 'Mike Thompson',
    trade: 'Electrical',
    email: 'mike@abcelectric.com',
    phone: '(555) 123-4567',
    image: subcontractorImages[0],
    rating: 5,
    status: 'active',
  },
  {
    id: '2',
    company_name: 'Pro Plumbing Services',
    contact_name: 'John Davis',
    trade: 'Plumbing',
    email: 'john@proplumbing.com',
    phone: '(555) 234-5678',
    image: subcontractorImages[4],
    rating: 4,
    status: 'active',
  },
  {
    id: '3',
    company_name: 'Cool Air HVAC',
    contact_name: 'Sarah Wilson',
    trade: 'HVAC',
    email: 'sarah@coolairhvac.com',
    phone: '(555) 345-6789',
    image: subcontractorImages[6],
    rating: 5,
    status: 'active',
  },
  {
    id: '4',
    company_name: 'Drywall Pros',
    contact_name: 'Carlos Martinez',
    trade: 'Drywall',
    email: 'carlos@drywallpros.com',
    phone: '(555) 456-7890',
    image: subcontractorImages[1],
    rating: 4,
    status: 'active',
  },
  {
    id: '5',
    company_name: 'Quality Roofing',
    contact_name: 'Tom Brown',
    trade: 'Roofing',
    email: 'tom@qualityroofing.com',
    phone: '(555) 567-8901',
    image: subcontractorImages[2],
    rating: 3,
    status: 'inactive',
  },
  {
    id: '6',
    company_name: 'Steel Masters',
    contact_name: 'James Wilson',
    trade: 'Steel',
    email: 'james@steelmasters.com',
    phone: '(555) 678-9012',
    image: subcontractorImages[3],
    rating: 5,
    status: 'active',
  },
  {
    id: '7',
    company_name: 'Premier Painting',
    contact_name: 'Lisa Park',
    trade: 'Painting',
    email: 'lisa@premierpainting.com',
    phone: '(555) 789-0123',
    image: subcontractorImages[7],
    rating: 4,
    status: 'active',
  },
  {
    id: '8',
    company_name: 'Concrete Solutions',
    contact_name: 'Robert Garcia',
    trade: 'Concrete',
    email: 'robert@concretesolutions.com',
    phone: '(555) 890-1234',
    image: subcontractorImages[5],
    rating: 5,
    status: 'active',
  },
];

// Client data with images
export const clientData = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john@example.com',
    phone: '555-0101',
    image: homeownerImages[0],
    type: 'homeowner',
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    phone: '555-0102',
    image: homeownerImages[1],
    type: 'homeowner',
  },
  {
    id: '3',
    name: 'Michael Brown',
    email: 'michael@example.com',
    phone: '555-0103',
    image: homeownerImages[2],
    type: 'property_manager',
  },
  {
    id: '4',
    name: 'Emily Davis',
    email: 'emily@example.com',
    phone: '555-0104',
    image: homeownerImages[3],
    type: 'homeowner',
  },
];

export const sampleJobs: Job[] = [
  {
    id: '1',
    user_id: 'user-1',
    title: 'Kitchen Renovation',
    description: 'Complete kitchen remodel including cabinets, countertops, and appliances',
    client_name: 'John Smith',
    client_email: 'john@example.com',
    client_phone: '555-0101',
    address: '123 Main Street',
    city: 'Los Angeles',
    state: 'California',
    country: 'USA',
    zip_code: '90001',
    status: 'active',
    start_date: '2025-12-01',
    end_date: '2025-12-30',
    contract_amount: 45000,
    created_at: '2025-11-28T10:00:00Z',
    updated_at: '2025-12-13T10:00:00Z',
  },
  {
    id: '2',
    user_id: 'user-1',
    title: 'Bathroom Remodel',
    description: 'Master bathroom renovation with new fixtures and tile work',
    client_name: 'Sarah Johnson',
    client_email: 'sarah@example.com',
    client_phone: '555-0102',
    address: '456 Oak Avenue',
    city: 'San Francisco',
    state: 'California',
    country: 'USA',
    zip_code: '94102',
    status: 'active',
    start_date: '2025-12-05',
    end_date: '2025-12-20',
    contract_amount: 28000,
    created_at: '2025-12-01T10:00:00Z',
    updated_at: '2025-12-13T10:00:00Z',
  },
  {
    id: '3',
    user_id: 'user-1',
    title: 'Deck Construction',
    description: 'New composite deck with built-in seating and lighting',
    client_name: 'Michael Brown',
    client_email: 'michael@example.com',
    client_phone: '555-0103',
    address: '789 Pine Road',
    city: 'Seattle',
    state: 'Washington',
    country: 'USA',
    zip_code: '98101',
    status: 'completed',
    start_date: '2025-11-01',
    end_date: '2025-11-30',
    contract_amount: 18500,
    created_at: '2025-10-20T10:00:00Z',
    updated_at: '2025-11-30T10:00:00Z',
  },
  {
    id: '4',
    user_id: 'user-1',
    title: 'Roof Replacement',
    description: 'Complete roof tear-off and replacement with architectural shingles',
    client_name: 'Emily Davis',
    client_email: 'emily@example.com',
    client_phone: '555-0104',
    address: '321 Elm Street',
    city: 'Denver',
    state: 'Colorado',
    country: 'USA',
    zip_code: '80201',
    status: 'active',
    start_date: '2025-12-10',
    end_date: '2025-12-18',
    contract_amount: 22000,
    created_at: '2025-12-05T10:00:00Z',
    updated_at: '2025-12-13T10:00:00Z',
  },
  {
    id: '5',
    user_id: 'user-1',
    title: 'Basement Finishing',
    description: 'Converting unfinished basement to living space with bedroom and bathroom',
    client_name: 'Robert Wilson',
    client_email: 'robert@example.com',
    client_phone: '555-0105',
    address: '654 Maple Lane',
    city: 'Chicago',
    state: 'Illinois',
    country: 'USA',
    zip_code: '60601',
    status: 'active',
    start_date: '2025-12-01',
    end_date: '2026-01-15',
    contract_amount: 55000,
    created_at: '2025-11-25T10:00:00Z',
    updated_at: '2025-12-13T10:00:00Z',
  },
];

export const testimonials: Testimonial[] = [
  {
    id: '1',
    name: 'Marcus Rodriguez',
    role: 'General Contractor',
    company: 'Rodriguez Construction',
    image: contractorImages[0],
    content: 'ProJob Shield saved my business. A client tried to claim I never completed work, but I had timestamped photos and GPS data proving everything. The dispute was resolved in my favor within days.',
    rating: 5,
  },
  {
    id: '2',
    name: 'Jennifer Chen',
    role: 'Homeowner',
    company: '',
    image: homeownerImages[0],
    content: 'As a homeowner managing a major renovation, I love being able to see real-time progress updates with verified timestamps. It gives me complete peace of mind knowing exactly what work has been done.',
    rating: 5,
  },
  {
    id: '3',
    name: 'David Thompson',
    role: 'Electrical Contractor',
    company: 'Thompson Electric',
    image: contractorImages[1],
    content: 'The PDF reports are incredible for client communication. I can generate professional documentation in seconds that shows every step of the project with timestamps and photos.',
    rating: 5,
  },
  {
    id: '4',
    name: 'Amanda Foster',
    role: 'Property Manager',
    company: 'Foster Properties',
    image: homeownerImages[1],
    content: 'Managing multiple properties means working with many contractors. ProJob Shield helps me track all projects in one place with verified documentation. It\'s transformed how I manage renovations.',
    rating: 5,
  },
  {
    id: '5',
    name: 'Carlos Martinez',
    role: 'Plumbing Contractor',
    company: 'Martinez Plumbing',
    image: subcontractorImages[4],
    content: 'I\'ve been in the business for 20 years and wish I had this tool from day one. The GPS verification and timestamps have protected me from false claims multiple times.',
    rating: 5,
  },
  {
    id: '6',
    name: 'Lisa Park',
    role: 'Homeowner',
    company: '',
    image: homeownerImages[2],
    content: 'After a bad experience with a previous contractor, I now require all my contractors to use ProJob Shield. The transparency it provides is invaluable for any home improvement project.',
    rating: 5,
  },
  {
    id: '7',
    name: 'James Wilson',
    role: 'Roofing Contractor',
    company: 'Wilson Roofing Co.',
    image: subcontractorImages[2],
    content: 'The weather documentation feature is perfect for roofing work. I can prove exactly what conditions we worked in, which has been crucial for warranty discussions.',
    rating: 5,
  },
  {
    id: '8',
    name: 'Michelle Adams',
    role: 'Project Owner',
    company: 'Adams Development',
    image: homeownerImages[3],
    content: 'For commercial projects, having verified documentation is essential. ProJob Shield provides the accountability and transparency that makes managing large projects so much easier.',
    rating: 5,
  },
];

// UPDATED: Pricing plans - Starter ($29) and Enterprise ($199)
export const pricingPlans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free Trial',
    price: 0,
    period: '14-day trial',
    features: [
      '3 projects total',
      '1 team member (you)',
      '500MB storage',
      'Basic photo documentation',
      'Manual timestamps only',
      'Basic PDF reports',
      'Email support (48hr response)',
      '30-day data retention',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 29,
    period: 'month',
    popular: true,
    features: [
      '3 new projects per month',
      '5 team members per project',
      '25GB storage',
      'GPS-verified timestamps',
      'Weather condition logging',
      'Branded PDF reports',
      'Client portal access',
      'Job activity timeline',
      'Proof verification badges',
      'Priority email support (24hr)',
      '1-year data retention',
      'Basic analytics dashboard',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 199,
    period: 'month',
    features: [
      'Unlimited projects',
      'Unlimited team members',
      '100GB storage',
      'Everything in Starter',
      'Client approval workflows',
      'Dispute resolution tools',
      'Advanced analytics & insights',
      'Custom report branding',
      'Subcontractor management',
      'External contractor invites',
      'Multi-country collaboration',
      'API access (1,000 calls/mo)',
      'Phone support (business hours)',
      '3-year data retention',
      'Bulk export tools',
    ],
  },
];


// NEW: Enterprise+ tier for future planning
export const enterprisePlusTier = {
  id: 'enterprise_plus',
  name: 'Enterprise+',
  price: 'Custom',
  period: 'month',
  launchDate: 'Q2 2026',
  targetAudience: 'Large contractors (50+ employees), multi-state operations, franchises',
  features: [
    'Unlimited everything',
    'Unlimited team members',
    'Unlimited storage',
    'Dedicated account manager',
    'Custom onboarding & training',
    'White-label options',
    'Custom integrations',
    'API access (unlimited)',
    '99.9% uptime SLA',
    'Priority phone support (24/7)',
    'Unlimited data retention',
    'Advanced security (SSO, SAML)',
    'Compliance reporting (SOC 2)',
    'Custom contract terms',
    'Quarterly business reviews',
  ],
  triggerCriteria: [
    'Customer requests features not in Premium',
    'Customer has 50+ team members',
    'Customer needs custom integrations',
    'Customer requires SLA guarantees',
    'Customer needs white-label solution',
  ],
};

// NEW: Detailed feature comparison matrix
export const featureComparisonMatrix = {
  categories: [
    {
      name: 'Core Documentation',
      features: [
        { name: 'Active Jobs', starter: '3', pro: '25', premium: 'Unlimited', enterprisePlus: 'Unlimited' },
        { name: 'Proof Entries', starter: '50 total', pro: 'Unlimited', premium: 'Unlimited', enterprisePlus: 'Unlimited' },
        { name: 'Photo/Video Upload', starter: true, pro: true, premium: true, enterprisePlus: true },
        { name: 'GPS Verification', starter: false, pro: true, premium: true, enterprisePlus: true },
        { name: 'Weather Logging', starter: false, pro: true, premium: true, enterprisePlus: true },
        { name: 'Timestamp Verification', starter: 'Manual', pro: 'Automatic', premium: 'Automatic + Blockchain', enterprisePlus: 'Automatic + Blockchain' },
      ],
    },
    {
      name: 'Team & Collaboration',
      features: [
        { name: 'Team Members', starter: '1', pro: '5', premium: '25', enterprisePlus: 'Unlimited' },
        { name: 'Role-Based Permissions', starter: false, pro: true, premium: true, enterprisePlus: true },
        { name: 'Subcontractor Invites', starter: false, pro: '10/month', premium: 'Unlimited', enterprisePlus: 'Unlimited' },
        { name: 'Client Portal', starter: false, pro: true, premium: true, enterprisePlus: true },
        { name: 'Real-time Collaboration', starter: false, pro: true, premium: true, enterprisePlus: true },
      ],
    },
    {
      name: 'Accountability & Proof',
      features: [
        { name: 'Job Activity Timeline', starter: false, pro: true, premium: true, enterprisePlus: true },
        { name: 'Proof Verification Badges', starter: false, pro: true, premium: true, enterprisePlus: true },
        { name: 'Client Approval Workflows', starter: false, pro: false, premium: true, enterprisePlus: true },
        { name: 'Dispute Resolution Tools', starter: false, pro: false, premium: true, enterprisePlus: true },
        { name: 'Legal-Ready Documentation', starter: 'Basic', pro: 'Standard', premium: 'Advanced', enterprisePlus: 'Enterprise' },
        { name: 'Audit Trail', starter: false, pro: 'Basic', premium: 'Full', enterprisePlus: 'Full + Export' },
      ],
    },
    {
      name: 'Reports & Analytics',
      features: [
        { name: 'PDF Reports', starter: 'Basic', pro: 'Branded', premium: 'Custom Branded', enterprisePlus: 'White-Label' },
        { name: 'Analytics Dashboard', starter: false, pro: 'Basic', premium: 'Advanced', enterprisePlus: 'Custom' },
        { name: 'Performance Insights', starter: false, pro: false, premium: true, enterprisePlus: true },
        { name: 'Team Productivity Reports', starter: false, pro: false, premium: true, enterprisePlus: true },
        { name: 'Custom Report Builder', starter: false, pro: false, premium: false, enterprisePlus: true },
      ],
    },
    {
      name: 'Storage & Retention',
      features: [
        { name: 'Storage', starter: '500MB', pro: '25GB', premium: '100GB', enterprisePlus: 'Unlimited' },
        { name: 'Data Retention', starter: '30 days', pro: '1 year', premium: '3 years', enterprisePlus: 'Unlimited' },
        { name: 'Bulk Export', starter: false, pro: false, premium: true, enterprisePlus: true },
        { name: 'Backup & Recovery', starter: false, pro: 'Weekly', premium: 'Daily', enterprisePlus: 'Real-time' },
      ],
    },
    {
      name: 'Integrations & API',
      features: [
        { name: 'API Access', starter: false, pro: false, premium: '1,000 calls/mo', enterprisePlus: 'Unlimited' },
        { name: 'Zapier Integration', starter: false, pro: true, premium: true, enterprisePlus: true },
        { name: 'QuickBooks Integration', starter: false, pro: false, premium: true, enterprisePlus: true },
        { name: 'Custom Integrations', starter: false, pro: false, premium: false, enterprisePlus: true },
        { name: 'Webhooks', starter: false, pro: false, premium: true, enterprisePlus: true },
      ],
    },
    {
      name: 'Support & Security',
      features: [
        { name: 'Email Support', starter: '48hr', pro: '24hr', premium: '4hr', enterprisePlus: '1hr' },
        { name: 'Phone Support', starter: false, pro: false, premium: 'Business Hours', enterprisePlus: '24/7' },
        { name: 'Dedicated Account Manager', starter: false, pro: false, premium: false, enterprisePlus: true },
        { name: 'SSO/SAML', starter: false, pro: false, premium: false, enterprisePlus: true },
        { name: 'Uptime SLA', starter: false, pro: false, premium: '99.5%', enterprisePlus: '99.9%' },
      ],
    },
  ],
};

// NEW: Premium-only features list (for marketing)
export const premiumOnlyFeatures = [
  {
    name: 'Client Approval Workflows',
    description: 'Get formal sign-offs from clients at every milestone. Create approval requests, track status, and maintain a complete audit trail of client decisions.',
    icon: 'approval',
    value: 'Reduce payment disputes by 73%',
  },
  {
    name: 'Dispute Resolution Tools',
    description: 'Built-in tools to manage and resolve disputes professionally. Document everything, generate evidence packages, and track resolution progress.',
    icon: 'gavel',
    value: 'Win 98% of disputes with proper documentation',
  },
  {
    name: 'Advanced Analytics & Insights',
    description: 'Deep dive into your business performance. Track team productivity, job profitability, client satisfaction, and identify growth opportunities.',
    icon: 'chart',
    value: 'Make data-driven decisions',
  },
  {
    name: 'Subcontractor Management',
    description: 'Manage unlimited subcontractors with their own access levels. Track their work, verify their documentation, and maintain accountability across your entire team.',
    icon: 'users',
    value: 'Scale your operations confidently',
  },
  {
    name: 'API Access',
    description: 'Connect ProJob Shield to your existing tools and workflows. Build custom integrations, automate processes, and sync data across systems.',
    icon: 'api',
    value: '1,000 API calls per month',
  },
  {
    name: 'Priority Phone Support',
    description: 'Get help when you need it most. Direct phone access to our support team during business hours, plus 4-hour email response guarantee.',
    icon: 'phone',
    value: 'Never wait for critical help',
  },
  {
    name: '3-Year Data Retention',
    description: 'Keep your documentation safe for longer. Perfect for warranty periods, legal requirements, and long-term project references.',
    icon: 'archive',
    value: 'Peace of mind for years',
  },
  {
    name: 'Bulk Export Tools',
    description: 'Export all your data at once. Perfect for backups, compliance requirements, or transitioning to other systems.',
    icon: 'download',
    value: 'Your data, your way',
  },
];

// NEW: Enterprise+ introduction criteria and roadmap
export const enterprisePlusRoadmap = {
  targetLaunch: 'Q2 2026',
  minimumRequirements: {
    activeEnterpriseCustomers: 100,
    monthlyRecurringRevenue: 50000,
    customerRequestsForFeatures: 25,
  },
  keyFeatures: [
    {
      feature: 'White-Label Solution',
      description: 'Fully branded experience for large contractors who want their own platform',
      developmentTime: '3 months',
      priority: 'High',
    },
    {
      feature: 'SSO/SAML Authentication',
      description: 'Enterprise-grade security with single sign-on integration',
      developmentTime: '2 months',
      priority: 'High',
    },
    {
      feature: 'Custom Integrations',
      description: 'Dedicated integration development for enterprise systems',
      developmentTime: 'Ongoing',
      priority: 'Medium',
    },
    {
      feature: '24/7 Phone Support',
      description: 'Round-the-clock support for mission-critical operations',
      developmentTime: '1 month (hiring)',
      priority: 'High',
    },
    {
      feature: 'Dedicated Account Manager',
      description: 'Personal point of contact for enterprise customers',
      developmentTime: '1 month (hiring)',
      priority: 'High',
    },
    {
      feature: 'Compliance Reporting',
      description: 'SOC 2, GDPR, and industry-specific compliance documentation',
      developmentTime: '4 months',
      priority: 'Medium',
    },
  ],
  pricingStrategy: {
    basePrice: 299,
    perUserPrice: 15,
    minimumCommitment: '12 months',
    customPricingThreshold: '100+ users',
  },
};

export const features = [
  {
    icon: 'camera',
    title: 'Photo & Video Documentation',
    description: 'Capture timestamped photos and videos with automatic GPS tagging and weather conditions.',
  },
  {
    icon: 'shield',
    title: 'Legal Protection',
    description: 'Create tamper-proof records that stand up in court. Protect yourself from false claims and disputes.',
  },
  {
    icon: 'clock',
    title: 'Real-Time Timestamps',
    description: 'Every entry is automatically timestamped with verified date, time, and location data.',
  },
  {
    icon: 'document',
    title: 'Professional PDF Reports',
    description: 'Generate beautiful, comprehensive reports with all your documentation in one click.',
  },
  {
    icon: 'globe',
    title: 'Works Worldwide',
    description: 'Use ProJob Shield anywhere in the world. Available in multiple languages with local support.',
  },
  {
    icon: 'users',
    title: 'Client Portal',
    description: 'Share progress with clients through a secure portal. Keep everyone informed and aligned.',
  },
];

export const stats = [
  { value: '50,000+', label: 'Jobs Protected' },
  { value: '12,000+', label: 'Contractors' },
  { value: '98%', label: 'Dispute Win Rate' },
  { value: '45', label: 'Countries' },
];

export const useCases = [
  {
    title: 'For Contractors',
    description: 'Protect your work and reputation with verified documentation. Never lose a dispute again.',
    image: contractorImages[0],
    benefits: ['Document every job step', 'GPS-verified locations', 'Weather conditions logged', 'Generate legal reports'],
  },
  {
    title: 'For Subcontractors',
    description: 'Build trust with general contractors and get paid faster with irrefutable proof of completed work.',
    image: subcontractorImages[0],
    benefits: ['Prove work completion', 'Track your hours', 'Document change orders', 'Professional invoicing'],
  },
  {
    title: 'For Homeowners',
    description: 'Track your renovation projects with complete transparency. Know exactly what work has been done.',
    image: homeownerImages[0],
    benefits: ['Real-time progress updates', 'Verified timestamps', 'Photo documentation', 'Project milestones'],
  },
  {
    title: 'For Project Owners',
    description: 'Manage multiple projects and contractors with ease. Complete visibility across all your properties.',
    image: projectImages[0],
    benefits: ['Multi-project dashboard', 'Contractor management', 'Compliance tracking', 'Custom reporting'],
  },
  {
    title: 'For Architects',
    description: 'Manage design documents, track revisions, and coordinate with consultants seamlessly.',
    image: projectImages[1],
    benefits: ['Drawing version control', 'RFI management', 'Consultant coordination', 'Client approvals'],
  },
  {
    title: 'For Developers',
    description: 'Track your development portfolio, manage permits, and monitor project ROI in one place.',
    image: projectImages[3],
    benefits: ['Portfolio management', 'Permit tracking', 'Budget oversight', 'ROI analytics'],
  },
];

// Differentiating features - what makes ProJob Shield unique
export const differentiators = [
  {
    title: 'Blockchain-Grade Verification',
    description: 'Unlike basic photo apps, our timestamps and GPS data are cryptographically verified and tamper-proof.',
    icon: 'shield',
  },
  {
    title: 'Built for Construction',
    description: 'Not a generic project tool. Every feature is designed specifically for contractors, subs, and construction pros.',
    icon: 'hardhat',
  },
  {
    title: '98% Dispute Win Rate',
    description: 'Our documentation has helped contractors win 98% of payment disputes. That\'s not a claim—it\'s proven results.',
    icon: 'trophy',
  },
  {
    title: 'Subcontractor Integration',
    description: 'The only platform that seamlessly connects GCs, subcontractors, and clients in one verified ecosystem.',
    icon: 'network',
  },
  {
    title: 'Instant Legal Reports',
    description: 'Generate court-ready PDF documentation in seconds. Other tools make you export and format manually.',
    icon: 'document',
  },
  {
    title: 'Real-Time Client Portal',
    description: 'Keep clients informed with live progress updates. Reduce calls, build trust, get referrals.',
    icon: 'portal',
  },
];

// Value proposition messaging
export const valueProposition = {
  headline: "The Only Documentation Platform Built by Contractors, for Contractors",
  subheadline: "Stop losing money to payment disputes. Start building an unshakeable reputation.",
  tagline: "Protect Your Work. Prove Your Value. Get Paid.",
  differentiator: "While other apps just store photos, ProJob Shield creates legally-verified proof that protects your business and gets you paid faster.",
};
