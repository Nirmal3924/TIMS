const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { StudyMaterial, Trainer, Student, Batch } = require('../models');
const upload = require('../config/multer.materials.config');
const AppError = require('../utils/AppError');

// Authenticated gateway
router.use(authenticate);

// ============================================
// READ OPERATIONS
// ============================================

// GET /api/v1/study-materials - Fetch all study materials depending on role
router.get('/', async (req, res, next) => {
  try {
    const { role, id: userId } = req.user;
    let whereClause = {};

    if (role === 'TRAINER') {
      const trainer = await Trainer.findOne({ where: { userId } });
      if (!trainer) {
        return next(new AppError('Trainer profile not found', 404));
      }
      whereClause.trainerId = trainer.id;
    } else if (role === 'STUDENT') {
      const student = await Student.findOne({ where: { userId } });
      if (!student) {
        return next(new AppError('Student profile not found', 404));
      }

      // Find batches student is enrolled in
      const enrollments = await student.getEnrollments({
        where: { status: 'Active' },
        attributes: ['batchId']
      });
      const batchIds = enrollments.map(e => e.batchId).filter(Boolean);

      if (batchIds.length === 0) {
        return res.status(200).json({
          success: true,
          data: []
        });
      }

      whereClause.batchId = batchIds;
    }

    const materials = await StudyMaterial.findAll({
      where: whereClause,
      include: [
        { model: Batch, as: 'batch', attributes: ['name', 'batchCode'] },
        { model: Trainer, as: 'trainer', attributes: ['fullName', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: materials
    });
  } catch (error) {
    next(new AppError('Failed to fetch study materials: ' + error.message, 500));
  }
});

// ============================================
// WRITE & UPDATE OPERATIONS
// ============================================

// POST /api/v1/study-materials - Upload new study material
router.post('/', authorize('ADMIN', 'TRAINER', 'HR'), upload.single('file'), async (req, res, next) => {
  try {
    const { title, description, batchId } = req.body;

    if (!title) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return next(new AppError('Title is required', 400));
    }

    if (!req.file) {
      return next(new AppError('Please select a file to upload', 400));
    }

    // Resolve trainer id from request user
    let trainerId = null;
    if (req.user.role === 'TRAINER') {
      const trainer = await Trainer.findOne({ where: { userId: req.user.id } });
      if (!trainer) {
        if (req.file && fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        return next(new AppError('Trainer profile not found', 404));
      }
      trainerId = trainer.id;
    } else {
      // Admin/HR: get trainer associated with the batch
      if (batchId) {
        const batch = await Batch.findByPk(batchId);
        trainerId = batch?.trainerId;
      }
      if (!trainerId) {
        // Fallback trainer
        const fallback = await Trainer.findOne();
        trainerId = fallback?.id;
      }
      if (!trainerId) {
        if (req.file && fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        return next(new AppError('A trainer must be associated with the upload', 400));
      }
    }

    const fileUrl = `/uploads/materials/${req.file.filename}`;

    const material = await StudyMaterial.create({
      title,
      description,
      fileUrl,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      trainerId,
      batchId: batchId || null
    });

    res.status(201).json({
      success: true,
      message: 'Study material uploaded successfully',
      data: material
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(new AppError('Upload failed: ' + error.message, 500));
  }
});

// DELETE /api/v1/study-materials/:id - Delete study material
router.delete('/:id', authorize('ADMIN', 'TRAINER', 'HR'), async (req, res, next) => {
  try {
    const material = await StudyMaterial.findByPk(req.params.id);
    if (!material) {
      return next(new AppError('Study material not found', 404));
    }

    // Authorization checks
    if (req.user.role === 'TRAINER') {
      const trainer = await Trainer.findOne({ where: { userId: req.user.id } });
      if (!trainer || material.trainerId !== trainer.id) {
        return next(new AppError('You are not authorized to delete this study material', 403));
      }
    }

    // Delete file from disk
    const filePath = path.join(__dirname, '../..', material.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await material.destroy();

    res.status(200).json({
      success: true,
      message: 'Study material deleted successfully'
    });
  } catch (error) {
    next(new AppError('Deletion failed: ' + error.message, 500));
  }
});

module.exports = router;
