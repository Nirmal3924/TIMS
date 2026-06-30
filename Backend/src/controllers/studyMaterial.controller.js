const path = require('path');
const fs = require('fs');
const studyMaterialService = require('../services/studyMaterial.service');
const AppError = require('../utils/AppError');
const { StudyMaterialFile } = require('../models');

class StudyMaterialController {
  async createMaterial(req, res, next) {
    try {
      const result = await studyMaterialService.createMaterial(req.user, req.body, req.files);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async listMaterials(req, res, next) {
    try {
      const result = await studyMaterialService.listMaterials(req.user, req.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getMaterial(req, res, next) {
    try {
      const result = await studyMaterialService.getMaterial(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateMaterial(req, res, next) {
    try {
      const result = await studyMaterialService.updateMaterial(req.user, req.params.id, req.body, req.files);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteMaterial(req, res, next) {
    try {
      const result = await studyMaterialService.deleteMaterial(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async publishMaterial(req, res, next) {
    try {
      const result = await studyMaterialService.publishMaterial(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async unpublishMaterial(req, res, next) {
    try {
      const result = await studyMaterialService.unpublishMaterial(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async trackView(req, res, next) {
    try {
      const result = await studyMaterialService.trackView(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async trackDownload(req, res, next) {
    try {
      const result = await studyMaterialService.trackDownload(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getAnalytics(req, res, next) {
    try {
      const result = await studyMaterialService.getMaterialAnalytics(req.user, req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTrainerOverview(req, res, next) {
    try {
      const result = await studyMaterialService.getTrainerOverview(req.user);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async downloadFile(req, res, next) {
    try {
      const { fileId } = req.params;
      const fileRecord = await StudyMaterialFile.findByPk(fileId);

      if (!fileRecord) {
        return next(new AppError('File not found', 404));
      }

      const filePath = path.join(__dirname, '../../', fileRecord.fileUrl);
      if (!fs.existsSync(filePath)) {
        return next(new AppError('Physical file missing from server storage', 404));
      }

      res.download(filePath, fileRecord.fileName);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new StudyMaterialController();
