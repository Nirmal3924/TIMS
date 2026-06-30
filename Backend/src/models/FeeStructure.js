const { sequelize, DataTypes } = require('./sequelize');

const FeeStructure = sequelize.define('FeeStructure', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  courseId: { type: DataTypes.UUID, allowNull: false, unique: true, field: 'course_id' },
  totalFee: { type: DataTypes.FLOAT, allowNull: false, field: 'total_fee' },
  registrationFee: { type: DataTypes.FLOAT, allowNull: false, field: 'registration_fee' },
  installmentAllowed: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'installment_allowed' },
  numberOfInstallments: { type: DataTypes.INTEGER, defaultValue: 3, field: 'number_of_installments' }
}, { tableName: 'fee_structures' });

module.exports = FeeStructure;
