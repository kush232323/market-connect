// data/mockData.js
// ═══════════════════════════════════════════════════════════
// 🎯 SAARA HARDCODED DATA — Backend ki zaroorat nahi
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════
// 👥 USERS (Login ke liye)
// ═══════════════════════════════════════════
export const MOCK_USERS = [
  {
    id: 1,
    user_id: 'INV1001',
    role_id: 'ROLE001',
    role_name: 'Investor',
    name: 'Rahul Kumar',
    email: 'rahul@demo.com',
    mobile: '9876543210',
    password: '123456',
    image: null,
    city_id: '1',
    state_id: '1',
    is_verified: 'approved',
    referral_code: 'RAHU4895',
    referred_by: null,
    status: 'active',
  },
  {
    id: 2,
    user_id: 'BRO2001',
    role_id: 'ROLE002',
    role_name: 'Stock Broker',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@demo.com',
    mobile: '9876543201',
    password: '123456',
    image:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop',
    city_id: 'Delhi',
    state_id: 'Delhi',
    is_verified: 'approved',
    referral_code: null,
    referred_by: null,
    status: 'active',
  },
  {
    id: 3,
    user_id: 'ADV3001',
    role_id: 'ROLE006',
    role_name: 'Investment Adviser',
    name: 'Priya Patel',
    email: 'priya.patel@demo.com',
    mobile: '9876543202',
    password: '123456',
    image:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop',
    city_id: 'Mumbai',
    state_id: 'Maharashtra',
    is_verified: 'approved',
    referral_code: null,
    referred_by: null,
    status: 'active',
  },
  {
    id: 4,
    user_id: 'MUT4001',
    role_id: 'ROLE005',
    role_name: 'Mutual Fund AMC',
    name: 'Amit Verma',
    email: 'amit.verma@demo.com',
    mobile: '9876543203',
    password: '123456',
    image:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop',
    city_id: 'Bangalore',
    state_id: 'Karnataka',
    is_verified: 'approved',
    referral_code: null,
    referred_by: null,
    status: 'active',
  },
  {
    id: 5,
    user_id: 'FRA5001',
    role_id: 'ROLE003',
    role_name: 'Financial Market Company',
    name: 'Sneha Gupta',
    email: 'sneha.gupta@demo.com',
    mobile: '9876543204',
    password: '123456',
    image:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
    city_id: 'Pune',
    state_id: 'Maharashtra',
    is_verified: 'approved',
    referral_code: null,
    referred_by: null,
    status: 'active',
  },
  {
    id: 6,
    user_id: 'SUB6001',
    role_id: 'ROLE004',
    role_name: 'Company Employee',
    name: 'Vikram Singh',
    email: 'vikram.singh@demo.com',
    mobile: '9876543205',
    password: '123456',
    image:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
    city_id: 'Jaipur',
    state_id: 'Rajasthan',
    is_verified: 'approved',
    referral_code: null,
    referred_by: null,
    status: 'active',
  },
];

// ═══════════════════════════════════════════
// 🎭 ROLES
// ═══════════════════════════════════════════
export const MOCK_ROLES = [
  {
    role_id: 'ROLE001',
    role_name: 'Investor',
    img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=150&h=150&fit=crop',
    color_primary: '#2563EB',
    color_secondary: '#60A5FA',
  },
  {
    role_id: 'ROLE002',
    role_name: 'Stock Broker',
    img: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=150&h=150&fit=crop',
    color_primary: '#FF0000',
    color_secondary: '#5EEAD4',
  },
  {
    role_id: 'ROLE003',
    role_name: 'Financial Market Company',
    img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=150&h=150&fit=crop',
    color_primary: '#7C3AED',
    color_secondary: '#A78BFA',
  },
  {
    role_id: 'ROLE004',
    role_name: 'Company Employee',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
    color_primary: '#0891B2',
    color_secondary: '#67E8F9',
  },
  {
    role_id: 'ROLE005',
    role_name: 'Mutual Fund AMC',
    img: 'https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?w=150&h=150&fit=crop',
    color_primary: '#F59E0B',
    color_secondary: '#FCD34D',
  },
  {
    role_id: 'ROLE006',
    role_name: 'Investment Adviser',
    img: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=150&h=150&fit=crop',
    color_primary: '#10B981',
    color_secondary: '#34D399',
  },
  {
    role_id: 'ROLE007',
    role_name: 'Research Analyst',
    img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=150&h=150&fit=crop',
    color_primary: '#D4AF37',
    color_secondary: '#FCD34D',
  },
  {
    role_id: 'ROLE008',
    role_name: 'Insurance Professional',
    img: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=150&h=150&fit=crop',
    color_primary: '#DB2777',
    color_secondary: '#F9A8D4',
  },
  {
    role_id: 'ROLE009',
    role_name: 'Market Business Partner',
    img: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=150&h=150&fit=crop',
    color_primary: '#EF4444',
    color_secondary: '#FCA5A5',
  },
  {
    role_id: 'ROLE010',
    role_name: 'Stock Market Educator',
    img: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=150&h=150&fit=crop',
    color_primary: '#8B5CF6',
    color_secondary: '#C4B5FD',
  },
];

