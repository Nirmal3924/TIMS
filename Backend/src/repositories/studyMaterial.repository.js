const { 
  StudyMaterial, 
  StudyMaterialFile, 
  MaterialView, 
  MaterialDownload,
  Batch,
  Course,
  Trainer,
  Student,
  Enrollment
} = require('../models');
const { Op, fn, col } = require('sequelize');

class StudyMaterialRepository {
  // RBAC resolution
  async findTrainerBatchIds(trainerProfileId) {
    const batches = await Batch.findAll({
      where: { trainerId: trainerProfileId },
      attributes: ['id']
    });
    return batches.map(b => b.id);
  }

  async findStudentEnrolledBatchIds(studentProfileId) {
    const enrollments = await Enrollment.findAll({
      where: { studentId: studentProfileId, status: 'Active' },
      attributes: ['batchId']
    });
    return enrollments.map(e => e.batchId);
  }

  // Material queries
  async createMaterial(data, files = [], transaction) {
    const material = await StudyMaterial.create(data, { transaction });
    if (files.length > 0) {
      const fileRecords = files.map(f => ({
        materialId: material.id,
        fileName: f.fileName,
        fileUrl: f.fileUrl,
        fileType: f.fileType,
        fileSize: f.fileSize
      }));
      await StudyMaterialFile.bulkCreate(fileRecords, { transaction });
    }
    return this.findMaterialById(material.id, { transaction });
  }

  async findAllMaterials(filters, pagination, sort) {
    const { page, limit } = pagination;
    const { sortBy, sortOrder } = sort;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (filters.batchId) {
      if (Array.isArray(filters.batchId)) {
        whereClause.batchId = { [Op.in]: filters.batchId };
      } else {
        whereClause.batchId = filters.batchId;
      }
    }
    if (filters.courseId) whereClause.courseId = filters.courseId;
    if (filters.status) whereClause.status = filters.status;
    if (filters.visibility) whereClause.visibility = filters.visibility;
    
    if (filters.search) {
      whereClause[Op.or] = [
        { title: { [Op.iLike]: `%${filters.search}%` } },
        { topic: { [Op.iLike]: `%${filters.search}%` } }
      ];
    }

    const { count, rows } = await StudyMaterial.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [[sortBy, sortOrder]],
      include: [
        { model: Batch, as: 'batch', attributes: ['id', 'name', 'batchCode'] },
        { model: Course, as: 'course', attributes: ['id', 'name', 'code'] },
        { model: Trainer, as: 'trainer', attributes: ['id', 'fullName'] },
        { model: StudyMaterialFile, as: 'files' }
      ]
    });

    return {
      total: count,
      materials: rows,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    };
  }

  async findMaterialById(id, options = {}) {
    return StudyMaterial.findByPk(id, {
      include: [
        { model: Batch, as: 'batch', attributes: ['id', 'name', 'batchCode'] },
        { model: Course, as: 'course', attributes: ['id', 'name', 'code'] },
        { model: Trainer, as: 'trainer', attributes: ['id', 'fullName'] },
        { model: StudyMaterialFile, as: 'files' }
      ],
      ...options
    });
  }

  async updateMaterial(id, data, newFiles = [], transaction) {
    await StudyMaterial.update(data, { where: { id }, transaction });
    if (newFiles.length > 0) {
      const fileRecords = newFiles.map(f => ({
        materialId: id,
        fileName: f.fileName,
        fileUrl: f.fileUrl,
        fileType: f.fileType,
        fileSize: f.fileSize
      }));
      await StudyMaterialFile.bulkCreate(fileRecords, { transaction });
    }
    return this.findMaterialById(id, { transaction });
  }

  async deleteMaterial(id, transaction) {
    return StudyMaterial.destroy({ where: { id }, transaction });
  }

  // Tracking details
  async recordView(materialId, studentId) {
    await MaterialView.create({ materialId, studentId });
    await StudyMaterial.increment('totalViews', { by: 1, where: { id: materialId } });
  }

  async recordDownload(materialId, studentId) {
    await MaterialDownload.create({ materialId, studentId });
    await StudyMaterial.increment('totalDownloads', { by: 1, where: { id: materialId } });
  }

  // Analytics helper
  async getMaterialAnalytics(materialId) {
    const totalViews = await MaterialView.count({ where: { materialId } });
    const totalDownloads = await MaterialDownload.count({ where: { materialId } });

    // Unique students viewed
    const uniqueStudentsViewed = await MaterialView.count({
      distinct: true,
      col: 'student_id',
      where: { materialId }
    });

    // Recent download
    const lastDownload = await MaterialDownload.findOne({
      where: { materialId },
      order: [['downloadedAt', 'DESC']],
      attributes: ['downloadedAt']
    });

    return {
      totalViews,
      totalDownloads,
      uniqueStudents: uniqueStudentsViewed,
      lastDownloadDate: lastDownload ? lastDownload.downloadedAt : null
    };
  }

  async getTrainerAnalytics(trainerId) {
    const materials = await StudyMaterial.findAll({
      where: { trainerId },
      attributes: ['id', 'title', 'totalDownloads', 'totalViews']
    });

    const materialIds = materials.map(m => m.id);

    // Sum details
    const totalViews = materials.reduce((acc, m) => acc + m.totalViews, 0);
    const totalDownloads = materials.reduce((acc, m) => acc + m.totalDownloads, 0);

    // Most downloaded
    const sorted = [...materials].sort((a, b) => b.totalDownloads - a.totalDownloads);
    const mostDownloaded = sorted.length > 0 ? { title: sorted[0].title, downloads: sorted[0].totalDownloads } : null;

    return {
      totalMaterials: materials.length,
      publishedMaterials: await StudyMaterial.count({ where: { trainerId, status: 'Published' } }),
      draftMaterials: await StudyMaterial.count({ where: { trainerId, status: 'Draft' } }),
      totalViews,
      totalDownloads,
      mostDownloaded
    };
  }
}

module.exports = new StudyMaterialRepository();
