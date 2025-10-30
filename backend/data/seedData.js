const mongoose = require('mongoose');
const Scheme = require('../models/Scheme');
const Category = require('../models/Category');
require('dotenv').config();

// Sample categories data
const categories = [
  {
    name: 'Education',
    description: 'Educational scholarships, fee assistance, and learning support schemes',
    icon: 'fas fa-graduation-cap',
    color: '#28a745'
  },
  {
    name: 'Healthcare',
    description: 'Medical insurance, health services, and wellness programs',
    icon: 'fas fa-heartbeat',
    color: '#dc3545'
  },
  {
    name: 'Agriculture',
    description: 'Farming support, crop insurance, and agricultural development schemes',
    icon: 'fas fa-seedling',
    color: '#198754'
  },
  {
    name: 'Employment',
    description: 'Job creation, skill development, and employment guarantee programs',
    icon: 'fas fa-briefcase',
    color: '#fd7e14'
  },
  {
    name: 'Housing',
    description: 'Affordable housing, home loans, and shelter schemes',
    icon: 'fas fa-home',
    color: '#6f42c1'
  },
  {
    name: 'Social Welfare',
    description: 'Social security, pension schemes, and welfare programs',
    icon: 'fas fa-users',
    color: '#20c997'
  },
  {
    name: 'Women & Child Development',
    description: 'Women empowerment, child welfare, and development programs',
    icon: 'fas fa-female',
    color: '#e83e8c'
  },
  {
    name: 'Financial Inclusion',
    description: 'Banking services, financial literacy, and inclusion programs',
    icon: 'fas fa-coins',
    color: '#ffc107'
  }
];