// ═══════════════════════════════════════════
// 💼 PROFESSIONALS (Verified Users)
// ═══════════════════════════════════════════
// ═══════════════════════════════════════════
// 💼 PROFESSIONALS (Verified Users)
// ═══════════════════════════════════════════
export const MOCK_PROFESSIONALS = [
  {
    id: 2,
    user_id: 'BRO2001',
    name: 'Rahul Sharma',
    category: 'Stock Broker',
    role_id: 'ROLE002',
    location: 'Delhi, Delhi',
    verified: true,
    experience: '8 Years',
    rating: 4.8,
    description: 'Equity Trading, Derivatives, IPO',
    avatar:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&h=800&fit=crop',
    gallery: [
      // 👇 Pehli image = profile image (wahi avatar)
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&h=800&fit=crop',
      // 👇 Additional gallery images
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&h=800&fit=crop',
    ],
    logo: null,
    website: 'https://rahulbroker.com',
    services: 'Equity Trading, Derivatives, IPO',
    branches: 'Delhi, Noida, Gurgaon',
    registration_details: 'SEBI Registered',
    registration_number: 'INZ000123456',
    registered_address: 'Connaught Place, New Delhi',
  },
  {
    id: 3,
    user_id: 'ADV3001',
    name: 'Priya Patel',
    category: 'Investment Adviser',
    role_id: 'ROLE006',
    location: 'Mumbai, Maharashtra',
    verified: true,
    experience: '5 Years',
    rating: 4.6,
    description: 'Portfolio Management, Mutual Funds, Tax Planning',
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=800&fit=crop',
    gallery: [
      // Profile image pehle
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=800&fit=crop',
      // Additional
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1590650153855-d9e808231d41?w=800&h=800&fit=crop',
    ],
    logo: null,
    website: 'https://priyaadvisor.com',
    services: 'Portfolio Management, Mutual Funds, Tax Planning',
    branches: 'Mumbai, Thane',
    registration_details: 'SEBI RIA',
    registration_number: 'INA000234567',
    registered_address: 'Bandra West, Mumbai',
  },
  {
    id: 4,
    user_id: 'MUT4001',
    name: 'Amit Verma',
    category: 'Mutual Fund AMC',
    role_id: 'ROLE005',
    location: 'Bangalore, Karnataka',
    verified: true,
    experience: '10 Years',
    rating: 4.9,
    description: 'Mutual Funds, SIP, ELSS, Index Funds',
    avatar:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&h=800&fit=crop',
    gallery: [
      // Profile image pehle
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&h=800&fit=crop',
      // Additional
      'https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800&h=800&fit=crop',
    ],
    logo: null,
    website: 'https://amitmf.com',
    services: 'Mutual Funds, SIP, ELSS, Index Funds',
    branches: 'Bangalore, Mysore',
    registration_details: 'ARN Certified',
    registration_number: 'ARN-123456',
    registered_address: 'MG Road, Bangalore',
  },
  {
    id: 5,
    user_id: 'FRA5001',
    name: 'Sneha Gupta',
    category: 'Financial Market Company',
    role_id: 'ROLE003',
    location: 'Pune, Maharashtra',
    verified: true,
    experience: '7 Years',
    rating: 4.7,
    description: 'Financial Services, Insurance, Mutual Funds',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&h=800&fit=crop',
    gallery: [
      // Profile image pehle
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&h=800&fit=crop',
      // Additional
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=800&fit=crop',
    ],
    logo: null,
    website: 'https://snehafranchise.com',
    services: 'Financial Services, Insurance, Mutual Funds',
    branches: 'Pune, Nagpur',
    registration_details: 'Franchise Partner',
    registration_number: 'FR-789012',
    registered_address: 'FC Road, Pune',
  },
  {
    id: 6,
    user_id: 'SUB6001',
    name: 'Vikram Singh',
    category: 'Company Employee',
    role_id: 'ROLE004',
    location: 'Jaipur, Rajasthan',
    verified: true,
    experience: '6 Years',
    rating: 4.5,
    description: 'Trading, Demat Services, IPO',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&h=800&fit=crop',
    gallery: [
      // Profile image pehle
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&h=800&fit=crop',
      // Additional
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=800&fit=crop',
    ],
    logo: null,
    website: 'https://vikramsub.com',
    services: 'Trading, Demat Services, IPO',
    branches: 'Jaipur, Udaipur',
    registration_details: 'Sub-Broker',
    registration_number: 'SB-345678',
    registered_address: 'MI Road, Jaipur',
  },
];

