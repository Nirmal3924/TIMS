const { Sequelize, DataTypes } = require('sequelize');

const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:qwer@localhost:5432/company';
const sequelize = new Sequelize(dbUrl, {
  dialect: 'postgres',
  logging: false,
  define: {
    timestamps: true,
    underscored: false,
  },
});

const originalDefine = sequelize.define.bind(sequelize);
sequelize.define = function (modelName, attributes, options) {
  const mergedAttributes = {
    ...attributes,
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
    },
  };
  return originalDefine(modelName, mergedAttributes, options);
};

module.exports = { sequelize, DataTypes };
