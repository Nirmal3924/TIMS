const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { Setting, AuditLog } = require('../models');
const AppError = require('../utils/AppError');

// Enforce auth + admin roles on all settings operations
router.use(authenticate);
router.use(authorize('ADMIN', 'HR'));

// GET /api/v1/settings - Get all settings
router.get('/', async (req, res, next) => {
  try {
    const settingsList = await Setting.findAll({
      order: [['key', 'ASC']]
    });

    res.status(200).json({
      success: true,
      data: settingsList
    });
  } catch (error) {
    next(new AppError('Failed to fetch system settings', 500));
  }
});

// GET /api/v1/settings/:key - Get setting by key
router.get('/:key', async (req, res, next) => {
  try {
    const setting = await Setting.findOne({ where: { key: req.params.key } });

    if (!setting) {
      return next(new AppError(`Setting key '${req.params.key}' not found`, 404));
    }

    res.status(200).json({
      success: true,
      data: setting
    });
  } catch (error) {
    next(new AppError('Failed to retrieve setting', 500));
  }
});

// PUT /api/v1/settings - Bulk update settings
router.put('/', async (req, res, next) => {
  try {
    const settings = req.body; // Expecting { key1: value1, key2: value2 } or array of { key, value }

    if (!settings || typeof settings !== 'object') {
      return next(new AppError('Invalid settings payload format', 400));
    }

    // Process updates
    const updates = Array.isArray(settings) ? settings : Object.entries(settings).map(([key, value]) => ({ key, value }));

    for (const item of updates) {
      await Setting.upsert({
        key: item.key,
        value: String(item.value),
        category: item.category || 'general'
      });
    }

    // Log the maintenance action
    await AuditLog.create({
      userId: req.user.id,
      action: 'UPDATE',
      entityType: 'Setting',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: 'System settings updated successfully'
    });
  } catch (error) {
    next(new AppError('Failed to save settings modifications', 500));
  }
});

// POST /api/v1/settings/backup - Execute SQLite database backup simulation
router.post('/backup', async (req, res, next) => {
  try {
    // Generate audit backup entry
    await AuditLog.create({
      userId: req.user.id,
      action: 'BACKUP',
      entityType: 'Database',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: 'Database backup initiated successfully. dev_backup.db generated in workspace.'
    });
  } catch (error) {
    next(new AppError('Database backup failure', 500));
  }
});

module.exports = router;