// ═══════════════════════════════════════════
// 🔗 CONNECTIONS
// ═══════════════════════════════════════════
export const MOCK_CONNECTIONS = [
  {
    id: 1,
    connection_id: 'CONN001',
    sender_id: 'BRO2001',
    receiver_id: 'INV1001',
    message: 'Hi, I would like to connect with you.',
    status: 'pending',
    created_at: '2026-09-23 18:11:24',
    sender_name: 'Rahul Sharma',
    sender_photo:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop',
    sender_role: 'Stock Broker',
  },
  {
    id: 2,
    connection_id: 'CONN002',
    sender_id: 'ADV3001',
    receiver_id: 'INV1001',
    message: 'Hello! Let me help you with investments.',
    status: 'accepted',
    created_at: '2026-09-23 18:11:24',
    updated_at: '2026-09-23 18:12:28',
    connected_user_id: 'ADV3001',
    connected_name: 'Priya Patel',
    connected_photo:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop',
    connected_role: 'Investment Adviser',
  },
  {
    id: 3,
    connection_id: 'CONN003',
    sender_id: 'INV1001',
    receiver_id: 'MUT4001',
    message: 'Hi, I need help with mutual funds.',
    status: 'pending',
    created_at: '2026-09-23 18:11:24',
    receiver_name: 'Amit Verma',
    receiver_photo:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop',
    receiver_role: 'Mutual Fund AMC',
  },
  {
    id: 4,
    connection_id: 'CONN004',
    sender_id: 'INV1001',
    receiver_id: 'FRA5001',
    message: 'Please share your details.',
    status: 'accepted',
    created_at: '2026-09-23 18:11:24',
    connected_user_id: 'FRA5001',
    connected_name: 'Sneha Gupta',
    connected_photo:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
    connected_role: 'Financial Market Company',
  },
];

// ═══════════════════════════════════════════
// 💬 CHAT MESSAGES
// ═══════════════════════════════════════════
export const MOCK_MESSAGES = [
  {
    id: 1,
    message_id: 'MSG1790225486817',
    sender_id: 'INV1001',
    receiver_id: 'FRA5001',
    message: 'Hi',
    message_type: 'text',
    is_read: '1',
    status: 'read',
    created_at: '2026-09-24 10:21:26',
  },
  {
    id: 2,
    message_id: 'MSG1790226189080',
    sender_id: 'INV1001',
    receiver_id: 'FRA5001',
    message: 'How are you?',
    message_type: 'text',
    is_read: '1',
    status: 'read',
    created_at: '2026-09-24 10:33:09',
  },
  {
    id: 3,
    message_id: 'MSG1790226207389',
    sender_id: 'FRA5001',
    receiver_id: 'INV1001',
    message: 'I am good, thanks!',
    message_type: 'text',
    is_read: '1',
    status: 'read',
    created_at: '2026-09-24 10:33:27',
  },
  {
    id: 4,
    message_id: 'MSG1790226494222',
    sender_id: 'INV1001',
    receiver_id: 'FRA5001',
    message: 'Can you share your services?',
    message_type: 'text',
    is_read: '1',
    status: 'read',
    created_at: '2026-09-24 10:38:14',
  },
  {
    id: 5,
    message_id: 'MSG1790226501726',
    sender_id: 'FRA5001',
    receiver_id: 'INV1001',
    message: 'Sure, let me send you the details.',
    message_type: 'text',
    is_read: '1',
    status: 'read',
    created_at: '2026-09-24 10:38:21',
  },
  {
    id: 6,
    message_id: 'MSG1790340301256',
    sender_id: 'INV1001',
    receiver_id: 'ADV3001',
    message: 'Hi, I need investment advice.',
    message_type: 'text',
    is_read: '1',
    status: 'read',
    created_at: '2026-09-25 18:15:01',
  },
  {
    id: 7,
    message_id: 'MSG1790399434050',
    sender_id: 'INV1001',
    receiver_id: 'ADV3001',
    message: 'Hello Priya!',
    message_type: 'text',
    is_read: '1',
    status: 'read',
    created_at: '2026-09-26 10:40:34',
  },
  {
    id: 8,
    message_id: 'MSG1790399442951',
    sender_id: 'ADV3001',
    receiver_id: 'INV1001',
    message: 'Hi Rahul! How can I help you?',
    message_type: 'text',
    is_read: '1',
    status: 'read',
    created_at: '2026-09-26 10:40:42',
  },
];

