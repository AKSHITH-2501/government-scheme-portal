const mongoose = require('mongoose');

const schemeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  shortDescription: {
    type: String,
    required: true,
    maxlength: 300
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Education',
      'Healthcare',
      'Agriculture',
      'Employment',
      'Housing',
      'Social Welfare',
      'Women & Child Development',
      'Senior Citizens',
      'Disability',
      'Financial Inclusion',
      'Digital India',
      'Environment',
      'Rural Development',
      'Urban Development',
      'Skills & Training',
      'Business & Entrepreneurship'
    ]
  },
  type: {
    type: String,
    required: true,
    enum: ['Central', 'State']
  },
  state: {
    type: String,
    required: function() {
      return this.type === 'State';
    },
    enum: [
      'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
      'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
      'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
      'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim',
      'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
      'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh',
      'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep', 'Puducherry',
      'Andaman and Nicobar Islands'
    ]
  },
  eligibility: {
    ageRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 100 }
    },
    gender: {
      type: String,
      enum: ['All', 'Male', 'Female', 'Transgender'],
      default: 'All'
    },
    incomeLimit: {
      type: Number, // Annual income limit in INR
      default: null
    },
    education: {
      type: String,
      enum: ['Any', 'Illiterate', 'Primary', 'Secondary', 'Higher Secondary', 'Graduate', 'Post Graduate'],
      default: 'Any'
    },
    employment: {
      type: String,
      enum: ['Any', 'Unemployed', 'Self Employed', 'Salaried', 'Farmer', 'Daily Wage Worker'],
      default: 'Any'
    },
    socialCategory: {
      type: [String],
      enum: ['All', 'General', 'SC', 'ST', 'OBC', 'EWS', 'Minority'],
      default: ['All']
    },
    specialConditions: [String] // Additional eligibility conditions
  },
  benefits: {
    financialAssistance: {
      amount: Number,
      currency: { type: String, default: 'INR' },
      frequency: {
        type: String,
        enum: ['One-time', 'Monthly', 'Yearly', 'As needed']
      }
    },
    nonFinancialBenefits: [String], // Array of non-financial benefits
    description: String
  },
  applicationProcess: {
    howToApply: String,
    requiredDocuments: [String],
    applicationFee: {
      amount: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' }
    },
    processingTime: String, // e.g., "30 days", "2-3 months"
    onlinePortal: {
      available: { type: Boolean, default: false },
      url: String
    }
  },
  contactInfo: {
    department: String,
    phone: String,
    email: String,
    address: String,
    website: String
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Under Review', 'Discontinued'],
    default: 'Active'
  },
  launchDate: {
    type: Date,
    default: null
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  tags: [String], // For better searchability
  featured: {
    type: Boolean,
    default: false
  },
  viewCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  collection: 'schemes'
});

// Create indexes for better search performance
schemeSchema.index({ title: 'text', description: 'text', tags: 'text' });
schemeSchema.index({ category: 1, type: 1 });
schemeSchema.index({ state: 1 });
schemeSchema.index({ status: 1 });
schemeSchema.index({ featured: -1, createdAt: -1 });

// Virtual for scheme URL slug
schemeSchema.virtual('slug').get(function() {
  return this.title.toLowerCase().replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-');
});

// Method to increment view count
schemeSchema.methods.incrementViews = function() {
  this.viewCount += 1;
  return this.save();
};

// Static method to search schemes
schemeSchema.statics.searchSchemes = function(query, filters = {}) {
  const searchCriteria = { status: 'Active', ...filters };
  
  if (query) {
    searchCriteria.$text = { $search: query };
  }
  
  return this.find(searchCriteria).sort({ score: { $meta: 'textScore' }, featured: -1, createdAt: -1 });
};

module.exports = mongoose.model('Scheme', schemeSchema);