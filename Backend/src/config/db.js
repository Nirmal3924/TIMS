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
  // Verify database connection instead of altering schema
  await sequelize.authenticate();

  // Create study_materials table if it doesn't exist
  const dialect = sequelize.options.dialect || 'postgresql';
  if (dialect === 'sqlite') {
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS "study_materials" (
        "id" TEXT PRIMARY KEY,
        "title" TEXT NOT NULL,
        "description" TEXT NULL,
        "file_url" TEXT NOT NULL,
        "file_name" TEXT NOT NULL,
        "file_size" INTEGER NULL,
        "mime_type" TEXT NULL,
        "trainer_id" TEXT NOT NULL,
        "batch_id" TEXT NULL,
        "created_at" DATETIME DEFAULT CURRENT_TIMESTAMP,
        "updated_at" DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } else {
    // Ensure uuid-ossp extension is enabled or gen_random_uuid() is supported
    try {
      await sequelize.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
    } catch (e) {
      console.warn("Could not enable uuid-ossp extension:", e.message);
    }
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS "study_materials" (
        "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        "title" VARCHAR(255) NOT NULL,
        "description" TEXT NULL,
        "file_url" VARCHAR(255) NOT NULL,
        "file_name" VARCHAR(255) NOT NULL,
        "file_size" INTEGER NULL,
        "mime_type" VARCHAR(255) NULL,
        "trainer_id" TEXT NOT NULL REFERENCES "trainers"("id") ON DELETE CASCADE,
        "batch_id" TEXT NULL REFERENCES "batches"("id") ON DELETE CASCADE,
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  lastSyncResult = {
    connected: true,
    syncedAt: new Date().toISOString(),
    provider: dialect,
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