// Sample schemes data
const schemes = [
  {
    title: 'Pradhan Mantri Jan Dhan Yojana (PMJDY)',
    description: 'A financial inclusion scheme that aims to provide affordable access to financial services such as banking, savings & deposit accounts, remittance, credit, insurance, pension in a comprehensive manner with zero balance bank account.',
    shortDescription: 'Financial inclusion scheme providing zero balance bank accounts with insurance and pension benefits.',
    category: 'Financial Inclusion',
    type: 'Central',
    eligibility: {
      ageRange: { min: 10, max: 100 },
      gender: 'All',
      incomeLimit: null,
      education: 'Any',
      employment: 'Any',
      socialCategory: ['All'],
      specialConditions: ['Must be an Indian citizen', 'Should not have any existing bank account']
    },
    benefits: {
      financialAssistance: {
        amount: 200000,
        currency: 'INR',
        frequency: 'One-time'
      },
      nonFinancialBenefits: [
        'Zero balance savings account',
        'RuPay debit card',
        'Accidental insurance cover of Rs. 2 lakh',
        'Life insurance cover of Rs. 30,000',
        'Overdraft facility up to Rs. 10,000'
      ],
      description: 'Comprehensive financial services package for financial inclusion'
    },
    applicationProcess: {
      howToApply: 'Visit nearest bank branch with required documents and fill the account opening form',
      requiredDocuments: [
        'Aadhaar Card',
        'Voter ID Card',
        'Driving License',
        'PAN Card',
        'Passport (any one identity proof)',
        'Passport size photograph'
      ],
      applicationFee: { amount: 0, currency: 'INR' },
      processingTime: 'Same day',
      onlinePortal: {
        available: true,
        url: 'https://www.pmjdy.gov.in/'
      }
    },
    contactInfo: {
      department: 'Department of Financial Services, Ministry of Finance',
      phone: '1800-11-0001',
      email: 'pmjdy@gov.in',
      website: 'https://www.pmjdy.gov.in/',
      address: 'Jeevan Bharati Building, Connaught Circus, New Delhi'
    },
    status: 'Active',
    launchDate: new Date('2014-08-28'),
    tags: ['banking', 'financial inclusion', 'insurance', 'zero balance account'],
    featured: true,
    viewCount: 15420
  },
  {
    title: 'Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (AB-PMJAY)',
    description: 'World\'s largest health insurance scheme providing health cover of Rs. 5 lakh per family per year for secondary and tertiary care hospitalization. It covers over 10.74 crore poor and vulnerable families.',
    shortDescription: 'Health insurance scheme providing Rs. 5 lakh coverage per family for hospitalization.',
    category: 'Healthcare',
    type: 'Central',
    eligibility: {
      ageRange: { min: 0, max: 100 },
      gender: 'All',
      incomeLimit: null,
      education: 'Any',
      employment: 'Any',
      socialCategory: ['All'],
      specialConditions: [
        'Family should be listed in SECC 2011 database',
        'Should belong to eligible category as per deprivation criteria'
      ]
    },
    benefits: {
      financialAssistance: {
        amount: 500000,
        currency: 'INR',
        frequency: 'Yearly'
      },
      nonFinancialBenefits: [
        'Cashless treatment at empanelled hospitals',
        'Coverage for pre and post hospitalization expenses',
        'No cap on family size and age',
        'Coverage for pre-existing conditions'
      ],
      description: 'Comprehensive health insurance coverage for secondary and tertiary healthcare'
    },
    applicationProcess: {
      howToApply: 'Check eligibility online and get Ayushman Card from nearest Common Service Center',
      requiredDocuments: [
        'Aadhaar Card of all family members',
        'Ration Card',
        'Mobile Number',
        'SECC 2011 Database verification'
      ],
      applicationFee: { amount: 0, currency: 'INR' },
      processingTime: '1-2 days',
      onlinePortal: {
        available: true,
        url: 'https://pmjay.gov.in/'
      }
    },
    contactInfo: {
      department: 'National Health Authority',
      phone: '14555',
      email: 'support@pmjay.gov.in',
      website: 'https://pmjay.gov.in/',
      address: '3rd, 7th & 9th Floor, Tower-l, Jeevan Bharati Building, Connaught Place, New Delhi'
    },
    status: 'Active',
    launchDate: new Date('2018-09-23'),
    tags: ['health insurance', 'hospitalization', 'cashless treatment', 'ayushman bharat'],
    featured: true,
    viewCount: 23850
  },
  {
    title: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    description: 'Income support scheme for farmers providing Rs. 6,000 per year in three equal installments directly to bank accounts of eligible farmer families having cultivable land.',
    shortDescription: 'Income support scheme providing Rs. 6,000 annual financial assistance to farmers.',
    category: 'Agriculture',
    type: 'Central',
    eligibility: {
      ageRange: { min: 18, max: 100 },
      gender: 'All',
      incomeLimit: null,
      education: 'Any',
      employment: 'Farmer',
      socialCategory: ['All'],
      specialConditions: [
        'Should be a cultivator with cultivable land',
        'Land records should be in applicant name',
        'Institutional landholders are excluded'
      ]
    },
    benefits: {
      financialAssistance: {
        amount: 6000,
        currency: 'INR',
        frequency: 'Yearly'
      },
      nonFinancialBenefits: [
        'Direct benefit transfer to bank account',
        'No intermediaries required',
        'Three equal installments of Rs. 2,000 each'
      ],
      description: 'Financial assistance to supplement income of farmer families'
    },
    applicationProcess: {
      howToApply: 'Apply online through PM-KISAN portal or visit nearest Common Service Center',
      requiredDocuments: [
        'Aadhaar Card',
        'Bank Account Details',
        'Land Records (Khatauni/Khasra)',
        'Citizenship Certificate'
      ],
      applicationFee: { amount: 0, currency: 'INR' },
      processingTime: '15-30 days',
      onlinePortal: {
        available: true,
        url: 'https://pmkisan.gov.in/'
      }
    },
    contactInfo: {
      department: 'Department of Agriculture and Farmers Welfare',
      phone: '155261',
      email: 'pmkisan-ict@gov.in',
      website: 'https://pmkisan.gov.in/',
      address: 'Krishi Bhawan, Dr. Rajendra Prasad Road, New Delhi'
    },
    status: 'Active',
    launchDate: new Date('2019-02-24'),
    tags: ['farmer income support', 'agriculture', 'direct benefit transfer', 'kisan'],
    featured: true,
    viewCount: 18920
  },
  {
    title: 'Beti Bachao Beti Padhao',
    description: 'A nationwide campaign addressing the declining Child Sex Ratio and promoting education of girl children. The scheme focuses on prevention of gender-biased sex selective elimination and ensuring survival, protection and education of the girl child.',
    shortDescription: 'Campaign for girl child survival, protection and education with various benefits.',
    category: 'Women & Child Development',
    type: 'Central',
    eligibility: {
      ageRange: { min: 0, max: 18 },
      gender: 'Female',
      incomeLimit: null,
      education: 'Any',
      employment: 'Any',
      socialCategory: ['All'],
      specialConditions: [
        'Girl child born in participating districts',
        'Regular school attendance for education benefits'
      ]
    },
    benefits: {
      financialAssistance: {
        amount: 100000,
        currency: 'INR',
        frequency: 'One-time'
      },
      nonFinancialBenefits: [
        'Educational scholarships',
        'Health and nutrition support',
        'Skill development programs',
        'Cash incentives for school enrollment and completion'
      ],
      description: 'Comprehensive support for girl child development and education'
    },
    applicationProcess: {
      howToApply: 'Contact Anganwadi worker or school authorities in participating districts',
      requiredDocuments: [
        'Birth Certificate',
        'Aadhaar Card',
        'School Enrollment Certificate',
        'Bank Account Details',
        'Income Certificate'
      ],
      applicationFee: { amount: 0, currency: 'INR' },
      processingTime: '30-45 days',
      onlinePortal: {
        available: false,
        url: null
      }
    },
    contactInfo: {
      department: 'Ministry of Women and Child Development',
      phone: '011-23388612',
      email: 'betibachao.betipadhao@gov.in',
      website: 'https://wcd.nic.in/',
      address: 'Shastri Bhawan, Dr. Rajendra Prasad Road, New Delhi'
    },
    status: 'Active',
    launchDate: new Date('2015-01-22'),
    tags: ['girl child', 'education', 'women empowerment', 'beti bachao'],
    featured: false,
    viewCount: 9340
  },
  {
    title: 'Pradhan Mantri Awas Yojana (Urban)',
    description: 'Housing for All mission providing affordable housing to urban poor with complete mission mode approach. Beneficiaries can avail subsidy on home loans and get pucca houses with basic amenities.',
    shortDescription: 'Affordable housing scheme for urban poor with subsidized home loans and pucca houses.',
    category: 'Housing',
    type: 'Central',
    eligibility: {
      ageRange: { min: 18, max: 70 },
      gender: 'All',
      incomeLimit: 1800000,
      education: 'Any',
      employment: 'Any',
      socialCategory: ['All'],
      specialConditions: [
        'Should not own pucca house anywhere in India',
        'Should be first-time home buyer',
        'Family annual income should be within prescribed limits'
      ]
    },
    benefits: {
      financialAssistance: {
        amount: 267000,
        currency: 'INR',
        frequency: 'One-time'
      },
      nonFinancialBenefits: [
        'Interest subsidy on home loans',
        'Pucca house with basic amenities',
        'Water supply and sanitation facilities',
        'Electricity connection'
      ],
      description: 'Subsidized housing with complete infrastructure facilities'
    },
    applicationProcess: {
      howToApply: 'Apply online through PMAY portal or visit nearest Urban Local Body office',
      requiredDocuments: [
        'Aadhaar Card',
        'Income Certificate',
        'Bank Account Details',
        'Property Documents',
        'Caste Certificate (if applicable)',
        'Passport size photographs'
      ],
      applicationFee: { amount: 25, currency: 'INR' },
      processingTime: '60-90 days',
      onlinePortal: {
        available: true,
        url: 'https://pmaymis.gov.in/'
      }
    },
    contactInfo: {
      department: 'Ministry of Housing and Urban Affairs',
      phone: '011-23061827',
      email: 'pmay-u@gov.in',
      website: 'https://pmaymis.gov.in/',
      address: 'Nirman Bhawan, Maulana Azad Road, New Delhi'
    },
    status: 'Active',
    launchDate: new Date('2015-06-25'),
    tags: ['housing', 'affordable housing', 'home loan subsidy', 'urban development'],
    featured: true,
    viewCount: 14680
  },
  {
    title: 'Chief Minister Yuva Swavalamban Yojana (Gujarat)',
    description: 'Gujarat state scheme providing financial assistance to unemployed youth for self-employment and entrepreneurship development. The scheme offers subsidized loans for starting new businesses.',
    shortDescription: 'Gujarat state scheme for youth self-employment with subsidized business loans.',
    category: 'Employment',
    type: 'State',
    state: 'Gujarat',
    eligibility: {
      ageRange: { min: 18, max: 40 },
      gender: 'All',
      incomeLimit: 300000,
      education: 'Any',
      employment: 'Unemployed',
      socialCategory: ['All'],
      specialConditions: [
        'Should be resident of Gujarat',
        'Should be unemployed or underemployed',
        'Must have viable business plan'
      ]
    },
    benefits: {
      financialAssistance: {
        amount: 2000000,
        currency: 'INR',
        frequency: 'One-time'
      },
      nonFinancialBenefits: [
        'Business development training',
        'Mentorship support',
        'Marketing assistance',
        'Technology support'
      ],
      description: 'Comprehensive entrepreneurship support with financial and technical assistance'
    },
    applicationProcess: {
      howToApply: 'Apply through District Industries Centre or online portal',
      requiredDocuments: [
        'Aadhaar Card',
        'Gujarat Domicile Certificate',
        'Educational Certificates',
        'Income Certificate',
        'Business Plan',
        'Bank Account Details'
      ],
      applicationFee: { amount: 100, currency: 'INR' },
      processingTime: '45-60 days',
      onlinePortal: {
        available: true,
        url: 'https://ic.gujarat.gov.in/'
      }
    },
    contactInfo: {
      department: 'Industries and Mines Department, Gujarat',
      phone: '079-23253541',
      email: 'yuvaswavalamban@gujarat.gov.in',
      website: 'https://ic.gujarat.gov.in/',
      address: 'Udyog Bhavan, Sector 11, Gandhinagar, Gujarat'
    },
    status: 'Active',
    launchDate: new Date('2020-03-15'),
    tags: ['youth employment', 'self employment', 'entrepreneurship', 'gujarat scheme'],
    featured: false,
    viewCount: 5240
  }
];

// Connect to database and seed data
async function seedDatabase() {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/government_scheme_portal';
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Category.deleteMany({});
    await Scheme.deleteMany({});
    console.log('🗑️ Cleared existing data');

    // Insert categories
    const insertedCategories = await Category.insertMany(categories);
    console.log(`✅ Inserted ${insertedCategories.length} categories`);

    // Insert schemes
    const insertedSchemes = await Scheme.insertMany(schemes);
    console.log(`✅ Inserted ${insertedSchemes.length} schemes`);

    // Update category scheme counts
    for (const category of insertedCategories) {
      await category.updateSchemeCount();
    }
    console.log('✅ Updated category scheme counts');

    console.log('\n🎉 Database seeded successfully!');
    console.log('📊 Summary:');
    console.log(`   Categories: ${insertedCategories.length}`);
    console.log(`   Schemes: ${insertedSchemes.length}`);
    console.log(`   Central Schemes: ${schemes.filter(s => s.type === 'Central').length}`);
    console.log(`   State Schemes: ${schemes.filter(s => s.type === 'State').length}`);

    process.exit(0);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, categories, schemes };