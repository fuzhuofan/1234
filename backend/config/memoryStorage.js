// In-memory storage for demonstration purposes
const storage = {
  users: [],
  enterprises: [],
  subjectProfiles: [],
  alerts: [],
  reports: []
};

// Helper functions for CRUD operations
const memoryStorage = {
  // User operations
  getUserByUsername: (username) => {
    return storage.users.find(user => user.username === username);
  },
  getUserById: (id) => {
    return storage.users.find(user => user.id === id);
  },
  createUser: (user) => {
    storage.users.push(user);
    return user;
  },
  getAllUsers: () => {
    return storage.users;
  },
  deleteUser: (id) => {
    const index = storage.users.findIndex(user => user.id === id);
    if (index !== -1) {
      storage.users.splice(index, 1);
      return true;
    }
    return false;
  },

  // Enterprise operations
  getAllEnterprises: () => {
    return storage.enterprises;
  },
  createEnterprise: (enterprise) => {
    storage.enterprises.push(enterprise);
    return enterprise;
  },
  updateEnterprise: (id, enterprise) => {
    const index = storage.enterprises.findIndex(e => e.id === id);
    if (index !== -1) {
      storage.enterprises[index] = enterprise;
      return enterprise;
    }
    return null;
  },
  deleteAllEnterprises: () => {
    storage.enterprises = [];
  },
  findEnterprises: (query) => {
    if (!query) return storage.enterprises;
    
    const lowerQuery = query.toLowerCase();
    return storage.enterprises.filter(item => 
      item.name.toLowerCase().includes(lowerQuery) || 
      item.id.toLowerCase().includes(lowerQuery) ||
      item.industry.toLowerCase().includes(lowerQuery)
    );
  },
  getHighRiskEnterprises: () => {
    return storage.enterprises.filter(item => item.riskLevel === 'High').sort((a, b) => b.riskScore - a.riskScore);
  },

  // SubjectProfile operations
  createSubjectProfile: (profile) => {
    storage.subjectProfiles.push(profile);
    return profile;
  },
  getAllSubjectProfiles: () => {
    return storage.subjectProfiles;
  },

  // Alert operations
  createAlert: (alert) => {
    storage.alerts.push(alert);
    return alert;
  },
  getAllAlerts: () => {
    return storage.alerts;
  },
  updateAlert: (id, update) => {
    const index = storage.alerts.findIndex(alert => alert.id === id);
    if (index !== -1) {
      storage.alerts[index] = { ...storage.alerts[index], ...update };
      return storage.alerts[index];
    }
    return null;
  },
  deleteAlert: (id) => {
    const index = storage.alerts.findIndex(alert => alert.id === id);
    if (index !== -1) {
      storage.alerts.splice(index, 1);
      return true;
    }
    return false;
  },

  // Report operations
  createReport: (report) => {
    storage.reports.push(report);
    return report;
  },
  getAllReports: () => {
    return storage.reports;
  }
};

module.exports = memoryStorage;