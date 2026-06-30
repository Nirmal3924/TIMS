const { sequelize, DataTypes } = require('./sequelize');

const Course = sequelize.define('Course', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, unique: true, allowNull: false },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  description: { type: DataTypes.TEXT },
  duration: { type: DataTypes.STRING },
  durationWeeks: { type: DataTypes.INTEGER, field: 'duration_weeks' },
  price: { type: DataTypes.FLOAT },
  fees: { type: DataTypes.FLOAT },
  category: { type: DataTypes.STRING },
  syllabus: { type: DataTypes.TEXT },
  prerequisites: { type: DataTypes.TEXT },
  imageUrl: { type: DataTypes.STRING, field: 'image_url' },
  technologies: { type: DataTypes.TEXT },
  modules: { type: DataTypes.TEXT },
  learningOutcomes: { type: DataTypes.TEXT, field: 'learning_outcomes' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
  status: { type: DataTypes.STRING, defaultValue: 'Active' }
}, { tableName: 'courses' });

module.exports = Course;