// ═══════════════════════════════════════════
// 🎁 REFERRAL & WALLET
// ═══════════════════════════════════════════
export const MOCK_REFERRALS = [
  {
    id: 1,
    referral_id: 'REF1790249193351',
    referrer_id: 'INV1001',
    referred_user_id: 'INV7091',
    reward_amount: '150',
    status: 'completed',
    created_at: '2026-09-24 16:56:33',
    referred_name: 'Test User',
    referred_email: 'test@gmail.com',
  },
  {
    id: 2,
    referral_id: 'REF1790252500828',
    referrer_id: 'INV1001',
    referred_user_id: 'INV3755',
    reward_amount: '100',
    status: 'completed',
    created_at: '2026-09-24 17:51:40',
    referred_name: 'Nk',
    referred_email: 'nk1950@gmail.com',
  },
];

export const MOCK_WALLET = {
  wallet_id: 'WAL1790252444840',
  user_id: 'INV1001',
  total_earned: 250,
  total_withdrawn: 0,
  balance: 250,
  status: 'active',
};

export const MOCK_WALLET_TRANSACTIONS = [
  {
    id: 1,
    transaction_id: 'TXN1790252501131',
    user_id: 'INV1001',
    type: 'referral_reward',
    amount: '100',
    description: 'Referral reward for Nk (DEFAULT)',
    status: 'completed',
    created_at: '2026-09-24 17:51:41',
  },
  {
    id: 2,
    transaction_id: 'TXN1790249193351',
    user_id: 'INV1001',
    type: 'referral_reward',
    amount: '150',
    description: 'Referral reward for Test User',
    status: 'completed',
    created_at: '2026-09-24 16:56:33',
  },
];

export const MOCK_REWARD = {
  reward_id: 'RW001',
  reward_code: 'DEFAULT',
  reward_amount: '100',
  reward_name: 'Standard Referral Reward',
};

// ═══════════════════════════════════════════
// 💎 SUBSCRIPTION PLANS
// ═══════════════════════════════════════════
export const MOCK_SUBSCRIPTION_PLANS = [
  {
    plan_id: 'PLAN003',
    plan_name: 'Basic',
    plan_for_role: '["ROLE001","ROLE004"]',
    amount: 0,
    duration_days: 365,
    features: [
      'Basic Profile',
      'Search Professionals',
      'Limited Connections (5/month)',
      'Basic Discovery',
      'Basic Support',
    ],
  },
  {
    plan_id: 'PLAN001',
    plan_name: 'Professional',
    plan_for_role: '["ROLE002","ROLE006","ROLE005","ROLE007"]',
    amount: 499,
    duration_days: 30,
    features: [
      'Verified Profile Badge',
      'Unlimited Connections',
      'Priority Search Visibility',
      'Featured Profile',
      'Advanced Analytics',
      'Lead/Enquiry Tools',
      'Email Support',
    ],
  },
  {
    plan_id: 'PLAN004',
    plan_name: 'Premium Investor',
    plan_for_role: '["ROLE001"]',
    amount: 999,
    duration_days: 365,
    features: [
      'Advanced Discovery',
      'Premium Education Access',
      'Advanced Profile',
      'Priority Connection',
      'Premium Events/Webinars',
      'Additional Tools',
      'Premium Community',
    ],
  },
  {
    plan_id: 'PLAN002',
    plan_name: 'Premium',
    plan_for_role: '["ROLE002","ROLE006","ROLE003"]',
    amount: 1499,
    duration_days: 30,
    features: [
      'Everything in Professional',
      'Top Search Placement',
      'Featured Company Listing',
      'Multiple Branches',
      'Employee Management',
      'Custom Branding',
      'Priority Support',
      'Dedicated Account Manager',
    ],
  },
];

