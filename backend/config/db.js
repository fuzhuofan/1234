// No MongoDB connection needed for in-memory storage
const connectDB = async () => {
  console.log('Using in-memory storage');
};

module.exports = connectDB;