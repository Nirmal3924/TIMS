const studyMaterialRepository = require('../repositories/studyMaterial.repository');
const notificationService = require('./notification.service');
const AppError = require('../utils/AppError');
const { sequelize, Batch, Trainer, Student, StudyMaterialFile } = require('../models');

class StudyMaterialService {
  // Helpers to resolve IDs
  async _resolveTrainerProfileId(userId) {
    const trainer = await Trainer.findOne({ where: { userId } });
    if (!trainer) throw new AppError('Trainer profile not found', 404);
    return trainer.id;
  }

  async _resolveStudentProfileId(userId) {
    const student = await Student.findOne({ where: { userId } });
    if (!student) throw new AppError('Student profile not found', 404);
    return student.id;
  }

  async _verifyTrainerBatchAccess(trainerProfileId, batchId) {
    const batch = await Batch.findByPk(batchId);
    if (!batch) throw new AppError('Batch not found', 404);
    if (batch.trainerId !== trainerProfileId) {
      throw new AppError('Access denied: You are not assigned to this batch', 403);
    }
    return batch;
  }

  // ============================================
  // STUDY MATERIAL SERVICES
  // ============================================

  async createMaterial(user, body, files = []) {
    const transaction = await sequelize.transaction();
    try {
      let trainerProfileId = null;
      let courseId = body.courseId;

      if (user.role === 'TRAINER') {
        trainerProfileId = await this._resolveTrainerProfileId(user.id);
        const batch = await this._verifyTrainerBatchAccess(trainerProfileId, body.batchId);
        courseId = batch.courseId; // Always match course associated with the batch
      } else if (user.role === 'ADMIN') {
        const batch = await Batch.findByPk(body.batchId);
        if (!batch) throw new AppError('Batch not found', 404);
        trainerProfileId = batch.trainerId;
        courseId = batch.courseId;
        if (!trainerProfileId) {
          throw new AppError('A trainer must be assigned to this batch first', 400);
        }
      } else {
        throw new AppError('Permission denied', 403);
      }

      const fileData = files.map(file => ({
        fileName: file.originalname,
        fileUrl: `/uploads/study-materials/${file.filename}`,
        fileType: file.mimetype,
        fileSize: file.size
      }));

      const materialData = {
        title: body.title,
        description: body.description,
        topic: body.topic,
        batchId: body.batchId,
        courseId,
        trainerId: trainerProfileId,
        status: body.status || 'Draft',
        visibility: body.visibility || 'Batch'
      };

      const material = await studyMaterialRepository.createMaterial(materialData, fileData, transaction);
      await transaction.commit();

      if (material.status === 'Published') {
        // Trigger notification
        this._notifyStudents(material.id, 'New Study Material Available', `A new study material "${material.title}" has been published.`);
      }

      return { success: true, message: 'Study material created successfully', data: material };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async listMaterials(user, query) {
    const filters = {};
    const pagination = { page: Number(query.page) || 1, limit: Number(query.limit) || 10 };
    const sort = { sortBy: query.sortBy || 'createdAt', sortOrder: query.sortOrder || 'DESC' };

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      const batchIds = await studyMaterialRepository.findTrainerBatchIds(trainerProfileId);
      filters.batchId = batchIds;
    } else if (user.role === 'STUDENT') {
      const studentProfileId = await this._resolveStudentProfileId(user.id);
      const batchIds = await studyMaterialRepository.findStudentEnrolledBatchIds(studentProfileId);
      filters.batchId = batchIds;
      filters.status = 'Published'; // Students only see published materials
    } else if (user.role === 'HR' || user.role === 'ADMIN') {
      if (query.batchId) filters.batchId = query.batchId;
      if (query.courseId) filters.courseId = query.courseId;
      if (query.status) filters.status = query.status;
    }

    if (query.search) filters.search = query.search;

    const result = await studyMaterialRepository.findAllMaterials(filters, pagination, sort);
    return { success: true, ...result };
  }

  async getMaterial(user, id) {
    const material = await studyMaterialRepository.findMaterialById(id);
    if (!material) throw new AppError('Study material not found', 404);

    // Access check
    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (material.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    } else if (user.role === 'STUDENT') {
      const studentProfileId = await this._resolveStudentProfileId(user.id);
      const enrolledBatches = await studyMaterialRepository.findStudentEnrolledBatchIds(studentProfileId);
      if (!enrolledBatches.includes(material.batchId)) {
        throw new AppError('Access denied: You are not enrolled in this batch', 403);
      }
      if (material.status !== 'Published') {
        throw new AppError('Study material is not available', 403);
      }
    }

    return { success: true, data: material };
  }

  async updateMaterial(user, id, body, files = []) {
    const transaction = await sequelize.transaction();
    try {
      const material = await studyMaterialRepository.findMaterialById(id, { transaction });
      if (!material) throw new AppError('Study material not found', 404);

      if (user.role === 'TRAINER') {
        const trainerProfileId = await this._resolveTrainerProfileId(user.id);
        if (material.trainerId !== trainerProfileId) {
          throw new AppError('Access denied', 403);
        }
      }

      const updateData = {};
      if (body.title) updateData.title = body.title;
      if (body.description) updateData.description = body.description;
      if (body.topic) updateData.topic = body.topic;
      if (body.visibility) updateData.visibility = body.visibility;
      
      if (body.status && body.status !== material.status) {
        updateData.status = body.status;
      }

      const fileData = files.map(file => ({
        fileName: file.originalname,
        fileUrl: `/uploads/study-materials/${file.filename}`,
        fileType: file.mimetype,
        fileSize: file.size
      }));

      const updated = await studyMaterialRepository.updateMaterial(id, updateData, fileData, transaction);
      await transaction.commit();

      if (body.status === 'Published' && material.status !== 'Published') {
        this._notifyStudents(id, 'New Study Material Published', `Material "${updated.title}" has been published.`);
      } else if (updated.status === 'Published') {
        this._notifyStudents(id, 'Study Material Updated', `Material "${updated.title}" has been updated.`);
      }

      return { success: true, message: 'Study material updated successfully', data: updated };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteMaterial(user, id) {
    const material = await studyMaterialRepository.findMaterialById(id);
    if (!material) throw new AppError('Study material not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (material.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    await studyMaterialRepository.deleteMaterial(id);
    return { success: true, message: 'Study material deleted successfully' };
  }

  async publishMaterial(user, id) {
    return this.updateMaterial(user, id, { status: 'Published' });
  }

  async unpublishMaterial(user, id) {
    return this.updateMaterial(user, id, { status: 'Draft' });
  }

  // ============================================
  // STUDENT WORKSPACE TRACKING SERVICES
  // ============================================

  async trackView(user, id) {
    const studentProfileId = await this._resolveStudentProfileId(user.id);
    const material = await studyMaterialRepository.findMaterialById(id);
    if (!material) throw new AppError('Study material not found', 404);

    const enrolledBatches = await studyMaterialRepository.findStudentEnrolledBatchIds(studentProfileId);
    if (!enrolledBatches.includes(material.batchId)) {
      throw new AppError('Access denied', 403);
    }

    await studyMaterialRepository.recordView(id, studentProfileId);
    return { success: true };
  }

  async trackDownload(user, id) {
    const studentProfileId = await this._resolveStudentProfileId(user.id);
    const material = await studyMaterialRepository.findMaterialById(id);
    if (!material) throw new AppError('Study material not found', 404);

    const enrolledBatches = await studyMaterialRepository.findStudentEnrolledBatchIds(studentProfileId);
    if (!enrolledBatches.includes(material.batchId)) {
      throw new AppError('Access denied', 403);
    }

    await studyMaterialRepository.recordDownload(id, studentProfileId);
    return { success: true };
  }

  // ============================================
  // ANALYTICS SERVICES
  // ============================================

  async getMaterialAnalytics(user, id) {
    const material = await studyMaterialRepository.findMaterialById(id);
    if (!material) throw new AppError('Study material not found', 404);

    if (user.role === 'TRAINER') {
      const trainerProfileId = await this._resolveTrainerProfileId(user.id);
      if (material.trainerId !== trainerProfileId) {
        throw new AppError('Access denied', 403);
      }
    }

    const analytics = await studyMaterialRepository.getMaterialAnalytics(id);
    return { success: true, data: analytics };
  }

  async getTrainerOverview(user) {
    const trainerProfileId = await this._resolveTrainerProfileId(user.id);
    const stats = await studyMaterialRepository.getTrainerAnalytics(trainerProfileId);
    return { success: true, data: stats };
  }

  // ============================================
  // UTILITY HELPER FOR NOTIFICATIONS
  // ============================================
  async _notifyStudents(materialId, title, message) {
    try {
      const material = await studyMaterialRepository.findMaterialById(materialId);
      if (!material) return;

      const { Enrollment, Student } = require('../models');
      const enrollments = await Enrollment.findAll({
        where: { batchId: material.batchId, status: 'Active' },
        include: [{ model: Student, as: 'student', attributes: ['userId'] }]
      });

      for (const e of enrollments) {
        if (e.student && e.student.userId) {
          await notificationService.createNotification(
            e.student.userId,
            title,
            message,
            'STUDY_MATERIAL_PUBLISHED',
            `/student/study-material`,
            { materialId }
          );
        }
      }
    } catch (e) {
      console.error('Error generating notification for study material:', e.message);
    }
  }
}

module.exports = new StudyMaterialService();