// ═══════════════════════════════════════════
// 📄 DOCUMENT TYPES
// ═══════════════════════════════════════════
export const MOCK_DOCUMENT_TYPES = [
  { document_type_id: 'DOC001', document_type_name: 'SEBI Registration' },
  { document_type_id: 'DOC002', document_type_name: 'ARN Certificate' },
  { document_type_id: 'DOC003', document_type_name: 'PAN Card' },
  { document_type_id: 'DOC004', document_type_name: 'Aadhaar Card' },
  { document_type_id: 'DOC005', document_type_name: 'GST Certificate' },
  { document_type_id: 'DOC006', document_type_name: 'Company Registration' },
  { document_type_id: 'DOC007', document_type_name: 'Insurance License' },
  { document_type_id: 'DOC008', document_type_name: 'Research Analyst Certificate' },
  { document_type_id: 'DOC009', document_type_name: 'Employee ID Card' },
  { document_type_id: 'DOC010', document_type_name: 'Address Proof' },
  { document_type_id: 'DOC011', document_type_name: 'Bank Proof' },
  { document_type_id: 'DOC012', document_type_name: 'Experience Certificate' },
];

// ═══════════════════════════════════════════
// 🏢 COMPANY TYPES
// ═══════════════════════════════════════════
export const MOCK_COMPANY_TYPES = [
  { company_type_id: 'CT001', company_type_name: 'Private Limited' },
  { company_type_id: 'CT002', company_type_name: 'Public Limited' },
  { company_type_id: 'CT003', company_type_name: 'LLP' },
  { company_type_id: 'CT004', company_type_name: 'Proprietorship' },
  { company_type_id: 'CT005', company_type_name: 'Partnership' },
  { company_type_id: 'CT006', company_type_name: 'One Person Company' },
];

// ═══════════════════════════════════════════
// 📤 DOCUMENTS (User ke uploaded)
// ═══════════════════════════════════════════
export const MOCK_USER_DOCUMENTS = [
  {
    id: 1,
    documents_id: 'DOC1790160443481',
    user_id: 'INV1001',
    role_id: 'ROLE001',
    documents_name: 'SEBI Registration',
    document_type_id: 'DOC001',
    status: 'pending',
    create_at: '2026-09-23 16:17:23',
  },
];

// ═══════════════════════════════════════════
// 🎯 HELPER FUNCTIONS
// ═══════════════════════════════════════════
export const findUserById = (userId) => {
  return MOCK_USERS.find(
    (u) => u.user_id === userId || u.email === userId || u.mobile === userId
  );
};

export const findReferrerByCode = (code) => {
  return MOCK_USERS.find(
    (u) => u.referral_code && u.referral_code.toUpperCase() === code.toUpperCase()
  );
};

export const getProfessionalsByCategory = (category) => {
  if (!category || category === 'All') return MOCK_PROFESSIONALS;
  return MOCK_PROFESSIONALS.filter((p) => p.category === category);
};

export const getConnectionsForUser = (userId) => {
  const pending = MOCK_CONNECTIONS.filter(
    (c) => c.receiver_id === userId && c.status === 'pending'
  );
  const sent = MOCK_CONNECTIONS.filter(
    (c) => c.sender_id === userId && c.status === 'pending'
  );
  const accepted = MOCK_CONNECTIONS.filter(
    (c) =>
      (c.sender_id === userId || c.receiver_id === userId) &&
      c.status === 'accepted'
  );
  return { pending, sent, accepted };
};

export const getChatsForUser = (userId) => {
  const chatMap = {};

  MOCK_MESSAGES.forEach((msg) => {
    if (msg.sender_id !== userId && msg.receiver_id !== userId) return;

    const otherUserId =
      msg.sender_id === userId ? msg.receiver_id : msg.sender_id;

    if (!chatMap[otherUserId] || chatMap[otherUserId].id < msg.id) {
      const otherUser = findUserById(otherUserId);
      chatMap[otherUserId] = {
        message_id: msg.message_id,
        user_id: otherUserId,
        name: otherUser?.name || 'Unknown',
        avatar:
          otherUser?.image ||
          'https://via.placeholder.com/100',
        role: otherUser?.role_name || 'Professional',
        last_message: msg.message,
        time: msg.created_at,
        unread: 0,
        is_read: msg.is_read,
        id: msg.id,
      };
    }
  });

  return Object.values(chatMap).sort((a, b) => b.id - a.id);
};

export const getChatHistory = (userId1, userId2) => {
  return MOCK_MESSAGES.filter(
    (m) =>
      (m.sender_id === userId1 && m.receiver_id === userId2) ||
      (m.sender_id === userId2 && m.receiver_id === userId1)
  ).sort((a, b) => a.id - b.id);
};

export const generateUserId = (roleName) => {
  const prefix = (roleName || 'USR').substring(0, 3).toUpperCase();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${random}`;
};

export const generateReferralCode = (name) => {
  const cleanName = (name || 'USER').replace(/[^A-Za-z]/g, '').toUpperCase();
  const prefix = cleanName.substring(0, 4) || 'USER';
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${random}`;
};

