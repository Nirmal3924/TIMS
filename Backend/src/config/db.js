const { sequelize } = require('../models');
const { PrismaShim, Prisma } = require('./prisma-shim');

let prisma;
let lastSyncResult = null;

const getPrisma = () => {
  if (!prisma) {
    prisma = new PrismaShim();
  }
  return prisma;
};

const syncDatabase = async () => {
  // Synchronize database schemas, avoiding alter: true for SQLite
  const isSqlite = sequelize.options.dialect === 'sqlite';
  await sequelize.sync({ alter: !isSqlite });

  lastSyncResult = {
    connected: true,
    syncedAt: new Date().toISOString(),
    provider: 'postgresql',
  };

  return lastSyncResult;
};

const getDatabaseStatus = async () => {
  try {
    await sequelize.authenticate();

    return {
      status: 'connected',
      ...lastSyncResult,
      checkedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      status: 'disconnected',
      connected: false,
      message: error.message,
      checkedAt: new Date().toISOString(),
    };
  }
};

const disconnectDatabase = async () => {
  if (prisma) {
    await sequelize.close();
    prisma = null;
    lastSyncResult = null;
  }
};

const Role = {
  ADMIN: 'ADMIN',
  TRAINER: 'TRAINER',
  STUDENT: 'STUDENT',
};

const AttendanceStatus = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  LATE: 'LATE',
  EXCUSED: 'EXCUSED',
};

const FeeStatus = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  OVERDUE: 'OVERDUE',
  PARTIAL: 'PARTIAL',
};

const ProjectStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  EVALUATED: 'EVALUATED',
};

const CertificateStatus = {
  PENDING: 'PENDING',
  ISSUED: 'ISSUED',
  REVOKED: 'REVOKED',
};

module.exports = {
  getPrisma,
  syncDatabase,
  getDatabaseStatus,
  disconnectDatabase,
  Prisma,
  Role,
  AttendanceStatus,
  FeeStatus,
  ProjectStatus,
  CertificateStatus,
};

