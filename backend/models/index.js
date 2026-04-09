const mongoose = require('mongoose');

// User Model
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'user'],
    default: 'user'
  },
  email: {
    type: String,
    required: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

// Enterprise Model
const enterpriseSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  industry: {
    type: String,
    required: true
  },
  riskScore: {
    type: Number,
    required: true
  },
  riskLevel: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    required: true
  },
  riskTrend: {
    type: String,
    enum: ['Rising', 'Stable', 'Declining'],
    required: true
  },
  creditRisk: {
    type: Number,
    required: true
  },
  marketRisk: {
    type: Number,
    required: true
  },
  operationalRisk: {
    type: Number,
    required: true
  },
  complianceRisk: {
    type: Number,
    required: true
  },
  brandRisk: {
    type: Number,
    required: true
  },
  employeeCount: {
    type: Number
  },
  revenue: {
    type: Number
  },
  profit: {
    type: Number
  },
  assets: {
    type: Number
  },
  liabilities: {
    type: Number
  },
  alertCount: {
    type: Number
  },
  newsCount: {
    type: Number
  },
  lastUpdate: {
    type: String
  },
  source: {
    type: String
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
});

// SubjectProfile Model
const subjectProfileSchema = new mongoose.Schema({
  profileId: {
    type: String,
    required: true,
    unique: true
  },
  subjectId: {
    type: String,
    required: true
  },
  subjectType: {
    type: String,
    enum: ['Enterprise', 'Person'],
    required: true
  },
  riskScore: {
    type: Number,
    required: true
  },
  riskLevel: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    required: true
  },
  riskTrend: {
    type: String,
    enum: ['Rising', 'Stable', 'Declining'],
    required: true
  },
  confidence: {
    type: Number,
    required: true
  },
  dimensions: {
    creditRisk: {
      type: Number,
      required: true
    },
    marketRisk: {
      type: Number,
      required: true
    },
    operationalRisk: {
      type: Number,
      required: true
    },
    complianceRisk: {
      type: Number,
      required: true
    },
    brandRisk: {
      type: Number,
      required: true
    }
  },
  decisionAdvice: {
    creditGranting: {
      type: String,
      enum: ['Approve', 'Cautious', 'Reject'],
      required: true
    },
    postLoanManagement: {
      type: String,
      enum: ['Normal', 'Watchlist', 'EarlyRepayment'],
      required: true
    },
    complianceReview: {
      type: Boolean,
      required: true
    }
  },
  summary: {
    type: String,
    required: true
  },
  lastUpdated: {
    type: String,
    required: true
  }
});

// AlertItem Model
const alertItemSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  timestamp: {
    type: String,
    required: true
  },
  subjectName: {
    type: String,
    required: true
  },
  triggerEvent: {
    type: String,
    required: true
  },
  riskLevel: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    required: true
  },
  trendChange: {
    type: String,
    enum: ['Up', 'Down', 'Flat'],
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Resolved'],
    default: 'Pending'
  },
  suggestion: {
    type: String
  }
});

// ReportData Model
const reportDataSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  generatedAt: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  }
});

// Export models
const User = mongoose.model('User', userSchema);
const Enterprise = mongoose.model('Enterprise', enterpriseSchema);
const SubjectProfile = mongoose.model('SubjectProfile', subjectProfileSchema);
const AlertItem = mongoose.model('AlertItem', alertItemSchema);
const ReportData = mongoose.model('ReportData', reportDataSchema);

module.exports = {
  User,
  Enterprise,
  SubjectProfile,
  AlertItem,
  ReportData
};